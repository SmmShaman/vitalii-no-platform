/**
 * Daily News Compilation Video Generator
 *
 * Runs once per day (via GitHub Actions cron), fetches all published news
 * from the previous day, and generates a single compilation video
 * with Claude AI as the show director.
 *
 * Output: Norwegian-language daily news summary video
 * Target: ~2-5 minutes depending on article count
 *
 * Pipeline:
 *  1. Fetch yesterday's published news from Supabase
 *  2. Claude AI writes the show script (Norwegian)
 *  3. TTS generates Norwegian voiceover
 *  4. Download all article images
 *  5. Remotion renders multi-segment video
 *  6. Upload to YouTube
 */

import { createClient } from '@supabase/supabase-js';
import { google } from 'googleapis';
import fs from 'fs/promises';
import path from 'path';
import os from 'os';
import { execSync } from 'child_process';
import { generateVoiceover, VOICE_PRESETS } from './generate-voiceover.js';
import { generateClickbaitMeta } from './generate-clickbait.js';
import { generateAIThumbnail } from './generate-ai-thumbnail.js';
import { generateAllAvatarClips } from './generate-avatar.js';
import { downloadPexelsMedia, isFitStockPhoto } from './pexels-media.js';
import { scrapeAllArticleImages } from './scrape-article-images.js';
import { downloadCommonsPhotos } from './commons-photos.js';
import { isSafeImageUrl } from './photo-rights.js';
import { directVisuals, summarizeMotionUsage } from './visual-director.js';
import { buildFactSheets, sourceTexts } from './research-facts.js';
import { planCharts, drawAndCheckCharts } from './chart-agent.js';
import { buildCorpus } from './chart-facts.js';
import { buildKeywordSet, describesSameTopic } from './relevance.js';
import { callLLMJson } from './llm-helper.js';

// ── Config ──

const supabase = createClient(
  process.env.SUPABASE_URL || '',
  process.env.SUPABASE_SERVICE_ROLE_KEY || '',
);

const oauth2Client = new google.auth.OAuth2(
  process.env.YOUTUBE_CLIENT_ID,
  process.env.YOUTUBE_CLIENT_SECRET,
);
oauth2Client.setCredentials({
  refresh_token: process.env.YOUTUBE_REFRESH_TOKEN,
});
const youtube = google.youtube({ version: 'v3', auth: oauth2Client });

const LANGUAGE = process.env.LANGUAGE || 'no';
const FORMAT = process.env.FORMAT || 'horizontal'; // vertical or horizontal

// ── Helpers ──

/**
 * Get target date boundaries in UTC.
 * Uses TARGET_DATE env var if set, otherwise defaults to yesterday.
 */
function getTargetDateRange() {
  const targetDateEnv = process.env.TARGET_DATE;
  let target;

  if (targetDateEnv && /^\d{4}-\d{2}-\d{2}$/.test(targetDateEnv)) {
    target = new Date(targetDateEnv + 'T00:00:00Z');
    console.log(`📅 Using custom target date: ${targetDateEnv}`);
  } else {
    target = new Date();
    target.setDate(target.getDate() - 1);
  }

  const start = new Date(target);
  start.setUTCHours(0, 0, 0, 0);

  const end = new Date(target);
  end.setUTCHours(23, 59, 59, 999);

  return { start: start.toISOString(), end: end.toISOString(), dateStr: target.toISOString().split('T')[0] };
}

/**
 * Format date for display (Norwegian style).
 */
function formatDateNorwegian(dateStr) {
  const months = [
    'januar', 'februar', 'mars', 'april', 'mai', 'juni',
    'juli', 'august', 'september', 'oktober', 'november', 'desember',
  ];
  const d = new Date(dateStr);
  return `${d.getUTCDate()}. ${months[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

/**
 * Fetch yesterday's published news from Supabase.
 */
async function fetchYesterdayNews() {
  const { start, end, dateStr } = getTargetDateRange();
  console.log(`📅 Fetching news from ${dateStr} (${start} → ${end})`);

  const { data, error } = await supabase
    .from('news')
    .select('id, title_en, title_no, original_title, original_content, content_en, content_no, description_en, description_no, image_url, processed_image_url, video_url, video_type, original_video_url, tags, created_at, published_at, slug_en, source_link, source_links, images, original_url')
    .eq('is_published', true)
    .gte('published_at', start)
    .lte('published_at', end)
    .order('published_at', { ascending: true });

  if (error) throw new Error(`Failed to fetch news: ${error.message}`);
  return data || [];
}

/**
 * AI directs the daily show — writes a full Norwegian script
 * and plans the visual structure using LLM (free Gemini).
 */
const MAX_DETAILED = 10;

async function directDailyShow(articles, dateStr) {
  console.log('🎬 AI Director: planning daily show...');

  const hasOverflow = articles.length > MAX_DETAILED;
  const detailedCount = Math.min(articles.length, MAX_DETAILED);
  const overflowCount = hasOverflow ? articles.length - MAX_DETAILED : 0;

  // Build article summaries
  const articleSummaries = articles.map((a, i) => {
    const title = a.title_no || a.title_en || a.original_title || '';
    const content = a.content_no || a.content_en || a.original_content || '';
    const marker = i >= MAX_DETAILED ? ' [OVERFLOW — no detailed segment needed]' : '';
    const hasVideo = a.video_url && a.video_type;
    const videoMarker = hasVideo ? ' [HAS VIDEO — write 40-60 word script for this story, more detailed narration]' : '';
    return `ARTICLE ${i + 1}${marker}${videoMarker}:\nTitle: ${title}\nContent: ${content.substring(0, 500)}`;
  }).join('\n\n');

  // ~20 seconds per detailed article (narrative needs more time) + 8s intro/outro
  const roundupDuration = 0; // NO roundup — narrative style, not headline listing
  const overflowDurationEst = hasOverflow ? 4 : 0;
  const targetDuration = detailedCount * 20 + 12 + overflowDurationEst;
  const wordTarget = Math.round(targetDuration * 2);

  const wordsPerArticle = Math.round(wordTarget / (detailedCount + 2)); // +2 for intro/outro

  const overflowPromptBlock = hasOverflow ? `
3. "overflowScript" — brief CTA mentioning ${overflowCount} additional stories (~4 seconds). Example: "Du finner ${overflowCount} flere nyheter på vitalii punkt no."` : '';

  const systemPrompt = `You are a professional Norwegian news journalist narrating a daily tech & business digest video.

You have ${articles.length} articles from ${dateStr}. Select the TOP ${detailedCount} most interesting stories and write a COHESIVE NARRATIVE — not a list of headlines.

NARRATIVE STYLE:
- Write like a journalist telling a STORY, not reading a news ticker
- Connect stories thematically where possible ("Mens Samsung dominerer mobilmarkedet, satser OpenAI på en helt annen front...")
- Each segment should FLOW — use context, analysis, impact, not just facts
- Think of it as a documentary narrator, not a news anchor reading headlines
- NEVER list articles ("Sak nummer 1...", "Neste nyhet..."). Instead, use natural transitions ("I en relatert utvikling...", "På den andre siden av teknologilandskapet...", "Et av de mest overraskende funnene i dag...")

You must write SEPARATE scripts for each part:
1. "introScript" — atmospheric opening (~5-6 seconds). Do NOT greet the viewer, do NOT introduce or name the host, do NOT mention the date or weekday — a host greeting with name and date is prepended automatically at render time. Start directly with the MOOD of the day — what themes dominate? What's the big picture? Do NOT list headlines.
2. "segmentScripts" — one narrative script per each of the ${detailedCount} stories (~15-25 seconds each, ~${wordsPerArticle * 2} words). Each must be a self-contained mini-story with hook → context → impact.${overflowPromptBlock}
${hasOverflow ? '4' : '3'}. "outroScript" — reflective closing (~5-6 seconds). Wrap up the day's themes, end with "Abonner på kanalen og trykk liker-knappen! Vi ses i morgen."
${hasOverflow ? '5' : '4'}. "segments" — visual metadata for each of the ${detailedCount} stories

SCRIPT RULES:
- introScript: Set the atmosphere. "Today the tech world woke up to..." style. No greeting, no host name, no headline listing.
- NO "roundupScript" — we do NOT read all headlines. The intro sets the mood, then we dive into stories.
- Each segmentScript: hook sentence → 2-3 sentences of context/analysis → impact/takeaway. Natural, flowing, JOURNALISTIC.
- outroScript: Reflect on the day's themes. "Abonner på kanalen og trykk liker-knappen!"
- Each script is SEPARATE voiceover audio — they must stand alone
- Write at a calm, natural pace. Use pauses. Let information breathe.

LANGUAGE QUALITY:
- Write in clean Norwegian Bokmål (NOT Nynorsk). AVOID English loanwords when Norwegian equivalent exists.
- Use "kunstig intelligens" not "AI", "programvare" not "software", "nettside" not "website", "bruker" not "user", "oppdatering" not "update", "selskap" not "company" (when contextually appropriate).
- Technical terms with no established Norwegian equivalent ("blockchain", "API", "GPU") may remain in English.
- TTS-optimized: phonetically clear, short sentences, natural pauses.

SEGMENTS array — one object per story with VISUAL DIRECTIVES:
{
  "headline": "Norwegian headline (5-10 words, punchy)",
  "keyQuote": "Most impactful sentence from the CORRESPONDING segmentScript",
  "category": "tech|business|ai|startup|science|politics|crypto|health|news",
  "accentColor": "#hex (warm orange preferred: #FF7A00, #FF8C42, #FF6B35)",
  "mood": "urgent|energetic|positive|analytical|serious|contemplative|lighthearted|cautionary",
  "transition": "fade|wipeLeft|wipeRight|slideUp|slideDown|zoomIn|zoomOut",
  "textReveal": "default|typewriter|splitFade|splitScale"
}

MOOD/TRANSITION/REVEAL: Choose based on story TONE. Adjacent segments MUST differ.

RULES:
- segmentScripts.length MUST equal ${detailedCount}
- segments.length MUST equal ${detailedCount}
- Plain text only — no [brackets], timestamps, stage directions
- Mention numbers/stats when available — they become animated infographics
- Each segment MUST include mood, transition, textReveal

Return valid JSON:
{
  "introScript": "Teknologiverdenen våknet i dag til ...",
  "segmentScripts": ["...", "...", ...],
  "outroScript": "...",${hasOverflow ? '\n  "overflowScript": "Du finner N flere nyheter på vitalii punkt no.",' : ''}
  "segments": [{headline, keyQuote, category, accentColor, mood, transition, textReveal}, ...],
  "showTitle": "Daglig Nyhetsoppdatering"
}`;

  try {
    const plan = await callLLMJson(
      systemPrompt,
      `Write the daily news show script for ${dateStr}:\n\n${articleSummaries}`,
      { maxTokens: 4000, temperature: 0.7 },
    );

    if (!plan.segmentScripts || !plan.segments || plan.segments.length === 0) {
      throw new Error('Invalid show plan structure');
    }

    // Remove roundup — narrative style does not list headlines at the start
    delete plan.roundupScript;

    // Backward compat: build showScript from parts for fallback
    plan.showScript = [plan.introScript, ...plan.segmentScripts, plan.overflowScript, plan.outroScript].filter(Boolean).join(' ');
    plan.hasOverflow = hasOverflow;
    plan.overflowCount = overflowCount;

    const totalWords = plan.showScript.split(/\s+/).length;
    console.log(`📝 Script: ${totalWords} words (${plan.segmentScripts.length} segments)`);
    console.log(`📊 Segments: ${plan.segments.length}${hasOverflow ? ` + ${overflowCount} overflow` : ''}`);
    if (plan.overflowScript) console.log(`📋 Overflow script: ${plan.overflowScript.split(/\s+/).length} words`);

    return plan;

  } catch (error) {
    console.error(`⚠️ AI Director failed: ${error.message}`);
    return templateShowScript(articles, dateStr);
  }
}

/**
 * Fallback: generate a template show script without Claude.
 */
function templateShowScript(articles, dateStr) {
  console.log('📋 Using template show script');

  const hasOverflow = articles.length > MAX_DETAILED;
  const detailedArticles = articles.slice(0, MAX_DETAILED);
  const overflowCount = hasOverflow ? articles.length - MAX_DETAILED : 0;

  const segments = detailedArticles.map((a) => {
    const title = a.title_no || a.title_en || a.original_title || '';
    return {
      headline: title.substring(0, 60),
      keyQuote: '',
      category: 'news',
      accentColor: '#FF7A00',
      mood: 'positive',
      transition: 'fade',
      textReveal: 'default',
    };
  });

  const introScript = `Her er de viktigste teknologinyhetene. Vi har ${articles.length} saker i dag.`;

  const roundupScript = hasOverflow
    ? `I dag dekker vi ${articles.length} nyheter. Blant annet: ${articles.map(a => (a.title_no || a.title_en || '').substring(0, 40)).join(', ')}.`
    : '';

  const segmentScripts = detailedArticles.map((a, i) => {
    const title = a.title_no || a.title_en || a.original_title || '';
    const desc = a.description_no || a.description_en || '';
    return `Sak nummer ${i + 1}. ${title}. ${desc}`;
  });

  const overflowScript = hasOverflow
    ? `Du finner ${overflowCount} flere nyheter på vitalii punkt no.`
    : '';

  const outroScript = 'Det var alt for i dag. Abonner på kanalen og trykk liker-knappen! Vi ses i morgen.';

  const showScript = [introScript, roundupScript, ...segmentScripts, overflowScript, outroScript].filter(Boolean).join(' ');

  return {
    introScript,
    roundupScript,
    segmentScripts,
    overflowScript,
    outroScript,
    showScript,
    segments,
    showTitle: 'Daglig Nyhetsoppdatering',
    hasOverflow,
    overflowCount,
  };
}

/**
 * Remove a leading greeting / host self-introduction / date sentence from an
 * LLM-written intro. The render prepends its own host greeting with name and
 * date, so an opening like "Velkommen til dagens nyhetsdigest fra Vitalii
 * Berbeha." or "God mandag. Det er 17. august." would greet the viewer twice
 * (and the LLM date is the news date, not the publish date).
 */
const LLM_GREETING_PATTERNS = [
  /^velkommen til dagens (nyhetsdigest|nyhetsoppdatering)( fra vitalii berbeha)?[.!,]?\s*/i,
  /^(hei|hallo)[,!]?\s+(og\s+)?(jeg heter|mitt navn er)\s+vitalii\s+berbeha[.!,]?\s*/i,
  /^(jeg heter|mitt navn er)\s+vitalii\s+berbeha[.!,]?\s*/i,
  /^god\s+(morgen|dag|kveld|formiddag|ettermiddag|mandag|tirsdag|onsdag|torsdag|fredag|lørdag|søndag)[.!]?\s*/i,
  /^det er \d{1,2}\.?\s+\p{L}+[.!]?\s*/iu,
  /^hi[,!]?\s+(my name is|i'?m)\s+vitalii\s+berbeha[.!,]?\s*/i,
  // The cold open already says "Dette er dagens tek-nytt" — drop the agent's stock opener
  /^her er (de )?(viktigste|dagens) (teknologinyhetene|tek-nyhetene|nyhetene)[.!]?\s*/i,
];

function stripLlmGreeting(text) {
  let out = String(text || '').trim();
  for (let pass = 0; pass < 4; pass++) {
    const before = out;
    for (const re of LLM_GREETING_PATTERNS) out = out.replace(re, '');
    out = out.trim();
    if (out === before) break;
  }
  return out;
}

/**
 * Cold-open cue points from the intro voiceover's word timings: where the brand line
 * ends (the story teasers start) and where "Vi har N saker" begins (the count frame).
 */
function coldOpenTimes(introVoiceover, greeting, introDuration) {
  const words = introVoiceover?.subtitles || [];
  const greetingWords = String(greeting).split(/\s+/).filter(Boolean).length;
  let greetingEnd = words[greetingWords - 1]?.endTime ?? 2.2;
  let countStart = introDuration - 1.8;
  for (let i = words.length - 2; i >= 0; i--) {
    const a = String(words[i].text || '').toLowerCase().replace(/[^\p{L}]/gu, '');
    const b = String(words[i + 1].text || '').toLowerCase().replace(/[^\p{L}]/gu, '');
    if ((a === 'vi' && b === 'har') || (a === 'we' && b === 'have')) { countStart = words[i].startTime; break; }
  }
  greetingEnd = Math.max(1.4, Math.min(greetingEnd + 0.15, introDuration - 3));
  countStart = Math.max(greetingEnd + 2.5, Math.min(countStart, introDuration - 0.8));
  console.log(`  🎬 cold open: teasers ${greetingEnd.toFixed(2)}s → count ${countStart.toFixed(2)}s (intro ${introDuration}s)`);
  return { greetingEndSeconds: greetingEnd, countStartSeconds: countStart };
}

/**
 * Download an image from URL to local file.
 */
async function downloadImage(url, destPath) {
  const resp = await fetch(url, { redirect: 'follow', signal: AbortSignal.timeout(15000) });
  if (!resp.ok) throw new Error(`Image download failed: ${resp.status}`);
  // Validate Content-Type — reject HTML pages, redirects disguised as images
  const contentType = resp.headers.get('content-type') || '';
  if (contentType.includes('text/html') || contentType.includes('application/json')) {
    throw new Error(`Not an image: Content-Type=${contentType}`);
  }
  const buffer = Buffer.from(await resp.arrayBuffer());
  // Validate minimum size (< 1KB is likely an error page or placeholder)
  if (buffer.length < 1024) {
    throw new Error(`Image too small: ${buffer.length} bytes`);
  }
  // Validate image magic bytes (JPEG, PNG, WebP, GIF)
  const header = buffer.slice(0, 4);
  const isJPEG = header[0] === 0xFF && header[1] === 0xD8;
  const isPNG = header[0] === 0x89 && header[1] === 0x50 && header[2] === 0x4E && header[3] === 0x47;
  const isWebP = buffer.length > 12 && buffer.slice(8, 12).toString() === 'WEBP';
  const isGIF = header[0] === 0x47 && header[1] === 0x49 && header[2] === 0x46;
  if (!isJPEG && !isPNG && !isWebP && !isGIF) {
    throw new Error(`Invalid image format (magic bytes: ${header.toString('hex')})`);
  }
  await fs.writeFile(destPath, buffer);
  return buffer.length;
}

/**
 * Download a video file from URL and return file size.
 */
async function downloadVideo(url, destPath) {
  const resp = await fetch(url, { redirect: 'follow' });
  if (!resp.ok) throw new Error(`Video download failed: ${resp.status}`);
  const buffer = Buffer.from(await resp.arrayBuffer());
  await fs.writeFile(destPath, buffer);
  return buffer.length;
}

/**
 * Get video duration in seconds using ffprobe.
 */
async function getVideoDuration(filePath) {
  try {
    const result = execSync(
      `ffprobe -v error -show_entries format=duration -of csv=p=0 "${filePath}"`,
      { encoding: 'utf-8', timeout: 15000 }
    ).trim();
    const duration = parseFloat(result);
    return isNaN(duration) ? 0 : duration;
  } catch (e) {
    console.log(`  ⚠️ ffprobe failed: ${e.message}`);
    return 0;
  }
}

/**
 * Upload a social copy of the digest to Cloudflare R2 (daily-videos bucket)
 * so social publishers (nano-social-publish) can attach it as NATIVE video —
 * LinkedIn Assets API and Facebook file_url both need a public file URL.
 *
 *   digest/<date>-social.mp4  1080p, bitrate-capped to ~140 MB
 *
 * Only this copy goes up (owner decision 2026-10-07). The full master
 * (230-320 MB) had no consumer — YouTube is uploaded straight from the runner
 * — and the R2 REST API rejects a single PUT over ~300 MB (413 on 06.10).
 * The cap keeps the copy under LinkedIn's 200 MB limit and the memory of the
 * Edge Function that buffers it (262 MB killed the worker on 2026-09-06).
 * Keeps ~1 week: deletes <date-8 days>.
 */
const SOCIAL_TARGET_MB = 140;

async function uploadDigestToR2(filePath, dateStr) {
  const token = process.env.CF_API_TOKEN;
  const accountId = process.env.CF_ACCOUNT_ID;
  if (!token || !accountId) {
    console.log('⏭️ R2 digest upload skipped (no CF credentials)');
    return null;
  }
  const bucket = 'daily-videos';
  const apiBase = `https://api.cloudflare.com/client/v4/accounts/${accountId}/r2/buckets/${bucket}/objects`;
  const publicBase = 'https://pub-7661840103ab403f956452c3a70df9de.r2.dev';

  const putObject = async (key, localPath) => {
    const data = await fs.readFile(localPath);
    console.log(`📤 Uploading digest to R2: ${key} (${Math.round(data.length / 1024 / 1024)} MB)`);
    const res = await fetch(`${apiBase}/${encodeURIComponent(key)}`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'video/mp4' },
      body: data,
    });
    if (!res.ok) throw new Error(`R2 PUT ${res.status}: ${(await res.text()).slice(0, 200)}`);
    const url = `${publicBase}/${key}`;
    console.log(`✅ Digest on R2: ${url}`);
    return url;
  };

  // Social copy: 1080p, CRF 21 with a maxrate derived from the duration so the
  // file lands near SOCIAL_TARGET_MB whatever the digest length. Non-fatal.
  let socialUrl = null;
  try {
    const socialPath = path.join(path.dirname(filePath), `digest-${dateStr}-social.mp4`);
    const duration = parseFloat(execSync(
      `ffprobe -v error -show_entries format=duration -of csv=p=0 "${filePath}"`
    ).toString().trim()) || 600;
    const videoKbps = Math.max(1500, Math.min(6000, Math.floor((SOCIAL_TARGET_MB * 8 * 1024) / duration) - 128));
    execSync(
      `ffmpeg -y -loglevel error -i "${filePath}" -vf "scale=1920:-2" -c:v libx264 -preset medium -crf 21 ` +
      `-maxrate ${videoKbps}k -bufsize ${videoKbps * 2}k ` +
      `-c:a aac -b:a 128k -movflags +faststart "${socialPath}"`,
      { stdio: 'inherit', timeout: 900_000 }
    );
    socialUrl = await putObject(`digest/${dateStr}-social.mp4`, socialPath);
    await fs.unlink(socialPath).catch(() => {});
  } catch (e) {
    console.log(`⚠️ Social copy failed (LinkedIn/Facebook will get the text fallback): ${e.message}`);
  }

  // Rolling cleanup: remove the digest from 8 days ago (deterministic keys, no listing needed)
  const old = new Date(`${dateStr}T00:00:00Z`);
  old.setUTCDate(old.getUTCDate() - 8);
  const oldDate = old.toISOString().slice(0, 10);
  for (const oldKey of [`digest/${oldDate}.mp4`, `digest/${oldDate}-social.mp4`]) {
    await fetch(`${apiBase}/${encodeURIComponent(oldKey)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    }).catch(() => {});
  }

  return { socialUrl };
}

/**
 * Upload video to YouTube.
 */
async function uploadToYouTube(filePath, title, description, tags) {
  console.log(`📤 Uploading to YouTube: ${title}`);

  const fileSize = (await fs.stat(filePath)).size;
  console.log(`📁 File size: ${(fileSize / 1024 / 1024).toFixed(2)} MB`);

  const response = await youtube.videos.insert({
    part: ['snippet', 'status'],
    requestBody: {
      snippet: {
        title: title.substring(0, 100),
        description: description || '',
        categoryId: '25', // News & Politics
        defaultLanguage: 'no',
        tags: tags || ['nyheter', 'norge', 'daglig oppdatering', 'tech', 'vitalii.no'],
      },
      status: {
        privacyStatus: process.env.YOUTUBE_PRIVACY || 'public',
        selfDeclaredMadeForKids: false,
      },
    },
    media: {
      body: (await import('fs')).createReadStream(filePath),
    },
  });

  const videoId = response.data.id;
  console.log(`✅ Uploaded! Video ID: ${videoId}`);
  console.log(`🔗 https://youtube.com/watch?v=${videoId}`);

  return { videoId, watchUrl: `https://youtube.com/watch?v=${videoId}` };
}


/**
 * Effects shown by the last 3 digests before dateStr (daily_video_drafts.motion_usage),
 * newest first. Empty on any error — memory is a preference, never a blocker.
 */
async function loadRecentMotionUsage(dateStr) {
  try {
    const { data, error } = await supabase
      .from('daily_video_drafts')
      .select('target_date, motion_usage')
      .lt('target_date', dateStr)
      .not('motion_usage', 'is', null)
      .order('target_date', { ascending: false })
      .limit(3);
    if (error) throw error;
    const days = (data || []).map(r => ({ date: r.target_date, ...r.motion_usage }));
    console.log(`  🧠 cross-day motion memory: ${days.length} previous videos`);
    return days;
  } catch (e) {
    console.log(`  ⚠️ cross-day motion memory unavailable: ${e.message}`);
    return [];
  }
}

/**
 * Load an approved draft from the database (3-step Telegram flow).
 * Returns { articles, plan, dateStr, displayDate } in the same format
 * as the regular pipeline would produce.
 */
async function loadFromDraft(draftId) {
  console.log(`📋 Loading draft: ${draftId}`);

  // Retry: on 2026-09-17 and 2026-09-28 the first read failed in ~120 ms while the
  // draft existed (VPS tunnel/Kong blip), and the whole day's video was lost.
  let draft = null;
  let error = null;
  for (let attempt = 1; attempt <= 5; attempt++) {
    ({ data: draft, error } = await supabase
      .from('daily_video_drafts')
      .select('*')
      .eq('id', draftId)
      .single());
    if (draft) break;
    console.log(`⚠️ Draft load attempt ${attempt}/5 failed: ${error?.message || 'no row'}`);
    if (attempt < 5) await new Promise((r) => setTimeout(r, attempt * 15000));
  }

  if (error || !draft) throw new Error(`Draft not found: ${draftId} (${error?.message || 'no row'})`);
  // Phrase-level Visual Director output generated by the Nano agent (its own Claude
  // subscription, not the Gemini API calls in visual-director.js's aiDirectVisuals()).
  const visualDirectivesAi = draft.visual_directives_ai || null;

  const dateStr = draft.target_date;
  const displayDate = formatDateNorwegian(dateStr);

  // Fetch articles — PRESERVE draft order (don't re-sort by created_at!)
  // Scripts are ordered by LLM selection, articles must match that order
  const { data: rawArticles, error: artError } = await supabase
    .from('news')
    .select('id, title_en, title_no, original_title, original_content, content_en, content_no, description_en, description_no, image_url, processed_image_url, video_url, video_type, original_video_url, tags, created_at, slug_en, source_link, source_links, images, original_url')
    .in('id', draft.article_ids);

  if (artError || !rawArticles) throw new Error(`Failed to fetch articles: ${artError?.message}`);

  // Re-order to match draft.article_ids order (LLM selection order)
  const articleMap = new Map(rawArticles.map(a => [a.id, a]));
  const articles = draft.article_ids.map(id => articleMap.get(id)).filter(Boolean);

  // Build plan from draft data
  const segmentScripts = (draft.segment_scripts || []).map(s => s.scriptNo || s);
  const webImagesPerSegment = (draft.segment_scripts || []).map(s => s.webImages || []);
  const entitiesPerSegment = (draft.segment_scripts || []).map(s => s.entities || {});
  const visualSegments = draft.visual_scenario || [];

  const hasOverflow = articles.length > MAX_DETAILED;
  const overflowCount = hasOverflow ? articles.length - MAX_DETAILED : 0;

  const plan = {
    introScript: draft.intro_script || '',
    roundupScript: draft.roundup_script || '',
    segmentScripts,
    overflowScript: draft.overflow_script || '',
    outroScript: draft.outro_script || '',
    showScript: [draft.intro_script, draft.roundup_script, ...segmentScripts, draft.overflow_script, draft.outro_script].filter(Boolean).join(' '),
    segments: visualSegments.length > 0
      ? visualSegments
      : articles.slice(0, MAX_DETAILED).map(a => ({
          headline: a.title_no || a.title_en || '',
          keyQuote: '',
          category: 'news',
          accentColor: '#FF7A00',
        })),
    showTitle: 'Daglig Nyhetsoppdatering',
    hasOverflow,
    overflowCount,
    webImagesPerSegment,
    entitiesPerSegment,
    visualDirectivesAi,
  };

  console.log(`✅ Draft loaded: ${articles.length} articles, ${segmentScripts.length} scripts`
    + (visualDirectivesAi ? `, visual directives for ${visualDirectivesAi.length} segments` : ', NO visual directives'));
  return { articles, plan, dateStr, displayDate };
}


/**
 * Send a step-by-step Telegram report during pipeline execution.
 * Each step notifies the user about progress.
 */
async function sendTelegramStep(text) {
  const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
  const CHAT_ID = process.env.TELEGRAM_CHAT_ID;
  if (!BOT_TOKEN || !CHAT_ID) return;

  try {
    await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: CHAT_ID,
        text,
        parse_mode: 'HTML',
        disable_web_page_preview: true,
      }),
    });
  } catch (e) {
    console.log(`⚠️ Telegram step notification failed: ${e.message}`);
  }
}

/**
 * Send direct Telegram notification (for cron/manual runs without DRAFT_ID).
 */
async function notifyTelegramDirect(dateStr, youtubeUrl) {
  const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
  const CHAT_ID = process.env.TELEGRAM_CHAT_ID;
  if (!BOT_TOKEN || !CHAT_ID) {
    console.log('⚠️ Telegram credentials not set, skipping notification');
    return;
  }

  try {
    const text = `🎬 <b>Дайджест за ${dateStr} готовий!</b>\n\n📺 <a href="${youtubeUrl}">Дивитись на YouTube</a>`;
    await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: CHAT_ID,
        text,
        parse_mode: 'HTML',
        disable_web_page_preview: false,
      }),
    });
    console.log('📺 Telegram notification sent');
  } catch (e) {
    console.log(`⚠️ Failed to send Telegram notification: ${e.message}`);
  }
}

/**
 * Notify the daily-video-bot that rendering is complete.
 */
async function notifyBotComplete(dateStr, youtubeUrl) {
  const SUPABASE_URL = process.env.SUPABASE_URL;
  const SUPABASE_ANON_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!SUPABASE_URL) { console.log('⚠️ SUPABASE_URL not set, skipping bot notification'); return false; }

  try {
    const resp = await fetch(`${SUPABASE_URL}/functions/v1/daily-video-bot?action=notify_complete`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ target_date: dateStr, youtube_url: youtubeUrl || "" }),
    });
    const body = await resp.text();
    if (!resp.ok) {
      console.log(`⚠️ Bot notification failed (${resp.status}): ${body}`);
      return false;
    }
    console.log(`📺 Bot notified of completion: ${body}`);
    return true;
  } catch (e) {
    console.log(`⚠️ Failed to notify bot: ${e.message}`);
    return false;
  }
}

// ── Visual upgrade helpers (iteration 1) ──

/**
 * Spread b-roll video clips across visual blocks as moving backgrounds.
 * Rhythm: the segment opens on the real article photo (authenticity),
 * then every other block cuts to live stock footage — b-roll takes
 * priority over yet another static photo (that's the whole point).
 * Only scene-effect blocks keep their animation, and a clip is only
 * used for a block it can fully cover (clip duration >= block duration).
 */
function assignBRollToBlocks(visualBlocks, videosMeta) {
  if (!videosMeta || videosMeta.length === 0) return 0;
  let assigned = 0;
  let vidIdx = 0;
  let eligibleSeen = 0;
  for (const block of visualBlocks) {
    if (block.sceneEffect && block.sceneEffect !== 'none') continue;
    if (!block.duration) continue;
    eligibleSeen++;
    if (eligibleSeen === 1) continue; // keep the opening block on the article photo
    if (eligibleSeen % 2 === 0) {
      // Pick the next clip long enough to cover this block
      let picked = null;
      for (let tries = 0; tries < videosMeta.length; tries++) {
        const candidate = videosMeta[(vidIdx + tries) % videosMeta.length];
        if (candidate.duration >= block.duration + 0.3) {
          picked = candidate;
          vidIdx = vidIdx + tries + 1;
          break;
        }
      }
      if (picked) {
        block.bRollVideoSrc = picked.filename;
        assigned++;
      }
    }
  }
  return assigned;
}

/**
 * Generate cinematic AI frames via Cloudflare Workers AI FLUX (free tier).
 * One unified style suffix per digest so all AI frames look like a single shoot.
 * Only fills segments that are still visually sparse after scraping + Pexels.
 */
async function generateFluxCinematicFrames(segments, publicDir) {
  const CF_ACCOUNT_ID = process.env.CF_ACCOUNT_ID;
  const CF_API_TOKEN = process.env.CF_API_TOKEN;
  if (!CF_ACCOUNT_ID || !CF_API_TOKEN) {
    console.log('  ⏭️ CF credentials missing — skipping FLUX frames');
    return;
  }

  const STYLE_SUFFIX =
    'cinematic editorial photograph, shallow depth of field, soft volumetric light, ' +
    'muted teal and warm amber color grade, subtle 35mm film grain, photorealistic, ' +
    'no text, no watermark, no logos';
  const MAX_TOTAL = 12;
  let generated = 0;

  for (let i = 0; i < segments.length && generated < MAX_TOTAL; i++) {
    const seg = segments[i];
    if (seg.videoSrc) continue;
    const existing = seg.alternateImages || [];
    if (existing.length >= 3) continue;

    const queries = (seg.imageSearchQueries || []).slice(0, 2);
    if (queries.length === 0 && seg.headline) queries.push(seg.headline);

    let segGenerated = 0;
    for (const q of queries) {
      if (generated >= MAX_TOTAL) break;
      try {
        const res = await fetch(
          `https://api.cloudflare.com/client/v4/accounts/${CF_ACCOUNT_ID}/ai/run/@cf/black-forest-labs/flux-1-schnell`,
          {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${CF_API_TOKEN}`, 'Content-Type': 'application/json' },
            body: JSON.stringify({ prompt: `${q}, ${STYLE_SUFFIX}`, steps: 4, width: 1280, height: 720 }),
          },
        );
        if (!res.ok) continue;
        const data = await res.json();
        const b64 = data?.result?.image;
        if (!b64) continue;
        const filename = `flux_broll_${i}_${segGenerated}.jpg`;
        await fs.writeFile(path.join(publicDir, filename), Buffer.from(b64, 'base64'));
        seg.alternateImages = [...(seg.alternateImages || []), filename];
        generated++;
        segGenerated++;
      } catch {
        // Skip failed generations silently — real photos remain the fallback
      }
    }

    if (segGenerated > 0) {
      seg.imageCycleDuration = Math.max(
        3,
        Math.round(Number(seg.durationSeconds) / (seg.alternateImages.length + 1)),
      );
      console.log(`  🎨 Segment ${i}: +${segGenerated} FLUX cinematic frames`);
    }
  }

  console.log(`  🎨 FLUX total: ${generated} frames`);
}

// ── Main ──

async function main() {
  console.log('🎬 Daily News Compilation Generator');
  console.log(`🌐 Language: ${LANGUAGE}`);
  console.log(`📐 Format: ${FORMAT}`);

  const DRAFT_ID = process.env.DRAFT_ID;
  let articles, plan, dateStr, displayDate;

  if (DRAFT_ID) {
    // ── Draft mode: load from 3-step Telegram approval flow ──
    console.log(`📋 Draft mode: ${DRAFT_ID}`);
    const draft = await loadFromDraft(DRAFT_ID);
    articles = draft.articles;
    plan = draft.plan;
    dateStr = draft.dateStr;
    displayDate = draft.displayDate;
  } else {
    // ── Try to find existing draft by target_date before regenerating ──
    const range = getTargetDateRange();
    dateStr = range.dateStr;
    displayDate = formatDateNorwegian(dateStr);

    const { data: existingDraft } = await supabase
      .from('daily_video_drafts')
      .select('id')
      .eq('target_date', dateStr)
      .in('status', ['pending_script', 'pending_scenario', 'pending_images', 'rendering', 'completed'])
      .order('updated_at', { ascending: false })
      .limit(1)
      .single();

    if (existingDraft) {
      console.log(`📋 Found existing draft for ${dateStr}: ${existingDraft.id}`);
      const draft = await loadFromDraft(existingDraft.id);
      articles = draft.articles;
      plan = draft.plan;
      dateStr = draft.dateStr;
      displayDate = draft.displayDate;
    } else {
      // ── Normal mode: fetch + AI ──
      articles = await fetchYesterdayNews();
      console.log(`📰 Found ${articles.length} articles from yesterday`);

      if (articles.length === 0) {
        console.log('✅ No articles yesterday, skipping video generation');
        return;
      }

      if (articles.length < 2) {
        console.log('⚠️ Only 1 article, need at least 2 for a compilation');
        return;
      }

      console.log('\n🎬 Step 1: Directing the show...');
      plan = await directDailyShow(articles, displayDate);
    }
  }

  // Articles reference for Visual Director context
  const detailedArticlesForBot = articles.slice(0, MAX_DETAILED);
  // Note: Telegram notifications are sent by daily-video-bot, not here

  // Step 3: Generate per-article voiceovers (Norwegian)
  console.log('\n🎙️ Step 2: Generating per-segment voiceovers...');
  const hasTTS = process.env.ZVUKOGRAM_TOKEN && process.env.ZVUKOGRAM_EMAIL;
  if (!hasTTS) throw new Error('Missing TTS credentials');

  // Dual-voice narration: male intro, alternating per segment, female outro
  const DUAL_VOICE = process.env.DUAL_VOICE !== 'false'; // enabled by default
  if (DUAL_VOICE) {
    const preset = VOICE_PRESETS[LANGUAGE] || VOICE_PRESETS.no;
    console.log(`🎙️ Dual-voice mode: male="${preset.male}", female="${preset.female}"`);
  }

  // Generate TTS for intro script (male voice — main host)
  //
  // The host introduces himself by name. The LLM-written opening was neither
  // reliable nor always intelligible, and the show never said whose it was.
  // The LLM intro may still open with its own greeting/self-introduction
  // ("Velkommen til dagens nyhetsdigest fra Vitalii Berbeha.", "God mandag. Det er
  // 17. august.") — strip it, or the show greets the viewer and names the host twice.
  // Short brand line (owner, 2026-10-05): the old "Hei, jeg heter …, og dette er dagens
  // nyhetsoppdatering for …" took ~6 s of a 20 s static opening. The cold open now
  // shows the brand stamp while this line plays, then today's top stories.
  const shortDate = String(displayDate).replace(/\s+\d{4}$/, '');
  const introGreeting = LANGUAGE === 'no'
    ? `Dette er dagens tek-nytt, ${shortDate}.`
    : `This is today's tech news, ${shortDate}.`;
  const introScript = `${introGreeting} ${stripLlmGreeting(plan.introScript)}`.trim();

  let introVoiceover = null;
  if (introScript) {
    console.log('\n  🎙️ Intro voiceover (male)...');
    console.log(`     "${introScript.slice(0, 120)}"`);
    introVoiceover = await generateVoiceover(introScript, LANGUAGE, { gender: 'male' });
  }

  // Generate TTS for roundup script (female voice — co-host)
  let roundupVoiceover = null;
  if (plan.roundupScript) {
    console.log('\n  🎙️ Roundup voiceover (female)...');
    roundupVoiceover = await generateVoiceover(plan.roundupScript, LANGUAGE,
      DUAL_VOICE ? { gender: 'female' } : {});
  }

  // Generate TTS for each segment script — alternate male/female
  const segmentVoiceovers = [];
  const segmentScripts = plan.segmentScripts || [];
  for (let i = 0; i < segmentScripts.length; i++) {
    const gender = DUAL_VOICE ? (i % 2 === 0 ? 'male' : 'female') : 'male';
    console.log(`\n  🎙️ Segment ${i + 1}/${segmentScripts.length} (${gender})...`);
    const vo = await generateVoiceover(segmentScripts[i], LANGUAGE, { gender });
    segmentVoiceovers.push(vo);
  }

  // Generate TTS for overflow script (female)
  let overflowVoiceover = null;
  if (plan.overflowScript) {
    console.log('\n  🎙️ Overflow voiceover (female)...');
    overflowVoiceover = await generateVoiceover(plan.overflowScript, LANGUAGE,
      DUAL_VOICE ? { gender: 'female' } : {});
  }

  // Generate TTS for outro script (male — closing by host)
  let outroVoiceover = null;
  if (plan.outroScript) {
    console.log('\n  🎙️ Outro voiceover (male)...');
    outroVoiceover = await generateVoiceover(plan.outroScript, LANGUAGE, { gender: 'male' });
  }

  // Step 2.4: Independent research — read the ORIGINAL source and build a fact
  // sheet per story (who/where/what/numbers/quote). Drives everything the
  // viewer reads on screen; without it a segment is just moving wallpaper.
  console.log('\n🔎 Step 2.4: Researching the stories...');
  let factSheets = [];
  try {
    factSheets = await buildFactSheets(detailedArticlesForBot);
  } catch (e) {
    console.log(`  ⚠️ Research failed, continuing without fact sheets: ${e.message}`);
  }

  // Step 2.45: Chart agent — finds, proves, draws and checks charts before anything is cut
  const corpora = detailedArticlesForBot.map(a => buildCorpus(a, sourceTexts.get(a.id)));
  const chartsDir = path.resolve('charts');
  const charts = await drawAndCheckCharts(
    await planCharts((plan.segmentScripts || []).map((script, i) => ({ article: detailedArticlesForBot[i], script, corpus: corpora[i] || buildCorpus(null) }))),
    { remotionDir: path.resolve('../remotion-video'), outDir: chartsDir, accentColors: (plan.segments || []).map(s => s?.accentColor) },
  );

  // Step 2.5: Visual Director — phrase-level visual planning
  // If the draft has Nano-generated directives (visual_directives_ai — produced via Nano's own
  // Claude subscription, not a metered API), directVisuals() uses them instead of calling the
  // Gemini API chain (aiDirectVisuals()) for the pre-timing pass, but still runs the same
  // merge/fallback/variety pipeline (real timestamps only exist now, post-TTS).
  console.log(plan.visualDirectivesAi && plan.visualDirectivesAi.length > 0
    ? `\n🎨 Step 2.5: Visual direction (using ${plan.visualDirectivesAi.length} Nano-generated segment directives)...`
    : '\n🎨 Step 2.5: Visual direction...');
  let visualDirectives = [];
  const recentMotion = await loadRecentMotionUsage(dateStr);
  try {
    visualDirectives = await directVisuals(
      plan.segmentScripts || [],
      plan.segments || [],
      segmentVoiceovers,
      detailedArticlesForBot,
      plan.visualDirectivesAi,
      recentMotion,
      { charts, corpora },
    );
  } catch (e) {
    console.log(`  ⚠️ Visual Director failed, using defaults: ${e.message}`);
  }
  // Cross-day memory: record what this video shows (preview runs leave the draft alone)
  if (process.env.SKIP_YOUTUBE !== 'true' && visualDirectives.length > 0) {
    const usage = summarizeMotionUsage(visualDirectives);
    const { error: muErr } = await supabase.from('daily_video_drafts').update({ motion_usage: usage }).eq('target_date', dateStr);
    console.log(muErr ? `  ⚠️ motion_usage not saved: ${muErr.message}` : `  🧠 motion_usage saved: ${JSON.stringify(usage.effects)}`);
  }

  // Visual Director results — log only, no Telegram (bot handles notifications)

  // Step 3.1: Per-phrase image search (from Visual Director imageSearchQuery).
  // Pexels only: a web image search returns photos whose author we cannot name (photo-rights.js).
  console.log('\n🔍 Step 2.6: Per-phrase image search...');
  const hasImageSearch = !!process.env.PEXELS_API_KEY;

  const totalBlocks = visualDirectives.reduce((s, vd) => s + (vd?.visualBlocks?.length || 0), 0);
  const totalQueries = visualDirectives.reduce((s, vd) => s + (vd?.visualBlocks || []).filter(b => b.imageSearchQuery).length, 0);
  console.log(`  📊 Total blocks: ${totalBlocks}, with imageSearchQuery: ${totalQueries}`);

  // Topic vocabulary per story, so a search result is judged on what its own
  // title says, not merely on having answered the query string.
  const phraseKeywords = detailedArticlesForBot.map((a, idx) =>
    buildKeywordSet(a.title_no || a.title_en || '', factSheets[idx]),
  );

  // Why a phrase got no picture, tallied per segment and for the whole run. Before
  // 2026-10-11 every failure here was swallowed, so "0 found" could not be told apart
  // from a dead key, an exhausted quota or results that were simply off-topic.
  const runMisses = {};
  const noteMiss = (misses, reason) => {
    misses[reason] = (misses[reason] || 0) + 1;
    runMisses[reason] = (runMisses[reason] || 0) + 1;
  };
  const formatMisses = (misses) => Object.entries(misses)
    .sort((a, b) => b[1] - a[1])
    .map(([r, n]) => `${r} ×${n}`)
    .join('; ');
  /** Short reason for a failed search API response, e.g. `HTTP 429 "Quota exceeded…"`. */
  const httpReason = async (resp) => {
    const body = await resp.text().catch(() => '');
    let msg = '';
    try { msg = JSON.parse(body)?.error?.message || JSON.parse(body)?.message || ''; } catch { msg = body; }
    msg = String(msg).replace(/\s+/g, ' ').trim().slice(0, 100);
    return `HTTP ${resp.status}${msg ? ` "${msg}"` : ''}`;
  };

  if (hasImageSearch && totalQueries > 0) {
    for (let i = 0; i < visualDirectives.length; i++) {
      const blocks = visualDirectives[i]?.visualBlocks || [];
      const keywords = phraseKeywords[i] || new Set();
      let phraseImagesFound = 0;
      let phraseQueries = 0;
      const misses = {};
      for (let j = 0; j < blocks.length; j++) {
        const query = blocks[j].imageSearchQuery;
        if (!query) continue;
        phraseQueries++;
        try {
          let imgUrl = null;
          let imgCredit = '';

          try {
            const pxResp = await fetch(`https://api.pexels.com/v1/search?query=${encodeURIComponent(query)}&per_page=3&orientation=landscape`, {
              headers: { 'Authorization': process.env.PEXELS_API_KEY },
            });
            if (pxResp.ok) {
              const pxData = await pxResp.json();
              // Stock is the weakest source: require it to be on topic, or skip
              const photos = pxData.photos || [];
              const onTopic = photos
                .map(p => ({ url: p.src?.large2x || p.src?.large, description: p.alt || '', credit: `${p.photographer} / Pexels` }))
                .find(c => c.url && isFitStockPhoto(c.description, query) && describesSameTopic(c.description, keywords));
              imgUrl = onTopic ? onTopic.url : null;
              imgCredit = onTopic ? onTopic.credit : '';
              if (!imgUrl) noteMiss(misses, photos.length ? 'pexels: only off-topic photos' : 'pexels: 0 results');
            } else {
              noteMiss(misses, `pexels: ${await httpReason(pxResp)}`);
            }
          } catch (e) { noteMiss(misses, `pexels: ${e.message}`); }

          if (imgUrl) {
            blocks[j].phraseImageUrl = imgUrl;
            blocks[j].phraseImageCredit = imgCredit;
            phraseImagesFound++;
          }
        } catch (e) {
          noteMiss(misses, `error: ${e.message}`);
        }
      }
      if (phraseQueries > 0) {
        const why = phraseImagesFound < phraseQueries ? ` — misses: ${formatMisses(misses)}` : '';
        console.log(`  🔍 Seg ${i + 1}: ${phraseImagesFound}/${phraseQueries} phrase images found${why}`);
      }
    }
    if (Object.keys(runMisses).length > 0) {
      console.log(`  📋 Per-phrase search misses (whole run): ${formatMisses(runMisses)}`);
    }
  } else if (!hasImageSearch) {
    console.log('  ⚠️ No PEXELS_API_KEY — skipping per-phrase search');
  } else {
    console.log('  ⚠️ Visual direction produced no imageSearchQuery — skipping per-phrase search');
  }

  // Step 4: Download images + prepare Remotion assets
  console.log('\n📥 Step 3: Downloading images...');
  const remotionProjectDir = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../remotion-video');
  const publicDir = path.join(remotionProjectDir, 'public');
  await fs.mkdir(publicDir, { recursive: true });

  // Track all audio files for cleanup
  const audioFiles = [];

  // Copy intro audio file
  let introAudioFilename = '';
  if (introVoiceover) {
    introAudioFilename = `daily_vo_intro_${Date.now()}.mp3`;
    await fs.copyFile(introVoiceover.audioPath, path.join(publicDir, introAudioFilename));
  }

  // Copy roundup audio file
  let roundupAudioFilename = '';
  if (roundupVoiceover) {
    roundupAudioFilename = `daily_vo_roundup_${Date.now()}.mp3`;
    await fs.copyFile(roundupVoiceover.audioPath, path.join(publicDir, roundupAudioFilename));
  }

  // Copy per-segment audio files
  for (let i = 0; i < segmentVoiceovers.length; i++) {
    const audioFilename = `daily_vo_seg${i}_${Date.now()}.mp3`;
    await fs.copyFile(segmentVoiceovers[i].audioPath, path.join(publicDir, audioFilename));
    audioFiles.push(audioFilename);
  }

  // Copy overflow audio file
  let overflowAudioFilename = '';
  if (overflowVoiceover) {
    overflowAudioFilename = `daily_vo_overflow_${Date.now()}.mp3`;
    await fs.copyFile(overflowVoiceover.audioPath, path.join(publicDir, overflowAudioFilename));
  }

  // Copy outro audio file
  let outroAudioFilename = '';
  if (outroVoiceover) {
    outroAudioFilename = `daily_vo_outro_${Date.now()}.mp3`;
    await fs.copyFile(outroVoiceover.audioPath, path.join(publicDir, outroAudioFilename));
  }

  // Download images and videos for detailed segments only (max MAX_DETAILED)
  const detailedArticles = articles.slice(0, MAX_DETAILED);
  const segments = [];
  for (let i = 0; i < detailedArticles.length; i++) {
    const article = detailedArticles[i];
    const segment = plan.segments[i] || { headline: article.title_no || article.title_en || '', category: 'news', accentColor: '#FF7A00' };

    const SKIP_IMAGES = process.env.SKIP_IMAGES === 'true';
    // The article's stored picture may be the publisher's own photo (E24 rows): ours only
    const imageUrl = SKIP_IMAGES ? null : [article.processed_image_url, article.image_url].find((u) => u && isSafeImageUrl(u));
    let imageFilename = '';

    if (imageUrl) {
      imageFilename = `daily_img_${i}_${Date.now()}.jpg`;
      try {
        const size = await downloadImage(imageUrl, path.join(publicDir, imageFilename));
        console.log(`  📸 Article ${i + 1}: ${(size / 1024).toFixed(0)} KB`);
      } catch (e) {
        console.log(`  ⚠️ Article ${i + 1}: image download failed: ${e.message}`);
        imageFilename = '';
      }
    }

    // Download article video if available (direct_url or youtube with original_video_url)
    let videoFilename = '';
    let videoDurationSec = 0;
    const videoUrl = article.original_video_url || (article.video_type === 'direct_url' ? article.video_url : null);
    if (videoUrl) {
      videoFilename = `daily_vid_${i}_${Date.now()}.mp4`;
      try {
        const size = await downloadVideo(videoUrl, path.join(publicDir, videoFilename));
        console.log(`  🎬 Article ${i + 1}: video ${(size / 1024 / 1024).toFixed(1)} MB`);
        videoDurationSec = await getVideoDuration(path.join(publicDir, videoFilename));
        if (videoDurationSec > 0) {
          console.log(`     ⏱️ Video duration: ${videoDurationSec.toFixed(1)}s`);
        }
        // Validate: skip if too small (<50KB) or too large (>200MB)
        if (size < 50 * 1024) {
          console.log(`     ⚠️ Video too small (${size} bytes), skipping`);
          videoFilename = '';
          videoDurationSec = 0;
        } else if (size > 200 * 1024 * 1024) {
          console.log(`     ⚠️ Video too large (${(size / 1024 / 1024).toFixed(0)} MB), skipping`);
          await fs.unlink(path.join(publicDir, videoFilename)).catch(() => {});
          videoFilename = '';
          videoDurationSec = 0;
        }
      } catch (e) {
        console.log(`  ⚠️ Article ${i + 1}: video download failed: ${e.message}`);
        videoFilename = '';
      }
    }

    // Duration: voiceover-driven — each segment lasts as long as its narration
    const vo = segmentVoiceovers[i];
    const voDurationRaw = vo ? Number(vo.durationSeconds) : 0;
    const voDuration = voDurationRaw > 0 ? voDurationRaw : 10;
    let segDuration;
    if (videoFilename && videoDurationSec > 0) {
      // Video segment: use voiceover duration (not video duration!) — video plays as background, clipped to voice
      segDuration = voDuration;
      console.log(`     📐 Segment duration: ${segDuration.toFixed(1)}s (voice: ${voDuration.toFixed(1)}s, video: ${videoDurationSec.toFixed(1)}s — clipped to voice)`);
    } else {
      // Breathing tail: narration ends, the picture holds. Without it the last
      // image of a segment is cut off mid-look and the whole show feels rushed.
      const TAIL_SECONDS = 2;
      segDuration = Math.max(voDuration + TAIL_SECONDS, 8);
      console.log(`     📐 Segment ${i} duration: ${segDuration.toFixed(1)}s (voice: ${voDuration.toFixed(1)}s + ${TAIL_SECONDS}s tail)`);
    }

    // Merge Visual Director enrichments (overrides basic AI director choices)
    const vd = visualDirectives[i] || {};

    segments.push({
      headline: segment.headline || article.title_no || article.title_en || '',
      imageSrc: imageFilename,
      videoSrc: videoFilename || undefined,
      keyQuote: segment.keyQuote || '',
      category: segment.category || 'news',
      accentColor: segment.accentColor || '#FF7A00',
      durationSeconds: segDuration,
      voiceoverSrc: audioFiles[i] || '',
      subtitles: vo ? vo.subtitles : [],
      slug: article.slug_en || '',
      // Visual directives — Visual Director overrides basic AI director
      mood: vd.mood || segment.mood || 'positive',
      transition: vd.transition || segment.transition || 'fade',
      textReveal: vd.textReveal || segment.textReveal || 'default',
      statsVisualType: vd.statsVisualType || undefined,
      facts: vd.facts || undefined,
      // AI-generated image search queries for Pexels (from visual scenario)
      imageSearchQueries: segment.imageSearchQueries || [],
      // Researched facts — drives the on-screen identity bar, fact strip and quote
      factSheet: factSheets[i] || undefined,
      // Animated infographic overlays — Visual Director or basic AI director
      dataOverlays: (vd.dataOverlays && vd.dataOverlays.length > 0) ? vd.dataOverlays : [],
      // Visual Director: phrase-level visual blocks (consumed by future VisualBlock renderer)
      visualBlocks: vd.visualBlocks || [],
      // On-screen author line per picture: { local filename: credit }
      photoCredits: {},
    });
  }

  // What each story is about — headline + researched entities. Used to reject
  // stock and web photos whose own description is about something else.
  const segmentKeywords = segments.map((s) =>
    buildKeywordSet(s.headline, s.factSheet, s.imageSearchQueries || []),
  );

  // Step 3.5: Download web images found during media pre-check (from daily-video-bot)
  // IMPORTANT: Remotion <Img> in headless Chrome can't reliably load external HTTP URLs.
  // All images must be downloaded to publicDir as local files before render.
  const webImagesPerSegment = plan.webImagesPerSegment || [];
  for (let i = 0; i < segments.length; i++) {
    const wImages = (webImagesPerSegment[i] || []).filter(u => u && isSafeImageUrl(u));
    if (wImages.length > 0 && !segments[i].videoSrc) {
      const downloadedWebImages = [];
      for (let j = 0; j < wImages.length; j++) {
        const filename = `daily_web_${i}_${j}_${Date.now()}.jpg`;
        try {
          await downloadImage(wImages[j], path.join(publicDir, filename));
          downloadedWebImages.push(filename);
        } catch (e) {
          // Skip failed downloads silently
        }
      }
      if (downloadedWebImages.length > 0) {
        segments[i].alternateImages = downloadedWebImages;
        segments[i].imageCycleDuration = Math.max(3, Math.round(Number(segments[i].durationSeconds) / (downloadedWebImages.length + 1)));
        console.log(`  🌐 Segment ${i}: ${downloadedWebImages.length}/${wImages.length} web images downloaded`);
      }
    }
  }

  // Step 4a: Scrape real images from original articles (much more relevant than stock)
  console.log('\n🌐 Step 3a: Scraping images from original articles...');
  try {
    const scrapeArticles = detailedArticles.map((a, idx) => ({
      sourceLink: a.original_url || a.source_link || (a.source_links || []).find(l => l && !l.includes('t.me/')) || '',
      subjects: [
        ...((plan.entitiesPerSegment || [])[idx]?.companies || []),
        ...(factSheets[idx]?.who || []).map((w) => w.name),
      ].filter(Boolean),
      existingImages: (a.images || []).filter(Boolean),
    }));
    const scrapedMedia = await scrapeAllArticleImages(scrapeArticles, publicDir);

    for (let i = 0; i < segments.length; i++) {
      if (segments[i].videoSrc) continue;
      const scraped = scrapedMedia[i];
      const existing = segments[i].alternateImages || [];
      if (scraped && scraped.images.length > 0) {
        segments[i].alternateImages = [...new Set([...scraped.images, ...existing])].slice(0, 8);
        Object.assign(segments[i].photoCredits, scraped.credits);
        console.log(`  📸 Segment ${i}: ${scraped.images.length} scraped + ${existing.length} web = ${segments[i].alternateImages.length} total`);
        segments[i].imageCycleDuration = Math.max(3, Math.round(Number(segments[i].durationSeconds) / (segments[i].alternateImages.length + 1)));
      }
    }
  } catch (e) {
    console.log(`⚠️ Article scraping failed, continuing: ${e.message}`);
  }

  // Step 4a-2: Free photos of the people and companies in the story (Wikimedia Commons)
  console.log('\n🏛️ Step 3a-2: Wikimedia Commons photos...');
  const photoPages = {}; // filename → Commons page, for the licence list in the description
  try {
    const commons = await downloadCommonsPhotos(
      segments.map((s, i) => (s.videoSrc ? {} : (plan.entitiesPerSegment || [])[i] || {})),
      publicDir,
    );
    for (let i = 0; i < segments.length; i++) {
      const found = commons[i] || [];
      if (found.length === 0) continue;
      segments[i].alternateImages = [...(segments[i].alternateImages || []), ...found.map((f) => f.file)];
      for (const f of found) {
        segments[i].photoCredits[f.file] = f.credit;
        photoPages[f.file] = f.page;
      }
    }
  } catch (e) {
    console.log(`⚠️ Commons photos failed, continuing: ${e.message}`);
  }

  // Pexels stock media re-enabled (visual upgrade iteration 1):
  // b-roll videos + fill photos are fetched AFTER per-phrase images (Step 3a-5 below),
  // so block assignment can see which blocks already have contextual photos.

  // Step 4a-3: Deduplicate images per segment
  // Problem: same photo from DB, Google Search, and article scraping creates duplicates.
  // Detect duplicates by comparing file sizes (same image = same size ±5%).
  console.log('\n🔍 Step 3a-3: Deduplicating images per segment...');
  for (let i = 0; i < segments.length; i++) {
    if (!segments[i].alternateImages || segments[i].alternateImages.length < 2) continue;
    const allImgs = segments[i].alternateImages;
    const mainImg = segments[i].imageSrc;
    const seen = new Map(); // filesize -> first filename
    const unique = [];

    // Get main image size for comparison
    let mainSize = 0;
    if (mainImg) {
      try { mainSize = (await fs.stat(path.join(publicDir, mainImg))).size; } catch {}
    }

    for (const img of allImgs) {
      try {
        const imgPath = path.join(publicDir, img);
        const stat = await fs.stat(imgPath);
        const size = stat.size;

        // Skip if too similar to main image (±10%)
        if (mainSize > 0 && Math.abs(size - mainSize) / mainSize < 0.1) {
          continue;
        }

        // Skip if too similar to an already-seen image (±5%)
        let isDuplicate = false;
        for (const [seenSize] of seen) {
          if (Math.abs(size - seenSize) / seenSize < 0.05) {
            isDuplicate = true;
            break;
          }
        }

        if (!isDuplicate) {
          seen.set(size, img);
          unique.push(img);
        }
      } catch {
        unique.push(img); // keep if can't check
      }
    }

    const removed = allImgs.length - unique.length;
    if (removed > 0) {
      segments[i].alternateImages = unique;
      segments[i].imageCycleDuration = Math.max(3, Math.round(Number(segments[i].durationSeconds) / (unique.length + 1)));
      console.log(`  🔍 Segment ${i}: ${removed} duplicates removed, ${unique.length} unique images`);
    }
  }

  // Step 4a-4: Download per-phrase images (from Visual Director imageSearchQuery)
  console.log('\n📸 Step 3a-4: Downloading per-phrase images...');
  for (let i = 0; i < segments.length; i++) {
    const blocks = visualDirectives[i]?.visualBlocks || [];
    let downloaded = 0;
    for (let j = 0; j < blocks.length; j++) {
      const imgUrl = blocks[j].phraseImageUrl;
      if (!imgUrl) continue;
      const filename = `daily_phrase_${i}_${j}_${Date.now()}.jpg`;
      try {
        await downloadImage(imgUrl, path.join(publicDir, filename));
        blocks[j].phraseImageSrc = filename;
        if (blocks[j].phraseImageCredit) segments[i].photoCredits[filename] = blocks[j].phraseImageCredit;
        downloaded++;
      } catch {
        // Skip failed downloads
      }
    }
    if (downloaded > 0) {
      console.log(`  📸 Seg ${i + 1}: ${downloaded} phrase images downloaded`);
      // Update segment's visualBlocks with the downloaded image filenames
      if (segments[i].visualBlocks) {
        for (let j = 0; j < segments[i].visualBlocks.length; j++) {
          if (blocks[j]?.phraseImageSrc) {
            segments[i].visualBlocks[j].phraseImageSrc = blocks[j].phraseImageSrc;
          }
        }
      }
    }
  }

  // Step 4a-5: Pexels stock media — b-roll videos woven into visual blocks + fill photos
  console.log('\n🎞️ Step 3a-5: Pexels b-roll videos + fill photos...');
  try {
    const pexelsInput = segments.map((s) => ({
      headline: s.headline,
      category: s.category,
      imageSearchQueries: s.imageSearchQueries || [],
    }));
    const pexelsMedia = await downloadPexelsMedia(pexelsInput, publicDir, {
      isRelevant: (segIndex, description) =>
        describesSameTopic(description, segmentKeywords[segIndex] || new Set()),
    });

    for (let i = 0; i < segments.length; i++) {
      if (segments[i].videoSrc) continue; // segment already has the article's own video
      const media = pexelsMedia[i];
      if (!media) continue;

      // Fill photos: top up cycling variety to ~5 images per segment
      const existing = segments[i].alternateImages || [];
      if (existing.length < 5 && media.images.length > 0) {
        segments[i].alternateImages = [...new Set([...existing, ...media.images])].slice(0, 8);
        segments[i].imageCycleDuration = Math.max(
          3,
          Math.round(Number(segments[i].durationSeconds) / (segments[i].alternateImages.length + 1)),
        );
        Object.assign(segments[i].photoCredits, media.credits);
        console.log(`  🖼️ Segment ${i}: +${segments[i].alternateImages.length - existing.length} Pexels fill photos`);
      }

      // B-roll videos → assign to visual blocks (moving background instead of static photo)
      if (media.videos.length > 0 && segments[i].visualBlocks && segments[i].visualBlocks.length > 0) {
        const meta = (media.videosMeta && media.videosMeta.length > 0)
          ? media.videosMeta
          : media.videos.map((f) => ({ filename: f, duration: 5 }));
        const assigned = assignBRollToBlocks(segments[i].visualBlocks, meta);
        console.log(`  🎬 Segment ${i}: ${media.videos.length} b-roll clips → ${assigned} blocks`);
      }
    }
  } catch (e) {
    console.log(`⚠️ Pexels media failed, continuing: ${e.message}`);
  }

  // Step 4a-6: FLUX cinematic frames — unified visual style for sparse segments
  console.log('\n🎨 Step 3a-6: FLUX cinematic frames...');
  try {
    await generateFluxCinematicFrames(segments, publicDir);
  } catch (e) {
    console.log(`⚠️ FLUX frames failed, continuing: ${e.message}`);
  }

  // A story without our own picture opens with its first permitted photo
  for (const seg of segments) {
    if (!seg.imageSrc && !seg.videoSrc && seg.alternateImages?.length) {
      seg.imageSrc = seg.alternateImages[0];
      seg.alternateImages = seg.alternateImages.slice(1);
    }
    // Keep credits only for pictures that can appear on screen
    const used = new Set([seg.imageSrc, ...(seg.alternateImages || []), ...(seg.visualBlocks || []).map((b) => b.phraseImageSrc)]);
    seg.photoCredits = Object.fromEntries(Object.entries(seg.photoCredits).filter(([f]) => used.has(f)));
  }

  // Step 4b: Generate avatar clips (if enabled)
  let avatarResult = { introAvatarSrc: null, outroAvatarSrc: null, segmentAvatarSrcs: [] };
  if (process.env.ENABLE_AVATAR === 'true') {
    console.log('\n🧑 Step 3b: Generating avatar clips...');
    try {
      avatarResult = await generateAllAvatarClips({
        introAudioPath: introVoiceover?.audioPath || null,
        outroAudioPath: outroVoiceover?.audioPath || null,
        segmentAudios: segmentVoiceovers.map(vo => ({ audioPath: vo.audioPath })),
        publicDir,
      });

      // Attach avatar sources to segments
      for (let i = 0; i < segments.length; i++) {
        if (avatarResult.segmentAvatarSrcs[i]) {
          segments[i].avatarSrc = avatarResult.segmentAvatarSrcs[i];
        }
      }
    } catch (e) {
      console.log(`⚠️ Avatar generation failed, continuing without: ${e.message}`);
    }
  }

  // Calculate total duration from actual segment durations
  // Dynamic intro/outro duration based on TTS (minimum 4s)
  // No upper cap — the intro Sequence/Audio duration must never be shorter than
  // the actual voiceover, or Remotion hard-truncates the audio mid-word.
  const introDuration = introVoiceover ? Math.max(Number(introVoiceover.durationSeconds), 4) : 5;
  const roundupDuration = roundupVoiceover ? Math.max(Number(roundupVoiceover.durationSeconds), 5) : 0;
  const outroDuration = outroVoiceover ? Math.max(Number(outroVoiceover.durationSeconds), 4) : 4;
  const overflowDuration = overflowVoiceover ? Math.max(Number(overflowVoiceover.durationSeconds), 4) : 0;
  const dividerDuration = 1.5; // was 3.5 s of black (owner, 2026-10-05)
  const segmentsTotalDuration = segments.reduce((sum, s) => sum + Number(s.durationSeconds), 0);
  const dividersTotalDuration = segments.length * dividerDuration;
  const totalDuration = introDuration + roundupDuration + dividersTotalDuration + segmentsTotalDuration + overflowDuration + outroDuration;

  const voiceoverTotalDuration = segmentVoiceovers.reduce((sum, vo) => sum + (Number(vo.durationSeconds) || 0), 0);
  console.log(`\n⏱️ Total duration: ${totalDuration}s`);
  console.log(`   Intro: ${introDuration}s${roundupDuration ? `, Roundup: ${roundupDuration}s` : ''}, Segments: ${segmentsTotalDuration}s, Dividers: ${dividersTotalDuration}s${overflowDuration ? `, Overflow: ${overflowDuration}s` : ''}, Outro: ${outroDuration}s`);
  console.log(`   Voiceover total: ${voiceoverTotalDuration.toFixed(1)}s (${segmentVoiceovers.length} clips)`);
  if (plan.hasOverflow) console.log(`   📋 ${plan.overflowCount} overflow articles (mentioned in roundup, linked in description)`);

  // Build roundup headlines for Remotion props
  const roundupHeadlines = articles.map((a, i) => ({
    text: a.title_no || a.title_en || '',
    category: (plan.segments[i] || {}).category || 'news',
  }));

  // Calculate YouTube chapter timecodes
  const timecodes = [];
  let cumTime = 0;
  timecodes.push({ time: 0, label: 'Intro' });
  cumTime += introDuration;
  if (roundupDuration > 0) {
    timecodes.push({ time: Math.round(cumTime), label: 'Dagens overskrifter' });
    cumTime += roundupDuration;
  }
  for (let i = 0; i < segments.length; i++) {
    cumTime += dividerDuration;
    timecodes.push({ time: Math.round(cumTime), label: segments[i].headline });
    cumTime += segments[i].durationSeconds;
  }
  if (overflowDuration > 0) {
    timecodes.push({ time: Math.round(cumTime), label: 'Flere nyheter' });
    cumTime += overflowDuration;
  }
  timecodes.push({ time: Math.round(cumTime), label: 'Outro' });

  function formatTimestamp(seconds) {
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}:${s.toString().padStart(2, '0')}`;
  }

  console.log(`📑 Timecodes: ${timecodes.map(tc => `${formatTimestamp(tc.time)} ${tc.label}`).join(' | ')}`);

  // Check for BGM and SFX files in public/
  let bgmFileExists = false;
  let sfxFileExists = false;
  try { await fs.access(path.join(publicDir, 'bgm.mp3')); bgmFileExists = true; console.log('🎵 Background music found: bgm.mp3'); } catch {}
  try { await fs.access(path.join(publicDir, 'whoosh.mp3')); sfxFileExists = true; console.log('🔊 Transition SFX found: whoosh.mp3'); } catch {}

  // Step 4c: Copy intro assets (hero images + logo) to Remotion public dir
  console.log('\n🖼️ Step 4c: Preparing intro assets...');
  const introBackgroundImages = [];
  const scriptDir = path.dirname(new URL(import.meta.url).pathname);
  const heroDir = path.join(scriptDir, '..', '..', 'public', 'images', 'hero');
  const logoPath = path.join(scriptDir, '..', '..', 'public', 'logo.png');
  const heroFiles = ['about.webp', 'services.webp', 'projects.webp', 'skills.webp', 'news.webp', 'blog.webp'];
  for (const hf of heroFiles) {
    try {
      const src = path.join(heroDir, hf);
      const dest = path.join(publicDir, `intro_${hf}`);
      await fs.copyFile(src, dest);
      introBackgroundImages.push(`intro_${hf}`);
    } catch { /* skip missing */ }
  }
  let introProfileImageSrc = null;
  try {
    const dest = path.join(publicDir, 'intro_logo.png');
    await fs.copyFile(logoPath, dest);
    introProfileImageSrc = 'intro_logo.png';
  } catch { /* skip if missing */ }
  console.log(`  📸 ${introBackgroundImages.length} bg images, profile: ${introProfileImageSrc ? 'yes' : 'no'}`);

  // Debug: log what Remotion will receive for each segment
  for (let i = 0; i < segments.length; i++) {
    const s = segments[i];
    const altCount = s.alternateImages ? s.alternateImages.length : 0;
    const altSample = s.alternateImages ? s.alternateImages.slice(0, 2).join(', ') : 'none';
    console.log(`  📋 Segment ${i}: imageSrc="${s.imageSrc || 'EMPTY'}" | alternateImages=${altCount} [${altSample}] | cycleDuration=${s.imageCycleDuration || 'N/A'}s`);
  }

  // Step 5: Render with Remotion
  console.log('\n🎬 Step 4: Rendering with Remotion...');
  const outputPath = path.join(os.tmpdir(), `daily_show_${Date.now()}.mp4`);

  const props = JSON.stringify({
    date: displayDate,
    showTitle: plan.showTitle || 'Daglig Nyhetsoppdatering',
    language: LANGUAGE,
    segments,
    voiceoverSrc: '',
    subtitles: [],
    totalDurationSeconds: totalDuration,
    introDurationSeconds: introDuration,
    outroDurationSeconds: outroDuration,
    dividerDurationSeconds: dividerDuration,
    coldOpen: coldOpenTimes(introVoiceover, introGreeting, introDuration),
    accentColor: '#FF7A00',
    introVoiceoverSrc: introAudioFilename || undefined,
    outroVoiceoverSrc: outroAudioFilename || undefined,
    // Roundup (cold open with all headlines)
    roundupHeadlines: roundupDuration > 0 ? roundupHeadlines : undefined,
    roundupVoiceoverSrc: roundupAudioFilename || undefined,
    roundupDurationSeconds: roundupDuration,
    // Overflow CTA
    overflowCount: plan.overflowCount || 0,
    overflowVoiceoverSrc: overflowAudioFilename || undefined,
    overflowDurationSeconds: overflowDuration,
    // Background music + SFX
    bgmSrc: bgmFileExists ? 'bgm.mp3' : undefined,
    bgmVolume: 0.3,
    bgmDuckVolume: 0.1,
    transitionSfxSrc: sfxFileExists ? 'whoosh.mp3' : undefined,
    // Avatar overlay
    introAvatarSrc: avatarResult.introAvatarSrc || undefined,
    outroAvatarSrc: avatarResult.outroAvatarSrc || undefined,
    // Intro background images + profile
    introBackgroundImages: introBackgroundImages.length > 0 ? introBackgroundImages : undefined,
    introProfileImageSrc: introProfileImageSrc || undefined,
  });

  const propsFile = path.join(os.tmpdir(), `daily_props_${Date.now()}.json`);
  await fs.writeFile(propsFile, props);

  const compositionId = FORMAT === 'horizontal' ? 'DailyNewsShowHorizontal' : 'DailyNewsShowVertical';
  console.log(`📐 Composition: ${compositionId}`);

  const cmd = `npx remotion render ${compositionId} ${outputPath} --props=${propsFile} --log=warn`;
  console.log(`🖥️ Running: ${cmd}`);
  execSync(cmd, { cwd: remotionProjectDir, stdio: 'inherit', timeout: 1800_000 }); // 30 min timeout

  const outputStats = await fs.stat(outputPath);
  console.log(`✅ Rendered: ${(outputStats.size / 1024 / 1024).toFixed(2)} MB`);

  // Step 5b: Generate AI clickbait title + description (before thumbnail, since thumbnail uses title)
  console.log('\n🎯 Step 4b: Generating AI title & description...');
  let title, description, ytTags;
  try {
    const meta = await generateClickbaitMeta(articles, dateStr, {
      segment_scripts: plan.segmentScripts?.map?.((s, i) => ({ scriptNo: s })) || [],
      article_headlines: articles.map(a => ({
        title: a.title_no || a.title_en || '',
        tags: a.tags || [],
      })),
    });
    title = meta.title;
    description = meta.description;
    ytTags = meta.tags;
    console.log(`✅ AI title: ${title}`);
  } catch (e) {
    console.log(`⚠️ Clickbait generation failed: ${e.message}, using default`);
    title = `Daglig Nyhetsoppdatering — ${displayDate}`;
    ytTags = ['nyheter', 'norge', 'daglig oppdatering', 'tech', 'vitalii.no'];

    const overflowArticles = articles.slice(MAX_DETAILED);
    const overflowLinks = overflowArticles.length > 0
      ? [
          '',
          `Andre nyheter i dag (${overflowArticles.length}):`,
          ...overflowArticles.map((a, i) => {
            const t = a.title_no || a.title_en || '';
            const url = a.slug_en ? `https://vitalii.no/news/${a.slug_en}` : '';
            return url ? `• ${t} — ${url}` : `• ${t}`;
          }),
        ]
      : [];

    description = [
      `Daglig nyhetssammendrag fra vitalii.no — ${displayDate}`,
      '',
      ...timecodes.map(tc => `${formatTimestamp(tc.time)} ${tc.label}`),
      '',
      `${segments.length} saker dekket i detalj:`,
      ...segments.map((s, i) => {
        const url = s.slug ? `https://vitalii.no/news/${s.slug}` : '';
        return url ? `${i + 1}. ${s.headline} — ${url}` : `${i + 1}. ${s.headline}`;
      }),
      ...overflowLinks,
      '',
      'Abonner for daglige oppdateringer!',
      'https://vitalii.no',
      '',
      '#nyheter #norge #teknologi #dagligoppdatering',
    ].join('\n');
  }

  // Photo authors in the description: free licences ask for a name and a link
  const creditLines = [...new Set(segments.flatMap((seg) =>
    Object.entries(seg.photoCredits).map(([f, c]) => (photoPages[f] ? `${c}: ${photoPages[f]}` : c))))];
  if (creditLines.length > 0) {
    console.log(`📷 Photo credits:\n${creditLines.join('\n')}`);
    const block = `\n\nBilder:\n${creditLines.join('\n')}`.replace(/[<>]/g, '').slice(0, 2000);
    description = `${(description || '').slice(0, 4900 - block.length)}${block}`;
  }

  // Step 5c: Upload to YouTube (thumbnail is handled separately via Telegram approval)
  let result = { videoId: null, url: null };
  if (process.env.SKIP_YOUTUBE === 'true') {
    console.log('\n⏭️ Step 5: YouTube upload SKIPPED (SKIP_YOUTUBE=true)');
  } else {
    console.log('\n📤 Step 5: Uploading to YouTube...');
    try {
      result = await uploadToYouTube(outputPath, title, description, ytTags);
      // Record the upload at once: the VPS watchdog re-dispatches a failed render
      // only while youtube_video_id is empty, so a later crash cannot cause a duplicate.
      if (result.videoId) {
        const { error: ytSaveErr } = await supabase
          .from('daily_video_drafts')
          .update({ youtube_video_id: result.videoId, youtube_url: result.watchUrl })
          .eq('target_date', dateStr);
        if (ytSaveErr) console.log(`⚠️ Could not save YouTube id on the draft: ${ytSaveErr.message}`);
      }
    } catch (ytErr) {
      console.log(`⚠️ YouTube upload failed: ${ytErr.message}`);
      console.log('   Video was rendered successfully but could not be uploaded.');
      console.log('   This may be a temporary quota/rate limit — retry later.');
    }
  }

  // Step 5d: Generate single AI thumbnail and set it automatically
  if (result.videoId && process.env.GOOGLE_API_KEY) {
    console.log('\n🖼️ Step 5d: Generating AI thumbnail...');
    try {
      const thumbnailPath = await generateAIThumbnail(articles, title, dateStr);
      if (thumbnailPath) {
        const { createReadStream } = await import('fs');
        await youtube.thumbnails.set({
          videoId: result.videoId,
          media: { mimeType: 'image/png', body: createReadStream(thumbnailPath) },
        });
        console.log('✅ Thumbnail set on YouTube');
        await fs.unlink(thumbnailPath).catch(() => {});
      }
    } catch (e) {
      console.log(`⚠️ Thumbnail generation/upload failed: ${e.message}`);
    }
  }

  // A SKIP_YOUTUBE run is a preview (e.g. comparing a re-render with the published
  // video): it must not replace the social copy nor touch the draft's state.
  const previewOnly = process.env.SKIP_YOUTUBE === 'true';

  // Step 5e: Social copy of the final mp4 to R2 for native social video posts
  if (previewOnly) {
    console.log('⏭️ Step 5e: R2 digest copy SKIPPED (preview run)');
  } else {
    try {
      await uploadDigestToR2(outputPath, dateStr);
    } catch (r2Err) {
      console.log(`⚠️ R2 digest upload failed (non-fatal): ${r2Err.message}`);
    }
  }

  // Copy video to workspace for artifact upload if YouTube failed
  if (!result.videoId) {
    const artifactPath = path.join(process.cwd(), `daily-video-${dateStr}.mp4`);
    try {
      await fs.copyFile(outputPath, artifactPath);
      console.log(`📦 Video saved for artifact: ${artifactPath}`);
      // Write path for subsequent workflow steps
      const ghOutput = process.env.GITHUB_OUTPUT;
      if (ghOutput) {
        const outputFs = await import('fs');
        outputFs.appendFileSync(ghOutput, `video_path=${artifactPath}\n`);
        outputFs.appendFileSync(ghOutput, `video_filename=daily-video-${dateStr}.mp4\n`);
      }
    } catch (copyErr) {
      console.warn(`⚠️ Failed to copy video for artifact: ${copyErr.message}`);
    }
  }

  // Cleanup
  console.log('\n🧹 Cleaning up...');
  await fs.unlink(propsFile).catch(() => {});
  await fs.unlink(outputPath).catch(() => {});
  // thumbnailPath removed — thumbnails now handled via Telegram bot approval
  for (const seg of segments) {
    if (seg.imageSrc) {
      await fs.unlink(path.join(publicDir, seg.imageSrc)).catch(() => {});
    }
    if (seg.videoSrc) {
      await fs.unlink(path.join(publicDir, seg.videoSrc)).catch(() => {});
    }
    if (seg.voiceoverSrc) {
      await fs.unlink(path.join(publicDir, seg.voiceoverSrc)).catch(() => {});
    }
  }
  if (introAudioFilename) {
    await fs.unlink(path.join(publicDir, introAudioFilename)).catch(() => {});
  }
  if (roundupAudioFilename) {
    await fs.unlink(path.join(publicDir, roundupAudioFilename)).catch(() => {});
  }
  if (overflowAudioFilename) {
    await fs.unlink(path.join(publicDir, overflowAudioFilename)).catch(() => {});
  }
  if (outroAudioFilename) {
    await fs.unlink(path.join(publicDir, outroAudioFilename)).catch(() => {});
  }
  for (const vo of [...segmentVoiceovers, introVoiceover, roundupVoiceover, overflowVoiceover, outroVoiceover].filter(Boolean)) {
    await fs.unlink(vo.audioPath).catch(() => {});
  }
  // Clean up avatar files
  for (const avatarFile of [avatarResult.introAvatarSrc, avatarResult.outroAvatarSrc, ...avatarResult.segmentAvatarSrcs].filter(Boolean)) {
    await fs.unlink(path.join(publicDir, avatarFile)).catch(() => {});
  }

  // Close the draft through the bot for EVERY run, not only repository_dispatch
  // ones: notify_complete flips daily_video_drafts to 'completed' by target_date,
  // and the LinkedIn digest task only posts drafts that are 'completed' with a
  // youtube_url. Manual workflow_dispatch renders (no DRAFT_ID) used to skip this,
  // so 2026-09-04 was rendered to YouTube but stayed 'rendering' and never posted.
  // Direct Telegram is the fallback when the bot cannot be reached.
  if (previewOnly) {
    console.log('⏭️ Draft left untouched (preview run) — video is in the workflow artifact');
  } else {
    const botNotified = await notifyBotComplete(dateStr, result.watchUrl);
    if (!botNotified) {
      await notifyTelegramDirect(dateStr, result.watchUrl);
    }
  }

  console.log(`\n🎉 Daily compilation complete!`);
  console.log(`📺 ${result.watchUrl}`);
}

main().catch((error) => {
  console.error('💥 Fatal error:', error);
  process.exit(1);
});
