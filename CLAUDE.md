# CLAUDE.md - Project Documentation

---

## 🟢 START OF EVERY SESSION — REPORT, DO NOT ASK (owner rule, 2026-09-06)

**Applies to this project folder only.** Supersedes the 2026-08-23 rule "ask
«продовжуємо батч?» first". Since 2026-09-05 the clips are made WITHOUT a session:
`feature-factory.timer` on the VPS runs `/root/feature-demos/factory.py` every night at
01:00 CEST, picks 3 features, writes and measures the voice, renders on the GitHub
runner, uploads to R2 and queues YouTube (log: `/root/feature-demos/factory.log`).
Asking the owner to start a manual batch is therefore noise — the owner said so on
2026-09-06.

What the FIRST message of a session does instead — one line, no question:

> Завод уночі: p58, p59, p61 ✅ (або: ❌ впав на хвилі B). Запас яскравих кліпів: **R** фіч ≈ **R/2** днів.

- Read last night's result from the tail of `factory.log` over SSH; the counts come from
  the command below.
- Start a manual batch ONLY if the factory failed two nights in a row or the runway is
  under 4 AND the owner explicitly says "так, роби батч". Otherwise do nothing about it —
  no prep, no counting beyond that one line, no subagents. This is a token-saving order.

Pull the numbers live (never from memory) with one command:

```bash
ssh -i ~/.ssh/contabo_vps root@173.249.31.179 "docker exec portfolio-db psql -U postgres -t -A -F'|' \
 -c \"SELECT coalesce(demo_style,'(no clip)'), count(*) FROM features GROUP BY 1 ORDER BY 2 DESC;\" \
 -c \"SELECT 'runway_features', count(*) FROM features WHERE demo_style='bright' AND bright_posted_at IS NULL AND status='published';\""
```

Lux-done = `count(*) WHERE demo_style = 'bright'`. Remaining = everything `dark`
plus everything with no clip. **Runway** = bright features not yet posted; the
publisher ships **2 a day**, so runway/2 = days of material left. The factory adds 3 a
night, so the runway grows by ~1/day on its own; `publish-watchdog.timer` alarms in
Telegram when it drops under 6.

Retired formulas, do not resurrect: "count the queue rows + j26" (was already off
by one), and reading the runway out of `feature_video_repost_queue` — since
2026-08-26 the publisher draws from the whole `features` table and the queue only
orders what is left in it.

**How to actually do the work by hand (fallback when the factory is down) — read these first:**

| Need | File |
|---|---|
| Canonical rules (styles, Story cut, SEO, budgets) | `docs/feature-demos-pipeline.md` |
| Ready-made subagent prompt for a batch | `scripts/remotion-video/out/lux-batch-instructions.md` |
| Art-direction log (which staging is already used) | `scripts/remotion-video/out/lux-archetypes.md` |
| LIVE clip reference (real product in the window, 2026-09-06) | `.../feature-demos/FeatureTraceabilityScannerLive.tsx` + `shots/p61.json` + `live-primitives.tsx` |
| New-rules clip reference (archetype + mood + free rhythm) | `.../feature-demos/FeatureVideoFactoryV3.tsx` |
| Older bright reference (real-data mockups; its fixed 4-beat rhythm is retired) | `.../feature-demos/FeatureJobTable.tsx` |
| Story cut reference (54 s, voice-first) | `.../feature-demos/FeatureJobTableStory.tsx` |
| v2 primitives + colors | `.../feature-demos/bright-primitives.tsx`, `bright-theme.ts` |
| Per-beat voiceover generator (any feature) | `scripts/remotion-video/vo-scripts/vo-beats.py` |
| Render cell — no PC needed | `.github/workflows/feature-clip.yml` |
| Beat texts + measurements + YouTube SEO, per feature | `scripts/remotion-video/vo-scripts/feature-vo/` |

**New clips are acted episodes (owner, 2026-12-25 evening):** scenario first (`story-<id>.json`), then a
staging of one persistent world (`shots/<id>.stage.json`, `stage-kit.tsx`). Whole chain, gates, trial flags and the
pause: `docs/feature-demos-pipeline.md`, section "New clips are acted episodes". The scene kit below is for clips made before.

**Scene kit (2026-12-25, daytime).** The agent writes CONTENT only: `shots/<id>.scene.json` (what each beat shows) plus
`shots/<id>.json` (recordings). `scene-kit.tsx` owns every position, size, colour and time, and
the factory generates the composition and its `Root.tsx` entry. Before a render
`node tools/check-scene.cjs <id>` rejects text that will not fit; after it, on the GitHub runner,
`tools/audit-layout.cjs` measures the picture (text covered, cut, tiny, pale, foreign) and a
publishing render stops before R2 when it finds something. A blind viewer's `blocking` list
(covered or cut words, a foreign word, a wrong number, a glitch) keeps a clip home whatever its
score. The one brief is `scripts/remotion-video/skills/feature-motion/SKILL.md`. Clips made
before this date stay hand-placed `.tsx` files; they get the audit, not the kit.
Why: the agent
placed ~300 lines of absolute boxes per clip without seeing them, so elements covered each other.
Everything below about archetypes and hand-written compositions describes the older clips.

**UI beats play the REAL product (owner rule, 2026-09-06).** After comparing the drawn p61
with a version that plays recordings of the live pages inside the browser window, the owner
chose the recordings and ordered them for every clip from now on, and for the ones already
made, at the same 3-a-night rate. Mechanics: the agent writes `shots/<id>.json` (public URLs +
scroll/mouse keyframes) next to the composition, the composition stages each recording with
`LiveWindow` from `live-primitives.tsx`, and `feature-clip.yml` records the pages with
`tools/record-ui.cjs` on the runner before rendering (one screenshot per frame, no timeline
drift; nothing under `public/rec` is committed). Reference: `FeatureTraceabilityScannerLive.tsx`
+ `shots/p61.json`; brief: STEP 0c of `lux-batch-instructions.md`. The factory now picks
**2 new + 1 redo** a night (`/root/feature-demos/factory.py`); a feature counts as done in the
new style when its `shots/<id>.json` exists.

**Staging is drawn, not copied (2026-08-30).** Each clip gets an archetype (8 of them) and a
palette mood (`dawn`/`sand`/`slate`/`mint`/`violet`) from its feature id, may not repeat the
previous two clips, and picks its own 3–5 beat rhythm — see STEP 0 of the instruction sheet.
Draw them in the MAIN session and hand each subagent its pair; agents must not edit the log.

Batch recipe: pick N features → dump rows to `out/lux-batchN-data.json` → write and
measure the voiceover FIRST (below) → N subagents (`model: sonnet`, pointed at
`lux-batch-instructions.md`, one feature each, each handed its archetype + mood + beat
table) → set `durationInFrames` in `Root.tsx` yourself → commit → **render on GitHub**
→ verify the contact sheet → re-run with `upload=true`.

**RENDERING MOVED OFF THE PC (2026-09-03).** `.github/workflows/feature-clip.yml` does
the whole free half on a GitHub runner, the way `daily-news-video.yml` already did for
the news digest:

```bash
gh workflow run "Feature Clip Render" -f feature_id=p20 -f composition=FeatureX -f upload=false   # inspect
gh workflow run "Feature Clip Render" -f feature_id=p20 -f composition=FeatureX -f upload=true    # publish
gh run download <run-id> -n feature-p20 -D /tmp/x     # mp4 + contact sheet + measurement
```

It rebuilds the voice from the committed beats, **fails if it drifts >6 frames from the
committed measurement**, renders with retry, muxes without looping, refuses a silent
track, posts a per-beat contact sheet to Telegram, backs up the R2 object and writes the
new one to the same key. Run it with `upload=false` first, look at the sheet, then again
with `upload=true`. Nothing needs the PC awake.

Committed per feature, and required by the workflow:
`vo-scripts/feature-vo/beats-<id>.json` (the spoken text) and `vo-<id>.json` (the
measurement the picture was drawn against). `meta-<id>.json` is the YouTube SEO.

The PC path still works and is the fallback: `cmd.exe /c` from WSL, `--concurrency=2
--timeout 120000`, retry once on the browser-connect timeout, then `mux_synced.sh <id>`
on the VPS. Only the composition writing must happen in a session — it costs tokens and
needs the subscription.

Two steps of the old recipe are **gone**: do NOT insert into
`feature_video_repost_queue` (the publisher no longer needs a row — `demo_style`
alone makes a feature eligible), and do NOT write post texts in the batch (the
publisher writes them on the day it posts).

**Clips are VOICE-SYNCED — voice first, picture second (owner rule, 2026-08-31).**
Two rules landed the same day. First: voicing is not optional — between 26.08 and
31.08 the batch produced clips only and every post went out mute. Second, after
the first three were voiced by looping a 15 s clip under a 25 s narration: **no
loops.** The owner watched the picture repeat while the voice said something new
and called it what it is — the viewer hears one thing and watches another.

So the order is reversed. Reference: `FeatureInstagramPublishing.tsx` (p15, the
first synced clip) + `vo-scripts/p15-beats.py`.

1. **Write the VO as 4–6 beats**, one sentence-group each, ~70 words total.
   Human problem first, one plain analogy, exactly one tech name, ends on the
   number. Short sentences — it is heard, not read.
2. **Generate and measure each beat separately** (`p15-beats.py`): one mp3 per
   beat, `ffprobe` each, then assemble the full track with 0.5 s lead, 0.3 s
   gaps, 1.5 s tail. ⚠️ Assemble with **adelay + amix**, never `concat -c copy`:
   mp3 frames are 26 ms, and the concat build measured **1.2 s short** over five
   beats — enough to walk the picture off the words by the last beat.
3. The script prints the **frame windows**. They go into the composition header
   AND into `Root.tsx` as `durationInFrames` (p15 = 907). The clip is no longer
   450 frames and no longer loop-friendly.
4. Subagents get the beat table in their prompt (STEP 0b of the instruction
   sheet) and must land each visual event inside its own window.
5. Render and mux via `gh workflow run "Feature Clip Render"` (above). By hand
   the mux is `-i silent.mp4 -i vo.mp3 -filter_complex '[1:a]apad[a]' -map 0:v
   -map '[a]' -c:v copy -c:a aac -shortest`, wrapped as `mux_synced.sh <id>` on
   the VPS. `mux_v2.sh` is for the OLD loop recipe only — never on a synced clip.
6. Verify: `volumedetect` mean ≈ −20 dB (−91 dB is digital silence), and a
   contact sheet across the beats — each frame must show what that beat says.
7. **Back up the R2 object first**, then PUT the voiced file to the SAME key
   `features/feature-<id>.mp4`. One file serves everything: the site plays it
   muted, the sound button unmutes it, LinkedIn and Facebook get the same URL.
   `demo_media_url` already points there, so no DB write is needed.
   (`story_media_url` exists only for p12–p14, voiced the old way.)
8. Write `meta-<id>.json` (full SEO template), `echo <id> >> queue.txt`, run
   `bash upload_queue.sh` in-session rather than waiting for the 07:30 UTC timer.
   It writes `youtube_video_id` back to the DB itself; that column is what makes
   the site show the sound button and the publisher add the YouTube link.

Batch size follows the publish rate: 2 posts/day = **14 clips/week** ≈ 1M Sonnet
tokens/week. Rendering far ahead of that recreates the "texts and clips sitting
for months" problem the owner killed on 2026-08-26.

Full context: `~/.claude/memory-shared/portfolio_feature_demos_pipeline.md` and the newest
`session_handoff_*.md`.

---

## Project Overview

**Vitalii Berbeha Portfolio** - Professional portfolio with blog and news section. Built on Next.js 15 with Supabase backend.

**Production URL:** https://vitalii.no
**Admin Panel:** /admin/login → /admin/dashboard

---

## Quick Start

```bash
# Development
npm install
npm run dev              # http://localhost:3000

# Production
npm run build
npm start

# Quality checks
npx tsc --noEmit        # TypeScript validation
npm run lint            # ESLint
```

---

## Tech Stack

| Layer | Technology | Version |
|-------|------------|---------|
| **Frontend** | Next.js | 15.1.0 |
| **UI** | React | 19.1.0 |
| **Language** | TypeScript | 5.9.3 |
| **Styling** | Tailwind CSS | 3.4.18 |
| **Animations** | GSAP, Framer Motion, Three.js | - |
| **Backend** | Supabase (PostgreSQL) | 2.76.1 |
| **Storage (primary)** | Cloudflare R2 (`news-images`, `daily-videos`) | - |
| **Storage (legacy)** | Supabase Storage (kept as fallback) | - |
| **Edge Functions** | Deno | - |
| **AI (text)** | Per-task routing in `azure-to-gemini-shim.ts` (`llm_route`). **RULE (owner, 2026-07-25): rewrites and translations NEVER use Gemini — it is billed on this project.** **quality** (article rewrites EN/NO/UA, RSS rewrite in `website-publish`, `backfill-translations`, `regenerate-translations`) = gpt-oss-120b → gpt-oss-20b → Groq qwen3.6-27b → NVIDIA, **no Gemini in the chain**; **bulk** (pre-moderation, dup checks, RSS scoring) = qwen3.6-27b → gpt-oss-20b → Gemini → NVIDIA; **default** (teasers, image prompts, enrichment) = gpt-oss-120b → gpt-oss-20b → Groq qwen → Gemini → NVIDIA. Each Groq model has its own pool; gpt-oss are 8k TPM / 200k TPD each. **2026-08-19: Groq decommissioned ALL Llama chat models (llama-3.3-70b-versatile, llama-3.1-8b-instant, llama-4-scout → 404); qwen/qwen3.6-27b is the only other chat model — it is a thinking model, always pass `reasoning_format: 'hidden'` and strip `<think>` blocks.** `callLLM` in `gemini-llm.ts` = Groq only (GROQ_MODEL, default qwen3.6-27b) | - |
| **Pre-moderation** | Never fails open: a post that cannot be judged is `pre_moderation_status='skipped'` and passed over (owner rule 2026-07-25). `quality_score` is stored in `news.pre_moderation_score` and enforced against `api_settings.MIN_QUALITY_SCORE` (default 6). The prompt defaults to REJECT and explicitly kills link dumps, digests and award roundups | - |
| **RSS gates** | `analyze-rss-article` applies BOTH `RSS_MIN_RELEVANCE_SCORE` (default 5, was hardcoded) and `MIN_QUALITY_SCORE` (default 6). Relevance = is it our topic; quality = does the text say anything. The RSS stream bypassed pre-moderation entirely before 2026-07-25 | - |
| **AI (images)** | Google Gemini 3 Pro Image Preview ("Nano Banana Pro") | paid model |
| **Deployment** | Netlify | - |
| **CI/CD** | GitHub Actions | - |
| **Languages** | Multilingual support | EN, NO, UA |

---

## Project Structure

```
├── app/                          # Next.js App Router
│   ├── @modal/                   # Parallel routes (intercepted modals)
│   ├── admin/                    # Admin dashboard (9 tabs)
│   ├── blog/[slug]/              # Dynamic blog pages
│   ├── news/[slug]/              # Dynamic news pages
│   ├── page.tsx                  # Home (BentoGrid)
│   ├── layout.tsx                # Root layout
│   └── sitemap.ts, robots.ts     # SEO
│
├── components/
│   ├── layout/                   # Header, Footer, Sidebar
│   ├── sections/                 # BentoGrid, NewsSection, BlogSection
│   ├── ui/                       # Reusable UI components
│   ├── admin/                    # 17 admin panel components
│   │   └── news-monitor/         # RSS monitoring system (8 files)
│   └── background/               # ParticleBackground
│
├── supabase/
│   ├── functions/                # 29 Edge Functions (Deno)
│   │   ├── _shared/              # Shared helpers
│   │   ├── telegram-scraper/     # Telegram channel scraping (MTKruto)
│   │   ├── fetch-news/           # RSS feed fetching
│   │   ├── analyze-rss-article/  # AI relevance scoring
│   │   ├── process-rss-news/     # RSS → News processing
│   │   └── ...                   # 24 more functions
│   └── migrations/               # SQL migrations
│
├── .github/workflows/            # CI/CD (11 workflows)
│   ├── deploy.yml                # Netlify deployment
│   ├── deploy-supabase.yml       # Edge Functions + migrations
│   ├── realtime-scraper.yml      # Telegram scraping (every 10 min)
│   ├── rss-monitor.yml           # RSS monitoring (scheduled)
│   └── ...                       # 7 more workflows
│
├── .agent/                       # Claude Code skills
│   └── skills/ui-ux-pro-max/     # UI/UX design intelligence toolkit
│
├── .brv/                         # ByteRover context tree
│   ├── context-tree/             # Curated project knowledge (80+ files)
│   └── sessions/                 # Query history
│
└── scripts/                      # GitHub Actions scripts
    ├── video-processor/          # Telegram → Remotion → YouTube
    │   ├── index.js              # Main processor
    │   ├── generate-script.js    # AI script generation (Azure OpenAI)
    │   └── generate-voiceover.js # TTS voiceover + timestamps (OpenAI)
    ├── remotion-video/           # Remotion project (video templates)
    │   └── src/
    │       ├── compositions/     # NewsVideo (vertical + horizontal)
    │       └── components/       # AnimatedSubtitles
    └── linkedin-video/           # LinkedIn native video
```

---

## Storage & Image Pipeline

### Where image URLs in the DB point

| URL pattern | Source | Legal status |
|-------------|--------|--------------|
| `pub-612755c33acf4a878ca21c80dcd5cbe8.r2.dev/...` | Cloudflare R2 (our copy) | ⚠️ stored copy — `news.image_url` ≈1.9k entries (telegram/), `processed_image_url` ≈55 entries (AI-generated) |
| `akamai.vgc.no/v2/images/...`, `image-www.kode24.no/...`, `images.gfx.no/...`, `static.itavisen.no/...` | External publisher CDNs | ✅ hotlink — no copy stored, defended by Svensson/BestWater/VG Bild-Kunst (CJEU) |
| `uchmop....supabase.co/storage/v1/object/public/...` | Supabase Storage | should be **0** in DB — fully migrated to R2 on 2026-05-10. If you see this in new code, the writer needs migration. |

### R2 layout (`news-images` bucket)

```
news-images/
├── telegram/<channel>/<id>.jpg   # 1940 — scraped from AI/tech Telegram channels (no Norwegian news sources)
├── blog-covers/voice-*.png       # 25 — AI-generated blog covers
├── custom/<uuid>_<ts>.jpg        # 25 — user uploads + custom edits
├── processed/<ts>_<id>.jpg       # AI-generated by process-image (Gemini 3 Pro Image)
└── (root files)                  # legacy 9 files
```

R2 public base: `https://pub-612755c33acf4a878ca21c80dcd5cbe8.r2.dev/`
CF account: `1438e8d03009209c4a82ea4c28bdb358` · bucket: `news-images` · location: EEUR

### How to upload a new image (the right way)

`process-image` Edge Function is the canonical example — it generates an image with Gemini and uploads to R2 via Cloudflare API:
```ts
PUT https://api.cloudflare.com/client/v4/accounts/{CF_ACCOUNT_ID}/r2/buckets/news-images/objects/{key}
Authorization: Bearer {CF_API_TOKEN}
Content-Type: image/jpeg
Body: <bytes>
```

Then write the public URL into the DB column:
```ts
const r2Url = `https://pub-612755c33acf4a878ca21c80dcd5cbe8.r2.dev/${key}`
```

DO NOT use `supabase.storage.from('news-images').upload()` — that writes to Supabase Storage and burns the 1 GB free quota.

---

## Core Architecture

### Database Schema

**Main Tables:**

#### `news` - News articles
- Multilingual fields: `title_en/no/ua`, `content_en/no/ua`, `slug_en/no/ua`
- Media: `image_url`, `processed_image_url`, `video_url`, `video_type`
- Moderation: `pre_moderation_status` (pending/approved/rejected)
- Social: `linkedin_post_id`, `instagram_post_id`, `facebook_post_id`
- AI: `image_generation_prompt`, `is_rewritten`

#### `blog_posts` - Blog articles
- Similar structure to news
- Additional: `author_id`, `category`, `reading_time`, `is_featured`
- `source_news_id` (FK → news, if converted from news)

#### `news_sources` - Content sources
- Fields: `name`, `url`, `rss_url`, `source_type` (rss/telegram/web)
- Scraping: `fetch_interval`, `last_fetched_at`, `is_active`

#### `ai_prompts` - AI prompt templates
- Types: `pre_moderation`, `news_rewrite`, `blog_rewrite`, `image_generation`, `image_template_*`, `social_teaser_*`
- Editable via admin panel
- Used by: pre-moderate-news, process-news, generate-image-prompt, generate-social-teasers

#### `social_media_posts` - Social media tracking
- Fields: `platform`, `post_id`, `post_url`, `language`, `status`
- Duplicate prevention: checks for existing posted/pending entries

#### `users` - Admin users
- Authentication for admin panel
- Fields: `email`, `password_hash`, `role`, `is_active`

### Supabase Edge Functions

29 Deno-based serverless functions:

**Content Scraping & Processing:**
| Function | Purpose | Trigger |
|----------|---------|---------|
| `telegram-scraper` | Telegram channel scraping (MTKruto) | Scheduled (every 10 min) |
| `fetch-news` | RSS feed fetching | Admin/Scheduled |
| `fetch-rss-preview` | RSS preview for monitoring | Admin panel |
| `analyze-rss-article` | AI relevance scoring (1-10) | After RSS fetch |
| `process-rss-news` | RSS → News with AI rewrite | Admin/Telegram bot |
| `pre-moderate-news` | AI spam/ad filtering | After scraper |
| `process-news` | AI translation to EN/NO/UA | Telegram bot |
| `process-blog-post` | News → Blog conversion | Telegram bot |

**Social Media:**
| Function | Purpose | Trigger |
|----------|---------|---------|
| `post-to-linkedin` | LinkedIn publishing (native upload) | Telegram bot |
| `post-to-instagram` | Instagram publishing | Telegram bot |
| `post-to-facebook` | Facebook publishing | Telegram bot |
| `generate-social-teasers` | Platform-specific AI content | Social publishing |

**AI & Content:**
| Function | Purpose | Trigger |
|----------|---------|---------|
| `generate-image-prompt` | AI image description generation | After moderation |
| `process-image` | Gemini AI image processing | Manual/Telegram |
| `generate-tiktok-content` | TikTok content generation | Manual |

**Telegram Bot:**
| Function | Purpose | Trigger |
|----------|---------|---------|
| `telegram-webhook` | Bot callback handling | Telegram |
| `telegram-monitor` | Bot health checks | Scheduled |
| `resend-to-bot` | Retry failed posts | Scheduled |
| `resend-stuck-posts` | Resend stuck posts | Manual |

**Comments & Communities:**
| Function | Purpose | Trigger |
|----------|---------|---------|
| `comments-bot-webhook` | Comments bot webhook | Telegram |
| `sync-comments` | Sync social media comments | Scheduled |
| `generate-comment-reply` | AI comment reply generation | Manual |
| `post-comment-reply` | Post comment reply | Manual |
| `monitor-communities` | Monitor community posts | Scheduled |

**Utilities:**
| Function | Purpose | Trigger |
|----------|---------|---------|
| `send-contact-email` | Contact form emails (Resend API) | Contact form |
| `manage-sources` | Source management | Manual |
| `find-source-link` | Find source links | Manual |
| `reprocess-videos` | Batch video reprocessing | Manual |
| `test-youtube-auth` | YouTube OAuth testing | Manual |

**Shared Helpers** (`_shared/`):
- `youtube-helpers.ts` - YouTube OAuth & upload
- `github-actions.ts` - Trigger workflows
- `facebook-helpers.ts` - Instagram/Facebook API
- `social-media-helpers.ts` - Duplicate prevention

**Deploy:**
```bash
cd supabase
supabase functions deploy <function-name> --no-verify-jwt
```

### Component Architecture

**Desktop Layout:**
- `BentoGrid` - 6-section grid with hover effects (About, Services, Projects, Skills, News, Blog)
- Hover interactions: background color change, hero text fill animation
- Section-specific animations: ProjectsCarousel (explosion grid), SkillsAnimation (particle effect)

**Mobile Layout:**
- `BentoGridMobile` - Bottom navigation app-style
- Swipe gestures for carousels
- Compact animations (typewriter, rotation, horizontal scroll)

**Modal System:**
- Next.js parallel routes (`@modal`)
- Intercepts `/blog/[slug]` and `/news/[slug]` routes
- Shows modal overlay on homepage, full page on direct navigation

**Admin Panel** (9 tabs with collapsible sidebar):

| Tab | Component | Description |
|-----|-----------|-------------|
| Overview | `DashboardOverview` | Telegram channels + RSS sources monitoring |
| Queue | `NewsQueueManager` | Pending news moderation queue |
| News | `NewsManager` | News CRUD operations |
| Blog | `BlogManager` | Blog posts management |
| Monitor | `NewsMonitorManager` | Real-time RSS feed monitoring (4 tiers) |
| Social | `SocialMediaPostsManager` | Social media posts tracking |
| Comments | `SocialMediaCommentsManager` | Social media comments management |
| Skills | `SkillsManager` | Tech skills CRUD (drag & drop) |
| Settings | 8 sub-tabs | Sources, AI Prompts, Images, API Keys, Accounts, Schedule, Automation, Debug |

**Header:** Inline stats showing `📰 Total/Published | 📖 Total/Published`

---

## Key Features

### Content Management

**Multilingual Content (EN/NO/UA):**
- TranslationContext manages language state
- 3000+ translation strings in `utils/translations.ts`
- Database: separate fields per language (`title_en`, `title_no`, `title_ua`)

**Content Workflow:**
1. Telegram scraper collects content from RSS/Telegram channels
2. AI pre-moderation filters spam (Azure OpenAI)
3. AI generates image description prompt
4. Moderator reviews in Telegram bot
5. Publish to News or Blog
6. Post to social media (LinkedIn/Instagram/Facebook)

**Video Handling:**
- Types: `youtube` (embedded), `telegram_embed` (fallback), `direct_url`
- MTKruto bypasses Telegram Bot API 20MB limit (supports up to 2GB)
- GitHub Actions workflows for heavy processing
- YouTube upload for site embeds (unlisted videos)
- **Remotion Enhancement Pipeline (March 2025):**
  - AI script generation from article text (Azure OpenAI)
  - TTS voiceover with word-level timestamps (OpenAI TTS)
  - Remotion renders final video: blurred background, voiceover, animated subtitles
  - Two templates: Vertical (1080×1920, 9:16) and Horizontal (1920×1080, 16:9)
  - Graceful fallback to raw video if any step fails
  - Toggle: `SKIP_REMOTION=true` to bypass

### Social Media Integration

**LinkedIn:**
- OAuth 2.0 UGC Post API
- Native image upload via Assets API
- Three languages support
- Duplicate prevention via `social_media_posts` table

**Instagram:**
- Facebook Graph API (Business accounts only)
- Required scopes: `instagram_basic`, `instagram_content_publish`
- IMAGE posts (native upload) or ARTICLE posts
- Video/Reels via GitHub Actions (scripts/instagram-video/)

**Facebook:**
- Similar to Instagram (shares codebase)
- Facebook Page API

**AI Social Teasers:**
- Platform-specific content generation
- Optimized for each platform's style and character limits
- Cached in database (`social_teaser_linkedin_en`, etc.)

### AI Systems

**Image Prompt Generation:**
- Two-stage system: Classifier (extracts JSON) → Template (fills placeholders)
- Categories: tech_product, marketing_campaign, ai_research, business_news, science, lifestyle
- Based on awesome-nanobanana-pro methodology
- Editable templates in admin panel

**Content Moderation:**
- Azure OpenAI pre-moderation for spam detection
- Custom prompts via `ai_prompts` table
- Status: pending → approved/rejected

**Content Rewriting:**
- AI translation to multiple languages
- Style adaptation for blog posts
- Maintains source attribution

### SEO Optimization

**Implemented:**
- JSON-LD schemas (BlogPosting, NewsArticle, BreadcrumbList)
- Open Graph metadata (full support)
- Twitter Cards
- Multilingual sitemap with alternates
- Hreflang tags
- Canonical URLs
- Semantic HTML markup
- Image optimization (next/image)

**Files:**
- `utils/seo.ts` - SEO utility functions
- `app/sitemap.ts` - Dynamic sitemap
- `app/robots.ts` - Robots.txt configuration

### Analytics

**Google Tag Manager (GTM-5XBL8L8S):**
- Centralized tracking hub
- Events: page_view, article_view, form_submit, share, language_change, section_click
- Integrations: GA4, Meta Pixel, LinkedIn Insight Tag
- Context: `TrackingContext` with auto page view tracking

---

## CI/CD Pipelines

**GitHub Actions Workflows (11 total):**

| Workflow | Trigger | Purpose |
|----------|---------|---------|
| `deploy.yml` | Push to main | Netlify deployment |
| `deploy-supabase.yml` | Changes in `supabase/**` | Edge Functions + migrations |
| `realtime-scraper.yml` | Every 10 min | Telegram channel scraping |
| `rss-monitor.yml` | Scheduled | RSS feed monitoring |
| `process-video.yml` | Every 30 min | Batch video upload to YouTube |
| `linkedin-video.yml` | Repository dispatch | LinkedIn native video upload |
| `instagram-video.yml` | Repository dispatch | Instagram Reels upload |
| `facebook-video.yml` | Repository dispatch | Facebook video upload |
| `reprocess-videos.yml` | Manual | Batch video cleanup |
| `monitor-communities.yml` | Scheduled | Community posts monitoring |
| `sync-social-comments.yml` | Scheduled | Sync social media comments |

**Netlify Configuration:**
- Auto-builds DISABLED (`stop_builds: true`)
- Deployment only via GitHub Actions
- Prevents env var issues

---

## Environment Variables

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
NEXT_PUBLIC_SITE_URL=https://vitalii.no

# Telegram (Bot API + MTProto)
TELEGRAM_BOT_TOKEN=...
TELEGRAM_CHAT_ID=...
TELEGRAM_API_ID=...
TELEGRAM_API_HASH=...

# YouTube API
YOUTUBE_CLIENT_ID=...
YOUTUBE_CLIENT_SECRET=...
YOUTUBE_REFRESH_TOKEN=...

# LinkedIn
LINKEDIN_ACCESS_TOKEN=...
LINKEDIN_PERSON_URN=urn:li:person:...

# Instagram/Facebook
FACEBOOK_PAGE_ACCESS_TOKEN=...
INSTAGRAM_ACCOUNT_ID=...
FACEBOOK_PAGE_ID=...

# Azure OpenAI
AZURE_OPENAI_ENDPOINT=https://...
AZURE_OPENAI_API_KEY=...

# Google AI (Gemini) — project 797203710515 (Generative Language API enabled)
GOOGLE_API_KEY=AIzaSy...

# Cloudflare R2 (primary image storage)
CF_API_TOKEN=cfut_...     # Object Read/Write to news-images + daily-videos
CF_ACCOUNT_ID=1438e8d03009209c4a82ea4c28bdb358

# Analytics
NEXT_PUBLIC_GTM_ID=GTM-5XBL8L8S

# Email (Contact form)
RESEND_API_KEY=re_...
ADMIN_EMAIL=berbeha@vitalii.no

# GitHub Actions
GH_PAT=ghp_... (for triggering workflows)

# OpenAI (TTS voiceover for Remotion)
OPENAI_API_KEY=sk-...
```

---

## Development Commands

```bash
# Development
npm run dev                    # Start dev server
npm run build                  # Production build
npm start                      # Start production server

# Quality checks
node node_modules/typescript/bin/tsc --noEmit   # TypeScript check
npm run lint                                      # ESLint

# Supabase
cd supabase
supabase functions deploy <name> --no-verify-jwt
supabase secrets set KEY="value"

# ByteRover (context management)
brv query "How is authentication implemented?"
brv curate "Context to store" -f path/to/file.ts   # CONTEXT before -f flag!
brv status
```

---

## Deployment

**Production (since 2026-09-26 — VPS, not Netlify):**
1. Push to `main` branch
2. GitHub Actions runs `deploy-vps.yml` → builds the Next.js standalone server → artifact `site-standalone`
3. On the VPS `vitalii-site-deploy.timer` (every 2 min) pulls it into `/opt/vitalii-site/releases/<sha>`,
   restarts `vitalii-site.service` (:3100), health-checks, rolls back on failure
4. cloudflared tunnel `b5c0ecc5` serves `vitalii.no` + `www.vitalii.no` → `localhost:3100`
5. If Edge Functions changed, `deploy-supabase.yml` runs

Why: Netlify Free blocked the whole account on 2026-09-26 (function invocations exhausted by crawler SSR).
`deploy.yml` (Netlify) is manual-only now. Details: `deploy/vps/README.md`.

**Manual Deployment:**
```bash
# Netlify
netlify deploy --prod

# Supabase Edge Functions
cd supabase
for dir in functions/*/; do
  if [ -d "$dir" ] && [ "$(basename $dir)" != "_shared" ]; then
    supabase functions deploy $(basename $dir) --no-verify-jwt
  fi
done
```

---

## Common Tasks

### Add New Edge Function
```bash
cd supabase/functions
mkdir my-function
cd my-function
# Create index.ts
supabase functions deploy my-function --no-verify-jwt
```

### Update AI Prompts
1. Go to Admin Panel → Settings → AI Prompts
2. Edit prompt text
3. Save changes
4. Next generation uses updated prompt

### Add New Social Media Platform
1. Create Edge Function: `post-to-{platform}`
2. Add helpers to `_shared/{platform}-helpers.ts`
3. Update `telegram-webhook` with callback handlers
4. Add fields to `news`/`blog_posts` tables
5. Update `social_media_posts` table support

### Debug Edge Functions
```bash
# View logs
supabase functions logs <function-name>

# Test locally
supabase functions serve <function-name>
```

---

## Important Notes

### Video Processing
- MTKruto (MTProto) bypasses Telegram Bot API 20MB limit
- GitHub Actions used for heavy video processing (LinkedIn, Instagram, YouTube)
- Remotion renders enhanced videos with AI voiceover + animated subtitles
- Fallback to raw video upload if Remotion/AI steps fail
- Fallback to Telegram embed if YouTube upload fails

### Social Media Posting
- Duplicate prevention via `social_media_posts` table (status: pending/posted/failed)
- Native image/video uploads for better quality
- Platform-specific AI-generated teasers

### AI Prompts
- All prompts editable via admin panel
- Stored in `ai_prompts` table
- Latest `updated_at` prompt used (handles multiple active prompts)

### Mobile Layout
- Different component (`BentoGridMobile`) vs desktop (`BentoGrid`)
- Bottom navigation app-style
- Touch/swipe gestures implemented
- Safe area insets for notched devices

### Supabase Integration
- Graceful degradation if credentials missing
- RLS policies for security
- Service role key for Edge Functions

### Free-tier quota model (Supabase)
Two distinct quota types — they behave differently and the difference matters:
- **Egress / Cached egress** (consumption-based) — resets monthly with billing cycle. Once restricted mid-cycle, neither reducing usage nor deleting files lifts it; only the cycle reset or Pro upgrade does.
- **Storage size** (size-based) — 1 GB on Free, NEVER auto-resets. Must reduce *actual* usage below 1 GB *before* the ~30-day grace period ends. After restriction kicks in, only Pro upgrade or successful support ticket lifts it. The May 2026 incident was triggered by 626 MB of phantom records (storage.objects metadata pointing to objects that were never actually written to S3 backend) — these counted toward quota but couldn't be migrated. Cleaned via Storage API DELETE, not direct SQL (`storage.protect_delete()` trigger blocks the latter).

---

## Known Issues / Tech Debt

### Edge Functions still writing to Supabase Storage (should write to R2)

These three were not updated in the 2026-05-10 R2 migration and continue to grow Supabase Storage:
- `telegram-scraper` — scrapes Telegram channels into `news-images/telegram/<channel>/<id>.jpg`
- `process-voice-blog` — uploads blog covers to `news-images/blog-covers/`
- `daily-video-bot` — uploads thumbnails to `daily-videos/thumbnails/`

`process-image` is the reference implementation: see `supabase/functions/process-image/index.ts:1373-1401` (`uploadProcessedImage`). Replicate that pattern in the three above.

Until fixed: a daily/weekly migration job is needed to move new files from Supabase Storage to R2 and rewrite URLs in `news.image_url` / `blog_posts.*` / `daily_*`. Otherwise Supabase Storage will eventually re-cross 1 GB and trigger the quota wall again.

### Schema landmine: `news.is_published DEFAULT true`

Original schema had `is_published BOOLEAN DEFAULT true` — a footgun: any INSERT that forgets to set it explicitly auto-publishes the row before content is rewritten/translated. All current INSERT paths set `false` explicitly so it was invisible. Migration `20260510150000_news_is_published_default.sql` flips the default to `false`. Plus: `auto-reject-news.yml` now filters by `is_published = false` (was missing the filter, paired with the `true` default to produce the May 5–8 "zombie row" incident — 372 rows ending up `is_published=true + pre_moderation_status='rejected'` and surfacing at the top of the public feed via `published_at IS NULL`).

Public-feed queries in `integrations/supabase/client.ts` now also include `.not('published_at', 'is', null)` as belt-and-braces.

### LinkedIn / Facebook / Instagram tokens

- `LINKEDIN_ACCESS_TOKEN` in `api_settings`: refreshed 2026-05-10, expires ~2026-07-09 (60-day). Generated via 3-legged OAuth — when it expires, regenerate at https://www.linkedin.com/developers/apps. PERSON_URN is `urn:li:person:8makpq4Bn_`.
- `FACEBOOK_PAGE_ACCESS_TOKEN` lives in **two places**: Supabase Edge Function Secret (live, valid) and GitHub Actions Secret (likely stale — bypass scripts in `scripts/bypass/auto-publish.mjs` use this one). When Meta posts fail silently, the GitHub Secret is the suspect.
- `scripts/bypass/auto-publish.mjs` was updated to propagate Meta API errors to `social_media_posts.error_message` (was swallowing them — see lines ~195-206 and ~335-340).

### Copyright Agent A/S (NTB) legal context

Three claims received March 2026 about images on `vitalii.no` (~12,645 NOK total). Defense: those specific 3 images are **hotlinks** from external publisher CDNs (akamai.vgc.no, image-www.kode24.no), not copies, so CJEU rulings (Svensson C-466/12, BestWater C-348/13, VG Bild-Kunst C-392/19) and Copyright Agent's own published position ("Hotlinking images without consent is still legal in Europe") apply. Defense letter draft sits in conversation history; not yet sent. The 1940 R2 `telegram/` images are from AI/tech channels (no Norwegian news sources) so NTB exposure there is low. **Don't add Norwegian news scraping that copies images** — that would create direct NTB exposure that the hotlink defense can't reach.

---

## Troubleshooting

### Edge Function Not Updating
- Check GitHub Actions logs for deployment status
- Verify function checksum changed (add version log)
- Manual deploy if needed

### Social Media Errors
**LinkedIn:**
- Token expires after 60 days → regenerate
- Check person URN format: `urn:li:person:xxxxx`

**Instagram:**
- Error #10: Missing `instagram_content_publish` scope
- Error #190: Token expired
- Must be Business account linked to Facebook Page

### Video Processing Fails
- Check MTKruto credentials (TELEGRAM_API_ID, TELEGRAM_API_HASH)
- Verify YouTube OAuth refresh token
- Check GitHub Actions secrets

### Telegram Bot Not Working
- Verify webhook URL in BotFather
- Check Edge Function logs
- Test with manual trigger

---

## Claude Code Integration

### 🤖 Agent Skills (`.agent/`)

The project includes Claude Code skills for enhanced AI assistance:

**ui-ux-pro-max** - UI/UX Design Intelligence Toolkit
- Location: `.agent/skills/ui-ux-pro-max/`
- Searchable databases: UI styles, color palettes, font pairings, charts, UX guidelines
- Stack support: React, Next.js, Vue, Svelte, Tailwind, shadcn/ui, etc.
- Trigger: `/ui-ux-pro-max` or automatic for UI tasks

```bash
# Search UI patterns
python3 .agent/skills/ui-ux-pro-max/src/ui-ux-pro-max/scripts/search.py "glassmorphism" --domain style

# Stack-specific search
python3 .agent/skills/ui-ux-pro-max/src/ui-ux-pro-max/scripts/search.py "button" --stack nextjs
```

### 📚 ByteRover Context Tree (`.brv/`)

Active memory system for project knowledge:

**Structure:**
```
.brv/
├── context-tree/           # Curated knowledge (80+ files)
│   ├── architecture/       # UI components, database, edge functions, CI/CD
│   ├── features/          # AI systems, social media, telegram workflow
│   ├── bug_fixes/         # Bug fix history with solutions
│   ├── design/            # UI standards, z-index system
│   └── agent_skills/      # Agent skills documentation
├── sessions/              # Query history
└── config.json            # Project configuration
```

**Commands:**
```bash
# Query project knowledge
brv query "How does RSS monitoring work?"
brv query "What is the admin dashboard structure?"

# Curate new knowledge (CONTEXT before --files)
brv curate "Description of what you learned" -f path/to/file.ts
brv curate "Multi-file insight" -f file1.ts -f file2.ts
```

---

## Additional Documentation

### 📁 Static Documentation (`docs/byterover-context/`)

Full project history exported for reference (44 files, ~130k chars):

- **`integrations/`** - LinkedIn, Instagram, Video processing, AI teasers
- **`features/`** - AI systems, SEO, Mobile layout, Analytics
- **`bugfixes/`** - Complete bug fix history with dates
- **`architecture/`** - Database, Edge Functions, Components, CI/CD
- **`implementation/`** - Detailed implementation guides

```bash
# Curate all static docs to ByteRover
cd docs/byterover-context && ./curate-all.sh
```

---

### External Resources

- [Next.js 15 Docs](https://nextjs.org/docs)
- [Supabase Docs](https://supabase.com/docs)
- [LinkedIn UGC API](https://learn.microsoft.com/en-us/linkedin/marketing/integrations/community-management/shares/ugc-post-api)
- [Instagram Graph API](https://developers.facebook.com/docs/instagram-api)
- [MTKruto (Telegram MTProto)](https://github.com/MTKruto/MTKruto)
- [ByteRover Docs](https://docs.byterover.dev)

---

**Last Updated:** March 7, 2025
**Maintained By:** Vitalii Berbeha (@SmmShaman)
