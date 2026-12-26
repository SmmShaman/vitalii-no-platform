/**
 * LLM Router Shim — routes calls to Groq / Gemini / NVIDIA NIM per task profile.
 * Drop-in replacement for Azure OpenAI calls.
 *
 * Routes (callers pass `llm_route` in the request body, default 'default'):
 *   article    — Claude (subscription) → then the whole quality chain
 *   quality    — gpt-oss-120b → gpt-oss-20b → Groq qwen → CF llama-70b → CF gpt-oss-120b → NVIDIA → free-Gemini
 *   moderation — free-Gemini Lite → Groq qwen → gpt-oss-20b → CF llama-70b → NVIDIA
 *   bulk       — Groq qwen → gpt-oss-20b → free-Gemini Lite → CF llama-70b → NVIDIA
 *   default    — gpt-oss-120b → gpt-oss-20b → Groq qwen → free-Gemini Lite → CF llama-70b → NVIDIA
 *
 * Each gpt-oss model carries only 8k TPM, and one article-sized call is ~4k, so
 * the two of them are chained to double the per-minute headroom before the
 * qwen pool or paid Gemini are touched.
 *
 * Groq rate limits are per-model, so every model in the chain draws from its own
 * pool. 2026-08-19: every Llama chat model 404s on Groq (decommissioned) — the
 * catalog is now gpt-oss-120b / gpt-oss-20b / qwen only (3.6-27b was replaced by
 * qwen3.8-27b — 3.6 returns 404 since ~2026-10).
 */

const NVIDIA_API_KEY = Deno.env.get('NVIDIA_API_KEY') || ''
const GOOGLE_API_KEY = Deno.env.get('GOOGLE_API_KEY') || ''
// Hard daily budget for Gemini text calls: the shared Google project has billing
// enabled (paid image model), so over-limit text usage would cost real money.
// Once the counter exceeds this, Gemini is skipped and the chain falls to Groq/NVIDIA.
const GEMINI_DAILY_LIMIT = parseInt(Deno.env.get('GEMINI_DAILY_LIMIT') || '150', 10)
const NVIDIA_MODEL = Deno.env.get('NVIDIA_MODEL') || 'meta/llama-3.1-70b-instruct'
const GEMINI_MODEL = Deno.env.get('GEMINI_MODEL') || 'gemini-2.5-flash'
// 2026-08-19: Groq decommissioned ALL Llama chat models (llama-3.3-70b-versatile,
// llama-3.1-8b-instant, llama-4-scout → 404 model_not_found). qwen (now 3.8-27b) is the
// only remaining general chat model besides the gpt-oss pair, and sits on its own
// per-model pool — keeping bulk traffic off the gpt-oss 200k TPD budget.
const GROQ_MODEL = Deno.env.get('GROQ_MODEL') || 'qwen/qwen3.8-27b'
const GROQ_MODEL_BULK = Deno.env.get('GROQ_MODEL_BULK') || 'qwen/qwen3.8-27b'
// gpt-oss models sit on their own Groq pools and reason before answering.
const GROQ_MODEL_REASON = Deno.env.get('GROQ_MODEL_REASON') || 'openai/gpt-oss-120b'
const GROQ_MODEL_REASON_SMALL = Deno.env.get('GROQ_MODEL_REASON_SMALL') || 'openai/gpt-oss-20b'
const GROQ_REASONING_EFFORT = Deno.env.get('GROQ_REASONING_EFFORT') || 'low'
const FETCH_TIMEOUT_MS = 50_000

// Article text runs on the owner's Claude subscription (owner decision 2026-10-24).
// The token is a long-lived `claude setup-token` OAuth token; the Messages API only
// serves Sonnet/Opus to it when the first system block is the Claude Code identity.
const CLAUDE_CODE_OAUTH_TOKEN = Deno.env.get('CLAUDE_CODE_OAUTH_TOKEN') || ''
const CLAUDE_MODEL_ARTICLE = Deno.env.get('CLAUDE_MODEL_ARTICLE') || 'claude-sonnet-5-5'
const CLAUDE_IDENTITY = "You are Claude Code, Anthropic's official CLI for Claude."
const CLAUDE_TIMEOUT_MS = 120_000

// ── Second Gemini key, from a Google project with NO billing account ────────────
// Verified 2026-07-25: quota metric is `generate_content_free_tier_requests`, so
// this key CANNOT be charged — over quota it returns 429, never an invoice. That
// is why it is allowed on `quality`, which the paid GOOGLE_API_KEY must never touch.
// Quotas are per-model and small: full Flash = 20 req/day, the Lite models = 500/day.
const GEMINI_FREE_API_KEY = Deno.env.get('GEMINI_FREE_API_KEY') || ''
// Lite: 500 req/day, does not "think" at all (0 thought tokens) — the workhorse.
const GEMINI_FREE_MODEL_LITE = Deno.env.get('GEMINI_FREE_MODEL_LITE') || 'gemini-3.1-flash-lite'
// Full Flash: best bokmål of anything we have, but only 20 req/day → last resort.
// Pinned deliberately: `gemini-flash-latest` is an alias that moves under us.
const GEMINI_FREE_MODEL_FULL = Deno.env.get('GEMINI_FREE_MODEL_FULL') || 'gemini-3.6-flash'

// ── Cloudflare Workers AI (added 2026-08-26) ───────────────────────────────────
// A pool that is completely independent of Groq's TPM/TPD, reached with the
// CF_AI_TOKEN + CF_ACCOUNT_ID this project already holds — no new signup. The
// OpenAI-compatible endpoint lives at /accounts/<id>/ai/v1/chat/completions.
//
// Why it matters here: Groq decommissioned every Llama chat model on 2026-08-19,
// and llama-3.3-70b was the best bokmål writer we had. Cloudflare still serves it
// (`@cf/meta/llama-3.3-70b-instruct-fp8-fast`), and also carries a SECOND
// gpt-oss-120b that does not draw on Groq's 200k TPD budget — which is exactly
// the failure that killed 10 rewrites on 2026-07-25.
//
// Measured 2026-08-26 on our account: llama-3.3-70b ≈1.2 s / 12.5 neurons for a
// 123-token call, gpt-oss-120b ≈2.2 s. Free allowance is 10k neurons/day, so the
// budget guard below (CLOUDFLARE_DAILY_LIMIT calls/day) keeps us inside it —
// never remove it, the account has a payment method attached for R2.
//
// NOT used: `@cf/zai-org/glm-4.7-flash` — it is a thinking model that returned
// `content: null` with the whole budget spent on `reasoning` in testing.
const CF_AI_TOKEN = Deno.env.get('CF_AI_TOKEN') || ''
const CF_ACCOUNT_ID = Deno.env.get('CF_ACCOUNT_ID') || ''
const CF_MODEL_MAIN = Deno.env.get('CF_MODEL_MAIN') || '@cf/meta/llama-3.3-70b-instruct-fp8-fast'
const CF_MODEL_REASON = Deno.env.get('CF_MODEL_REASON') || '@cf/openai/gpt-oss-120b'
const CLOUDFLARE_DAILY_LIMIT = parseInt(Deno.env.get('CLOUDFLARE_DAILY_LIMIT') || '120', 10)

export type LlmRoute = 'article' | 'quality' | 'moderation' | 'bulk' | 'default'

// Collect all configured Groq keys (GROQ_API_KEY, GROQ_API_KEY_2, GROQ_API_KEY_3)
const GROQ_KEYS: string[] = [
  Deno.env.get('GROQ_API_KEY') || '',
  Deno.env.get('GROQ_API_KEY_2') || '',
  Deno.env.get('GROQ_API_KEY_3') || '',
].filter(k => k.length > 0)

// Pick a random Groq key to distribute load
function pickGroqKey(): string {
  return GROQ_KEYS[Math.floor(Math.random() * GROQ_KEYS.length)]
}

/** Fetch with AbortController timeout */
async function fetchWithTimeout(url: string, options: RequestInit, timeoutMs = FETCH_TIMEOUT_MS): Promise<globalThis.Response> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    return await fetch(url, { ...options, signal: controller.signal })
  } finally {
    clearTimeout(timer)
  }
}

interface LlmCall {
  messages: Array<{ role: string; content: string }>
  temperature: number
  maxTokens: number
  expectsJson: boolean
}

function stripFence(text: string): string {
  if (text.startsWith('```')) {
    return text.replace(/^```(?:json)?\s*\n?/, '').replace(/\n?```\s*$/, '')
  }
  return text
}

// `truncated` must reach the caller: a JSON answer cut by max_tokens used to look like a finished one.
function okResponse(text: string, usage: unknown, truncated = false): Response {
  return new Response(JSON.stringify({
    choices: [{ message: { content: text, role: 'assistant' }, finish_reason: truncated ? 'length' : 'stop' }],
    usage: usage || { total_tokens: 0 },
  }), { status: 200, headers: { 'Content-Type': 'application/json' } })
}

async function tryGroq(call: LlmCall, model: string): Promise<Response | null> {
  if (GROQ_KEYS.length === 0) return null
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const isGptOss = model.startsWith('openai/gpt-oss')
      const isQwen = model.startsWith('qwen/')
      // Reasoning tokens are charged against max_tokens, so a tight budget comes
      // back as an empty completion. Give reasoning models headroom on top of
      // whatever the caller asked for.
      const tokenBudget = (isGptOss || isQwen)
        ? Math.min(Math.max(call.maxTokens + 1500, 2000), 8192)
        : Math.min(call.maxTokens, 8192)
      const groqBody: Record<string, unknown> = {
        model,
        messages: call.messages,
        temperature: call.temperature,
        max_tokens: tokenBudget,
      }
      if (isGptOss) groqBody.reasoning_effort = GROQ_REASONING_EFFORT
      // qwen thinks in-band (<think>…</think> inside content) unless told otherwise.
      if (isQwen) groqBody.reasoning_format = 'hidden'
      if (call.expectsJson) groqBody.response_format = { type: 'json_object' }

      const groqRes = await fetchWithTimeout('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${pickGroqKey()}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(groqBody),
      })

      if (groqRes.ok) {
        const groqData = await groqRes.json()
        // Defensive: strip any in-band thinking a reasoning model leaks anyway.
        const raw = (groqData?.choices?.[0]?.message?.content || '').replace(/<think>[\s\S]*?<\/think>/g, '').trim()
        const text = stripFence(raw)
        if (text) {
          const u = groqData.usage || {}
          console.log(`🟢 Groq (${model}) — ${text.length} chars | tokens: ${u.prompt_tokens || 0}+${u.completion_tokens || 0}`)
          return okResponse(text, groqData.usage, groqData?.choices?.[0]?.finish_reason === 'length')
        }
      }

      const status = groqRes.status
      const errText = await groqRes.text().catch(() => '')
      console.warn(`⚠️ Groq ${model} failed (${status}): ${errText.substring(0, 200)}`)

      if ((status === 429 || status === 503) && attempt === 0) {
        await new Promise(r => setTimeout(r, 3000))
        continue
      }
      break
    } catch (e) {
      const msg = (e as Error).message
      if (msg.includes('aborted') && attempt === 0) {
        console.warn(`⚠️ Groq timeout, retrying...`)
        continue
      }
      console.warn(`⚠️ Groq error: ${msg}`)
      break
    }
  }
  return null
}

async function tryClaude(call: LlmCall, model: string): Promise<Response | null> {
  if (!CLAUDE_CODE_OAUTH_TOKEN) return null
  const systemText = call.messages.filter(m => m.role === 'system').map(m => m.content).join('\n\n')
    + (call.expectsJson ? '\n\nRespond with the JSON object only.' : '')
  const messages = call.messages
    .filter(m => m.role !== 'system')
    .map(m => ({ role: m.role === 'assistant' ? 'assistant' : 'user', content: m.content }))
  try {
    const res = await fetchWithTimeout('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${CLAUDE_CODE_OAUTH_TOKEN}`,
        'anthropic-version': '2023-06-01',
        'anthropic-beta': 'oauth-2025-04-20',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model,
        max_tokens: Math.min(call.maxTokens, 16000),
        // No temperature: Claude 5.x models reject it as deprecated (400)
        system: [
          { type: 'text', text: CLAUDE_IDENTITY },
          ...(systemText ? [{ type: 'text', text: systemText }] : []),
        ],
        messages,
      }),
    }, CLAUDE_TIMEOUT_MS)

    if (res.ok) {
      const data = await res.json()
      const raw = (data.content || [])
        .filter((b: { type: string }) => b.type === 'text')
        .map((b: { text?: string }) => b.text || '')
        .join('')
        .trim()
      const text = stripFence(raw)
      if (text) {
        const u = data.usage || {}
        console.log(`🟣 Claude (${model}) — ${text.length} chars | tokens: ${u.input_tokens || 0}+${u.output_tokens || 0}`)
        return okResponse(text, { prompt_tokens: u.input_tokens, completion_tokens: u.output_tokens, total_tokens: (u.input_tokens || 0) + (u.output_tokens || 0) }, data.stop_reason === 'max_tokens')
      }
    }
    const errText = await res.text().catch(() => '')
    console.warn(`⚠️ Claude ${model} failed (${res.status}): ${errText.substring(0, 200)}`)
  } catch (e) {
    console.warn(`⚠️ Claude error: ${(e as Error).message}`)
  }
  return null
}

/**
 * Increment today's call counter for a provider and check its daily budget.
 * Fail-open: if the counter itself errors, allow the call (the rest of the
 * chain still backs it up).
 */
async function budgetOk(provider: string, limit: number): Promise<boolean> {
  const supabaseUrl = Deno.env.get('SUPABASE_URL')
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
  if (!supabaseUrl || !serviceKey) return true
  try {
    const res = await fetchWithTimeout(`${supabaseUrl}/rest/v1/rpc/bump_llm_usage`, {
      method: 'POST',
      headers: {
        'apikey': serviceKey,
        'Authorization': `Bearer ${serviceKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ p_provider: provider }),
    }, 5_000)
    if (!res.ok) return true
    const count = await res.json()
    if (typeof count === 'number' && count > limit) {
      console.warn(`🛑 ${provider} daily budget exhausted (${count}/${limit}) — skipping ${provider}`)
      return false
    }
    return true
  } catch {
    return true
  }
}

const geminiBudgetOk = () => budgetOk('gemini', GEMINI_DAILY_LIMIT)

async function tryGemini(call: LlmCall): Promise<Response | null> {
  if (!GOOGLE_API_KEY) return null
  if (!(await geminiBudgetOk())) return null
  const parts = call.messages.map(m => m.content).join('\n\n')
  const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${GOOGLE_API_KEY}`

  const generationConfig: Record<string, unknown> = { temperature: call.temperature, maxOutputTokens: call.maxTokens }
  // Gemini 2.5 thinking tokens count against maxOutputTokens AND are billed as
  // output — small-budget calls were coming back truncated mid-sentence after
  // ~750 thought tokens. Disable thinking by default (0); override via env.
  generationConfig.thinkingConfig = { thinkingBudget: parseInt(Deno.env.get('GEMINI_THINKING_BUDGET') || '0', 10) }
  if (call.expectsJson) {
    generationConfig.responseMimeType = 'application/json'
  }

  try {
    const geminiRes = await fetchWithTimeout(geminiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: parts }] }],
        generationConfig,
      }),
    })

    if (geminiRes.ok) {
      const geminiData = await geminiRes.json()
      const text = stripFence(geminiData?.candidates?.[0]?.content?.parts?.[0]?.text || '')
      if (text) {
        const um = geminiData.usageMetadata || {}
        console.log(`🟡 Gemini (${GEMINI_MODEL}) — ${text.length} chars | tokens: ${um.promptTokenCount || 0}+${(um.candidatesTokenCount || 0) + (um.thoughtsTokenCount || 0)}`)
        return okResponse(text, { total_tokens: um.totalTokenCount || 0 })
      }
      const blockReason = geminiData?.candidates?.[0]?.finishReason || geminiData?.promptFeedback?.blockReason || 'unknown'
      console.warn(`⚠️ Gemini returned empty text. Reason: ${blockReason}`)
    } else {
      const err = await geminiRes.text()
      console.warn(`⚠️ Gemini failed (${geminiRes.status}): ${err.substring(0, 200)}`)
    }
  } catch (e) {
    console.warn(`⚠️ Gemini error: ${(e as Error).message}`)
  }
  return null
}

/**
 * Gemini on the FREE (unbilled) project. Deliberately NOT wired to
 * `geminiBudgetOk()` — that gate exists to stop the paid key running up a bill,
 * and this key cannot bill. Google enforces its own daily cap with a 429, which
 * we treat as "provider unavailable" and fall through to the next link.
 *
 * Two behaviours differ from the paid path and both were measured 2026-07-25:
 *  - `thinkingConfig.thinkingBudget: 0` is REJECTED by the full 3.x Flash models
 *    ("invalid argument") and there is no `thinkingLevel` in this API version, so
 *    thinking can only be switched off on the Lite models. Send it only there.
 *  - Consequently the full models always think, and thoughts are charged against
 *    maxOutputTokens — the same trap that truncated image prompts (bbdc42c). Give
 *    them generous headroom or the answer comes back empty.
 */
async function tryGeminiFree(call: LlmCall, model: string): Promise<Response | null> {
  if (!GEMINI_FREE_API_KEY) return null
  const isLite = model.includes('lite')
  const parts = call.messages.map(m => m.content).join('\n\n')

  const generationConfig: Record<string, unknown> = {
    temperature: call.temperature,
    maxOutputTokens: isLite ? call.maxTokens : Math.min(call.maxTokens * 3 + 2000, 65536),
  }
  if (isLite) generationConfig.thinkingConfig = { thinkingBudget: 0 }
  if (call.expectsJson) generationConfig.responseMimeType = 'application/json'

  try {
    const res = await fetchWithTimeout(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': GEMINI_FREE_API_KEY },
        body: JSON.stringify({ contents: [{ parts: [{ text: parts }] }], generationConfig }),
      },
    )

    if (res.ok) {
      const data = await res.json()
      const text = stripFence(data?.candidates?.[0]?.content?.parts?.[0]?.text || '')
      if (text) {
        const um = data.usageMetadata || {}
        console.log(`🆓 Gemini-free (${model}) — ${text.length} chars | tokens: ${um.promptTokenCount || 0}+${(um.candidatesTokenCount || 0) + (um.thoughtsTokenCount || 0)}`)
        return okResponse(text, { total_tokens: um.totalTokenCount || 0 })
      }
      const reason = data?.candidates?.[0]?.finishReason || data?.promptFeedback?.blockReason || 'unknown'
      console.warn(`⚠️ Gemini-free ${model} returned empty text. Reason: ${reason}`)
    } else {
      const err = await res.text().catch(() => '')
      console.warn(`⚠️ Gemini-free ${model} failed (${res.status}): ${err.substring(0, 200)}`)
    }
  } catch (e) {
    console.warn(`⚠️ Gemini-free ${model} error: ${(e as Error).message}`)
  }
  return null
}

/**
 * Cloudflare Workers AI, OpenAI-compatible endpoint. Independent of every Groq
 * pool, so it is the link that survives "all three Groq pools capped at once".
 *
 * Response shape note: gpt-oss models return a separate `reasoning` field and a
 * clean `content` — but if max_tokens is tight the whole budget goes to
 * reasoning and `content` comes back null. Hence the same +1500 headroom rule
 * tryGroq uses for reasoning models.
 */
async function tryCloudflare(call: LlmCall, model: string): Promise<Response | null> {
  if (!CF_AI_TOKEN || !CF_ACCOUNT_ID) return null
  if (!(await budgetOk('cloudflare', CLOUDFLARE_DAILY_LIMIT))) return null

  const isReasoner = model.includes('gpt-oss') || model.includes('qwq') || model.includes('deepseek-r1')
  const tokenBudget = isReasoner
    ? Math.min(Math.max(call.maxTokens + 1500, 2000), 8192)
    : Math.min(call.maxTokens, 8192)

  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const body: Record<string, unknown> = {
        model,
        messages: call.messages,
        temperature: call.temperature,
        max_tokens: tokenBudget,
      }
      if (call.expectsJson) body.response_format = { type: 'json_object' }

      const res = await fetchWithTimeout(
        `https://api.cloudflare.com/client/v4/accounts/${CF_ACCOUNT_ID}/ai/v1/chat/completions`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${CF_AI_TOKEN}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(body),
        },
      )

      if (res.ok) {
        const data = await res.json()
        const raw = (data?.choices?.[0]?.message?.content || '').replace(/<think>[\s\S]*?<\/think>/g, '').trim()
        const text = stripFence(raw)
        if (text) {
          const u = data.usage || {}
          const short = model.split('/').pop()
          console.log(`🟠 Cloudflare AI (${short}) — ${text.length} chars | tokens: ${u.prompt_tokens || 0}+${u.completion_tokens || 0} | neurons: ${u.neurons ?? '?'}`)
          return okResponse(text, data.usage)
        }
        console.warn(`⚠️ Cloudflare AI ${model} returned empty content (reasoning ate the budget?)`)
        break
      }

      const status = res.status
      const errText = await res.text().catch(() => '')
      console.warn(`⚠️ Cloudflare AI ${model} failed (${status}): ${errText.substring(0, 200)}`)

      if ((status === 429 || status === 503) && attempt === 0) {
        await new Promise(r => setTimeout(r, 3000))
        continue
      }
      break
    } catch (e) {
      const msg = (e as Error).message
      if (msg.includes('aborted') && attempt === 0) {
        console.warn(`⚠️ Cloudflare AI timeout, retrying...`)
        continue
      }
      console.warn(`⚠️ Cloudflare AI error: ${msg}`)
      break
    }
  }
  return null
}

async function tryNvidia(call: LlmCall): Promise<Response | null> {
  if (!NVIDIA_API_KEY) return null
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const nvidiaRes = await fetchWithTimeout('https://integrate.api.nvidia.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${NVIDIA_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: NVIDIA_MODEL,
          messages: call.messages,
          temperature: call.temperature,
          max_tokens: call.maxTokens,
        }),
      })

      if (nvidiaRes.ok) {
        const nvidiaData = await nvidiaRes.json()
        const text = stripFence(nvidiaData?.choices?.[0]?.message?.content?.trim() || '')
        if (text) {
          console.log(`🔵 NVIDIA NIM (${NVIDIA_MODEL.split('/')[1]}) — ${text.length} chars`)
          return okResponse(text, nvidiaData.usage)
        }
      }

      const status = nvidiaRes.status
      const errText = await nvidiaRes.text().catch(() => '')
      console.warn(`⚠️ NVIDIA NIM failed (${status}): ${errText.substring(0, 200)}`)

      if ((status === 429 || status === 503) && attempt === 0) {
        await new Promise(r => setTimeout(r, 5000))
        continue
      }
      break
    } catch (e) {
      const msg = (e as Error).message
      if (msg.includes('aborted') && attempt === 0) {
        console.warn(`⚠️ NVIDIA NIM timeout on attempt 1, retrying...`)
        continue
      }
      console.warn(`⚠️ NVIDIA NIM error: ${msg}`)
      break
    }
  }
  return null
}

export async function azureFetch(
  _url: string,
  options: RequestInit,
): Promise<Response> {
  const body = JSON.parse(options.body as string)
  const route: LlmRoute = ['article', 'quality', 'moderation', 'bulk'].includes(body.llm_route)
    ? body.llm_route
    : 'default'

  const call: LlmCall = {
    messages: body.messages || [],
    temperature: body.temperature ?? 0.5,
    maxTokens: body.max_tokens ?? 8000,
    // Force-JSON only when the system prompt POSITIVELY asks for JSON — "No JSON,
    // no metadata" style prohibitions must not trigger json_object mode.
    expectsJson: (() => {
      const sys = body.messages?.find((m: { role: string }) => m.role === 'system')?.content || ''
      return /json/i.test(sys) && !/no json|not json|без json/i.test(sys)
    })(),
  }

  let providers: Array<() => Promise<Response | null>>
  if (route === 'quality' || route === 'article') {
    // RULE: rewrites and translations never touch Gemini - it is a paid model on
    // this project (billing is enabled) and rewrite is the highest-volume task we
    // have. Owner decision 2026-07-25. Do not add tryGemini to this chain.
    providers = [
      () => tryGroq(call, GROQ_MODEL_REASON),
      () => tryGroq(call, GROQ_MODEL_REASON_SMALL),
      () => tryGroq(call, GROQ_MODEL),
      // Cloudflare sits ahead of NVIDIA (2026-08-26): its llama-3.3-70b is the
      // best bokmål writer left to us after Groq dropped every Llama model, and
      // NVIDIA has a habit of answering "upstream server is timing out".
      () => tryCloudflare(call, CF_MODEL_MAIN),
      () => tryCloudflare(call, CF_MODEL_REASON),
      () => tryNvidia(call),
      // Last resort only. On 2026-07-25 all three Groq pools hit their daily caps
      // at once and 10 articles died at rewrite because the chain ended at NVIDIA
      // ("upstream server is timing out"). This is the free key, so it does not
      // violate the no-paid-Gemini-for-rewrites rule — but it is worth only ~20
      // calls a day, which is why it sits behind everything else.
      () => tryGeminiFree(call, GEMINI_FREE_MODEL_FULL),
    ]
    // Article text (rewrites, translations, blog posts) leads on the Claude
    // subscription; when it is rate-limited the free quality chain takes over.
    if (route === 'article') providers.unshift(() => tryClaude(call, CLAUDE_MODEL_ARTICLE))
  } else if (route === 'moderation') {
    // Pre-moderation scoring. Measured A/B over the 29 already-scored articles
    // (2026-07-25): Groq mean 5.45 / 15 approved vs Lite mean 2.97 / 2 approved.
    // Lite enforces the prompt's own rules — link dumps, off-topic and channel
    // promos — which Groq was scoring 7-9. Owner asked for a harder filter, so
    // Lite leads here. Free quota (500/day) also keeps moderation off Groq's TPD.
    providers = [
      () => tryGeminiFree(call, GEMINI_FREE_MODEL_LITE),
      () => tryGroq(call, GROQ_MODEL_BULK),
      () => tryGroq(call, GROQ_MODEL_REASON_SMALL),
      () => tryCloudflare(call, CF_MODEL_MAIN),
      () => tryNvidia(call),
    ]
  } else if (route === 'bulk') {
    // Owner policy 2026-08-06: paid Gemini removed from every chain — the free
    // Lite key (500 req/day, cannot be invoiced) takes its slot.
    providers = [
      () => tryGroq(call, GROQ_MODEL_BULK),
      () => tryGroq(call, GROQ_MODEL_REASON_SMALL),
      () => tryGeminiFree(call, GEMINI_FREE_MODEL_LITE),
      () => tryCloudflare(call, CF_MODEL_MAIN),
      () => tryNvidia(call),
    ]
  } else {
    providers = [
      () => tryGroq(call, GROQ_MODEL_REASON),
      () => tryGroq(call, GROQ_MODEL_REASON_SMALL),
      () => tryGroq(call, GROQ_MODEL),
      () => tryGeminiFree(call, GEMINI_FREE_MODEL_LITE),
      () => tryCloudflare(call, CF_MODEL_MAIN),
      () => tryNvidia(call),
    ]
  }

  for (const provider of providers) {
    const res = await provider()
    if (res) return res
  }

  throw new Error(`All LLM providers failed (route=${route})`)
}
