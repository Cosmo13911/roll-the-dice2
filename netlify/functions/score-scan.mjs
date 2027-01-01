const MAX_BODY_BYTES = 5_500_000
const ALLOWED_MIME = new Set(['image/jpeg', 'image/png', 'image/webp'])
const CULTURE_SYMBOLS = ['art', 'medicine', 'music', 'pottery', 'sundial', 'transport', 'weaving', 'writing']
const MULTIPLIER_TYPES = ['farmers', 'tools', 'builders', 'shamans']

const ROUND1_ZONE_META = [
    { key: 'wood', label: 'ZONE 1: WOOD (ไม้) — Count individual brown wooden resource logs/pieces. Do NOT count food.' },
    { key: 'clay', label: 'ZONE 2: CLAY (ดิน) — Count individual reddish-terracotta clay bricks/pieces. Do NOT count food.' },
    { key: 'stone', label: 'ZONE 3: STONE (หิน) — Count individual grey stone blocks/pieces. Do NOT count food.' },
    { key: 'gold', label: 'ZONE 4: GOLD (ทอง) — Count individual yellow/gold nuggets/pieces. Do NOT count food.' },
    { key: 'tools', label: 'ZONE 5: TOOLS (เครื่องมือ) — List the printed number (1, 2, 3, or 4) on EACH visible tool tile separately. Example: [4, 3, 2]. If a tile is face-down or unreadable, note it in uncertain.' },
    { key: 'workers', label: 'ZONE 6: WORKERS (คนงาน) — Count all wooden meeple/worker figures of this player.' },
    { key: 'huts', label: 'ZONE 7: HUTS / BUILDINGS (บ้าน/อาคาร) — Count all square cardboard building/hut tiles.' }
]

const ROUND1_SCHEMA = {
    type: 'OBJECT',
    properties: {
        isGamePhoto: {
            type: 'BOOLEAN',
            description: 'TRUE only if at least one zone clearly shows real Stone Age board game pieces/tokens/tiles/meeples. FALSE for unrelated photos (faces, rooms, screens, random objects, empty tables).'
        },
        rejectReason: {
            type: 'STRING',
            description: 'If isGamePhoto is false, short Thai reason explaining why it is not a Stone Age board game photo. Otherwise empty string.'
        },
        wood: { type: 'INTEGER', description: 'Count of wood pieces in ZONE 1.' },
        clay: { type: 'INTEGER', description: 'Count of clay pieces in ZONE 2.' },
        stone: { type: 'INTEGER', description: 'Count of stone pieces in ZONE 3.' },
        gold: { type: 'INTEGER', description: 'Count of gold pieces in ZONE 4.' },
        tools: {
            type: 'ARRAY',
            description: 'Printed numeric value (1-4) of each tool tile seen in ZONE 5.',
            items: { type: 'INTEGER' }
        },
        workers: { type: 'INTEGER', description: 'Count of meeple workers in ZONE 6.' },
        huts: { type: 'INTEGER', description: 'Count of building/hut tiles in ZONE 7.' },
        uncertain: {
            type: 'ARRAY',
            description: 'Any unclear, obscured, stacked, or suspicious items (write reason in short Thai).',
            items: {
                type: 'OBJECT',
                properties: {
                    field: { type: 'STRING', enum: ['wood', 'clay', 'stone', 'gold', 'tools', 'workers', 'huts'] },
                    reason: { type: 'STRING' }
                },
                required: ['field', 'reason']
            }
        }
    },
    required: ['isGamePhoto', 'rejectReason', 'wood', 'clay', 'stone', 'gold', 'tools', 'workers', 'huts', 'uncertain']
}

const ROUND2_SCHEMA = {
    type: 'OBJECT',
    properties: {
        isGamePhoto: {
            type: 'BOOLEAN',
            description: 'TRUE only if at least one zone clearly shows Stone Age civilization cards (green culture or sand multiplier cards). FALSE for unrelated photos.'
        },
        rejectReason: {
            type: 'STRING',
            description: 'If isGamePhoto is false, short Thai reason explaining why it is not Stone Age cards. Otherwise empty string.'
        },
        culture: {
            type: 'ARRAY',
            description: 'Every green culture symbol visible in ZONE 1 (bottom half of green cards). List duplicates separately.',
            items: { type: 'STRING', enum: CULTURE_SYMBOLS }
        },
        multipliers: {
            type: 'ARRAY',
            description: 'List every sand-colored multiplier card visible in ZONE 2 (bottom half of sand cards), with its exact figure count (1, 2, or 3).',
            items: {
                type: 'OBJECT',
                properties: {
                    type: { type: 'STRING', enum: MULTIPLIER_TYPES },
                    count: { type: 'INTEGER', description: 'Number of icons/figures printed on the bottom half of this card (1, 2, or 3).' }
                },
                required: ['type', 'count']
            }
        },
        uncertain: {
            type: 'ARRAY',
            description: 'Any obscured, glare-covered, cut-off, or ambiguous cards (write reason in short Thai).',
            items: {
                type: 'OBJECT',
                properties: {
                    field: { type: 'STRING', enum: ['culture', 'farmers', 'tools', 'builders', 'shamans'] },
                    reason: { type: 'STRING' }
                },
                required: ['field', 'reason']
            }
        }
    },
    required: ['isGamePhoto', 'rejectReason', 'culture', 'multipliers', 'uncertain']
}

function jsonResponse(status, body) {
    return new Response(JSON.stringify(body), {
        status,
        headers: {
            'Content-Type': 'application/json; charset=utf-8',
            'Cache-Control': 'no-store'
        }
    })
}

function parseDataUrl(value) {
    if (typeof value !== 'string') return null
    const match = value.match(/^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/)
    if (!match) return null
    const mimeType = match[1]
    const data = match[2]
    if (!ALLOWED_MIME.has(mimeType) || data.length < 20) return null
    return { mimeType, data }
}

function clampInt(val, min, max) {
    const num = Math.round(Number(val) || 0)
    return Math.max(min, Math.min(max, num))
}

function buildRound1Parts(zones) {
    const parts = [
        {
            text: [
                'You are counting Stone Age board game pieces at the end of a game.',
                'FIRST decide isGamePhoto: if these images do NOT clearly show real Stone Age board game pieces (wood/clay/stone/gold tokens, tool tiles, wooden meeples, or hut tiles), immediately set isGamePhoto=false, give a short Thai rejectReason, return 0/[] for all counts, and stop.',
                'Otherwise set isGamePhoto=true and rejectReason="".',
                'Each image below is a SEPARATE cropped zone with a single strict job.',
                'Only count objects clearly visible inside that zone. Ignore table grain, hands, shadows, or stray edges.',
                'If a zone is empty, return 0 (or [] for tools).',
                'If anything is stacked, blurry, face-down, or uncertain, still give your best count and add a short Thai note in uncertain.'
            ].join(' ')
        }
    ]
    for (const meta of ROUND1_ZONE_META) {
        const img = parseDataUrl(zones[meta.key])
        if (!img) {
            parts.push({ text: `${meta.label} (no image provided — return 0 / []).` })
            continue
        }
        parts.push({ text: meta.label })
        parts.push({ inlineData: { mimeType: img.mimeType, data: img.data } })
    }
    return parts
}

function buildRound2Parts(zones) {
    const cultureImg = parseDataUrl(zones.culture)
    const multImg = parseDataUrl(zones.multipliers)
    const parts = [
        {
            text: [
                'You are reading Stone Age civilization cards at the end of a game. Only look at the BOTTOM HALF of each card.',
                'FIRST decide isGamePhoto: if these images do NOT clearly show Stone Age civilization cards (green culture or sand multiplier cards), immediately set isGamePhoto=false, give a short Thai rejectReason, return [] for culture/multipliers, and stop.',
                'Otherwise set isGamePhoto=true and rejectReason="".',
                'Green culture card symbols (exactly 8 types in the base game):',
                '- art (statuette / small carved figure)',
                '- medicine (shaman bowl / herbs)',
                '- music (panpipe / flute)',
                '- pottery (clay pot)',
                '- sundial (round stone calendar / time)',
                '- transport (wooden wheel / sled / wagon)',
                '- weaving (loom / woven cloth)',
                '- writing (carved stone tablet)',
                'Sand multiplier card types (bottom half shows 1, 2, or 3 human/tool/hut/shaman icons on sand background):',
                '- farmers (person with wheat/grain/sickle)',
                '- tools (person holding stone hammer/tools)',
                '- builders (person with wooden plank/building/hut)',
                '- shamans (person wearing mask/feathers/staff)',
                'List EVERY visible green symbol separately (keep duplicates).',
                'List EVERY visible sand card separately with {type, count} where count is 1, 2, or 3 icons printed on that card.',
                'Ignore upper halves of cards, table surface, and shadows. Put short Thai notes in uncertain if glare/overlap hides any card.'
            ].join(' ')
        }
    ]
    if (cultureImg) {
        parts.push({ text: 'ZONE 1 (top 1/3): GREEN CULTURE CARDS — List every green culture symbol visible.' })
        parts.push({ inlineData: { mimeType: cultureImg.mimeType, data: cultureImg.data } })
    } else {
        parts.push({ text: 'ZONE 1 (no image provided — return []).' })
    }
    if (multImg) {
        parts.push({ text: 'ZONE 2 (bottom 2/3): SAND MULTIPLIER CARDS — List every sand card with its icon type and count (1, 2, or 3).' })
        parts.push({ inlineData: { mimeType: multImg.mimeType, data: multImg.data } })
    } else {
        parts.push({ text: 'ZONE 2 (no image provided — return []).' })
    }
    return parts
}

function normalizeRound1(raw) {
    const toolValues = Array.isArray(raw?.tools)
        ? raw.tools.map(v => clampInt(v, 0, 4)).filter(v => v > 0).slice(0, 12)
        : []
    const uncertain = Array.isArray(raw?.uncertain)
        ? raw.uncertain
            .filter(u => u && typeof u.field === 'string' && typeof u.reason === 'string')
            .slice(0, 12)
        : []
    return {
        wood: clampInt(raw?.wood, 0, 40),
        clay: clampInt(raw?.clay, 0, 30),
        stone: clampInt(raw?.stone, 0, 20),
        gold: clampInt(raw?.gold, 0, 20),
        tools: toolValues,
        workers: clampInt(raw?.workers, 0, 15),
        huts: clampInt(raw?.huts, 0, 35),
        uncertain
    }
}

function normalizeRound2(raw) {
    const validCulture = new Set(CULTURE_SYMBOLS)
    const validMult = new Set(MULTIPLIER_TYPES)
    const culture = Array.isArray(raw?.culture)
        ? raw.culture.filter(s => typeof s === 'string' && validCulture.has(s)).slice(0, 24)
        : []
    const multipliers = Array.isArray(raw?.multipliers)
        ? raw.multipliers
            .filter(m => m && validMult.has(m.type))
            .map(m => ({ type: m.type, count: clampInt(m.count, 1, 3) }))
            .slice(0, 30)
        : []
    const uncertain = Array.isArray(raw?.uncertain)
        ? raw.uncertain
            .filter(u => u && typeof u.field === 'string' && typeof u.reason === 'string')
            .slice(0, 12)
        : []
    return { culture, multipliers, uncertain }
}

function getEnvVar(name) {
    if (typeof globalThis.Netlify?.env?.get === 'function') {
        const val = globalThis.Netlify.env.get(name)
        if (val) return val
    }
    return process.env[name]
}

export default async (req) => {
    if (req.method !== 'POST') {
        return jsonResponse(405, { ok: false, error: 'Method not allowed' })
    }

    const apiKey = getEnvVar('GEMINI_API_KEY')?.trim()
    if (!apiKey) {
        return jsonResponse(503, {
            ok: false,
            code: 'MISSING_API_KEY',
            error: 'ยังไม่ได้ตั้งค่า GEMINI_API_KEY ใน Netlify Environment Variables'
        })
    }

    const contentLength = Number(req.headers.get('content-length') || 0)
    if (contentLength > MAX_BODY_BYTES) {
        return jsonResponse(413, { ok: false, error: 'ขนาดรูปใหญ่เกินไป กรุณาลองถ่ายใหม่' })
    }

    let payload
    try {
        const rawText = await req.text()
        if (rawText.length > MAX_BODY_BYTES) {
            return jsonResponse(413, { ok: false, error: 'ขนาดรูปใหญ่เกินไป กรุณาลองถ่ายใหม่' })
        }
        payload = JSON.parse(rawText)
    } catch {
        return jsonResponse(400, { ok: false, error: 'ข้อมูลที่ส่งมาไม่ถูกต้อง' })
    }

    const mode = payload?.mode
    const zones = payload?.zones
    if ((mode !== 'round1' && mode !== 'round2') || !zones || typeof zones !== 'object') {
        return jsonResponse(400, { ok: false, error: 'ต้องระบุ mode (round1 หรือ round2) และ zones' })
    }

    const model = getEnvVar('GEMINI_MODEL')?.trim() || 'gemini-flash-latest'
    const parts = mode === 'round1' ? buildRound1Parts(zones) : buildRound2Parts(zones)
    const responseSchema = mode === 'round1' ? ROUND1_SCHEMA : ROUND2_SCHEMA

    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`
    const callGemini = async (withThinkingConfig) => {
        const controller = new AbortController()
        const timer = setTimeout(() => controller.abort(), 20000)
        const generationConfig = {
            temperature: 0.0,
            responseMimeType: 'application/json',
            responseSchema
        }
        if (withThinkingConfig) {
            generationConfig.thinkingConfig = { thinkingLevel: 'minimal' }
        }
        try {
            return await fetch(endpoint, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'x-goog-api-key': apiKey
                },
                body: JSON.stringify({
                    contents: [{ parts }],
                    generationConfig
                }),
                signal: controller.signal
            })
        } finally {
            clearTimeout(timer)
        }
    }

    let upstreamRes
    try {
        upstreamRes = await callGemini(true)
        // Retry once without thinkingConfig if the active model rejects it
        if (upstreamRes.status === 400) {
            upstreamRes = await callGemini(false)
        }
    } catch (err) {
        const isTimeout = err?.name === 'AbortError'
        return jsonResponse(isTimeout ? 504 : 502, {
            ok: false,
            error: isTimeout
                ? 'วิเคราะห์นานเกินกำหนด กรุณาลองถ่ายให้ชัดและใกล้ขึ้นแล้วลองใหม่'
                : 'เชื่อมต่อ Gemini API ไม่สำเร็จ ลองใหม่อีกครั้ง',
            detail: String(err?.message || err)
        })
    }

    const upstreamText = await upstreamRes.text()
    if (!upstreamRes.ok) {
        let detail = upstreamText.slice(0, 260)
        try {
            const errJson = JSON.parse(upstreamText)
            if (errJson?.error?.message) detail = String(errJson.error.message).slice(0, 260)
        } catch {}
        return jsonResponse(upstreamRes.status >= 400 && upstreamRes.status < 600 ? upstreamRes.status : 502, {
            ok: false,
            error: `Gemini API ตอบกลับผิดพลาด (${upstreamRes.status})`,
            detail
        })
    }

    let parsedUpstream
    try {
        parsedUpstream = JSON.parse(upstreamText)
    } catch {
        return jsonResponse(502, { ok: false, error: 'อ่านคำตอบจาก Gemini ไม่สำเร็จ' })
    }

    const rawParts = parsedUpstream?.candidates?.[0]?.content?.parts || []
    const candidateText = rawParts.find(p => !p?.thought && typeof p?.text === 'string')?.text
    if (!candidateText) {
        const finishReason = parsedUpstream?.candidates?.[0]?.finishReason || ''
        return jsonResponse(502, {
            ok: false,
            error: 'Gemini ไม่ได้ส่งข้อมูลกลับมา ลองถ่ายใหม่อีกครั้ง',
            detail: finishReason ? `finishReason: ${finishReason}` : ''
        })
    }

    let rawResult
    try {
        rawResult = JSON.parse(candidateText)
    } catch {
        return jsonResponse(502, {
            ok: false,
            error: 'ข้อมูล JSON จาก Gemini ผิดรูปแบบ',
            detail: candidateText.slice(0, 180)
        })
    }

    if (rawResult?.isGamePhoto === false) {
        return jsonResponse(200, {
            ok: true,
            mode,
            model,
            notGame: true,
            rejectReason: typeof rawResult.rejectReason === 'string' && rawResult.rejectReason.trim()
                ? rawResult.rejectReason.trim()
                : 'ไม่พบอุปกรณ์เกม Stone Age ในภาพนี้ กรุณาถ่ายใหม่'
        })
    }

    const data = mode === 'round1' ? normalizeRound1(rawResult) : normalizeRound2(rawResult)
    return jsonResponse(200, { ok: true, mode, model, notGame: false, data })
}
