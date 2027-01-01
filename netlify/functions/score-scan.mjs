const MAX_BODY_BYTES = 5_500_000
const ALLOWED_MIME = new Set(['image/jpeg', 'image/png', 'image/webp'])
const CULTURE_SYMBOLS = ['art', 'medicine', 'music', 'pottery', 'sundial', 'transport', 'weaving', 'writing']
const MULTIPLIER_TYPES = ['farmers', 'tools', 'builders', 'shamans']

const ROUND1_ZONE_META = [
    { key: 'resources', label: 'ZONE 1: RESOURCES (ไม้/ดิน/หิน/ทอง) — Point to EVERY individual resource piece separately: wood (brown log/cylinder), clay (reddish-terracotta brick), stone (grey rock/block), gold (shiny yellow nugget). Do NOT count food tokens or shadows.' },
    { key: 'tools', label: 'ZONE 2: TOOLS (เครื่องมือ, สูงสุด 3 อัน) — Point to EACH square tool tile and read its printed numeric value (1, 2, 3, or 4). Example: [{value:4,x:200,y:500},{value:3,x:500,y:500}]. If face-down or unreadable, note it in uncertain.' },
    { key: 'workers', label: 'ZONE 3: WORKERS (คนงาน) — Point to the center of EVERY wooden meeple/worker figure of this player.' },
    { key: 'huts', label: 'ZONE 4: HUTS / BUILDINGS (บ้าน/อาคาร) — Point to the center of EVERY square cardboard building/hut tile carefully. Do NOT double-count one tile or count table background.' }
]

const POINT_FIELDS = {
    x: { type: 'INTEGER', description: 'Horizontal center coordinate from 0 (left edge of this zone) to 1000 (right edge).' },
    y: { type: 'INTEGER', description: 'Vertical center coordinate from 0 (top edge of this zone) to 1000 (bottom edge).' }
}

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
        resourceItems: {
            type: 'ARRAY',
            description: 'One entry per individual resource piece in ZONE 1 (wood, clay, stone, or gold ONLY — exclude food).',
            items: {
                type: 'OBJECT',
                properties: {
                    kind: { type: 'STRING', enum: ['wood', 'clay', 'stone', 'gold'] },
                    ...POINT_FIELDS
                },
                required: ['kind', 'x', 'y']
            }
        },
        toolItems: {
            type: 'ARRAY',
            description: 'One entry per tool tile seen in ZONE 2 (at most 3 standard tool tiles).',
            items: {
                type: 'OBJECT',
                properties: {
                    value: { type: 'INTEGER', description: 'Printed numeric value (1-4) on this tool tile.' },
                    ...POINT_FIELDS
                },
                required: ['value', 'x', 'y']
            }
        },
        workerItems: {
            type: 'ARRAY',
            description: 'One entry per wooden meeple/worker figure in ZONE 3.',
            items: {
                type: 'OBJECT',
                properties: { ...POINT_FIELDS },
                required: ['x', 'y']
            }
        },
        hutItems: {
            type: 'ARRAY',
            description: 'One entry per square building/hut tile in ZONE 4.',
            items: {
                type: 'OBJECT',
                properties: { ...POINT_FIELDS },
                required: ['x', 'y']
            }
        },
        uncertain: {
            type: 'ARRAY',
            description: 'Any unclear, obscured, stacked, or suspicious items (write reason in short Thai).',
            items: {
                type: 'OBJECT',
                properties: {
                    field: { type: 'STRING', enum: ['resources', 'tools', 'workers', 'huts'] },
                    reason: { type: 'STRING' }
                },
                required: ['field', 'reason']
            }
        }
    },
    required: ['isGamePhoto', 'rejectReason', 'resourceItems', 'toolItems', 'workerItems', 'hutItems', 'uncertain']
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
            description: 'One entry per green culture symbol visible in ZONE 1 (bottom half of green cards). List duplicates separately.',
            items: {
                type: 'OBJECT',
                properties: {
                    symbol: { type: 'STRING', enum: CULTURE_SYMBOLS },
                    ...POINT_FIELDS
                },
                required: ['symbol', 'x', 'y']
            }
        },
        multipliers: {
            type: 'ARRAY',
            description: 'One entry per sand-colored multiplier card visible in ZONE 2 (bottom half of sand cards), with its exact figure count (1, 2, or 3).',
            items: {
                type: 'OBJECT',
                properties: {
                    type: { type: 'STRING', enum: MULTIPLIER_TYPES },
                    count: { type: 'INTEGER', description: 'Number of icons/figures printed on the bottom half of this card (1, 2, or 3).' },
                    ...POINT_FIELDS
                },
                required: ['type', 'count', 'x', 'y']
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
                'You are accurately pointing to and counting Stone Age board game pieces at the end of a game.',
                'FIRST decide isGamePhoto: if these images do NOT clearly show real Stone Age board game pieces (wood/clay/stone/gold tokens, tool tiles, wooden meeples, or hut tiles), immediately set isGamePhoto=false, give a short Thai rejectReason, return [] for all item arrays, and stop.',
                'Otherwise set isGamePhoto=true and rejectReason="".',
                'Each image below is a SEPARATE cropped zone with a single strict job.',
                'Scan systematically left-to-right, top-to-bottom and return ONE entry per physical object with its center (x, y) in 0..1000 relative to that cropped zone.',
                'Do NOT skip items and do NOT emit duplicate points for the same piece. Ignore table grain, shadows, hands, or stray food tokens.',
                'If a zone is empty, return []. If anything is stacked, blurry, face-down, or uncertain, add a short Thai note in uncertain.'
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
                'List EVERY visible green symbol separately (keep duplicates) with its (x, y) center in 0..1000 relative to ZONE 1.',
                'List EVERY visible sand card separately with {type, count, x, y} where count is 1, 2, or 3 icons printed on that card and (x, y) is in 0..1000 relative to ZONE 2.',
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

function normalizePoint(p) {
    return {
        x: clampInt(p?.x, 0, 1000),
        y: clampInt(p?.y, 0, 1000)
    }
}

function normalizeRound1(raw) {
    const validRes = new Set(['wood', 'clay', 'stone', 'gold'])
    const resourceItems = Array.isArray(raw?.resourceItems)
        ? raw.resourceItems
            .filter(r => r && validRes.has(r.kind))
            .map(r => ({ kind: r.kind, ...normalizePoint(r) }))
            .slice(0, 68)
        : []
    const toolItems = Array.isArray(raw?.toolItems)
        ? raw.toolItems
            .map(t => ({ value: clampInt(t?.value, 0, 4), ...normalizePoint(t) }))
            .filter(t => t.value > 0)
            .slice(0, 6)
        : []
    const workerItems = Array.isArray(raw?.workerItems)
        ? raw.workerItems.map(normalizePoint).slice(0, 15)
        : []
    const hutItems = Array.isArray(raw?.hutItems)
        ? raw.hutItems.map(normalizePoint).slice(0, 35)
        : []
    const uncertain = Array.isArray(raw?.uncertain)
        ? raw.uncertain
            .filter(u => u && typeof u.field === 'string' && typeof u.reason === 'string')
            .slice(0, 12)
        : []
    return {
        resources: resourceItems.length,
        resourceItems,
        tools: toolItems.map(t => t.value),
        toolItems,
        workers: workerItems.length,
        workerItems,
        huts: hutItems.length,
        hutItems,
        uncertain
    }
}

function normalizeRound2(raw) {
    const validCulture = new Set(CULTURE_SYMBOLS)
    const validMult = new Set(MULTIPLIER_TYPES)
    const cultureItems = Array.isArray(raw?.culture)
        ? raw.culture
            .filter(c => c && typeof c.symbol === 'string' && validCulture.has(c.symbol))
            .map(c => ({ symbol: c.symbol, ...normalizePoint(c) }))
            .slice(0, 24)
        : []
    const multipliers = Array.isArray(raw?.multipliers)
        ? raw.multipliers
            .filter(m => m && validMult.has(m.type))
            .map(m => ({ type: m.type, count: clampInt(m.count, 1, 3), ...normalizePoint(m) }))
            .slice(0, 30)
        : []
    const uncertain = Array.isArray(raw?.uncertain)
        ? raw.uncertain
            .filter(u => u && typeof u.field === 'string' && typeof u.reason === 'string')
            .slice(0, 12)
        : []
    return {
        culture: cultureItems.map(c => c.symbol),
        cultureItems,
        multipliers,
        uncertain
    }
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
        const timer = setTimeout(() => controller.abort(), 28000)
        const generationConfig = {
            temperature: 0.0,
            responseMimeType: 'application/json',
            responseSchema
        }
        if (withThinkingConfig) {
            generationConfig.thinkingConfig = { thinkingLevel: 'medium' }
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
