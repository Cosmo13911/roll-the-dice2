const dices = document.querySelectorAll('.dice')

const food = document.querySelector('.food-text')
const wood = document.querySelector('.wood-text')
const clay = document.querySelector('.clay-text')
const stone = document.querySelector('.stone-text')
const gold = document.querySelector('.gold-text')

const dicePoints = document.querySelectorAll('.dice-point')

const inputScorePlayer1 = document.querySelector('.score-player1')
const inputScorePlayer2 = document.querySelector('.score-player2')
const inputScorePlayer3 = document.querySelector('.score-player3')
const inputScorePlayer4 = document.querySelector('.score-player4')

const score1 = document.querySelector('.score1')
const score2 = document.querySelector('.score2')
const score3 = document.querySelector('.score3')
const score4 = document.querySelector('.score4')

const total = document.querySelector('.dice-point-total')


const heroSection = document.querySelector('.hero')
const guidePage = document.querySelector('.guide-page')

const formContainer = document.querySelector('.form')
const orderPage = document.querySelector('#order-page')
const orderPointer = document.querySelector('#order-pointer')
const orderPointerBody = orderPointer ? orderPointer.querySelector('.order-pointer-body') : null
const orderWheelViewport = document.querySelector('#order-wheel-viewport')
const orderTrack = document.querySelector('#order-track')
const orderResults = document.querySelector('#order-results')
const orderHint = document.querySelector('#order-hint')
const gameContainer = document.querySelector('.container')

const scoreContainer = document.querySelector('#score-container')
const turnPointer = document.querySelector('#turn-pointer')
const nextTurnBtn = document.querySelector('#next-turn-btn')
const roundDisplay = document.querySelector('#round-display')
const endGameBtn = document.querySelector('#end-game-btn')
const endPage = document.querySelector('#end-page')
const endConfetti = document.querySelector('#end-confetti')
const endEyebrow = document.querySelector('#end-eyebrow')
const endTitle = document.querySelector('#end-title')
const endProgress = document.querySelector('#end-progress')
const endStepView = document.querySelector('#end-step-view')
const endHeroCard = document.querySelector('#end-hero-card')
const endPlayersGrid = document.querySelector('#end-players-grid')
const endPrevStepBtn = document.querySelector('#end-prev-step-btn')
const endNextStepBtn = document.querySelector('#end-next-step-btn')
const endNextStepLabel = document.querySelector('#end-next-step-label')
const endPodiumView = document.querySelector('#end-podium-view')
const endPodiumBanner = document.querySelector('#end-podium-banner')
const endPodiumStage = document.querySelector('#end-podium-stage')
const endPodiumAnalysis = document.querySelector('#end-podium-analysis')
const endPodiumBreakdown = document.querySelector('#end-podium-breakdown')
const endPodiumEditBtn = document.querySelector('#end-podium-edit-btn')
const endPodiumContinueBtn = document.querySelector('#end-podium-continue-btn')
const endPodiumContinueLabel = document.querySelector('#end-podium-continue-label')
const endBackBtn = document.querySelector('#end-back-btn')
const endNewGameBtn = document.querySelector('#end-new-game-btn')

const setupStepLabel = document.querySelector('#setup-step-label')
const setupDots = document.querySelectorAll('.setup-dot')
const setupTitle = document.querySelector('#setup-title')
const playerNameInput = document.querySelector('#player-name-input')
const swatchButtons = document.querySelectorAll('.color-swatch')
const setupError = document.querySelector('#setup-error')
const prevPlayerBtn = document.querySelector('#prev-player-btn')
const nextPlayerBtn = document.querySelector('#next-player-btn')
const nextPlayerLabel = document.querySelector('#next-player-label')
const startBtn = document.querySelector('#setup-start-btn')
const startBtnLabel = document.querySelector('#setup-start-label')
const setupRoster = document.querySelector('#setup-roster')

const setupPreview = document.querySelector('#setup-preview')
const previewName = document.querySelector('#preview-name')
const previewCaption = document.querySelector('#preview-caption')
const characterModel = document.querySelector('#character-model')
const characterFallback = document.querySelector('#character-fallback')
const characterPlaceholder = document.querySelector('#character-placeholder')
let isModelLoaded = false

// Eagerly decode 2D meeple image so setup fallback & order wheel never wait to paint
;(function preloadMeepleImage() {
    try {
        const img = new Image()
        img.src = 'charactor.png'
        if (img.decode) img.decode().catch(() => {})
    } catch {}
})()

// Wait until each background image finishes downloading & decoding before revealing it,
// preventing progressive top-to-bottom half-loaded background flashes on reload
;(function preloadBackgroundImages() {
    const revealAll = (selector, isFallback = false) => {
        document.querySelectorAll(selector).forEach(el => {
            if (isFallback) el.classList.add('is-bg-fallback')
            el.classList.add('is-bg-ready')
        })
    }

    const loadAndReveal = (url, selector, onError) => {
        const img = new Image()
        img.decoding = 'async'
        let settled = false
        const done = () => {
            if (settled) return
            settled = true
            revealAll(selector)
        }
        img.onload = () => {
            if (img.decode) {
                img.decode().then(done).catch(done)
            } else {
                done()
            }
        }
        img.onerror = () => {
            if (settled) return
            settled = true
            if (onError) onError()
            else revealAll(selector)
        }
        img.src = url
        if (img.complete && img.naturalWidth > 0) {
            if (img.decode) img.decode().then(done).catch(done)
            else done()
        }
    }

    const externalSel = '.hero-bg, .guide-bg, .setup-bg, .order-bg'
    const gameBgUrl = 'background.jpeg'
    const externalBgUrl = 'https://www.yucata.de/netimages/games/StoneAge/spielplan.jpg'

    loadAndReveal(gameBgUrl, '.game-bg, .end-bg')
    loadAndReveal(externalBgUrl, externalSel, () => {
        // Fallback to local background.jpeg if external spielplan.jpg is unreachable
        loadAndReveal(gameBgUrl, externalSel, null)
        document.querySelectorAll(externalSel).forEach(el => el.classList.add('is-bg-fallback'))
    })

    // Eagerly decode game resource icons & end-page example cards so they paint ready immediately
    const eagerUrls = [
        ...Array.from(document.querySelectorAll('.supply-card img'), el => el.getAttribute('src')),
        'picture/culture-writing.jpg',
        'picture/culture-medicine.jpg',
        'picture/culture-pottery.jpg',
        'picture/culture-art.jpg',
        'picture/culture-music.jpg',
        'picture/card-farmers.jpg',
        'picture/card-tools.jpg',
        'picture/card-builders.jpg',
        'picture/card-shamans.jpg'
    ].filter(Boolean)
    window._preloadedAssets = eagerUrls.map(url => {
        const icon = new Image()
        icon.decoding = 'async'
        icon.src = url
        if (icon.decode) icon.decode().catch(() => {})
        return icon
    })
})()

const player = document.querySelectorAll('.score-container .player')
const scoreAddButtons = document.querySelectorAll('.score-add-btn')
const scoreQuickButtons = document.querySelectorAll('.score-quick-btn')

const timeDisplay = document.querySelector('.timer-display')
const timeCotainer = document.querySelector('.time-container')

const notiContainer = document.querySelector('.noti-container')

const COLOR_META = {
    red:    { label: 'Red Tribe',    hex: '#e05246', filter: 'hue-rotate(26deg) saturate(1.25) brightness(0.95)' },
    blue:   { label: 'Blue Tribe',   hex: '#4d8fe8', filter: 'hue-rotate(230deg) saturate(1.3) brightness(1.08)' },
    yellow: { label: 'Yellow Tribe', hex: '#e8c443', filter: 'hue-rotate(84deg) saturate(1.5) brightness(1.68)' },
    green:  { label: 'Green Tribe',  hex: '#4aa86b', filter: 'hue-rotate(155deg) saturate(1.15) brightness(1.06)' }
}

let playersData = [
    { name: '', color: '' },
    { name: '', color: '' },
    { name: '', color: '' },
    { name: '', color: '' }
];

let currentSetupIdx = 0
let savedPlayerCount = 0

let totalPoints = 0
let scorePlayer1 = 0
let scorePlayer2 = 0
let scorePlayer3 = 0
let scorePlayer4 = 0

let secondsCount = 0
let timerInterval = null
let hasSetupPlayers = false
let hasStartedGame = false

let activePlayers = []
let remainingOrderPlayers = []
let turnOrderList = []
let firstPlayerIdx = 0
let currentTurnIdx = 0
let roundNumber = 1

let orderPhase = 'idle'
let orderRafId = null
let orderFinalLineupTimer = null
let orderPendingSpin = null
let orderPool = []
let orderCurrentTrackPos = 0
let orderLastTickIdx = null
let orderWinnerIdx = 0

const VALID_ROUTES = ['/home', '/guide', '/start', '/order', '/game', '/end']
let currentActiveRoute = null
let routeTransitionTimer = null
let lastPointerOrigin = null

document.addEventListener('pointerdown', (e) => {
    lastPointerOrigin = { x: e.clientX, y: e.clientY, t: performance.now() }
}, { passive: true })

function getRevealOrigin() {
    if (lastPointerOrigin && performance.now() - lastPointerOrigin.t < 1200) {
        return { x: lastPointerOrigin.x, y: lastPointerOrigin.y }
    }
    return { x: window.innerWidth / 2, y: window.innerHeight / 2 }
}

function getRouteSection(route) {
    if (route === '/home') return heroSection
    if (route === '/guide') return guidePage
    if (route === '/start') return formContainer
    if (route === '/order') return orderPage
    if (route === '/end') return endPage
    return gameContainer
}

function getCurrentRoute() {
    const hashRoute = window.location.hash.replace(/^#/, '')
    if (VALID_ROUTES.includes(hashRoute)) {
        return hashRoute
    }
    const pathRoute = window.location.pathname.replace(/\/+$/, '')
    if (VALID_ROUTES.includes(pathRoute)) {
        return pathRoute
    }
    return '/home'
}

function clearTransitionClasses(el) {
    if (!el) return
    el.classList.remove('is-leaving', 'is-reveal-under', 'is-reveal-top')
    el.style.clipPath = ''
    el.style.opacity = ''
    el.style.transition = ''
}

function setBodyRouteClass(activeRoute) {
    document.body.classList.remove('is-hero', 'is-guide', 'is-start', 'is-order', 'is-game', 'is-end')
    if (activeRoute === '/home') document.body.classList.add('is-hero')
    else if (activeRoute === '/guide') document.body.classList.add('is-guide')
    else if (activeRoute === '/start') document.body.classList.add('is-start')
    else if (activeRoute === '/order') document.body.classList.add('is-order')
    else if (activeRoute === '/end') document.body.classList.add('is-end')
    else document.body.classList.add('is-game')
    if (formContainer) {
        formContainer.inert = activeRoute !== '/start'
    }
}

function applyRouteDOM(activeRoute) {
    setBodyRouteClass(activeRoute)
    if (heroSection) {
        heroSection.classList.remove('is-hidden')
    }
    clearTransitionClasses(heroSection)
    clearTransitionClasses(guidePage)
    clearTransitionClasses(formContainer)
    clearTransitionClasses(orderPage)
    clearTransitionClasses(gameContainer)
    clearTransitionClasses(endPage)

    if (activeRoute !== '/home' && heroSection) {
        heroSection.classList.add('is-hidden')
    }
    window.scrollTo(0, 0)
    formContainer.style.display = ''
    gameContainer.style.display = ''
    timeCotainer.style.display = ''

    if (activeRoute === '/order') {
        renderOrderIdleFrame()
    }
    if (activeRoute === '/game' && hasStartedGame) {
        requestAnimationFrame(() => positionTurnPointer({ immediate: true }))
    }
    if (activeRoute === '/end' && hasStartedGame) {
        renderEndScoringPage()
    } else if (isScanModalOpen) {
        closeScanModal()
    }
}

function renderRoute(route, options = {}) {
    let activeRoute = VALID_ROUTES.includes(route) ? route : '/home'
    const { immediate = false } = options

    if (activeRoute === '/order' && !hasSetupPlayers) {
        activeRoute = '/home'
        if (window.location.hash !== '#/home') {
            window.history.replaceState(null, '', '#/home')
        }
    }

    if ((activeRoute === '/game' || activeRoute === '/end') && !hasStartedGame) {
        activeRoute = hasSetupPlayers ? '/order' : '/home'
        if (window.location.hash !== `#${activeRoute}`) {
            window.history.replaceState(null, '', `#${activeRoute}`)
        }
    }

    if (routeTransitionTimer) {
        clearTimeout(routeTransitionTimer)
        routeTransitionTimer = null
    }

    if (immediate || currentActiveRoute === null || currentActiveRoute === activeRoute) {
        currentActiveRoute = activeRoute
        applyRouteDOM(activeRoute)
        return
    }

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const leavingEl = getRouteSection(currentActiveRoute)
    const enteringEl = getRouteSection(activeRoute)

    if (!leavingEl || !enteringEl) {
        currentActiveRoute = activeRoute
        applyRouteDOM(activeRoute)
        return
    }

    clearTransitionClasses(heroSection)
    clearTransitionClasses(guidePage)
    clearTransitionClasses(formContainer)
    clearTransitionClasses(orderPage)
    clearTransitionClasses(gameContainer)
    clearTransitionClasses(endPage)
    if (heroSection) heroSection.classList.remove('is-hidden')

    setBodyRouteClass(activeRoute)

    if (activeRoute === '/order') {
        requestAnimationFrame(() => renderOrderIdleFrame())
    }
    if (activeRoute === '/game' && hasStartedGame) {
        requestAnimationFrame(() => positionTurnPointer({ immediate: true }))
    }
    if (activeRoute === '/end' && hasStartedGame) {
        renderEndScoringPage()
    } else if (isScanModalOpen) {
        closeScanModal()
    }

    leavingEl.classList.add('is-reveal-under')
    enteringEl.classList.add('is-reveal-top')

    if (prefersReduced) {
        enteringEl.style.opacity = '0'
        enteringEl.style.transition = 'opacity 200ms ease-out'
        void enteringEl.offsetWidth
        requestAnimationFrame(() => {
            enteringEl.style.opacity = '1'
        })
        routeTransitionTimer = setTimeout(() => {
            routeTransitionTimer = null
            currentActiveRoute = activeRoute
            applyRouteDOM(activeRoute)
        }, 220)
        return
    }

    const { x, y } = getRevealOrigin()
    const maxRadius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y)
    ) + 32

    enteringEl.style.clipPath = `circle(0px at ${x}px ${y}px)`
    enteringEl.style.opacity = '1'
    enteringEl.style.transition = 'none'
    void enteringEl.offsetWidth

    requestAnimationFrame(() => {
        enteringEl.style.transition = 'clip-path 920ms cubic-bezier(0.22, 1, 0.36, 1)'
        enteringEl.style.clipPath = `circle(${maxRadius}px at ${x}px ${y}px)`
    })

    routeTransitionTimer = setTimeout(() => {
        routeTransitionTimer = null
        currentActiveRoute = activeRoute
        applyRouteDOM(activeRoute)
    }, 950)
}

function navigateTo(route) {
    const target = VALID_ROUTES.includes(route) ? route : '/home'
    if (window.location.hash !== `#${target}`) {
        window.location.hash = `#${target}`
    } else {
        renderRoute(target)
    }
}

window.addEventListener('hashchange', () => {
    renderRoute(getCurrentRoute())
})

if (!window.location.hash) {
    const initial = getCurrentRoute()
    window.history.replaceState(null, '', `#${initial}`)
    renderRoute(initial, { immediate: true })
} else {
    renderRoute(getCurrentRoute(), { immediate: true })
}

/* ===========================
   Guide Page Navigation
   =========================== */
const guideBackTopBtn = document.querySelector('#guide-back-top-btn')
const guideNavLinks = document.querySelectorAll('.guide-nav-link')
const guideBlocks = document.querySelectorAll('.guide-block')

function getScrollBehavior() {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
}

if (guideBackTopBtn) {
    guideBackTopBtn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: getScrollBehavior() })
    })
}

guideNavLinks.forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault()
        const targetId = link.getAttribute('href')
        if (!targetId) return
        const target = document.querySelector(targetId)
        if (!target) return
        guideNavLinks.forEach(item => item.classList.toggle('is-active', item === link))
        target.scrollIntoView({ behavior: getScrollBehavior(), block: 'start' })
    })
})

if (window.IntersectionObserver && guideBlocks.length > 0 && guideNavLinks.length > 0) {
    const guideObserver = new IntersectionObserver((entries) => {
        const visible = entries
            .filter(entry => entry.isIntersecting)
            .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (visible.length === 0) return
        const activeId = `#${visible[0].target.id}`
        guideNavLinks.forEach(link => {
            link.classList.toggle('is-active', link.getAttribute('href') === activeId)
        })
    }, {
        rootMargin: '-18% 0px -65% 0px',
        threshold: 0
    })

    guideBlocks.forEach(block => guideObserver.observe(block))
}

dices.forEach(e => e.addEventListener('click', () => {
    const index = e.innerText.trim()
    dices.forEach(btn => btn.classList.remove('is-active'))
    if (index === '+1') {
        rollDice('+1')
        return
    }
    e.classList.add('is-active')
    rollDice(Number(index))
    console.log(`Index : ${index}`)
}))

;[inputScorePlayer1, inputScorePlayer2, inputScorePlayer3, inputScorePlayer4].forEach(input => {
    input.addEventListener('keydown', addScore)
    input.addEventListener('input', () => {
        const raw = input.value
        const isNegative = raw.trimStart().startsWith('-')
        const digits = raw.replace(/\D/g, '')
        const cleaned = isNegative ? `-${digits}` : digits
        if (raw !== cleaned) input.value = cleaned
    })
})

scoreAddButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        const input = document.querySelector(`.${btn.dataset.target}`)
        if (input) addScore(input)
    })
})

scoreQuickButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        const target = btn.dataset.target
        const delta = Number(btn.dataset.delta)
        if (!target || isNaN(delta)) return
        applyScoreDelta(target, delta)
    })
})

playerNameInput.addEventListener('input', updateSetupPreview)
playerNameInput.addEventListener('keydown', (el) => {
    if (el.key !== 'Enter') return
    el.preventDefault()
    if (currentSetupIdx < 3) {
        goNextPlayer()
    } else if (getReadyPlayerCount() >= 2) {
        start()
    }
})

const COLOR_ORDER = { red: 0, blue: 1, yellow: 2, green: 3 }
const setupLayout = document.querySelector('.setup-layout')
const characterStage = document.querySelector('#character-stage')
let characterGhostTimer = null
let setupPageGhostTimer = null
let paintWipeTimer = null
let paintWipeRaf = null
let paintCleanupRaf = null
let pendingPaintColor = null
let paintBaseCanvas = null
let paintBaseCtx = null
let paintWipeCanvas = null
let paintWipeCtx = null
let canvasFilterSupport = null
const PAINT_WIPE_DURATION = 2000

function supportsCanvasFilter() {
    if (canvasFilterSupport !== null) return canvasFilterSupport
    try {
        const test = document.createElement('canvas')
        test.width = 1
        test.height = 1
        const tctx = test.getContext('2d')
        if (!tctx || !('filter' in tctx)) {
            canvasFilterSupport = false
            return false
        }
        tctx.filter = 'hue-rotate(180deg)'
        tctx.fillStyle = '#ff0000'
        tctx.fillRect(0, 0, 1, 1)
        const px = tctx.getImageData(0, 0, 1, 1).data
        canvasFilterSupport = px[0] < 100
    } catch {
        canvasFilterSupport = false
    }
    return canvasFilterSupport
}

function getPaintMirrorCanvases() {
    if (!paintBaseCanvas) {
        paintBaseCanvas = document.createElement('canvas')
        paintBaseCanvas.className = 'character-paint-layer is-paint-base is-canvas-wipe'
        paintBaseCanvas.setAttribute('aria-hidden', 'true')
        paintBaseCtx = paintBaseCanvas.getContext('2d')
    }
    if (!paintWipeCanvas) {
        paintWipeCanvas = document.createElement('canvas')
        paintWipeCanvas.className = 'character-paint-layer is-canvas-wipe'
        paintWipeCanvas.setAttribute('aria-hidden', 'true')
        paintWipeCtx = paintWipeCanvas.getContext('2d')
    }
    return { baseLayer: paintBaseCanvas, baseCtx: paintBaseCtx, wipeLayer: paintWipeCanvas, wipeCtx: paintWipeCtx }
}

// Match CSS cubic-bezier(0.22, 1, 0.36, 1) without layout/mask repaints
function easePaintWipe(t) {
    if (t <= 0) return 0
    if (t >= 1) return 1
    let lo = 0
    let hi = 1
    for (let i = 0; i < 8; i++) {
        const u = (lo + hi) * 0.5
        const inv = 1 - u
        const bx = 3 * inv * inv * u * 0.22 + 3 * inv * u * u * 0.36 + u * u * u
        if (bx < t) lo = u
        else hi = u
    }
    const u = (lo + hi) * 0.5
    const inv = 1 - u
    return 3 * inv * inv * u + 3 * inv * u * u + u * u * u
}

function tracePaintWaveClip(ctx, w, h, eased, inverse = false, yPad = 0) {
    const center = -0.16 + eased * 1.32
    const sx = w / 100
    const y = (py) => ((py - 108) / 100 + center) * h + yPad
    ctx.beginPath()
    if (inverse) {
        ctx.moveTo(0, h)
        ctx.lineTo(w, h)
    } else {
        ctx.moveTo(0, 0)
        ctx.lineTo(w, 0)
    }
    ctx.lineTo(w, y(104))
    ctx.bezierCurveTo(92 * sx, y(115), 84 * sx, y(96), 74 * sx, y(108))
    ctx.bezierCurveTo(64 * sx, y(119), 54 * sx, y(97), 44 * sx, y(110))
    ctx.bezierCurveTo(34 * sx, y(120), 24 * sx, y(99), 14 * sx, y(111))
    ctx.bezierCurveTo(7 * sx, y(117), 3 * sx, y(103), 0, y(109))
    ctx.closePath()
}

function getModelSourceCanvas() {
    const root = characterModel?.shadowRoot
    if (!root) return null
    const candidates = [
        root.querySelector('#webgl-canvas.show'),
        root.querySelector('canvas.show'),
        root.querySelector('#webgl-canvas'),
        ...root.querySelectorAll('canvas')
    ]
    for (const canvas of candidates) {
        if (canvas && canvas.width > 0 && canvas.height > 0 && getComputedStyle(canvas).display !== 'none') {
            return canvas
        }
    }
    return null
}

function restoreCharacterModelVisibility() {
    if (!characterModel) return
    characterModel.classList.remove('is-paint-hidden')
}

function clearPaintWipe(commitPending = false, options = {}) {
    const { keepOverlay = false } = options
    if (paintWipeTimer) {
        clearTimeout(paintWipeTimer)
        paintWipeTimer = null
    }
    if (paintWipeRaf) {
        cancelAnimationFrame(paintWipeRaf)
        paintWipeRaf = null
    }
    if (paintCleanupRaf) {
        cancelAnimationFrame(paintCleanupRaf)
        paintCleanupRaf = null
    }
    if (!keepOverlay) {
        characterStage.querySelectorAll('.character-paint-layer').forEach(node => node.remove())
    }
    if (commitPending && pendingPaintColor) {
        commitModelTintImmediate(pendingPaintColor)
    }
    if (!keepOverlay) {
        restoreCharacterModelVisibility()
    }
    pendingPaintColor = null
}

function commitModelTintImmediate(color) {
    if (!characterModel) return
    const prevTransition = characterModel.style.transition
    characterModel.style.transition = 'none'
    applyModelTint(color)
    characterModel.style.transition = prevTransition
}

function runPaintReveal(newColor, prevColor) {
    if (!newColor || !COLOR_META[newColor]) return
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    clearCharacterGhosts()

    if (prefersReduced) {
        clearPaintWipe(false)
        applyModelTint(newColor)
        return
    }

    // 3D <model-viewer> path: draw both prevColor and newColor in lockstep using complementary wave clipping.
    // Prefer a single atomic canvas with ctx.filter so both halves always swap on the exact same frame
    // and prevColor can never flash across the whole body while rotating.
    if (isModelLoaded && characterModel && characterModel.classList.contains('is-ready')) {
        const sourceCanvas = getModelSourceCanvas()
        const gl = sourceCanvas
            ? (sourceCanvas.getContext('webgl2') || sourceCanvas.getContext('webgl'))
            : null
        const isReadable2D = Boolean(sourceCanvas && !gl && sourceCanvas.getContext('2d'))
        const isPreservedGL = Boolean(
            gl &&
            gl.getContextAttributes &&
            gl.getContextAttributes()?.preserveDrawingBuffer === true
        )
        const canMirrorDirect = Boolean(
            sourceCanvas &&
            sourceCanvas.width > 0 &&
            sourceCanvas.height > 0 &&
            (isReadable2D || isPreservedGL)
        )

        if (!canMirrorDirect) {
            clearPaintWipe(false)
            applyModelTint(newColor)
            return
        }

        const { baseLayer, baseCtx, wipeLayer, wipeCtx } = getPaintMirrorCanvases()
        if (!baseCtx || !wipeCtx) {
            clearPaintWipe(false)
            applyModelTint(newColor)
            return
        }

        const useSingleAtomicCanvas = supportsCanvasFilter()
        const prevFilter = prevColor && COLOR_META[prevColor] ? COLOR_META[prevColor].filter : 'none'
        const newFilter = COLOR_META[newColor].filter

        // Cancel any previous wipe without flashing the underlying model between clicks
        clearPaintWipe(true, { keepOverlay: true })

        if (useSingleAtomicCanvas) {
            baseLayer.remove()
            wipeLayer.style.filter = 'none'
        } else {
            baseLayer.style.filter = prevFilter
            wipeLayer.style.filter = newFilter
        }

        function drawMirrorFrame(eased) {
            const activeCanvas = getModelSourceCanvas()
            if (!activeCanvas) return false
            const w = activeCanvas.width
            const h = activeCanvas.height
            if (!w || !h) return false

            if (useSingleAtomicCanvas) {
                if (wipeLayer.width !== w || wipeLayer.height !== h) {
                    wipeLayer.width = w
                    wipeLayer.height = h
                }
                wipeCtx.clearRect(0, 0, w, h)
                if (eased >= 0.999) {
                    wipeCtx.save()
                    wipeCtx.filter = newFilter
                    wipeCtx.drawImage(activeCanvas, 0, 0, w, h)
                    wipeCtx.restore()
                } else if (eased <= 0.001) {
                    wipeCtx.save()
                    wipeCtx.filter = prevFilter
                    wipeCtx.drawImage(activeCanvas, 0, 0, w, h)
                    wipeCtx.restore()
                } else {
                    // Bottom half: prevColor
                    wipeCtx.save()
                    tracePaintWaveClip(wipeCtx, w, h, eased, true, -1)
                    wipeCtx.clip()
                    wipeCtx.filter = prevFilter
                    wipeCtx.drawImage(activeCanvas, 0, 0, w, h)
                    wipeCtx.restore()
                    // Top half: newColor (2px overlap prevents any hairline seam)
                    wipeCtx.save()
                    tracePaintWaveClip(wipeCtx, w, h, eased, false, 1.5)
                    wipeCtx.clip()
                    wipeCtx.filter = newFilter
                    wipeCtx.drawImage(activeCanvas, 0, 0, w, h)
                    wipeCtx.restore()
                }
                wipeCtx.filter = 'none'
                return true
            }

            if (baseLayer.width !== w || baseLayer.height !== h) {
                baseLayer.width = w
                baseLayer.height = h
                wipeLayer.width = w
                wipeLayer.height = h
            }
            baseCtx.clearRect(0, 0, w, h)
            wipeCtx.clearRect(0, 0, w, h)
            if (eased >= 0.999) {
                wipeCtx.drawImage(activeCanvas, 0, 0, w, h)
            } else if (eased <= 0.001) {
                baseCtx.drawImage(activeCanvas, 0, 0, w, h)
            } else {
                // Complementary clips ensure prevColor never sits behind the painted region
                baseCtx.save()
                tracePaintWaveClip(baseCtx, w, h, eased, true, -1)
                baseCtx.clip()
                baseCtx.drawImage(activeCanvas, 0, 0, w, h)
                baseCtx.restore()

                wipeCtx.save()
                tracePaintWaveClip(wipeCtx, w, h, eased, false, 1.5)
                wipeCtx.clip()
                wipeCtx.drawImage(activeCanvas, 0, 0, w, h)
                wipeCtx.restore()
            }
            return true
        }

        let drewFirst = false
        try {
            drewFirst = drawMirrorFrame(0)
        } catch {
            drewFirst = false
        }

        if (!drewFirst) {
            clearPaintWipe(false)
            applyModelTint(newColor)
            return
        }

        pendingPaintColor = newColor
        if (useSingleAtomicCanvas) {
            if (!wipeLayer.isConnected) characterStage.append(wipeLayer)
        } else {
            if (!baseLayer.isConnected || !wipeLayer.isConnected) {
                characterStage.append(baseLayer, wipeLayer)
            }
        }

        // Keep live <model-viewer> interactive (for dragging) while skipping its redundant hidden filter pass
        characterModel.classList.add('is-paint-hidden')

        const startTime = performance.now()
        function finishWipe() {
            // Commit newColor onto the live model and reveal it BEHIND the completed newColor overlay
            // Wait 2 rAFs before tearing down overlays so zero previous-color edges ever flash
            commitModelTintImmediate(newColor)
            restoreCharacterModelVisibility()
            baseLayer.remove()

            let keepSyncing = true
            function syncTail() {
                if (!keepSyncing || pendingPaintColor !== newColor || !wipeLayer.isConnected) return
                try {
                    drawMirrorFrame(1)
                } catch {}
                paintWipeRaf = requestAnimationFrame(syncTail)
            }
            paintWipeRaf = requestAnimationFrame(syncTail)

            paintCleanupRaf = requestAnimationFrame(() => {
                paintCleanupRaf = requestAnimationFrame(() => {
                    keepSyncing = false
                    paintCleanupRaf = null
                    if (paintWipeRaf) {
                        cancelAnimationFrame(paintWipeRaf)
                        paintWipeRaf = null
                    }
                    if (pendingPaintColor === newColor) {
                        pendingPaintColor = null
                    }
                    wipeLayer.remove()
                })
            })
        }

        function syncCanvasFrame(now) {
            if (pendingPaintColor !== newColor || !wipeLayer.isConnected) return
            const rawProgress = Math.max(0, Math.min(1, (now - startTime) / PAINT_WIPE_DURATION))
            const eased = easePaintWipe(rawProgress)
            try {
                drawMirrorFrame(eased)
            } catch {}
            if (rawProgress >= 1) {
                paintWipeRaf = null
                finishWipe()
                return
            }
            paintWipeRaf = requestAnimationFrame(syncCanvasFrame)
        }
        paintWipeRaf = requestAnimationFrame(syncCanvasFrame)
        return
    }

    clearPaintWipe(true)

    // 2D SVG fallback wipe (only when charactor.glb failed to load)
    if (!characterPlaceholder.hidden) {
        const layer = characterPlaceholder.cloneNode(true)
        layer.removeAttribute('id')
        layer.classList.add('character-paint-layer', 'is-svg-wipe')
        layer.style.color = COLOR_META[newColor].hex
        characterStage.appendChild(layer)
        pendingPaintColor = newColor

        void layer.offsetWidth
        requestAnimationFrame(() => {
            layer.classList.add('is-wiping')
        })

        paintWipeTimer = setTimeout(() => {
            paintWipeTimer = null
            pendingPaintColor = null
            layer.remove()
        }, 2040)
    }
}

function clearSetupPageGhosts() {
    if (setupPageGhostTimer) {
        clearTimeout(setupPageGhostTimer)
        setupPageGhostTimer = null
    }
    formContainer.querySelectorAll('.setup-layout-ghost').forEach(node => node.remove())
    if (setupLayout) {
        setupLayout.classList.remove('is-page-slide-in-from-right', 'is-page-slide-in-from-left')
    }
}

function runSetupPageSlide(direction, updateFn) {
    if (!setupLayout || !direction) {
        updateFn()
        return
    }
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    clearPaintWipe(true)
    clearCharacterGhosts()
    clearSetupPageGhosts()

    if (prefersReduced) {
        updateFn()
        replayAnimation(setupLayout, 'is-preview-pop')
        return
    }

    const rect = setupLayout.getBoundingClientRect()
    const pageRect = formContainer.getBoundingClientRect()
    const currentInputValue = playerNameInput.value

    const ghost = setupLayout.cloneNode(true)
    ghost.removeAttribute('id')
    ghost.querySelectorAll('[id]').forEach(el => el.removeAttribute('id'))
    const ghostModel = ghost.querySelector('model-viewer')
    if (ghostModel) {
        const ghostFallback = ghost.querySelector('.character-fallback')
        if (ghostFallback && !ghostFallback.hidden) {
            ghostFallback.style.opacity = '1'
            ghostModel.replaceWith(document.createComment('ghost-model'))
        } else {
            const spacer = document.createElement('div')
            spacer.style.width = '100%'
            spacer.style.height = '100%'
            ghostModel.replaceWith(spacer)
        }
    }
    const ghostInput = ghost.querySelector('.setup-input')
    if (ghostInput) ghostInput.value = currentInputValue
    ghost.classList.add('setup-layout-ghost')
    ghost.style.top = `${rect.top - pageRect.top + formContainer.scrollTop}px`
    ghost.style.left = `${rect.left - pageRect.left + formContainer.scrollLeft}px`
    ghost.style.width = `${rect.width}px`
    ghost.style.height = `${rect.height}px`

    const outClass = direction === 'next' ? 'is-page-slide-out-left' : 'is-page-slide-out-right'
    const inClass = direction === 'next' ? 'is-page-slide-in-from-right' : 'is-page-slide-in-from-left'
    ghost.classList.add(outClass)
    formContainer.appendChild(ghost)

    updateFn()
    replayAnimation(setupLayout, inClass)

    setupPageGhostTimer = setTimeout(() => {
        ghost.remove()
        setupPageGhostTimer = null
    }, 750)
}

function clearCharacterGhosts() {
    if (characterGhostTimer) {
        clearTimeout(characterGhostTimer)
        characterGhostTimer = null
    }
    characterStage.querySelectorAll('.character-slide-ghost').forEach(node => node.remove())
    characterPlaceholder.classList.remove('is-push-in-from-right', 'is-push-in-from-left')
    if (characterModel) {
        characterModel.classList.remove('is-push-in-from-right', 'is-push-in-from-left')
    }
}

function applyModelTint(color) {
    const meta = color && COLOR_META[color]
    const filter = meta ? meta.filter : 'none'
    if (characterFallback) {
        characterFallback.style.filter = meta
            ? `${meta.filter} drop-shadow(0 16px 24px rgba(0, 0, 0, 0.52))`
            : 'drop-shadow(0 16px 24px rgba(0, 0, 0, 0.52))'
    }
    if (!characterModel) return
    // Preserve full wood grain PBR texture (baked red-magenta) and shift hue cleanly
    characterModel.style.filter = filter
    if (isModelLoaded && characterModel.model) {
        characterModel.model.materials.forEach(mat => {
            if (mat.pbrMetallicRoughness) {
                mat.pbrMetallicRoughness.setBaseColorFactor([1, 1, 1, 1])
            }
        })
    }
}

function runCharacterSlide(direction, prevColor) {
    if (!direction) return
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    clearCharacterGhosts()

    if (prefersReduced) {
        replayAnimation(isModelLoaded ? characterModel : characterPlaceholder, 'is-preview-pop')
        replayAnimation(previewName, 'is-preview-pop')
        return
    }

    const outClass = direction === 'next' ? 'is-push-out-left' : 'is-push-out-right'
    const inClass = direction === 'next' ? 'is-push-in-from-right' : 'is-push-in-from-left'

    // Never clone WebGL <model-viewer>; slide the live model directly
    if (isModelLoaded && characterModel && characterModel.classList.contains('is-ready')) {
        replayAnimation(characterModel, inClass)
        replayAnimation(previewName, direction === 'next' ? 'is-step-enter-next' : 'is-step-enter-prev')
        return
    }

    // Avoid flashing the fallback 2D pawn while charactor.glb is still loading
    if (characterPlaceholder.hidden) {
        replayAnimation(previewName, direction === 'next' ? 'is-step-enter-next' : 'is-step-enter-prev')
        return
    }

    const ghost = characterPlaceholder.cloneNode(true)
    ghost.removeAttribute('id')
    ghost.hidden = false
    ghost.classList.add('character-slide-ghost')
    ghost.classList.remove('is-preview-pop', 'is-push-in-from-right', 'is-push-in-from-left')
    if (prevColor && COLOR_META[prevColor]) {
        ghost.style.color = COLOR_META[prevColor].hex
    } else {
        ghost.style.color = '#c9b59a'
    }

    ghost.classList.add(outClass)
    characterStage.appendChild(ghost)

    replayAnimation(characterPlaceholder, inClass)
    replayAnimation(previewName, direction === 'next' ? 'is-step-enter-next' : 'is-step-enter-prev')

    characterGhostTimer = setTimeout(() => {
        ghost.remove()
        characterGhostTimer = null
    }, 500)
}

function replayAnimation(el, className) {
    if (!el) return
    el.classList.remove(className)
    void el.offsetWidth
    el.classList.add(className)
}

swatchButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        const chosenColor = btn.dataset.color
        if (isColorTakenByOther(chosenColor, currentSetupIdx)) return
        const prevColor = playersData[currentSetupIdx].color
        if (prevColor === chosenColor) return

        playersData[currentSetupIdx].color = chosenColor
        setupError.innerText = ''
        renderSetupStep(null, { skipModelTint: true })
        runPaintReveal(chosenColor, prevColor)
        replayAnimation(previewName, 'is-preview-pop')
    })
})

prevPlayerBtn.addEventListener('click', () => {
    if (currentSetupIdx === 0) return
    if (currentSetupIdx >= savedPlayerCount) {
        // Leaving an uncommitted slot (e.g. Player 3 -> Back to Player 2): drop it completely
        playersData[currentSetupIdx] = { name: '', color: '' }
    } else {
        saveDraftNameOnly()
    }
    runSetupPageSlide('prev', () => {
        currentSetupIdx -= 1
        setupError.innerText = ''
        renderSetupStep()
    })
})

nextPlayerBtn.addEventListener('click', goNextPlayer)
startBtn.addEventListener('click', start)

function markCharacterModelReady() {
    if (!characterModel) return
    isModelLoaded = true
    characterModel.classList.add('is-ready')
    if (characterStage) characterStage.classList.add('has-ready-model')
    if (characterPlaceholder) characterPlaceholder.hidden = true
    applyModelTint(playersData[currentSetupIdx].color)
}

if (characterFallback) {
    characterFallback.addEventListener('error', () => {
        characterFallback.hidden = true
        if (!isModelLoaded && characterPlaceholder) {
            characterPlaceholder.hidden = false
        }
    })
}

if (characterModel) {
    characterModel.addEventListener('load', markCharacterModelReady)

    characterModel.addEventListener('error', () => {
        isModelLoaded = false
        characterModel.classList.remove('is-ready')
        if (characterStage) characterStage.classList.remove('has-ready-model')
        if (characterFallback && characterFallback.hidden && characterPlaceholder) {
            characterPlaceholder.hidden = false
        }
    })

    // Guard against cached GLB finishing before our listener attached
    if (characterModel.loaded) {
        markCharacterModelReady()
    }
}

const COLOR_LIST = ['red', 'blue', 'yellow', 'green']

function isColorTakenByOther(color, idx) {
    return playersData.some((p, i) => i !== idx && p.color === color && (i < savedPlayerCount || i < currentSetupIdx))
}

function getFirstAvailableColor(idx) {
    return COLOR_LIST.find(color => !isColorTakenByOther(color, idx)) || ''
}

function getDisplayName(idx) {
    const raw = idx === currentSetupIdx ? playerNameInput.value.trim() : playersData[idx].name.trim()
    return raw || `Player ${idx + 1}`
}

function saveDraftNameOnly() {
    playersData[currentSetupIdx].name = playerNameInput.value.trim()
}

function getReadyPlayerCount() {
    let count = 0
    for (let i = 0; i < 4; i++) {
        if (playersData[i].color !== '') count++
    }
    return count
}

function updateSetupPreview(options = {}) {
    const { skipModelTint = false } = options
    const color = playersData[currentSetupIdx].color
    previewName.innerText = getDisplayName(currentSetupIdx)
    setupPreview.dataset.color = color || ''

    if (color && COLOR_META[color]) {
        previewCaption.innerText = COLOR_META[color].label
        if (characterModel) {
            characterModel.setAttribute('alt', `${getDisplayName(currentSetupIdx)} - ${COLOR_META[color].label}`)
        }
        if (!skipModelTint) {
            applyModelTint(color)
        }
    } else {
        previewCaption.innerText = 'Choose a color to preview'
        if (!skipModelTint) {
            applyModelTint(null)
        }
    }
}

function renderRoster() {
    setupRoster.innerHTML = ''
    for (let i = 0; i < savedPlayerCount; i++) {
        const p = playersData[i]
        if (!p.color) continue
        const chip = document.createElement('button')
        chip.type = 'button'
        chip.className = 'roster-chip'
        if (i === currentSetupIdx) chip.classList.add('is-current')

        const dot = document.createElement('span')
        dot.className = 'roster-chip-dot'
        dot.style.backgroundColor = COLOR_META[p.color].hex

        const label = document.createElement('span')
        label.innerText = p.name || `Player ${i + 1}`

        chip.append(dot, label)
        chip.addEventListener('click', () => {
            if (i === currentSetupIdx) return
            const direction = i > currentSetupIdx ? 'next' : 'prev'
            if (currentSetupIdx >= savedPlayerCount) {
                playersData[currentSetupIdx] = { name: '', color: '' }
            } else {
                saveDraftNameOnly()
            }
            runSetupPageSlide(direction, () => {
                currentSetupIdx = i
                setupError.innerText = ''
                renderSetupStep()
            })
        })
        setupRoster.appendChild(chip)
    }
}

function renderSetupStep(direction = null, options = {}) {
    const current = playersData[currentSetupIdx]
    if (!current.color || isColorTakenByOther(current.color, currentSetupIdx)) {
        current.color = getFirstAvailableColor(currentSetupIdx)
    }
    const defaultLabel = `Player ${currentSetupIdx + 1}`

    setupStepLabel.innerText = `Player ${currentSetupIdx + 1} of 4`
    setupTitle.innerText = defaultLabel
    playerNameInput.value = current.name
    playerNameInput.placeholder = `Leave blank for ${defaultLabel}`

    if (direction === 'next' || direction === 'prev') {
        const cls = direction === 'next' ? 'is-step-enter-next' : 'is-step-enter-prev'
        replayAnimation(setupTitle, cls)
        replayAnimation(setupStepLabel, cls)
    }

    setupDots.forEach((dot, idx) => {
        dot.className = 'setup-dot'
        if (idx === currentSetupIdx) {
            dot.classList.add('is-current')
        } else if (playersData[idx].color) {
            dot.classList.add(`is-done-${playersData[idx].color}`)
        }
    })

    swatchButtons.forEach(btn => {
        const color = btn.dataset.color
        const isSelected = current.color === color
        const isTaken = isColorTakenByOther(color, currentSetupIdx)
        btn.classList.toggle('is-selected', isSelected)
        btn.setAttribute('aria-checked', String(isSelected))
        btn.disabled = isTaken
    })

    prevPlayerBtn.disabled = currentSetupIdx === 0

    const isLastSlot = currentSetupIdx >= 3
    nextPlayerBtn.disabled = isLastSlot
    nextPlayerLabel.innerText = isLastSlot ? 'Max 4 Players' : 'Next Player'

    const readyCount = getReadyPlayerCount()
    startBtn.disabled = readyCount < 2
    startBtnLabel.innerText = readyCount < 2
        ? 'Start Game (Need 2 Players)'
        : `Start Game (${readyCount} Players)`

    updateSetupPreview(options)
    renderRoster()
}

function commitCurrentPlayer() {
    if (!playersData[currentSetupIdx].color) {
        setupError.innerText = 'Please choose a color for this player.'
        return false
    }
    playersData[currentSetupIdx].name = playerNameInput.value.trim() || `Player ${currentSetupIdx + 1}`
    if (savedPlayerCount < currentSetupIdx + 1) {
        savedPlayerCount = currentSetupIdx + 1
    }
    setupError.innerText = ''
    return true
}

function goNextPlayer() {
    if (!commitCurrentPlayer()) return
    const saved = playersData[currentSetupIdx]
    const colorLabel = COLOR_META[saved.color]?.label?.replace(' Tribe', '') || saved.color
    showToast(`Added ${saved.name} (${colorLabel})`, { color: saved.color })
    if (currentSetupIdx < 3) {
        runSetupPageSlide('next', () => {
            currentSetupIdx += 1
            renderSetupStep()
        })
    } else {
        renderSetupStep()
    }
}

renderSetupStep()

function timer() {
    if (timerInterval) return
    timerInterval = setInterval( () => {
        secondsCount++
        console.log(secondsCount)
        const m = Math.floor(secondsCount/60)
        const s = secondsCount % 60

        timeDisplay.innerText = `${m}:${s.toString().padStart(2, '0')}`
    }, 1000)
}

/* ===========================
   First Player Randomizer Wheel
   =========================== */
const SPIN_EASE_SAMPLES = 1000
const SPIN_EASE_TABLE = (() => {
    const table = new Float64Array(SPIN_EASE_SAMPLES + 1)
    let sum = 0
    for (let i = 1; i <= SPIN_EASE_SAMPLES; i++) {
        const t = i / SPIN_EASE_SAMPLES
        const v = Math.pow(t, 0.4) * Math.pow(1 - t, 2.3)
        sum += v
        table[i] = sum
    }
    for (let i = 1; i <= SPIN_EASE_SAMPLES; i++) {
        table[i] /= sum
    }
    return table
})()

function sampleSpinEase(t) {
    if (t <= 0) return 0
    if (t >= 1) return 1
    const scaled = t * SPIN_EASE_SAMPLES
    const idx = Math.floor(scaled)
    const frac = scaled - idx
    const a = SPIN_EASE_TABLE[idx]
    const b = SPIN_EASE_TABLE[Math.min(idx + 1, SPIN_EASE_SAMPLES)]
    return a + (b - a) * frac
}

function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
}

function formatOrdinal(num) {
    if (num === 1) return '1st'
    if (num === 2) return '2nd'
    if (num === 3) return '3rd'
    return `${num}th`
}

function renderOrderResults() {
    if (!orderResults) return
    orderResults.innerHTML = ''
    turnOrderList.forEach((p, idx) => {
        if (idx > 0) {
            const sep = document.createElement('span')
            sep.className = 'order-result-sep'
            sep.setAttribute('aria-hidden', 'true')
            sep.innerText = '→'
            orderResults.appendChild(sep)
        }
        const chip = document.createElement('div')
        chip.className = 'order-result-chip'
        const accent = COLOR_META[p.color]?.hex || '#e09132'
        chip.style.setProperty('--chip-accent', accent)

        const rank = document.createElement('span')
        rank.className = 'order-result-rank'
        rank.innerText = String(idx + 1)

        const name = document.createElement('span')
        name.innerText = p.name

        chip.append(rank, name)
        orderResults.appendChild(chip)
    })
}

function getOrderStrides() {
    const n = Math.max(remainingOrderPlayers.length, 2)
    const width = (orderWheelViewport && orderWheelViewport.clientWidth) || window.innerWidth
    const idleStride = Math.max(88, Math.min(255, Math.floor((width - 40) / n)))
    const spinStride = Math.max(122, Math.min(248, width * 0.21))
    return { idleStride, spinStride }
}

function createOrderCardElement() {
    const card = document.createElement('div')
    card.className = 'order-card'

    const head = document.createElement('div')
    head.className = 'order-card-head'

    const dot = document.createElement('span')
    dot.className = 'order-card-dot'

    const rank = document.createElement('span')
    rank.className = 'order-card-rank'

    const nameEl = document.createElement('span')
    nameEl.className = 'order-card-name'
    head.append(dot, rank, nameEl)

    const figure = document.createElement('div')
    figure.className = 'order-card-figure'

    const glow = document.createElement('div')
    glow.className = 'order-card-glow'

    const img = document.createElement('img')
    img.className = 'order-card-img'
    img.src = 'charactor.png'
    img.alt = ''
    img.draggable = false

    const pedestal = document.createElement('div')
    pedestal.className = 'order-card-pedestal'

    figure.append(glow, img, pedestal)
    card.append(head, figure)

    return { el: card, figureEl: figure, rankEl: rank, nameEl, imgEl: img, modelEl: null, lastPlayerIdx: -1 }
}

function clearOrderIdleModels() {
    orderPool.forEach(slot => {
        if (slot.modelEl) {
            slot.modelEl.remove()
            slot.modelEl = null
        }
        if (slot.figureEl) {
            slot.figureEl.classList.remove('has-model')
        }
    })
}

function attachOrderIdleModel(slot, playerIdx, playerData) {
    if (!slot.figureEl || !playerData) return
    const meta = COLOR_META[playerData.color]
    const filter = meta ? meta.filter : 'none'
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (slot.modelEl && slot.modelEl.dataset.color === playerData.color) {
        return
    }
    if (slot.modelEl) {
        slot.modelEl.remove()
        slot.modelEl = null
    }
    slot.figureEl.classList.remove('has-model')

    const mv = document.createElement('model-viewer')
    mv.className = 'order-card-model'
    mv.dataset.color = playerData.color
    mv.setAttribute('src', 'charactor.glb')
    mv.setAttribute('loading', 'eager')
    mv.setAttribute('reveal', 'auto')
    mv.setAttribute('interaction-prompt', 'none')
    mv.setAttribute('exposure', '1.15')
    mv.setAttribute('shadow-intensity', '0.55')
    mv.setAttribute('shadow-softness', '0.85')
    mv.setAttribute('camera-orbit', `${(playerIdx * 36) % 360}deg 78deg auto`)
    mv.setAttribute('field-of-view', '30deg')
    mv.setAttribute('alt', '')
    mv.setAttribute('aria-hidden', 'true')
    if (!prefersReduced) {
        mv.setAttribute('auto-rotate', '')
        mv.setAttribute('auto-rotate-delay', '0')
        mv.setAttribute('rotation-per-second', '34deg')
    }
    mv.style.filter = filter

    const markOrderModelReady = () => {
        if (!mv.isConnected || orderPhase !== 'idle') return
        mv.classList.add('is-ready')
        slot.figureEl.classList.add('has-model')
    }

    mv.addEventListener('load', markOrderModelReady, { once: true })

    mv.addEventListener('error', () => {
        if (slot.modelEl === mv) {
            mv.remove()
            slot.modelEl = null
            slot.figureEl.classList.remove('has-model')
        }
    }, { once: true })

    slot.modelEl = mv
    slot.figureEl.appendChild(mv)
    if (mv.loaded) {
        markOrderModelReady()
    }
}

function ensureOrderPool() {
    if (!orderTrack) return
    const width = (orderWheelViewport && orderWheelViewport.clientWidth) || window.innerWidth
    const needed = Math.max(9, Math.ceil(width / 110) + 4)
    const oddNeeded = needed % 2 === 0 ? needed + 1 : needed
    if (orderPool.length >= oddNeeded) return
    while (orderPool.length < oddNeeded) {
        const slot = createOrderCardElement()
        orderPool.push(slot)
        orderTrack.appendChild(slot.el)
    }
}

function bindOrderCard(slot, playerIdx) {
    if (slot.lastPlayerIdx === playerIdx) return
    const p = remainingOrderPlayers[playerIdx]
    if (!p) return
    slot.lastPlayerIdx = playerIdx
    const meta = COLOR_META[p.color]
    slot.el.dataset.color = p.color
    slot.nameEl.innerText = p.name
    slot.imgEl.style.filter = meta
        ? `${meta.filter} drop-shadow(0 16px 24px rgba(0, 0, 0, 0.55))`
        : 'drop-shadow(0 16px 24px rgba(0, 0, 0, 0.55))'
}

function setOrderPhaseClass(phase) {
    orderPhase = phase
    if (!orderPage) return
    orderPage.classList.remove('is-idle', 'is-centering', 'is-spinning', 'is-round-winner', 'is-winner')
    if (phase !== 'winner') {
        orderPage.classList.remove('is-final-lineup')
    }
    orderPage.classList.add(`is-${phase}`)
}

function stopOrderAnimation() {
    if (orderRafId !== null) {
        cancelAnimationFrame(orderRafId)
        orderRafId = null
    }
    if (orderFinalLineupTimer !== null) {
        clearTimeout(orderFinalLineupTimer)
        orderFinalLineupTimer = null
    }
}

function setOrderPointerColor(playerIdx) {
    if (!orderPointer || !remainingOrderPlayers[playerIdx]) return
    const meta = COLOR_META[remainingOrderPlayers[playerIdx].color]
    if (meta) {
        orderPointer.style.setProperty('--order-pointer-color', meta.hex)
    }
}

function triggerOrderPointerTick(reverse = false) {
    if (!orderPointerBody) return
    const cls = reverse ? 'is-tick-reverse' : 'is-tick'
    orderPointerBody.classList.remove('is-tick', 'is-tick-reverse')
    void orderPointerBody.offsetWidth
    orderPointerBody.classList.add(cls)
}

function renderOrderFinalLineup() {
    if (!orderTrack || turnOrderList.length === 0) return
    ensureOrderPool()
    if (orderPage) {
        orderPage.classList.add('is-final-lineup')
    }

    const n = turnOrderList.length
    const width = (orderWheelViewport && orderWheelViewport.clientWidth) || window.innerWidth
    const stride = Math.max(92, Math.min(255, Math.floor((width - 40) / n)))
    const center = (n - 1) / 2

    orderPool.forEach((slot, i) => {
        slot.el.classList.remove('is-winner-card', 'is-first-rank')
        if (i < n) {
            const p = turnOrderList[i]
            const meta = COLOR_META[p.color]
            slot.lastPlayerIdx = -1
            slot.el.dataset.color = p.color
            slot.rankEl.innerText = String(i + 1)
            slot.nameEl.innerText = p.name
            slot.imgEl.style.filter = meta
                ? `${meta.filter} drop-shadow(0 16px 24px rgba(0, 0, 0, 0.55))`
                : 'drop-shadow(0 16px 24px rgba(0, 0, 0, 0.55))'
            const dx = (i - center) * stride
            const scale = i === 0 ? 1.08 : 0.96
            slot.el.classList.toggle('is-first-rank', i === 0)
            slot.el.style.visibility = 'visible'
            slot.el.style.opacity = i === 0 ? '1' : '0.88'
            slot.el.style.zIndex = String(10 - i)
            slot.el.style.transform = `translate3d(${dx.toFixed(1)}px, -50%, 0) scale(${scale})`
        } else {
            slot.el.style.opacity = '0'
            slot.el.style.visibility = 'hidden'
        }
    })
}

function renderOrderIdleFrame() {
    if (!orderTrack || remainingOrderPlayers.length === 0) return
    if (orderPhase === 'centering' || orderPhase === 'spinning') return
    if (orderPhase === 'winner' && orderPage && orderPage.classList.contains('is-final-lineup')) {
        renderOrderFinalLineup()
        return
    }
    if (orderPhase === 'round-winner' || orderPhase === 'winner') {
        renderOrderWheelAt(orderCurrentTrackPos, { winnerMode: true })
        return
    }
    ensureOrderPool()
    const n = remainingOrderPlayers.length
    const { idleStride } = getOrderStrides()
    const center = (n - 1) / 2
    orderCurrentTrackPos = center

    orderPool.forEach((slot, i) => {
        slot.el.classList.remove('is-winner-card')
        if (i < n) {
            bindOrderCard(slot, i)
            attachOrderIdleModel(slot, i, remainingOrderPlayers[i])
            const dx = (i - center) * idleStride
            slot.el.style.opacity = '1'
            slot.el.style.zIndex = '2'
            slot.el.style.transform = `translate3d(${dx}px, -50%, 0) scale(1)`
            slot.el.style.visibility = 'visible'
        } else {
            if (slot.modelEl) {
                slot.modelEl.remove()
                slot.modelEl = null
                slot.figureEl.classList.remove('has-model')
            }
            slot.el.style.opacity = '0'
            slot.el.style.visibility = 'hidden'
        }
    })
}

function renderOrderWheelAt(trackPos, options = {}) {
    if (!orderTrack || remainingOrderPlayers.length === 0) return
    const { cloneFade = 1, strideOverride = null, winnerMode = false } = options
    ensureOrderPool()

    const n = remainingOrderPlayers.length
    const { spinStride } = getOrderStrides()
    const stride = strideOverride !== null ? strideOverride : spinStride
    const centerInt = Math.round(trackPos)
    const halfPool = Math.floor(orderPool.length / 2)

    orderPool.forEach((slot, poolIdx) => {
        const slotIdx = centerInt + (poolIdx - halfPool)
        const playerIdx = ((slotIdx % n) + n) % n
        bindOrderCard(slot, playerIdx)

        const rel = slotIdx - trackPos
        const absD = Math.abs(rel)
        const dx = rel * stride
        const dy = Math.min(absD * absD * 7, 42)
        const scale = winnerMode
            ? (absD < 0.05 ? 1.18 : Math.max(0.7, 0.96 - absD * 0.14))
            : Math.max(0.68, 1.12 - absD * 0.16)
        let opacity = winnerMode
            ? (absD < 0.05 ? 1 : Math.max(0.2, 0.56 - absD * 0.16))
            : Math.max(0.14, 1 - absD * 0.24)

        const isOriginalLineup = slotIdx >= 0 && slotIdx < n
        if (!isOriginalLineup) {
            opacity *= cloneFade
        }

        const isWinnerSlot = winnerMode && absD < 0.05
        slot.el.classList.toggle('is-winner-card', isWinnerSlot)
        slot.el.style.visibility = opacity > 0.01 ? 'visible' : 'hidden'
        slot.el.style.opacity = opacity.toFixed(3)
        slot.el.style.zIndex = String(Math.max(1, Math.round(100 - absD * 20)))
        slot.el.style.transform = `translate3d(${dx.toFixed(2)}px, calc(-50% + ${dy.toFixed(2)}px), 0) scale(${scale.toFixed(4)})`
    })
}

function resetOrderPoolBindings() {
    clearOrderIdleModels()
    orderPool.forEach(slot => {
        slot.lastPlayerIdx = -1
        slot.el.classList.remove('is-winner-card')
    })
}

function prepareOrderPage(players) {
    stopOrderAnimation()
    activePlayers = players.map((p, i) => ({
        name: p.name.trim() || `Player ${i + 1}`,
        color: p.color
    }))
    remainingOrderPlayers = [...activePlayers]
    turnOrderList = []
    firstPlayerIdx = 0
    orderLastTickIdx = null
    orderWinnerIdx = 0
    orderPendingSpin = null
    resetOrderPoolBindings()
    renderOrderResults()
    setOrderPhaseClass('idle')
    if (orderPointer) {
        orderPointer.style.setProperty('--order-pointer-color', '#e09132')
    }
    if (orderHint) {
        orderHint.innerText = 'Click anywhere to spin'
    }
    renderOrderIdleFrame()
}

/* ===========================
   Wheel Audio (Web Audio API)
   =========================== */
let orderAudioCtx = null
let orderNoiseBuffer = null
let lastOrderTickAudioMs = 0

function unlockOrderAudio() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext
    if (!AudioCtx) return null
    try {
        if (!orderAudioCtx) {
            orderAudioCtx = new AudioCtx()
            const sampleCount = Math.floor(orderAudioCtx.sampleRate * 0.04)
            orderNoiseBuffer = orderAudioCtx.createBuffer(1, sampleCount, orderAudioCtx.sampleRate)
            const data = orderNoiseBuffer.getChannelData(0)
            for (let i = 0; i < sampleCount; i++) {
                data[i] = (Math.random() * 2 - 1) * (1 - i / sampleCount)
            }
        }
        if (orderAudioCtx.state === 'suspended') {
            orderAudioCtx.resume().catch(() => {})
        }
        return orderAudioCtx
    } catch {
        return null
    }
}

function playWheelTickSound(progress = 0) {
    const nowMs = performance.now()
    if (nowMs - lastOrderTickAudioMs < 24) return
    lastOrderTickAudioMs = nowMs

    const ctx = unlockOrderAudio()
    if (!ctx || ctx.state !== 'running') return

    try {
        const t = ctx.currentTime
        // Brighter higher tick at high speed, deeper wooden clack as the wheel slows down
        const startFreq = 920 - progress * 260 + (Math.random() * 40 - 20)
        const endFreq = 260 - progress * 65
        const volume = 0.19 + progress * 0.09

        // Wooden peg body impulse
        const osc = ctx.createOscillator()
        const oscGain = ctx.createGain()
        osc.type = 'triangle'
        osc.frequency.setValueAtTime(startFreq, t)
        osc.frequency.exponentialRampToValueAtTime(endFreq, t + 0.036)
        oscGain.gain.setValueAtTime(0.001, t)
        oscGain.gain.linearRampToValueAtTime(volume, t + 0.002)
        oscGain.gain.exponentialRampToValueAtTime(0.001, t + 0.048)
        osc.connect(oscGain)
        oscGain.connect(ctx.destination)
        osc.start(t)
        osc.stop(t + 0.052)

        // Crisp pointer flap click
        if (orderNoiseBuffer) {
            const noise = ctx.createBufferSource()
            noise.buffer = orderNoiseBuffer
            const filter = ctx.createBiquadFilter()
            filter.type = 'bandpass'
            filter.frequency.setValueAtTime(2200 - progress * 550, t)
            filter.Q.setValueAtTime(2.6, t)
            const noiseGain = ctx.createGain()
            noiseGain.gain.setValueAtTime(0.001, t)
            noiseGain.gain.linearRampToValueAtTime(volume * 0.55, t + 0.0015)
            noiseGain.gain.exponentialRampToValueAtTime(0.001, t + 0.022)
            noise.connect(filter)
            filter.connect(noiseGain)
            noiseGain.connect(ctx.destination)
            noise.start(t)
            noise.stop(t + 0.025)
        }
    } catch {}
}

function playWheelWinSound() {
    const ctx = unlockOrderAudio()
    if (!ctx || ctx.state !== 'running') return

    try {
        const t = ctx.currentTime
        const notes = [
            { freq: 523.25, delay: 0.02, dur: 0.34, vol: 0.16 }, // C5
            { freq: 659.25, delay: 0.11, dur: 0.38, vol: 0.16 }, // E5
            { freq: 783.99, delay: 0.20, dur: 0.58, vol: 0.20 }  // G5
        ]
        notes.forEach(({ freq, delay, dur, vol }) => {
            const start = t + delay
            const osc = ctx.createOscillator()
            const gain = ctx.createGain()
            osc.type = 'triangle'
            osc.frequency.setValueAtTime(freq, start)
            gain.gain.setValueAtTime(0.001, start)
            gain.gain.linearRampToValueAtTime(vol, start + 0.01)
            gain.gain.exponentialRampToValueAtTime(0.001, start + dur)
            osc.connect(gain)
            gain.connect(ctx.destination)
            osc.start(start)
            osc.stop(start + dur + 0.02)
        })
    } catch {}
}

function playSingleDiceTap(ctx, startTime, freqBase, volume) {
    const osc = ctx.createOscillator()
    const oscGain = ctx.createGain()
    osc.type = 'triangle'
    osc.frequency.setValueAtTime(freqBase, startTime)
    osc.frequency.exponentialRampToValueAtTime(Math.max(120, freqBase * 0.34), startTime + 0.032)
    oscGain.gain.setValueAtTime(0.001, startTime)
    oscGain.gain.linearRampToValueAtTime(volume, startTime + 0.002)
    oscGain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.042)
    osc.connect(oscGain)
    oscGain.connect(ctx.destination)
    osc.start(startTime)
    osc.stop(startTime + 0.046)

    if (orderNoiseBuffer) {
        const noise = ctx.createBufferSource()
        noise.buffer = orderNoiseBuffer
        const filter = ctx.createBiquadFilter()
        filter.type = 'bandpass'
        filter.frequency.setValueAtTime(freqBase * 2.4, startTime)
        filter.Q.setValueAtTime(2.2, startTime)
        const noiseGain = ctx.createGain()
        noiseGain.gain.setValueAtTime(0.001, startTime)
        noiseGain.gain.linearRampToValueAtTime(volume * 0.7, startTime + 0.0015)
        noiseGain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.024)
        noise.connect(filter)
        filter.connect(noiseGain)
        noiseGain.connect(ctx.destination)
        noise.start(startTime)
        noise.stop(startTime + 0.028)
    }
}

function playDiceClackSound(diceCount = 1, progress = 0) {
    const ctx = unlockOrderAudio()
    if (!ctx || ctx.state !== 'running') return

    try {
        const t = ctx.currentTime
        const taps = diceCount >= 4 ? 2 : 1
        const baseVol = Math.min(0.22, 0.1 + diceCount * 0.015)
        for (let i = 0; i < taps; i++) {
            const delay = i === 0 ? 0 : 0.018 + Math.random() * 0.018
            const pitch = 780 - progress * 220 + (Math.random() * 340 - 150)
            const vol = baseVol * (i === 0 ? 1 : 0.65)
            playSingleDiceTap(ctx, t + delay, pitch, vol)
        }
    } catch {}
}

function playDiceSettleSound(diceCount = 1) {
    const ctx = unlockOrderAudio()
    if (!ctx || ctx.state !== 'running') return

    try {
        const t = ctx.currentTime
        const clatter = Math.min(3, Math.max(1, Math.ceil(diceCount / 2)))
        for (let i = 0; i < clatter; i++) {
            const delay = i * (0.026 + Math.random() * 0.014)
            const pitch = 520 - i * 85 + (Math.random() * 110 - 55)
            const vol = (0.20 + Math.min(diceCount, 7) * 0.01) * Math.pow(0.68, i)
            playSingleDiceTap(ctx, t + delay, pitch, vol)
        }
    } catch {}
}

function playBonusSound() {
    const ctx = unlockOrderAudio()
    if (!ctx || ctx.state !== 'running') return

    try {
        const t = ctx.currentTime
        const osc = ctx.createOscillator()
        const gain = ctx.createGain()
        osc.type = 'triangle'
        osc.frequency.setValueAtTime(587.33, t)
        osc.frequency.exponentialRampToValueAtTime(880, t + 0.075)
        gain.gain.setValueAtTime(0.001, t)
        gain.gain.linearRampToValueAtTime(0.16, t + 0.008)
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.2)
        osc.connect(gain)
        gain.connect(ctx.destination)
        osc.start(t)
        osc.stop(t + 0.22)
    } catch {}
}

function finalizeOrderRound(winnerIdx, options = {}) {
    const { skipped = false } = options
    orderPendingSpin = null
    const picked = remainingOrderPlayers[winnerIdx]
    const rank = turnOrderList.length + 1
    turnOrderList.push(picked)
    setOrderPointerColor(winnerIdx)
    playWheelWinSound()

    const prefix = skipped ? 'Skipped · ' : ''
    const unpicked = remainingOrderPlayers.filter((_, i) => i !== winnerIdx)
    if (unpicked.length === 1) {
        // Last remaining player automatically takes the final rank
        const lastPlayer = unpicked[0]
        turnOrderList.push(lastPlayer)
        activePlayers = [...turnOrderList]
        firstPlayerIdx = 0
        setOrderPhaseClass('winner')
        renderOrderResults()
        if (orderHint) {
            orderHint.innerText = turnOrderList.length === 2
                ? `${picked.name} goes first — Click anywhere to start`
                : `Turn order complete — Click anywhere to start`
        }
        const summary = turnOrderList.length === 2
            ? `${picked.name} goes first`
            : turnOrderList.map((p, i) => `${i + 1}. ${p.name}`).join(' → ')
        showToast(`${prefix}${summary}`, { color: turnOrderList[0].color, duration: 3400 })
        orderFinalLineupTimer = setTimeout(() => {
            orderFinalLineupTimer = null
            if (orderPhase === 'winner') {
                renderOrderFinalLineup()
            }
        }, 900)
    } else {
        // More than 1 player remains: pause so user can click to spin for next rank
        setOrderPhaseClass('round-winner')
        renderOrderResults()
        if (orderHint) {
            const nextRank = formatOrdinal(rank + 1)
            orderHint.innerText = `${picked.name} is ${formatOrdinal(rank)} — Click anywhere to spin for ${nextRank}`
        }
        showToast(`${prefix}${picked.name} is ${formatOrdinal(rank)}`, { color: picked.color })
    }
}

function startNextOrderSpin() {
    if (orderPhase !== 'round-winner') return
    remainingOrderPlayers = remainingOrderPlayers.filter((_, i) => i !== orderWinnerIdx)
    resetOrderPoolBindings()
    beginOrderSpin()
}

function beginOrderSpin() {
    if ((orderPhase !== 'idle' && orderPhase !== 'round-winner') || remainingOrderPlayers.length < 2) return
    stopOrderAnimation()
    clearOrderIdleModels()
    unlockOrderAudio()

    const n = remainingOrderPlayers.length
    const winnerIdx = Math.floor(Math.random() * n)
    orderWinnerIdx = winnerIdx

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) {
        // Shuffle remaining players cleanly for instant final order
        const pool = [...remainingOrderPlayers]
        for (let i = pool.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1))
            ;[pool[i], pool[j]] = [pool[j], pool[i]]
        }
        turnOrderList = [...turnOrderList, ...pool]
        activePlayers = [...turnOrderList]
        firstPlayerIdx = 0
        orderCurrentTrackPos = winnerIdx
        setOrderPointerColor(winnerIdx)
        setOrderPhaseClass('winner')
        renderOrderResults()
        renderOrderFinalLineup()
        if (orderHint) {
            orderHint.innerText = turnOrderList.length === 2
                ? `${turnOrderList[0].name} goes first — Click anywhere to start`
                : `Turn order complete — Click anywhere to start`
        }
        const summary = turnOrderList.length === 2
            ? `${turnOrderList[0].name} goes first`
            : turnOrderList.map((p, i) => `${i + 1}. ${p.name}`).join(' → ')
        showToast(summary, { color: turnOrderList[0].color, duration: 3400 })
        return
    }

    const { idleStride, spinStride } = getOrderStrides()
    const idleCenterPos = (n - 1) / 2
    const centerDuration = 420
    const pauseDuration = 90
    const spinDuration = 3200
    const fullLoops = Math.max(7, Math.ceil(28 / n))
    const baseTarget = fullLoops * n + winnerIdx

    // Dramatic ending: lingering momentum may barely reach the next player,
    // then either roll back to the previous player or tip over to the next one
    const finishRoll = Math.random()
    let finishType = 'clean'
    let mainEndPos = baseTarget
    let hangDuration = 0
    let settleDuration = 0

    if (finishRoll < 0.55) {
        finishType = 'rollback'
        mainEndPos = baseTarget + (0.54 + Math.random() * 0.09)
        hangDuration = 260
        settleDuration = 540
    } else if (finishRoll < 0.85) {
        finishType = 'tipover'
        mainEndPos = baseTarget - (0.51 + Math.random() * 0.06)
        hangDuration = 260
        settleDuration = 520
    }

    setOrderPhaseClass('centering')
    setOrderPointerColor(0)

    const startTime = performance.now()
    orderLastTickIdx = 0
    orderPendingSpin = { winnerIdx, baseTarget, spinStride, startedAt: startTime }

    function frame(now) {
        const elapsed = now - startTime

        if (elapsed < centerDuration) {
            const p = easeInOutCubic(elapsed / centerDuration)
            const pos = idleCenterPos + (0 - idleCenterPos) * p
            const stride = idleStride + (spinStride - idleStride) * p
            const cloneFade = Math.max(0, (p - 0.15) / 0.85)
            orderCurrentTrackPos = pos
            renderOrderWheelAt(pos, { cloneFade, strideOverride: stride })
            orderRafId = requestAnimationFrame(frame)
            return
        }

        if (elapsed < centerDuration + pauseDuration) {
            orderCurrentTrackPos = 0
            renderOrderWheelAt(0, { cloneFade: 1, strideOverride: spinStride })
            orderRafId = requestAnimationFrame(frame)
            return
        }

        if (orderPhase !== 'spinning') {
            setOrderPhaseClass('spinning')
        }

        const spinElapsed = elapsed - (centerDuration + pauseDuration)
        let pos = baseTarget
        let isDone = false
        let audioProgress = 1

        if (spinElapsed < spinDuration) {
            const t = spinElapsed / spinDuration
            pos = mainEndPos * sampleSpinEase(t)
            audioProgress = t
        } else if (finishType !== 'clean' && spinElapsed < spinDuration + hangDuration) {
            // Breathless pause right at the peg between two players
            pos = mainEndPos
        } else if (finishType !== 'clean' && spinElapsed < spinDuration + hangDuration + settleDuration) {
            const s = (spinElapsed - spinDuration - hangDuration) / settleDuration
            const easedSettle = easeInOutCubic(s)
            // Soft damped wobble as the wheel settles into the winning groove
            const wobble = Math.sin(s * Math.PI) * (finishType === 'rollback' ? -0.02 : 0.02)
            pos = mainEndPos + (baseTarget - mainEndPos) * easedSettle + wobble
            audioProgress = 0.96
        } else {
            pos = baseTarget
            isDone = true
        }

        orderCurrentTrackPos = pos

        const rounded = Math.round(pos)
        if (rounded !== orderLastTickIdx) {
            const isReverse = rounded < orderLastTickIdx
            orderLastTickIdx = rounded
            const underPointerIdx = ((rounded % n) + n) % n
            setOrderPointerColor(underPointerIdx)
            triggerOrderPointerTick(isReverse)
            playWheelTickSound(audioProgress)
        }

        if (!isDone) {
            renderOrderWheelAt(pos, { cloneFade: 1, strideOverride: spinStride })
            orderRafId = requestAnimationFrame(frame)
            return
        }

        orderRafId = null
        orderCurrentTrackPos = baseTarget
        renderOrderWheelAt(baseTarget, { cloneFade: 1, strideOverride: spinStride, winnerMode: true })
        finalizeOrderRound(winnerIdx)
    }

    orderRafId = requestAnimationFrame(frame)
}

function skipOrderAnimation() {
    if ((orderPhase !== 'centering' && orderPhase !== 'spinning') || !orderPendingSpin) return
    if (performance.now() - orderPendingSpin.startedAt < 180) return
    const { winnerIdx, baseTarget, spinStride } = orderPendingSpin
    stopOrderAnimation()
    orderPendingSpin = null
    orderCurrentTrackPos = baseTarget
    renderOrderWheelAt(baseTarget, { cloneFade: 1, strideOverride: spinStride, winnerMode: true })
    finalizeOrderRound(winnerIdx, { skipped: true })
}

function handleOrderAdvanceAction() {
    if (orderPhase === 'idle') {
        beginOrderSpin()
    } else if (orderPhase === 'centering' || orderPhase === 'spinning') {
        skipOrderAnimation()
    } else if (orderPhase === 'round-winner') {
        startNextOrderSpin()
    } else if (orderPhase === 'winner') {
        enterGameFromOrder()
    }
}

if (orderPage) {
    orderPage.addEventListener('click', handleOrderAdvanceAction)
}

document.addEventListener('keydown', (e) => {
    if (!document.body.classList.contains('is-order')) return
    if (e.key !== 'Enter' && e.key !== ' ') return
    e.preventDefault()
    handleOrderAdvanceAction()
})

/* ===========================
   Turn System & Pointer
   =========================== */
function positionTurnPointer(options = {}) {
    const { immediate = false } = options
    if (!turnPointer || !scoreContainer || activePlayers.length === 0) return
    const activeCard = player[currentTurnIdx]
    if (!activeCard || activeCard.style.display === 'none' || activeCard.offsetWidth === 0) return

    const centerX = activeCard.offsetLeft + (activeCard.offsetWidth / 2)
    const accent = COLOR_META[activePlayers[currentTurnIdx].color]?.hex || '#e09132'
    turnPointer.style.setProperty('--pointer-accent', accent)

    if (immediate) {
        turnPointer.classList.add('is-immediate')
        turnPointer.style.transform = `translate3d(${centerX.toFixed(1)}px, 0, 0) translateX(-50%)`
        void turnPointer.offsetWidth
        turnPointer.classList.remove('is-immediate')
    } else {
        turnPointer.style.transform = `translate3d(${centerX.toFixed(1)}px, 0, 0) translateX(-50%)`
    }
    turnPointer.classList.add('is-visible')
}

function setTurn(idx, options = {}) {
    if (activePlayers.length === 0) return
    currentTurnIdx = ((idx % activePlayers.length) + activePlayers.length) % activePlayers.length

    player.forEach((pEl, i) => {
        const isCurrent = i === currentTurnIdx && i < activePlayers.length
        pEl.classList.toggle('is-turn', isCurrent)
        if (isCurrent) {
            pEl.setAttribute('aria-current', 'true')
        } else {
            pEl.removeAttribute('aria-current')
        }
    })

    if (roundDisplay) {
        roundDisplay.innerText = `Round ${roundNumber}`
    }
    positionTurnPointer(options)
}

function advanceTurn() {
    if (activePlayers.length === 0) return
    const nextIdx = (currentTurnIdx + 1) % activePlayers.length
    const isNewRound = nextIdx === firstPlayerIdx
    if (isNewRound) {
        roundNumber += 1
    }
    setTurn(nextIdx)
    const active = activePlayers[currentTurnIdx]
    const msg = isNewRound ? `Round ${roundNumber} · ${active.name}'s turn` : `${active.name}'s turn`
    showToast(msg, { color: active.color })
}

if (nextTurnBtn) {
    nextTurnBtn.addEventListener('click', advanceTurn)
}

/* ===========================
   End Game Step Wizard & Podium
   =========================== */
const END_CULTURE_IMAGES = [
    { src: 'picture/culture-writing.jpg',  alt: 'Writing' },
    { src: 'picture/culture-medicine.jpg', alt: 'Medicine' },
    { src: 'picture/culture-pottery.jpg',  alt: 'Pottery' },
    { src: 'picture/culture-art.jpg',      alt: 'Art' },
    { src: 'picture/culture-music.jpg',    alt: 'Music' }
]

const END_STEPS = [
    {
        id: 'resources',
        shortLabel: 'ทรัพยากร',
        theme: 'is-amber',
        tag: 'ทรัพยากรคงเหลือ · 1 VP / ชิ้น',
        title: 'ไม้ / ดิน / หิน / ทอง ที่เหลืออยู่',
        desc: 'นับจำนวนทรัพยากรที่เหลือทั้งหมดรวมกัน (อาหารไม่นับคะแนน)'
    },
    {
        id: 'culture',
        shortLabel: 'การ์ดเขียว',
        theme: 'is-green',
        tag: 'การ์ดพื้นเขียว · Culture (n²)',
        title: 'นับสัญลักษณ์ไม่ซ้ำแล้วยกกำลังสอง',
        desc: 'ชุดที่ 1 คิด n₁² และหากมีใบซ้ำให้นับเป็นชุดที่ 2 คิด n₂² เพิ่มเติม เช่น 5 ไม่ซ้ำ + 2 ซ้ำ = 29 VP'
    },
    {
        id: 'farmers',
        shortLabel: 'ชาวนา',
        theme: 'is-sand',
        tag: 'การ์ดพื้นสีทราย · Multipliers',
        title: 'ชาวนา (Farmers)',
        desc: 'นับจำนวนรูปชาวนาบนการ์ด แล้วคูณด้วยระดับเกษตรกรรมบนกระดาน',
        img: 'picture/card-farmers.jpg',
        key: 'farmers',
        cardHint: 'จำนวนรูป',
        multKey: 'farmLevel',
        multHint: 'ระดับเกษตรกรรม',
        maxMult: 10
    },
    {
        id: 'tools',
        shortLabel: 'เครื่องมือ',
        theme: 'is-sand',
        tag: 'การ์ดพื้นสีทราย · Multipliers',
        title: 'คนทำเครื่องมือ (Tool Makers)',
        desc: 'นับจำนวนรูปคนทำเครื่องมือบนการ์ด แล้วคูณด้วยผลรวมค่าเครื่องมือทั้งหมด',
        img: 'picture/card-tools.jpg',
        key: 'tools',
        cardHint: 'จำนวนรูป',
        multKey: 'toolTotal',
        multHint: 'ค่าเครื่องมือรวม',
        maxMult: 12
    },
    {
        id: 'builders',
        shortLabel: 'ก่อสร้าง',
        theme: 'is-sand',
        tag: 'การ์ดพื้นสีทราย · Multipliers',
        title: 'ช่างก่อสร้าง (Hut Builders)',
        desc: 'นับจำนวนรูปช่างก่อสร้างบนการ์ด แล้วคูณด้วยจำนวนไทล์อาคารที่สร้างได้',
        img: 'picture/card-builders.jpg',
        key: 'builders',
        cardHint: 'จำนวนรูป',
        multKey: 'hutCount',
        multHint: 'จำนวนอาคาร',
        maxMult: 28
    },
    {
        id: 'shamans',
        shortLabel: 'หมอผี',
        theme: 'is-sand',
        tag: 'การ์ดพื้นสีทราย · Multipliers',
        title: 'หมอผี (Shamans)',
        desc: 'นับจำนวนรูปหมอผีบนการ์ด แล้วคูณด้วยจำนวนคนงานทั้งหมดของเผ่า',
        img: 'picture/card-shamans.jpg',
        key: 'shamans',
        cardHint: 'จำนวนรูป',
        multKey: 'workerCount',
        multHint: 'จำนวนคนงาน',
        maxMult: 10
    }
]

let endScoresState = []
let endCurrentStep = 0
let endViewMode = 'step' // 'step' | 'podium'
let endCountRaf = null
let endActiveFields = {}
let endLastTappedInput = null

function createEmptyEndScore() {
    return {
        culture1: 0,
        culture2: 0,
        farmers: 0,
        farmLevel: 0,
        tools: 0,
        toolTotal: 0,
        builders: 0,
        hutCount: 0,
        shamans: 0,
        workerCount: 0,
        resources: 0
    }
}

function ensureEndScoresState() {
    while (endScoresState.length < activePlayers.length) {
        endScoresState.push(createEmptyEndScore())
    }
    endScoresState.length = activePlayers.length
}

function getPlayerBaseScore(idx) {
    if (idx === 0) return scorePlayer1
    if (idx === 1) return scorePlayer2
    if (idx === 2) return scorePlayer3
    return scorePlayer4
}

function getStepPointsForPlayer(idx, stepId) {
    const s = endScoresState[idx] || createEmptyEndScore()
    if (stepId === 'culture') return s.culture1 * s.culture1 + s.culture2 * s.culture2
    if (stepId === 'farmers') return s.farmers * s.farmLevel
    if (stepId === 'tools') return s.tools * s.toolTotal
    if (stepId === 'builders') return s.builders * s.hutCount
    if (stepId === 'shamans') return s.shamans * s.workerCount
    if (stepId === 'resources') return s.resources
    return 0
}

function computePlayerFinalScore(idx) {
    const s = endScoresState[idx] || createEmptyEndScore()
    const base = getPlayerBaseScore(idx)
    const green = getStepPointsForPlayer(idx, 'culture')
    const farmersPts = getStepPointsForPlayer(idx, 'farmers')
    const toolsPts = getStepPointsForPlayer(idx, 'tools')
    const buildersPts = getStepPointsForPlayer(idx, 'builders')
    const shamansPts = getStepPointsForPlayer(idx, 'shamans')
    const sand = farmersPts + toolsPts + buildersPts + shamansPts
    const resources = getStepPointsForPlayer(idx, 'resources')
    const total = base + green + sand + resources
    const tieBreaker = s.farmLevel + s.toolTotal + s.workerCount
    return { base, green, sand, resources, total, tieBreaker, farmersPts, toolsPts, buildersPts, shamansPts }
}

function computeTotalsUpToStep(idx, maxStepIdx) {
    let total = getPlayerBaseScore(idx)
    for (let i = 0; i <= maxStepIdx; i++) {
        if (END_STEPS[i]) {
            total += getStepPointsForPlayer(idx, END_STEPS[i].id)
        }
    }
    return total
}

function computeTieBreakerUpToStep(idx, maxStepIdx) {
    const s = endScoresState[idx] || createEmptyEndScore()
    let tb = 0
    for (let i = 0; i <= maxStepIdx; i++) {
        const id = END_STEPS[i]?.id
        if (id === 'farmers') tb += s.farmLevel
        else if (id === 'tools') tb += s.toolTotal
        else if (id === 'shamans') tb += s.workerCount
    }
    return tb
}

function getRankedAtStep(maxStepIdx) {
    const isFinal = maxStepIdx === END_STEPS.length - 1
    const list = activePlayers.map((p, idx) => {
        const prevTotal = maxStepIdx >= 0 ? computeTotalsUpToStep(idx, maxStepIdx - 1) : getPlayerBaseScore(idx)
        const total = maxStepIdx >= 0 ? computeTotalsUpToStep(idx, maxStepIdx) : getPlayerBaseScore(idx)
        const gain = total - prevTotal
        const tieBreaker = maxStepIdx >= 0 ? computeTieBreakerUpToStep(idx, maxStepIdx) : 0
        return { idx, name: p.name, color: p.color, prevTotal, total, gain, tieBreaker }
    })
    // Intermediate podiums break VP ties by initial turn order; final podium uses official Tie-Breaker first.
    list.sort((a, b) => (b.total - a.total) || (isFinal ? b.tieBreaker - a.tieBreaker : 0) || (a.idx - b.idx))
    return list.map((item, i) => ({ ...item, rank: i + 1 }))
}

function stopEndPodiumEffects() {
    if (endCountRaf !== null) {
        cancelAnimationFrame(endCountRaf)
        endCountRaf = null
    }
    if (endConfetti) {
        endConfetti.innerHTML = ''
    }
}

function playPodiumFanfare(isFinal = false, isOvertake = false) {
    const ctx = unlockOrderAudio()
    if (!ctx || ctx.state !== 'running') return
    try {
        const t = ctx.currentTime
        const notes = isFinal
            ? [
                { f: 523.25, d: 0.00, dur: 0.28, v: 0.16 },
                { f: 659.25, d: 0.10, dur: 0.28, v: 0.16 },
                { f: 783.99, d: 0.20, dur: 0.34, v: 0.18 },
                { f: 1046.5, d: 0.32, dur: 0.75, v: 0.22 }
            ]
            : isOvertake
                ? [
                    { f: 440.00, d: 0.00, dur: 0.22, v: 0.15 },
                    { f: 554.37, d: 0.09, dur: 0.24, v: 0.16 },
                    { f: 659.25, d: 0.18, dur: 0.28, v: 0.17 },
                    { f: 880.00, d: 0.28, dur: 0.52, v: 0.20 }
                ]
                : [
                    { f: 523.25, d: 0.00, dur: 0.26, v: 0.13 },
                    { f: 659.25, d: 0.09, dur: 0.42, v: 0.16 }
                ]
        notes.forEach(({ f, d, dur, v }) => {
            const osc = ctx.createOscillator()
            const gain = ctx.createGain()
            osc.type = 'triangle'
            osc.frequency.setValueAtTime(f, t + d)
            gain.gain.setValueAtTime(0.001, t + d)
            gain.gain.linearRampToValueAtTime(v, t + d + 0.012)
            gain.gain.exponentialRampToValueAtTime(0.001, t + d + dur)
            osc.connect(gain)
            gain.connect(ctx.destination)
            osc.start(t + d)
            osc.stop(t + d + dur + 0.02)
        })
    } catch {}
}

function launchEndConfetti() {
    if (!endConfetti) return
    endConfetti.innerHTML = ''
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const colors = ['#f7c57c', '#e09132', '#e05246', '#4d8fe8', '#e8c443', '#4aa86b', '#fff5dc']
    for (let i = 0; i < 48; i++) {
        const piece = document.createElement('span')
        piece.className = 'end-confetti-piece'
        piece.style.left = `${Math.random() * 100}%`
        piece.style.backgroundColor = colors[i % colors.length]
        piece.style.setProperty('--dur', `${(2.2 + Math.random() * 1.8).toFixed(2)}s`)
        piece.style.setProperty('--delay', `${(Math.random() * 0.65).toFixed(2)}s`)
        piece.style.setProperty('--drift', `${Math.round((Math.random() - 0.5) * 140)}px`)
        piece.style.setProperty('--spin', `${Math.round(360 + Math.random() * 540)}deg`)
        endConfetti.appendChild(piece)
    }
}

function buildStepperHTML(playerIdx, field, value, hint, max = 99) {
    return `
        <div class="end-stepper-group">
            <div class="end-stepper">
                <button type="button" class="end-step-btn" data-player="${playerIdx}" data-field="${field}" data-delta="-1" data-max="${max}" aria-label="Decrease ${field}">−</button>
                <input type="text" inputmode="numeric" readonly class="end-step-input" data-player="${playerIdx}" data-field="${field}" data-max="${max}" value="${value}" aria-label="${hint}">
                <button type="button" class="end-step-btn" data-player="${playerIdx}" data-field="${field}" data-delta="1" data-max="${max}" aria-label="Increase ${field}">+</button>
            </div>
            <span class="end-stepper-hint">${hint}</span>
        </div>
    `
}

function selectEndInputField(playerIdx, field) {
    if (!endPlayersGrid) return
    endActiveFields[playerIdx] = field
    const card = endPlayersGrid.querySelector(`.end-pcard[data-player="${playerIdx}"]`)
    if (!card) return
    card.querySelectorAll('.end-step-input').forEach(inp => {
        inp.classList.toggle('is-target', inp.dataset.field === field)
    })
    const quickRow = card.querySelector('.end-quick-row')
    if (quickRow) quickRow.classList.remove('is-waiting')
}

function renderEndProgress() {
    if (!endProgress) return
    endProgress.innerHTML = ''
    END_STEPS.forEach((st, i) => {
        const pill = document.createElement('button')
        pill.type = 'button'
        pill.className = 'end-prog-pill'
        if (i < endCurrentStep || (endViewMode === 'podium' && i === endCurrentStep)) {
            pill.classList.add('is-done')
        }
        if (i === endCurrentStep) {
            pill.classList.add('is-current')
        }
        pill.innerHTML = `<span class="end-prog-num">${i + 1}</span><span>${st.shortLabel}</span>`
        pill.addEventListener('click', () => {
            stopEndPodiumEffects()
            endCurrentStep = i
            endViewMode = 'step'
            renderEndScoringPage()
        })
        endProgress.appendChild(pill)
    })
}

function updateStepCardFormula(playerIdx) {
    if (!endPlayersGrid) return
    const card = endPlayersGrid.querySelector(`.end-pcard[data-player="${playerIdx}"]`)
    if (!card) return
    const step = END_STEPS[endCurrentStep]
    const s = endScoresState[playerIdx]
    const pts = getStepPointsForPlayer(playerIdx, step.id)
    const gainEl = card.querySelector('.end-pcard-gain')
    if (gainEl) gainEl.innerText = `+${pts} VP`
    const formulaEl = card.querySelector('.end-pcard-formula')
    if (!formulaEl) return
    if (step.id === 'culture') {
        const parts = []
        if (s.culture1 > 0) parts.push(`${s.culture1}² (${s.culture1 * s.culture1})`)
        if (s.culture2 > 0) parts.push(`${s.culture2}² (${s.culture2 * s.culture2})`)
        formulaEl.innerText = parts.length ? `${parts.join(' + ')} = ${pts} VP` : `รวมสะสมตอนนี้: ${computeTotalsUpToStep(playerIdx, endCurrentStep)} VP`
    } else if (step.id === 'resources') {
        formulaEl.innerText = `${s.resources} × 1 = ${pts} VP · สะสม ${computeTotalsUpToStep(playerIdx, endCurrentStep)} VP`
    } else {
        formulaEl.innerText = `${s[step.key]} × ${s[step.multKey]} = ${pts} VP · สะสม ${computeTotalsUpToStep(playerIdx, endCurrentStep)} VP`
    }
}

function renderEndStepView() {
    stopEndPodiumEffects()
    const step = END_STEPS[endCurrentStep]
    if (endEyebrow) endEyebrow.innerText = `Official Scoring · ขั้นตอนที่ ${endCurrentStep + 1} / ${END_STEPS.length}`
    if (endTitle) endTitle.innerText = step.title
    if (endStepView) endStepView.hidden = false
    if (endPodiumView) endPodiumView.hidden = true

    if (endHeroCard) {
        endHeroCard.className = `end-hero-card ${step.theme}`
        let artHTML = ''
        if (step.id === 'culture') {
            artHTML = `<div class="end-hero-culture">${END_CULTURE_IMAGES.map(c => `<img src="${c.src}" alt="${c.alt}">`).join('')}</div>`
        } else if (step.id === 'resources') {
            artHTML = `<div class="end-hero-resources">
                <img src="picture/wood.png" alt="Wood">
                <img src="picture/clay.png" alt="Clay">
                <img src="picture/stone.png" alt="Stone">
                <img src="picture/gold.png" alt="Gold">
            </div>`
        } else {
            artHTML = `<img class="end-hero-art" src="${step.img}" alt="${step.title}">`
        }
        endHeroCard.innerHTML = `
            ${artHTML}
            <div class="end-hero-info">
                <span class="end-hero-tag">${step.tag}</span>
                <h2 class="end-hero-name">${step.title}</h2>
                <p class="end-hero-desc">${step.desc}</p>
            </div>
        `
    }

    if (endPlayersGrid) {
        endPlayersGrid.innerHTML = ''
        endActiveFields = {}
        endLastTappedInput = null
        activePlayers.forEach((p, idx) => {
            const s = endScoresState[idx]
            const card = document.createElement('article')
            card.className = 'end-pcard'
            card.dataset.player = String(idx)
            card.dataset.color = p.color

            let controlsHTML = ''
            const hasSingleField = step.id === 'resources'
            if (step.id === 'culture') {
                controlsHTML = `
                    ${buildStepperHTML(idx, 'culture1', s.culture1, 'ชุดที่ 1 (ไม่ซ้ำ)', 8)}
                    <span class="end-mult-times">+</span>
                    ${buildStepperHTML(idx, 'culture2', s.culture2, 'ชุดที่ 2 (ซ้ำ)', 8)}
                `
            } else if (step.id === 'resources') {
                controlsHTML = buildStepperHTML(idx, 'resources', s.resources, 'จำนวนชิ้น (ไม่รวมอาหาร)', 99)
            } else {
                controlsHTML = `
                    ${buildStepperHTML(idx, step.key, s[step.key], step.cardHint, 12)}
                    <span class="end-mult-times">×</span>
                    ${buildStepperHTML(idx, step.multKey, s[step.multKey], step.multHint, step.maxMult)}
                `
            }

            card.innerHTML = `
                <div class="end-pcard-head">
                    <div class="end-pcard-player">
                        <span class="end-card-dot"></span>
                        <span class="end-pcard-name">${p.name.replace(/</g, '&lt;')}</span>
                    </div>
                    <span class="end-pcard-gain">+${getStepPointsForPlayer(idx, step.id)} VP</span>
                </div>
                <div class="end-pcard-controls">${controlsHTML}</div>
                <div class="end-quick-row${hasSingleField ? '' : ' is-waiting'}" data-player="${idx}" role="group" aria-label="เพิ่มแต้มด่วน">
                    <button type="button" class="end-quick-btn" data-player="${idx}" data-delta="1">+1</button>
                    <button type="button" class="end-quick-btn" data-player="${idx}" data-delta="3">+3</button>
                    <button type="button" class="end-quick-btn" data-player="${idx}" data-delta="5">+5</button>
                    <button type="button" class="end-quick-btn" data-player="${idx}" data-delta="10">+10</button>
                </div>
                <div class="end-pcard-formula"></div>
            `
            endPlayersGrid.appendChild(card)
            if (hasSingleField) {
                selectEndInputField(idx, 'resources')
            }
            updateStepCardFormula(idx)
        })
    }

    if (endPrevStepBtn) {
        endPrevStepBtn.disabled = endCurrentStep === 0
    }
    if (endNextStepLabel) {
        endNextStepLabel.innerText = endCurrentStep === END_STEPS.length - 1
            ? 'ดูผู้ชนะบนโพเดียม'
            : 'ต่อไป · ดูอันดับ'
    }
}

function getPodiumVisualOrder(ranked) {
    if (ranked.length === 2) {
        return [
            { item: ranked[0], height: 192, delay: 260 },
            { item: ranked[1], height: 136, delay: 80 }
        ]
    }
    if (ranked.length === 3) {
        return [
            { item: ranked[1], height: 146, delay: 180 },
            { item: ranked[0], height: 198, delay: 360 },
            { item: ranked[2], height: 116, delay: 60 }
        ]
    }
    return [
        { item: ranked[1], height: 152, delay: 220 },
        { item: ranked[0], height: 204, delay: 400 },
        { item: ranked[2], height: 126, delay: 120 },
        { item: ranked[3], height: 106, delay: 20 }
    ]
}

const END_ICONS = {
    trophy: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>`,
    flame: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/></svg>`,
    crown: `<svg viewBox="0 0 24 24" fill="currentColor" stroke="#fff3c9" stroke-width="1.2" stroke-linejoin="round" aria-hidden="true"><path d="M3 18L2 7l5.5 4.2L12 4l4.5 7.2L22 7l-1 11H3z"/><rect x="3" y="19.2" width="18" height="2" rx="1" fill="currentColor"/></svg>`,
    scale: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="M7 21h10"/><path d="M12 3v18"/><path d="M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2"/></svg>`,
    equal: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="5" x2="19" y1="9" y2="9"/><line x1="5" x2="19" y1="15" y2="15"/></svg>`,
    trendingUp: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></svg>`,
    swords: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="14.5 17.5 3 6 3 3 6 3 17.5 14.5"/><line x1="13" x2="19" y1="19" y2="13"/><line x1="16" x2="20" y1="16" y2="20"/><line x1="19" x2="21" y1="21" y2="19"/><polyline points="14.5 6.5 18 3 21 3 21 6 17.5 9.5"/><line x1="5" x2="9" y1="14" y2="18"/><line x1="7" x2="4" y1="17" y2="20"/><line x1="3" x2="5" y1="19" y2="21"/></svg>`,
    chart: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" x2="18" y1="20" y2="10"/><line x1="12" x2="12" y1="20" y2="4"/><line x1="6" x2="6" y1="20" y2="14"/></svg>`
}

function buildEndGameAnalysisHTML(ranked) {
    if (!ranked || ranked.length < 2) return ''
    const winner = ranked[0]
    const runnerUp = ranked[1]
    const wScores = computePlayerFinalScore(winner.idx)
    const rScores = computePlayerFinalScore(runnerUp.idx)
    const wColor = COLOR_META[winner.color]?.hex || '#e09132'
    const esc = (str) => String(str).replace(/</g, '&lt;')

    const cats = [
        { key: 'base',       label: 'คะแนนระหว่างเกม' },
        { key: 'green',      label: 'การ์ดพื้นเขียว (n²)' },
        { key: 'farmersPts', label: 'ชาวนา' },
        { key: 'toolsPts',   label: 'เครื่องมือ' },
        { key: 'buildersPts',label: 'ก่อสร้าง' },
        { key: 'shamansPts', label: 'หมอผี' },
        { key: 'resources',  label: 'ทรัพยากรคงเหลือ' }
    ]

    const catDiffs = cats.map(c => ({
        ...c,
        wVal: wScores[c.key],
        rVal: rScores[c.key],
        diff: wScores[c.key] - rScores[c.key]
    }))

    const sortedByGain = [...catDiffs].sort((a, b) => b.diff - a.diff)
    const topGain = sortedByGain[0]
    const topLoss = [...catDiffs].sort((a, b) => a.diff - b.diff)[0]
    const winnerBest = cats
        .map(c => ({ label: c.label, val: wScores[c.key] }))
        .sort((a, b) => b.val - a.val)[0]

    const margin = winner.total - runnerUp.total
    const isExactTie = margin === 0 && winner.tieBreaker === runnerUp.tieBreaker
    const isTieBreakWin = margin === 0 && winner.tieBreaker > runnerUp.tieBreaker

    let marginBadge = `ชนะห่าง ${margin} VP`
    if (isExactTie) marginBadge = `ตัดสินจากลำดับเริ่มเล่น (${winner.total} VP)`
    else if (isTieBreakWin) marginBadge = `ชนะด้วย Tie-Breaker (${winner.tieBreaker} vs ${runnerUp.tieBreaker})`
    else if (margin <= 5) marginBadge = `เฉือนชนะสูสี +${margin} VP`
    else if (margin >= 20) marginBadge = `ชนะขาดลอย +${margin} VP`

    const bullets = []
    if (isTieBreakWin) {
        const ws = endScoresState[winner.idx] || createEmptyEndScore()
        const rs = endScoresState[runnerUp.idx] || createEmptyEndScore()
        bullets.push(`
            <div class="end-analysis-item" style="--a-accent:${wColor}">
                <span class="end-analysis-icon">${END_ICONS.scale}</span>
                <span class="end-analysis-text"><strong>${esc(winner.name)}</strong> และ <strong>${esc(runnerUp.name)}</strong> จบเท่ากันที่ <strong>${winner.total} VP</strong> แต่ ${esc(winner.name)} ชนะจาก Tie-Breaker (<span class="end-analysis-pos">เกษตร ${ws.farmLevel} + เครื่องมือ ${ws.toolTotal} + คนงาน ${ws.workerCount} = ${winner.tieBreaker}</span> vs ${rs.farmLevel} + ${rs.toolTotal} + ${rs.workerCount} = ${runnerUp.tieBreaker})</span>
            </div>
        `)
    } else if (isExactTie) {
        bullets.push(`
            <div class="end-analysis-item" style="--a-accent:${wColor}">
                <span class="end-analysis-icon">${END_ICONS.equal}</span>
                <span class="end-analysis-text"><strong>${esc(winner.name)}</strong> และ <strong>${esc(runnerUp.name)}</strong> เท่ากันทั้งคะแนนรวม (<strong>${winner.total} VP</strong>) และ Tie-Breaker (<strong>${winner.tieBreaker}</strong>) จึงเรียงจากลำดับการเริ่มเล่นตอนแรกสุด (ลำดับที่ ${winner.idx + 1} ก่อนลำดับที่ ${runnerUp.idx + 1})</span>
            </div>
        `)
    } else if (topGain && topGain.diff > 0) {
        bullets.push(`
            <div class="end-analysis-item" style="--a-accent:${wColor}">
                <span class="end-analysis-icon">${END_ICONS.trendingUp}</span>
                <span class="end-analysis-text"><strong>จุดตัดสินเกม:</strong> เทียบกับ <strong>${esc(runnerUp.name)}</strong> (${runnerUp.total} VP), <strong>${esc(winner.name)}</strong> ชนะขาดที่สุดที่หมวด <strong>${topGain.label}</strong> (<span class="end-analysis-pos">+${topGain.diff} VP</span> · ${topGain.wVal} vs ${topGain.rVal})</span>
            </div>
        `)
    }

    if (winnerBest && winnerBest.val > 0) {
        bullets.push(`
            <div class="end-analysis-item" style="--a-accent:${wColor}">
                <span class="end-analysis-icon">${END_ICONS.trophy}</span>
                <span class="end-analysis-text"><strong>จุดแข็งของ ${esc(winner.name)}:</strong> ทำแต้มสูงสุดจากหมวด <strong>${winnerBest.label}</strong> (<strong>${winnerBest.val} VP</strong>)</span>
            </div>
        `)
    }

    if (topLoss && topLoss.diff < 0) {
        const rColor = COLOR_META[runnerUp.color]?.hex || '#4d8fe8'
        bullets.push(`
            <div class="end-analysis-item" style="--a-accent:${rColor}">
                <span class="end-analysis-icon">${END_ICONS.swords}</span>
                <span class="end-analysis-text"><strong>${esc(runnerUp.name)}</strong> เหนือกว่าในหมวด <strong>${topLoss.label}</strong> (<span class="end-analysis-pos">+${Math.abs(topLoss.diff)} VP</span> · ${topLoss.rVal} vs ${topLoss.wVal}) แต่ยังไม่พอแซง</span>
            </div>
        `)
    }

    const otherPlayersHTML = ranked.slice(1).map(p => {
        const pScores = computePlayerFinalScore(p.idx)
        const pColor = COLOR_META[p.color]?.hex || '#e09132'
        const gap = winner.total - p.total
        const diffsVsWinner = cats
            .map(c => ({ label: c.label, diff: pScores[c.key] - wScores[c.key], val: pScores[c.key], wVal: wScores[c.key] }))
        const worst = [...diffsVsWinner].sort((a, b) => a.diff - b.diff)[0]
        const bestOwn = [...diffsVsWinner].sort((a, b) => b.val - a.val)[0]

        const gapText = gap === 0
            ? (p.tieBreaker === winner.tieBreaker
                ? `แพ้ลำดับเริ่มเล่น (#${p.idx + 1} vs #${winner.idx + 1})`
                : `แพ้ Tie-Breaker (${p.tieBreaker} vs ${winner.tieBreaker})`)
            : `<span class="end-analysis-neg">-${gap} VP</span>`

        const deficitLine = worst && worst.diff < 0
            ? `ตามมากสุดที่ <strong>${worst.label}</strong> (<span class="end-analysis-neg">${worst.diff} VP</span> · ${worst.val} vs ${worst.wVal})`
            : `คะแนนแต่ละหมวดใกล้เคียงผู้ชนะมาก`

        const strengthLine = bestOwn && bestOwn.val > 0
            ? `จุดแข็ง: <strong>${bestOwn.label}</strong> (${bestOwn.val} VP)`
            : ''

        return `
            <div class="end-analysis-pcard" style="--ap-accent:${pColor}">
                <div class="end-analysis-phead">
                    <span>#${p.rank} ${esc(p.name)}</span>
                    <span>${gapText}</span>
                </div>
                <div>${deficitLine}</div>
                ${strengthLine ? `<div>${strengthLine}</div>` : ''}
            </div>
        `
    }).join('')

    return `
        <div class="end-analysis-head">
            <h3 class="end-analysis-title">${END_ICONS.chart}<span>วิเคราะห์ผลแพ้-ชนะ</span></h3>
            <span class="end-analysis-margin">${marginBadge}</span>
        </div>
        <div class="end-analysis-list">${bullets.join('')}</div>
        <div class="end-analysis-players">${otherPlayersHTML}</div>
    `
}

function renderEndPodiumView() {
    stopEndPodiumEffects()
    const step = END_STEPS[endCurrentStep]
    const isFinal = endCurrentStep === END_STEPS.length - 1
    const prevRanked = getRankedAtStep(endCurrentStep - 1)
    const ranked = getRankedAtStep(endCurrentStep)
    const leader = ranked[0]
    const runnerUp = ranked[1]
    const isOrderTieWin = !!runnerUp && leader.total === runnerUp.total && leader.tieBreaker === runnerUp.tieBreaker
    const isOvertake = prevRanked.length > 0 && prevRanked[0].idx !== leader.idx

    if (endStepView) endStepView.hidden = true
    if (endPodiumView) endPodiumView.hidden = false
    if (endEyebrow) {
        endEyebrow.innerText = isFinal
            ? 'Grand Finale · สรุปผลการแข่งขัน'
            : `อันดับล่าสุดหลังนับ ${step.shortLabel} (${endCurrentStep + 1} / ${END_STEPS.length})`
    }
    if (endTitle) {
        endTitle.innerText = isFinal ? 'แท่นประกาศผู้ชนะ' : `สรุปอันดับ · ${step.shortLabel}`
    }

    if (endPodiumBanner) {
        if (isFinal) {
            const headline = `${leader.name} คว้าชัยชนะ!`
            const sub = isOrderTieWin
                ? `คะแนนรวม ${leader.total} VP · Tie-Breaker ${leader.tieBreaker} · ตัดสินจากลำดับเริ่มเล่น`
                : `คะแนนรวม ${leader.total} VP · Tie-Breaker ${leader.tieBreaker}`
            endPodiumBanner.hidden = false
            endPodiumBanner.innerHTML = `
                <span class="end-podium-kicker is-champion">${END_ICONS.trophy}<span>CHAMPION</span></span>
                <h2 class="end-podium-headline">${headline}</h2>
                <p class="end-podium-sub">${sub}</p>
            `
        } else if (isOvertake) {
            endPodiumBanner.hidden = false
            endPodiumBanner.innerHTML = `
                <span class="end-podium-kicker is-overtake">${END_ICONS.flame}<span>แซงขึ้นอันดับ 1!</span></span>
                <h2 class="end-podium-headline">${leader.name} ขึ้นนำด้วย ${leader.total} VP</h2>
            `
        } else {
            endPodiumBanner.hidden = true
            endPodiumBanner.innerHTML = ''
        }
    }

    const scoreNodes = []
    if (endPodiumStage) {
        endPodiumStage.innerHTML = ''
        const visualSlots = getPodiumVisualOrder(ranked)
        visualSlots.forEach(({ item, height, delay }) => {
            const col = document.createElement('div')
            col.className = 'end-podium-col'
            if (item.rank === 1) col.classList.add('is-first')
            const meta = COLOR_META[item.color]
            col.style.setProperty('--p-accent', meta ? meta.hex : '#e09132')
            col.style.setProperty('--p-height', `${height}px`)
            col.style.setProperty('--p-delay', `${delay}ms`)

            const filter = meta
                ? `${meta.filter} drop-shadow(0 12px 18px rgba(0,0,0,0.55))`
                : 'drop-shadow(0 12px 18px rgba(0,0,0,0.55))'
            const crownHTML = item.rank === 1 ? `<span class="end-podium-crown" aria-hidden="true">${END_ICONS.crown}</span>` : ''
            const gainHTML = item.gain > 0 ? `<span class="end-podium-gain">+${item.gain} VP</span>` : ''

            col.innerHTML = `
                ${gainHTML}
                ${crownHTML}
                <img class="end-podium-meeple" src="charactor.png" alt="${item.name.replace(/</g, '&lt;')}" style="filter:${filter}">
                <div class="end-podium-block">
                    <span class="end-podium-rank">#${item.rank}</span>
                    <span class="end-podium-name">${item.name.replace(/</g, '&lt;')}</span>
                    <div class="end-podium-score"><em style="font-style:normal">${item.prevTotal}</em><small>VP</small></div>
                </div>
            `
            endPodiumStage.appendChild(col)
            scoreNodes.push({
                el: col.querySelector('.end-podium-score em'),
                from: item.prevTotal,
                to: item.total
            })
        })
    }

    // Animate score count-up for excitement
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) {
        scoreNodes.forEach(n => { n.el.innerText = String(n.to) })
    } else {
        const startTime = performance.now()
        const dur = 880
        function tick(now) {
            const p = Math.min((now - startTime) / dur, 1)
            const eased = 1 - Math.pow(1 - p, 3)
            scoreNodes.forEach(n => {
                n.el.innerText = String(Math.round(n.from + (n.to - n.from) * eased))
            })
            if (p < 1) {
                endCountRaf = requestAnimationFrame(tick)
            } else {
                endCountRaf = null
            }
        }
        endCountRaf = requestAnimationFrame(tick)
    }

    // Post-game win/loss analysis
    if (endPodiumAnalysis) {
        endPodiumAnalysis.hidden = !isFinal
        if (isFinal) {
            endPodiumAnalysis.innerHTML = buildEndGameAnalysisHTML(ranked)
        } else {
            endPodiumAnalysis.innerHTML = ''
        }
    }

    // Final full breakdown cards
    if (endPodiumBreakdown) {
        endPodiumBreakdown.hidden = !isFinal
        if (isFinal) {
            endPodiumBreakdown.innerHTML = ranked.map(item => {
                const r = computePlayerFinalScore(item.idx)
                const accent = COLOR_META[item.color]?.hex || '#e09132'
                return `
                    <div class="end-break-card" style="--b-accent:${accent}">
                        <div class="end-break-head">
                            <span>#${item.rank} ${item.name.replace(/</g, '&lt;')}</span>
                            <span>${r.total} VP</span>
                        </div>
                        <div class="end-break-row"><span>ระหว่างเกม</span><span>${r.base}</span></div>
                        <div class="end-break-row"><span>การ์ดเขียว (n²)</span><span>+${r.green}</span></div>
                        <div class="end-break-row"><span>ชาวนา</span><span>+${r.farmersPts}</span></div>
                        <div class="end-break-row"><span>เครื่องมือ</span><span>+${r.toolsPts}</span></div>
                        <div class="end-break-row"><span>ก่อสร้าง</span><span>+${r.buildersPts}</span></div>
                        <div class="end-break-row"><span>หมอผี</span><span>+${r.shamansPts}</span></div>
                        <div class="end-break-row"><span>ทรัพยากรคงเหลือ</span><span>+${r.resources}</span></div>
                        <div class="end-break-row end-break-tb"><span>Tie-Breaker</span><span>${r.tieBreaker}</span></div>
                    </div>
                `
            }).join('')
        }
    }

    if (endPodiumContinueBtn) {
        endPodiumContinueBtn.hidden = isFinal
    }
    if (endPodiumContinueLabel && !isFinal) {
        endPodiumContinueLabel.innerText = `ต่อไป: ${END_STEPS[endCurrentStep + 1].shortLabel}`
    }
    if (endNewGameBtn) {
        endNewGameBtn.hidden = !isFinal
    }

    unlockOrderAudio()
    playPodiumFanfare(isFinal, isOvertake)
    if (isFinal) {
        launchEndConfetti()
        showToast(isOrderTieWin
            ? `ผู้ชนะ: ${leader.name} (${leader.total} VP · ลำดับเริ่มเล่น)`
            : `ผู้ชนะ: ${leader.name} (${leader.total} VP)`,
            { color: leader.color, duration: 4200 }
        )
    } else if (isOvertake) {
        showToast(`${leader.name} แซงขึ้นอันดับ 1 (${leader.total} VP)`, { color: leader.color, duration: 3000 })
    } else {
        showToast(`อันดับ 1: ${leader.name} (${leader.total} VP)`, { color: leader.color, duration: 2400 })
    }
}

function renderEndScoringPage() {
    ensureEndScoresState()
    renderEndProgress()
    if (endViewMode === 'podium') {
        renderEndPodiumView()
    } else {
        renderEndStepView()
    }
}

function setEndScoreField(playerIdx, field, rawVal, max = 99) {
    ensureEndScoresState()
    const num = Math.max(0, Math.min(max, Math.floor(Number(rawVal) || 0)))
    endScoresState[playerIdx][field] = num
    const input = endPlayersGrid?.querySelector(`.end-step-input[data-player="${playerIdx}"][data-field="${field}"]`)
    if (input && input.value !== String(num)) {
        input.value = String(num)
    }
    updateStepCardFormula(playerIdx)
}

if (endPlayersGrid) {
    endPlayersGrid.addEventListener('click', (e) => {
        const input = e.target.closest('.end-step-input')
        if (input) {
            const playerIdx = Number(input.dataset.player)
            const field = input.dataset.field
            const isSameTapped = Boolean(
                endLastTappedInput &&
                endLastTappedInput.playerIdx === playerIdx &&
                endLastTappedInput.field === field
            )
            if (isSameTapped && input.readOnly) {
                input.readOnly = false
                input.classList.add('is-typing')
                input.focus()
                input.select()
            } else {
                selectEndInputField(playerIdx, field)
                endLastTappedInput = { playerIdx, field }
            }
            return
        }

        const quickBtn = e.target.closest('.end-quick-btn')
        if (quickBtn) {
            const playerIdx = Number(quickBtn.dataset.player)
            const delta = Number(quickBtn.dataset.delta)
            const field = endActiveFields[playerIdx]
            if (!field) {
                const card = endPlayersGrid.querySelector(`.end-pcard[data-player="${playerIdx}"]`)
                if (card) {
                    card.querySelectorAll('.end-stepper').forEach(el => replayAnimation(el, 'is-pick-prompt'))
                }
                showToast('แตะเลือกช่องตัวเลขก่อนกดปุ่ม +', { color: activePlayers[playerIdx]?.color, duration: 1800 })
                return
            }
            const targetInput = endPlayersGrid.querySelector(`.end-step-input[data-player="${playerIdx}"][data-field="${field}"]`)
            const max = Number(targetInput?.dataset.max) || 99
            ensureEndScoresState()
            const cur = endScoresState[playerIdx]?.[field] || 0
            setEndScoreField(playerIdx, field, cur + delta, max)
            endLastTappedInput = null
            return
        }

        const btn = e.target.closest('.end-step-btn')
        if (!btn) return
        const playerIdx = Number(btn.dataset.player)
        const field = btn.dataset.field
        const delta = Number(btn.dataset.delta)
        const max = Number(btn.dataset.max) || 99
        selectEndInputField(playerIdx, field)
        endLastTappedInput = null
        ensureEndScoresState()
        const cur = endScoresState[playerIdx]?.[field] || 0
        setEndScoreField(playerIdx, field, cur + delta, max)
    })

    endPlayersGrid.addEventListener('keydown', (e) => {
        if (e.key !== 'Enter') return
        const input = e.target.closest('.end-step-input')
        if (!input || input.readOnly) return
        e.preventDefault()
        input.blur()
    })

    endPlayersGrid.addEventListener('input', (e) => {
        const input = e.target.closest('.end-step-input')
        if (!input) return
        const digits = input.value.replace(/\D/g, '')
        const playerIdx = Number(input.dataset.player)
        const field = input.dataset.field
        const max = Number(input.dataset.max) || 99
        const num = Math.min(max, Number(digits) || 0)
        input.value = digits === '' ? '' : String(num)
        ensureEndScoresState()
        endScoresState[playerIdx][field] = num
        updateStepCardFormula(playerIdx)
    })

    endPlayersGrid.addEventListener('blur', (e) => {
        const input = e.target.closest('.end-step-input')
        if (!input) return
        const wasTyping = !input.readOnly
        const playerIdx = Number(input.dataset.player)
        const field = input.dataset.field
        const max = Number(input.dataset.max) || 99
        setEndScoreField(playerIdx, field, input.value, max)
        input.readOnly = true
        input.classList.remove('is-typing')
        if (wasTyping) {
            endLastTappedInput = null
        }
    }, true)
}

if (endPrevStepBtn) {
    endPrevStepBtn.addEventListener('click', () => {
        if (endCurrentStep <= 0) return
        endCurrentStep -= 1
        endViewMode = 'step'
        window.scrollTo({ top: 0, behavior: getScrollBehavior() })
        renderEndScoringPage()
    })
}

if (endNextStepBtn) {
    endNextStepBtn.addEventListener('click', () => {
        endViewMode = 'podium'
        window.scrollTo({ top: 0, behavior: getScrollBehavior() })
        renderEndScoringPage()
    })
}

if (endPodiumEditBtn) {
    endPodiumEditBtn.addEventListener('click', () => {
        stopEndPodiumEffects()
        endViewMode = 'step'
        window.scrollTo({ top: 0, behavior: getScrollBehavior() })
        renderEndScoringPage()
    })
}

if (endPodiumContinueBtn) {
    endPodiumContinueBtn.addEventListener('click', () => {
        stopEndPodiumEffects()
        if (endCurrentStep < END_STEPS.length - 1) {
            endCurrentStep += 1
            endViewMode = 'step'
            window.scrollTo({ top: 0, behavior: getScrollBehavior() })
            renderEndScoringPage()
        }
    })
}

if (endGameBtn) {
    endGameBtn.addEventListener('click', () => {
        if (!hasStartedGame) return
        ensureEndScoresState()
        endViewMode = 'step'
        navigateTo('/end')
        showToast('Final scoring · ใส่คะแนนทีละการ์ด!')
    })
}

if (endBackBtn) {
    endBackBtn.addEventListener('click', () => {
        stopEndPodiumEffects()
        navigateTo('/game')
    })
}

function resetFullGame() {
    stopOrderAnimation()
    stopEndPodiumEffects()
    clearOrderIdleModels()
    clearActiveRollTimers()
    if (timerInterval) {
        clearInterval(timerInterval)
        timerInterval = null
    }
    secondsCount = 0
    timeDisplay.innerText = '00:00'
    totalPoints = 0
    scorePlayer1 = 0
    scorePlayer2 = 0
    scorePlayer3 = 0
    scorePlayer4 = 0
    score1.innerText = '0'
    score2.innerText = '0'
    score3.innerText = '0'
    score4.innerText = '0'
    endScoresState = []
    endCurrentStep = 0
    endViewMode = 'step'
    roundNumber = 1
    firstPlayerIdx = 0
    currentTurnIdx = 0
    hasStartedGame = false
    hasSetupPlayers = false
    activePlayers = []
    remainingOrderPlayers = []
    turnOrderList = []
    playersData = [
        { name: '', color: '' },
        { name: '', color: '' },
        { name: '', color: '' },
        { name: '', color: '' }
    ]
    currentSetupIdx = 0
    savedPlayerCount = 0
    dicePoints.forEach((el, i) => {
        el.innerText = 'TONEAGE'[i] || ''
        el.classList.remove('is-pop', 'is-rolling')
    })
    total.innerText = 'S'
    total.classList.remove('is-pop', 'is-rolling')
    dices.forEach(btn => btn.classList.remove('is-active'))
    ;[food, wood, clay, stone, gold].forEach(el => { el.innerText = '0' })
    renderSetupStep()
    navigateTo('/start')
    showToast('เริ่มเกมใหม่เรียบร้อย')
}

if (endNewGameBtn) {
    endNewGameBtn.addEventListener('click', resetFullGame)
}

if (window.ResizeObserver && scoreContainer) {
    const turnResizeObserver = new ResizeObserver(() => {
        if (document.body.classList.contains('is-game') && hasStartedGame) {
            positionTurnPointer({ immediate: true })
        }
    })
    turnResizeObserver.observe(scoreContainer)
}

window.addEventListener('resize', () => {
    if (document.body.classList.contains('is-order')) {
        renderOrderIdleFrame()
    }
    if (document.body.classList.contains('is-game') && hasStartedGame) {
        positionTurnPointer({ immediate: true })
    }
})

function enterGameFromOrder() {
    stopOrderAnimation()
    clearOrderIdleModels()
    player.forEach(p => {
        p.style.display = 'none'
        p.classList.remove('is-turn')
        p.removeAttribute('data-color')
        p.removeAttribute('aria-current')
    })
    activePlayers.forEach((p, i) => {
        player[i].style.display = 'flex'
        player[i].dataset.color = p.color
        const nameEl = player[i].querySelector('.text')
        nameEl.innerText = p.name
    })

    roundNumber = 1
    hasStartedGame = true
    navigateTo('/game')
    requestAnimationFrame(() => {
        setTurn(firstPlayerIdx, { immediate: true })
    })
    timer()
    const starter = activePlayers[firstPlayerIdx]
    if (starter) {
        showToast(`Game started · ${starter.name} goes first`, { color: starter.color, duration: 3000 })
    }
}

function start() {
    if (playersData[currentSetupIdx].color) {
        commitCurrentPlayer()
    } else if (getReadyPlayerCount() < 2) {
        setupError.innerText = 'Please add at least 2 players with colors to start.'
        return
    }

    const readyPlayers = playersData.filter(p => p.color !== '')
    if (readyPlayers.length < 2) {
        setupError.innerText = 'Please add at least 2 players to start.'
        return
    }

    hasSetupPlayers = true
    setupError.innerText = ''
    prepareOrderPage(readyPlayers)
    navigateTo('/order')
    showToast(`Randomizing turn order (${readyPlayers.length} players)`)
}

function applyScoreDelta(targetClass, delta) {
    let updatedScoreEl = null
    let playerIdx = -1
    let newScore = 0
    if (targetClass === 'score-player1') {
        scorePlayer1 += delta
        updatedScoreEl = score1
        playerIdx = 0
        newScore = scorePlayer1
    } else if (targetClass === 'score-player2') {
        scorePlayer2 += delta
        updatedScoreEl = score2
        playerIdx = 1
        newScore = scorePlayer2
    } else if (targetClass === 'score-player3') {
        scorePlayer3 += delta
        updatedScoreEl = score3
        playerIdx = 2
        newScore = scorePlayer3
    } else if (targetClass === 'score-player4') {
        scorePlayer4 += delta
        updatedScoreEl = score4
        playerIdx = 3
        newScore = scorePlayer4
    } else {
        return
    }

    score1.innerText = scorePlayer1
    score2.innerText = scorePlayer2
    score3.innerText = scorePlayer3
    score4.innerText = scorePlayer4
    replayAnimation(updatedScoreEl, 'is-value-bump')

    const p = activePlayers[playerIdx]
    const name = p ? p.name : `Player ${playerIdx + 1}`
    const sign = delta >= 0 ? '+' : ''
    showToast(`${name} ${sign}${delta} → ${newScore} pts`, { color: p?.color })
}

function addScore(el) {
    const isKeyEvent = Boolean(el && el.target)
    const targetInput = isKeyEvent ? el.target : el;

    if (isKeyEvent && el.key !== 'Enter') return;
    if (isKeyEvent) el.preventDefault()

    const raw = targetInput.value.trim()
    if (!/^-?\d+$/.test(raw)) {
        targetInput.blur()
        return;
    }

    let targetClass = ''
    if (targetInput.classList.contains('score-player1')) targetClass = 'score-player1'
    else if (targetInput.classList.contains('score-player2')) targetClass = 'score-player2'
    else if (targetInput.classList.contains('score-player3')) targetClass = 'score-player3'
    else targetClass = 'score-player4'

    targetInput.value = '';
    targetInput.blur();
    applyScoreDelta(targetClass, Number(raw))
}

let activeRollTimers = []
let pendingRollFinals = null
let isRollingDice = false

function clearActiveRollTimers() {
    activeRollTimers.forEach(id => clearTimeout(id))
    activeRollTimers = []
}

function updateSupplyDisplay(points) {
    console.log(`total points: ${points}`)
    food.innerHTML = `${Math.floor(points / 2)}<sup>+${2 - points % 2}</sup>`
    wood.innerHTML = `${Math.floor(points / 3)}<sup>+${3 - points % 3}</sup>`
    clay.innerHTML = `${Math.floor(points / 4)}<sup>+${4 - points % 4}</sup>`
    stone.innerHTML = `${Math.floor(points / 5)}<sup>+${5 - points % 5}</sup>`
    gold.innerHTML = `${Math.floor(points / 6)}<sup>+${6 - points % 6}</sup>`
    ;[food, wood, clay, stone, gold].forEach(el => replayAnimation(el, 'is-value-bump'))
}

const MAX_TOASTS = 4

function removeToast(el) {
    if (!el || !el.isConnected || el.dataset.leaving === '1') return
    el.dataset.leaving = '1'
    el.classList.add('is-toast-leaving')
    setTimeout(() => {
        el.remove()
        if (notiContainer.children.length === 0) {
            notiContainer.style.display = 'none'
        }
    }, 160)
}

function showToast(message, options = {}) {
    if (!notiContainer || !message) return
    const { color = null, duration = 2600 } = options
    const noti = document.createElement('p')
    noti.innerText = message

    const accent = color && COLOR_META[color] ? COLOR_META[color].hex : '#e09132'
    noti.style.setProperty('--toast-accent', accent)

    notiContainer.style.display = 'flex'
    notiContainer.prepend(noti)

    // Keep stack tidy when user taps actions rapidly
    const activeToasts = [...notiContainer.children].filter(el => el.dataset.leaving !== '1')
    while (activeToasts.length > MAX_TOASTS) {
        removeToast(activeToasts.pop())
    }

    setTimeout(() => removeToast(noti), duration)
}

function showRollToast(label, points) {
    const msg = label === '+1'
        ? `+1 Bonus · Total: ${points}`
        : `Rolled ${label} dice · Total: ${points}`
    showToast(msg)
}

function settleRollImmediately() {
    if (!isRollingDice || !pendingRollFinals) return
    clearActiveRollTimers()
    totalPoints = 0
    pendingRollFinals.forEach((value, idx) => {
        dicePoints[idx].innerText = value
        dicePoints[idx].classList.remove('is-rolling')
        totalPoints += value
    })
    total.innerText = totalPoints
    total.classList.remove('is-rolling')
    pendingRollFinals = null
    isRollingDice = false
}

function triggerDicePop(el, delayMs = 0) {
    el.style.animationDelay = `${delayMs}ms`
    el.classList.remove('is-pop')
    void el.offsetWidth
    el.classList.add('is-pop')
}

function rollDice(n) {
    unlockOrderAudio()
    if (n === '+1') {
        if (isRollingDice) {
            settleRollImmediately()
        }
        totalPoints += 1
        total.innerText = totalPoints
        triggerDicePop(total, 0)
        playBonusSound()
        updateSupplyDisplay(totalPoints)
        showRollToast('+1', totalPoints)
        return
    }

    clearActiveRollTimers()
    totalPoints = 0
    pendingRollFinals = []
    isRollingDice = true

    dicePoints.forEach(e => {
        e.innerText = ''
        e.classList.remove('is-pop', 'is-rolling')
        e.style.animationDelay = ''
    })
    total.classList.remove('is-pop', 'is-rolling')

    const finalValues = Array.from({ length: n }, () => Math.floor(Math.random() * 6) + 1)
    pendingRollFinals = finalValues
    const finalTotal = finalValues.reduce((sum, v) => sum + v, 0)

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) {
        finalValues.forEach((val, idx) => {
            dicePoints[idx].innerText = val
        })
        totalPoints = finalTotal
        total.innerText = totalPoints
        pendingRollFinals = null
        isRollingDice = false
        playDiceSettleSound(n)
        updateSupplyDisplay(totalPoints)
        showRollToast(n, totalPoints)
        return
    }

    total.innerText = '—'
    total.classList.add('is-rolling')

    const rollDuration = 480
    const startTime = performance.now()
    const lastFaces = new Array(n).fill(0)

    for (let i = 0; i < n; i++) {
        dicePoints[i].classList.add('is-rolling')
    }

    function tick() {
        const elapsed = performance.now() - startTime
        const progress = Math.min(elapsed / rollDuration, 1)

        if (progress < 1) {
            for (let i = 0; i < n; i++) {
                let nextFace = Math.floor(Math.random() * 6) + 1
                if (nextFace === lastFaces[i]) nextFace = (nextFace % 6) + 1
                lastFaces[i] = nextFace
                dicePoints[i].innerText = nextFace
            }
            playDiceClackSound(n, progress)

            // Decelerate from ~45ms to ~115ms per tick as all dice settle together
            const nextDelay = Math.round(45 + progress * progress * 70)
            const timerId = setTimeout(tick, Math.min(nextDelay, Math.max(rollDuration - elapsed, 16)))
            activeRollTimers.push(timerId)
            return
        }

        for (let i = 0; i < n; i++) {
            dicePoints[i].innerText = finalValues[i]
            dicePoints[i].classList.remove('is-rolling')
            triggerDicePop(dicePoints[i], 0)
        }

        totalPoints = finalTotal
        total.innerText = totalPoints
        total.classList.remove('is-rolling')
        triggerDicePop(total, 0)
        pendingRollFinals = null
        isRollingDice = false
        playDiceSettleSound(n)
        updateSupplyDisplay(totalPoints)
        showRollToast(n, totalPoints)
    }

    tick()
}

/* ===========================
   End Page Camera Scan Mode
   =========================== */
const SCAN_RING_CIRCUMFERENCE = 238.76
const SCAN_AUTO_HOLD_MS = 750
const SCAN_ZONES = {
    round1: [
        { key: 'resources', x: 0,   y: 0,    w: 1,   h: 0.24, maxDim: 840 },
        { key: 'tools',     x: 0,   y: 0.24, w: 0.5, h: 0.26, maxDim: 640 },
        { key: 'workers',   x: 0.5, y: 0.24, w: 0.5, h: 0.26, maxDim: 640 },
        { key: 'huts',      x: 0,   y: 0.5,  w: 1,   h: 0.5,  maxDim: 920 }
    ],
    round2: [
        { key: 'culture',  x: 0,   y: 0, w: 0.2, h: 1, maxDim: 880 },
        { key: 'farmers',  x: 0.2, y: 0, w: 0.2, h: 1, maxDim: 880 },
        { key: 'tools',    x: 0.4, y: 0, w: 0.2, h: 1, maxDim: 880 },
        { key: 'builders', x: 0.6, y: 0, w: 0.2, h: 1, maxDim: 880 },
        { key: 'shamans',  x: 0.8, y: 0, w: 0.2, h: 1, maxDim: 880 }
    ]
}

const CULTURE_LABEL_TH = {
    art: 'ศิลปะ (Art)',
    medicine: 'การแพทย์ (Medicine)',
    music: 'ดนตรี (Music)',
    pottery: 'เครื่องปั้น (Pottery)',
    sundial: 'นาฬิกาแดด (Sundial)',
    transport: 'การขนส่ง (Transport)',
    weaving: 'การทอผ้า (Weaving)',
    writing: 'การเขียน (Writing)'
}

const endCameraBtn = document.querySelector('#end-camera-btn')
const scanModal = document.querySelector('#scan-modal')
const scanCloseBtn = document.querySelector('#scan-close-btn')
const scanPlayersBar = document.querySelector('#scan-players')
const scanAutoToggle = document.querySelector('#scan-auto-toggle')
const scanModeBar = document.querySelector('#scan-mode-bar')
const scanModeTabs = document.querySelectorAll('.scan-mode-tab')
const scanFarmStep = document.querySelector('#scan-farm-step')
const scanFarmList = document.querySelector('#scan-farm-list')
const scanFarmNextBtn = document.querySelector('#scan-farm-next-btn')
const scanLiveStage = document.querySelector('#scan-live-stage')
const scanVideo = document.querySelector('#scan-video')
const scanGuideBox = document.querySelector('#scan-guide-box')
const scanGrids = document.querySelectorAll('.scan-grid')
const scanLevel = document.querySelector('#scan-level')
const scanLevelDot = document.querySelector('#scan-level-dot')
const scanStatusPill = document.querySelector('#scan-status-pill')
const scanStatusText = document.querySelector('#scan-status-text')
const scanTip = document.querySelector('#scan-tip')
const scanCameraError = document.querySelector('#scan-camera-error')
const scanCameraErrorMsg = document.querySelector('#scan-camera-error-msg')
const scanPickFallbackBtn = document.querySelector('#scan-pick-fallback-btn')
const scanControls = document.querySelector('#scan-controls')
const scanFileInput = document.querySelector('#scan-file-input')
const scanShutterBtn = document.querySelector('#scan-shutter-btn')
const scanRingFg = document.querySelector('#scan-ring-fg')
const scanRetryCamBtn = document.querySelector('#scan-retry-cam-btn')
const scanReview = document.querySelector('#scan-review')
const scanReviewImg = document.querySelector('#scan-review-img')
const scanReviewOverlays = document.querySelector('#scan-review-overlays')
const scanReviewLoading = document.querySelector('#scan-review-loading')
const scanReviewBanner = document.querySelector('#scan-review-banner')
const scanReviewFields = document.querySelector('#scan-review-fields')
const scanRetakeBtn = document.querySelector('#scan-retake-btn')
const scanReanalyzeBtn = document.querySelector('#scan-reanalyze-btn')
const scanApplyBtn = document.querySelector('#scan-apply-btn')

let scanStream = null
let scanPlayerIdx = 0
let scanMode = 'round1' // 'round1' | 'round2'
let scanAutoEnabled = true
let scanAnalyzeTimer = null
let scanOrientationActive = false
let scanTiltBeta = 0
let scanTiltGamma = 0
let scanPrevFrame = null
let scanHoldProgress = 0
let scanLastTickTime = 0
let scanCapturing = false
let scanLastZones = null
let scanDraft = null
let scanNotGame = false
let scanDoneMap = {} // { `${playerIdx}_round1`: true, ... }
let scanAnalysisCanvas = null
let scanAnalysisCtx = null
var isScanModalOpen = false

function computeCultureSets(symbols) {
    const valid = Object.keys(CULTURE_LABEL_TH)
    const counts = {}
    const list = []
    ;(Array.isArray(symbols) ? symbols : []).forEach(sym => {
        if (!valid.includes(sym)) return
        counts[sym] = (counts[sym] || 0) + 1
        list.push(sym)
    })
    let culture1 = 0
    let culture2 = 0
    Object.values(counts).forEach(c => {
        if (c >= 1) culture1 += 1
        if (c >= 2) culture2 += 1
    })
    return {
        culture1: Math.min(8, culture1),
        culture2: Math.min(8, culture2),
        counts,
        list
    }
}

function playScanShutterSound() {
    try {
        const ctx = unlockOrderAudio()
        if (!ctx || ctx.state !== 'running') return
        const t = ctx.currentTime
        const osc = ctx.createOscillator()
        const gain = ctx.createGain()
        osc.type = 'triangle'
        osc.frequency.setValueAtTime(1100, t)
        osc.frequency.exponentialRampToValueAtTime(280, t + 0.06)
        gain.gain.setValueAtTime(0.14, t)
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.07)
        osc.connect(gain)
        gain.connect(ctx.destination)
        osc.start(t)
        osc.stop(t + 0.08)
    } catch {}
}

function setScanRingProgress(frac) {
    if (!scanRingFg) return
    const clamped = Math.max(0, Math.min(1, frac))
    scanRingFg.style.strokeDashoffset = String(SCAN_RING_CIRCUMFERENCE * (1 - clamped))
    if (scanShutterBtn) {
        scanShutterBtn.classList.toggle('is-countdown', clamped > 0.02)
    }
}

function setScanStatus(text, tone = '') {
    if (scanStatusText) scanStatusText.innerText = text
    if (scanStatusPill) {
        scanStatusPill.classList.remove('is-ok', 'is-warn')
        if (tone === 'ok') scanStatusPill.classList.add('is-ok')
        else if (tone === 'warn') scanStatusPill.classList.add('is-warn')
    }
}

function renderScanPlayers() {
    if (!scanPlayersBar) return
    scanPlayersBar.innerHTML = ''
    activePlayers.forEach((p, idx) => {
        const chip = document.createElement('button')
        chip.type = 'button'
        chip.className = 'scan-player-chip'
        chip.style.setProperty('--chip-accent', COLOR_META[p.color]?.hex || '#e09132')
        if (idx === scanPlayerIdx) chip.classList.add('is-active')
        if (scanDoneMap[`${idx}_round1`] && scanDoneMap[`${idx}_round2`]) {
            chip.classList.add('is-done')
        }
        const dot = document.createElement('span')
        dot.className = 'scan-chip-dot'
        const name = document.createElement('span')
        name.innerText = p.name
        chip.append(dot, name)
        chip.addEventListener('click', () => {
            scanPlayerIdx = idx
            renderScanPlayers()
            if (scanReview && !scanReview.hidden) {
                returnToScanLive()
            }
        })
        scanPlayersBar.appendChild(chip)
    })
}

function setScanMode(mode) {
    scanMode = mode === 'round2' ? 'round2' : 'round1'
    scanModeTabs.forEach(tab => {
        const isActive = tab.dataset.scanMode === scanMode
        tab.classList.toggle('is-active', isActive)
        tab.setAttribute('aria-selected', String(isActive))
    })
    if (scanGuideBox) scanGuideBox.dataset.mode = scanMode
    scanGrids.forEach(grid => {
        grid.hidden = grid.dataset.grid !== scanMode
    })
    if (scanTip) {
        scanTip.innerText = scanMode === 'round1'
            ? 'วางบนโต๊ะโล่งๆ · เอาอาหารออก · หงายเลขเครื่องมือ · ถ่ายจากด้านบนตรงๆ'
            : 'วางซ้อนกันแนวตั้งแยก 5 คอลัมน์ชิดๆ · โชว์แค่ส่วนสัญลักษณ์หรือจำนวนคน'
    }
    scanHoldProgress = 0
    scanLastTickTime = 0
    setScanRingProgress(0)
    if (scanReview && !scanReview.hidden) {
        returnToScanLive()
    }
}

function handleScanOrientation(e) {
    if (typeof e.beta !== 'number' || typeof e.gamma !== 'number') return
    scanOrientationActive = true
    scanTiltBeta = e.beta
    scanTiltGamma = e.gamma
    if (scanLevel) scanLevel.hidden = false
    if (scanLevelDot) {
        const dx = Math.max(-16, Math.min(16, (e.gamma / 30) * 16))
        const dy = Math.max(-16, Math.min(16, (e.beta / 30) * 16))
        scanLevelDot.style.transform = `translate(calc(-50% + ${dx.toFixed(1)}px), calc(-50% + ${dy.toFixed(1)}px))`
    }
}

async function startScanOrientation() {
    scanOrientationActive = false
    if (typeof window.DeviceOrientationEvent === 'undefined') return
    try {
        if (typeof DeviceOrientationEvent.requestPermission === 'function') {
            const res = await DeviceOrientationEvent.requestPermission()
            if (res !== 'granted') return
        }
        window.addEventListener('deviceorientation', handleScanOrientation, { passive: true })
    } catch {}
}

function stopScanOrientation() {
    window.removeEventListener('deviceorientation', handleScanOrientation)
    scanOrientationActive = false
    if (scanLevel) scanLevel.hidden = true
}

function stopScanCamera() {
    if (scanAnalyzeTimer) {
        clearInterval(scanAnalyzeTimer)
        scanAnalyzeTimer = null
    }
    stopScanOrientation()
    if (scanStream) {
        scanStream.getTracks().forEach(t => t.stop())
        scanStream = null
    }
    if (scanVideo) {
        scanVideo.srcObject = null
    }
    scanPrevFrame = null
    scanHoldProgress = 0
    scanLastTickTime = 0
    setScanRingProgress(0)
    if (scanGuideBox) scanGuideBox.classList.remove('is-ready')
}

async function startScanCamera() {
    stopScanCamera()
    if (scanCameraError) scanCameraError.hidden = true
    setScanStatus('กำลังเปิดกล้อง...')

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        if (scanCameraError) scanCameraError.hidden = false
        if (scanCameraErrorMsg) {
            scanCameraErrorMsg.innerText = 'เบราว์เซอร์นี้ไม่รองรับการเปิดกล้องโดยตรง กรุณาใช้ปุ่มเลือกรูปจากเครื่อง'
        }
        setScanStatus('ไม่สามารถเปิดกล้องได้', 'warn')
        return
    }

    try {
        const stream = await navigator.mediaDevices.getUserMedia({
            video: {
                facingMode: { ideal: 'environment' },
                width: { ideal: 1920 },
                height: { ideal: 1080 }
            },
            audio: false
        })
        if (!scanModal || scanModal.hidden) {
            stream.getTracks().forEach(t => t.stop())
            return
        }
        scanStream = stream
        if (scanVideo) {
            scanVideo.srcObject = stream
            await scanVideo.play().catch(() => {})
        }
        startScanOrientation()
        setScanStatus('จัดของให้ตรงกรอบแล้วถือให้นิ่ง')
        startScanAnalyzer()
    } catch (err) {
        if (scanCameraError) scanCameraError.hidden = false
        if (scanCameraErrorMsg) {
            scanCameraErrorMsg.innerText = err?.name === 'NotAllowedError'
                ? 'ไม่ได้รับสิทธิ์ใช้กล้อง กรุณาอนุญาตกล้องหรือเลือกรูปจากอัลบั้ม'
                : 'เปิดกล้องไม่สำเร็จ กรุณาลองใหม่หรือเลือกรูปจากอัลบั้ม'
        }
        setScanStatus('กรุณาอนุญาตกล้องหรือเลือกรูป', 'warn')
    }
}

function analyzeScanFrame() {
    if (!scanStream || !scanVideo || scanVideo.readyState < 2 || scanCapturing) return
    if (scanReview && !scanReview.hidden) return

    const vw = scanVideo.videoWidth
    const vh = scanVideo.videoHeight
    if (!vw || !vh) return

    if (!scanAnalysisCanvas) {
        scanAnalysisCanvas = document.createElement('canvas')
        scanAnalysisCanvas.width = 160
        scanAnalysisCanvas.height = 120
        scanAnalysisCtx = scanAnalysisCanvas.getContext('2d', { willReadFrequently: true })
    }
    if (!scanAnalysisCtx) return

    const cw = 160
    const ch = 120
    const crop = getGuideCropRect(vw, vh, scanLiveStage, scanGuideBox)
    scanAnalysisCtx.drawImage(scanVideo, crop.sx, crop.sy, crop.sw, crop.sh, 0, 0, cw, ch)
    const imgData = scanAnalysisCtx.getImageData(0, 0, cw, ch).data
    const pixelCount = cw * ch
    const gray = new Float32Array(pixelCount)

    let sumLuma = 0
    let glareCount = 0
    let diffSum = 0

    for (let i = 0; i < pixelCount; i++) {
        const p = i * 4
        const l = 0.299 * imgData[p] + 0.587 * imgData[p + 1] + 0.114 * imgData[p + 2]
        gray[i] = l
        sumLuma += l
        if (l > 248) glareCount++
        if (scanPrevFrame) {
            diffSum += Math.abs(l - scanPrevFrame[i])
        }
    }

    const meanLuma = sumLuma / pixelCount
    const glareRatio = glareCount / pixelCount
    const meanDiff = scanPrevFrame ? diffSum / pixelCount : 99
    scanPrevFrame = gray

    // Lightweight Laplacian variance (sharpness) + border edge density + interior object presence
    let lapSum = 0
    let lapSq = 0
    let lapCount = 0
    let borderGrad = 0
    let borderCount = 0
    let strongEdges = 0
    let interiorCount = 0
    const bx = Math.floor(cw * 0.05)
    const by = Math.floor(ch * 0.05)

    // Estimate dominant table/background RGB from a quiet outer ring using median
    const bgRs = []
    const bgGs = []
    const bgBs = []
    const ringMinX = Math.floor(cw * 0.06)
    const ringMaxX = Math.floor(cw * 0.94)
    const ringMinY = Math.floor(ch * 0.06)
    const ringMaxY = Math.floor(ch * 0.94)
    const inMinX = Math.floor(cw * 0.1)
    const inMaxX = Math.floor(cw * 0.9)
    const inMinY = Math.floor(ch * 0.1)
    const inMaxY = Math.floor(ch * 0.9)

    for (let y = ringMinY; y <= ringMaxY; y += 4) {
        for (let x = ringMinX; x <= ringMaxX; x += 4) {
            const onRing = x < inMinX || x > inMaxX || y < inMinY || y > inMaxY
            if (!onRing) continue
            const p = (y * cw + x) * 4
            bgRs.push(imgData[p])
            bgGs.push(imgData[p + 1])
            bgBs.push(imgData[p + 2])
        }
    }
    const medianOf = (arr) => {
        if (!arr.length) return 128
        arr.sort((a, b) => a - b)
        return arr[arr.length >> 1]
    }
    const bgR = medianOf(bgRs)
    const bgG = medianOf(bgGs)
    const bgB = medianOf(bgBs)
    let fgPixels = 0

    for (let y = 1; y < ch - 1; y += 2) {
        for (let x = 1; x < cw - 1; x += 2) {
            const idx = y * cw + x
            const lap = -4 * gray[idx] + gray[idx - 1] + gray[idx + 1] + gray[idx - cw] + gray[idx + cw]
            lapSum += lap
            lapSq += lap * lap
            lapCount++
            const grad = Math.abs(gray[idx + 1] - gray[idx - 1]) + Math.abs(gray[idx + cw] - gray[idx - cw])
            if (x < bx || x >= cw - bx || y < by || y >= ch - by) {
                borderGrad += grad
                borderCount++
            }
            if (x >= inMinX && x <= inMaxX && y >= inMinY && y <= inMaxY) {
                interiorCount++
                if (grad > 26) strongEdges++
                const p = idx * 4
                const dist = Math.abs(imgData[p] - bgR) + Math.abs(imgData[p + 1] - bgG) + Math.abs(imgData[p + 2] - bgB)
                if (dist > 56) fgPixels++
            }
        }
    }
    const lapMean = lapSum / Math.max(1, lapCount)
    const sharpness = lapSq / Math.max(1, lapCount) - lapMean * lapMean
    const borderBusy = borderGrad / Math.max(1, borderCount)
    const edgeRatio = strongEdges / Math.max(1, interiorCount)
    const fgRatio = fgPixels / Math.max(1, interiorCount)
    const looksEmpty = edgeRatio < 0.045 && fgRatio < 0.055

    // Prioritize a single clear live instruction
    let message = ''
    let tone = 'warn'
    let ready = false

    // 1. Tilt check (when gyroscope is available and phone is roughly overhead)
    const isNearFlat = Math.abs(scanTiltBeta) < 65 && Math.abs(scanTiltGamma) < 65
    if (scanOrientationActive && isNearFlat && (Math.abs(scanTiltBeta) > 20 || Math.abs(scanTiltGamma) > 20)) {
        if (Math.abs(scanTiltBeta) >= Math.abs(scanTiltGamma)) {
            message = scanTiltBeta > 0 ? 'เอียงกล้องไปด้านหน้าอีกนิด' : 'เอียงกล้องเข้าหาตัวอีกนิด'
        } else {
            message = scanTiltGamma > 0 ? 'เอียงกล้องไปทางซ้ายอีกนิด' : 'เอียงกล้องไปทางขวาอีกนิด'
        }
    } else if (meanLuma < 38) {
        message = 'แสงน้อยเกินไป ลองเพิ่มแสงบนโต๊ะ'
    } else if (meanLuma > 240) {
        message = 'แสงจ้าเกินไป ลองขยับหลบไฟ'
    } else if (looksEmpty) {
        message = scanMode === 'round1'
            ? 'ยังไม่มีของในกรอบ จัดวางอุปกรณ์ก่อนถ่าย'
            : 'ยังไม่พบการ์ดในกรอบ วางการ์ดก่อนถ่าย'
    } else if (scanMode === 'round2' && glareRatio > 0.14) {
        message = 'มีแสงสะท้อนบนซองการ์ด ลองขยับมุมไฟนิดนึง'
    } else if (sharpness < 35) {
        message = 'ภาพยังไม่ชัด ลองขยับขึ้น/ลงช้าๆ'
    } else if (borderBusy > 52) {
        message = 'มีของชิดขอบกรอบ ขยับออกห่างอีกนิด'
    } else if (meanDiff > 11) {
        message = 'ถือให้นิ่งสักครู่...'
    } else {
        ready = true
        tone = 'ok'
        message = scanAutoEnabled ? 'มุมพอดีแล้ว! กำลังถ่ายอัตโนมัติ...' : 'มุมพอดีแล้ว กดชัตเตอร์ได้เลย'
    }

    setScanStatus(message, tone)
    if (scanGuideBox) scanGuideBox.classList.toggle('is-ready', ready)

    const now = performance.now()
    const dt = scanLastTickTime ? Math.min(250, now - scanLastTickTime) : 100
    scanLastTickTime = now

    if (ready && scanAutoEnabled) {
        scanHoldProgress = Math.min(1, scanHoldProgress + dt / SCAN_AUTO_HOLD_MS)
        setScanRingProgress(scanHoldProgress)
        if (scanHoldProgress >= 1) {
            scanHoldProgress = 0
            setScanRingProgress(0)
            captureFromVideo(true)
        }
    } else if (scanAutoEnabled && scanHoldProgress > 0) {
        // Decay smoothly so a tiny hand twitch doesn't reset the ring back to zero
        scanHoldProgress = Math.max(0, scanHoldProgress - dt / 900)
        setScanRingProgress(scanHoldProgress)
    } else {
        scanHoldProgress = 0
        setScanRingProgress(0)
    }
}

function startScanAnalyzer() {
    if (scanAnalyzeTimer) clearInterval(scanAnalyzeTimer)
    scanAnalyzeTimer = setInterval(analyzeScanFrame, 100)
}

function getGuideCropRect(srcW, srcH, containerEl, guideEl) {
    if (!containerEl || !guideEl) {
        return { sx: 0, sy: 0, sw: srcW, sh: srcH }
    }
    const stageRect = containerEl.getBoundingClientRect()
    const guideRect = guideEl.getBoundingClientRect()
    if (!stageRect.width || !stageRect.height || !guideRect.width || !guideRect.height) {
        return { sx: 0, sy: 0, sw: srcW, sh: srcH }
    }
    const srcAspect = srcW / srcH
    const dstAspect = stageRect.width / stageRect.height
    let scale, offsetX = 0, offsetY = 0
    if (srcAspect > dstAspect) {
        scale = stageRect.height / srcH
        offsetX = (srcW * scale - stageRect.width) / 2
    } else {
        scale = stageRect.width / srcW
        offsetY = (srcH * scale - stageRect.height) / 2
    }
    const sx = Math.max(0, (guideRect.left - stageRect.left + offsetX) / scale)
    const sy = Math.max(0, (guideRect.top - stageRect.top + offsetY) / scale)
    const sw = Math.min(srcW - sx, guideRect.width / scale)
    const sh = Math.min(srcH - sy, guideRect.height / scale)
    return { sx, sy, sw: Math.max(1, sw), sh: Math.max(1, sh) }
}

function cropSourceToDataUrl(source, sx, sy, sw, sh, maxDim, quality = 0.8, preferWebp = false) {
    const scale = Math.min(1, maxDim / Math.max(sw, sh))
    const outW = Math.max(1, Math.round(sw * scale))
    const outH = Math.max(1, Math.round(sh * scale))
    const canvas = document.createElement('canvas')
    canvas.width = outW
    canvas.height = outH
    const ctx = canvas.getContext('2d')
    ctx.drawImage(source, sx, sy, sw, sh, 0, 0, outW, outH)
    if (preferWebp) {
        const webp = canvas.toDataURL('image/webp', quality)
        if (webp.startsWith('data:image/webp')) return webp
    }
    return canvas.toDataURL('image/jpeg', quality)
}

function buildCroppedPackage(source, cropRect, mode) {
    const zones = {}
    const zoneDefs = SCAN_ZONES[mode]
    for (const z of zoneDefs) {
        zones[z.key] = cropSourceToDataUrl(
            source,
            cropRect.sx + z.x * cropRect.sw,
            cropRect.sy + z.y * cropRect.sh,
            z.w * cropRect.sw,
            z.h * cropRect.sh,
            z.maxDim,
            0.8,
            true
        )
    }
    const previewUrl = cropSourceToDataUrl(source, cropRect.sx, cropRect.sy, cropRect.sw, cropRect.sh, 1080, 0.82, false)
    return { zones, previewUrl }
}

function createInitialScanDraft(mode, playerIdx) {
    ensureEndScoresState()
    const s = endScoresState[playerIdx] || createEmptyEndScore()
    if (mode === 'round1') {
        return {
            mode,
            resources: s.resources,
            toolsList: [],
            toolTotal: s.toolTotal,
            workers: s.workerCount,
            huts: s.hutCount,
            farmLevel: s.farmLevel,
            points: { resources: [], tools: [], workers: [], huts: [] },
            uncertain: {}
        }
    }
    return {
        mode,
        cultureList: [],
        culture1: s.culture1,
        culture2: s.culture2,
        farmers: s.farmers,
        tools: s.tools,
        builders: s.builders,
        shamans: s.shamans,
        points: { culture: [], farmers: [], tools: [], builders: [], shamans: [] },
        uncertain: {}
    }
}

function validateScanDraft(draft) {
    const notes = { ...(draft.uncertain || {}) }
    const addNote = (field, msg) => {
        if (!notes[field]) notes[field] = msg
    }
    if (draft.mode === 'round1') {
        if (draft.resources > 68) addNote('resources', 'ทรัพยากรรวมทั้งเกมปกติไม่เกิน 68 ชิ้น')
        if (draft.toolTotal > 12) addNote('toolTotal', 'เครื่องมือปกติรวมไม่เกิน 12')
        if (draft.workers > 0 && (draft.workers < 5 || draft.workers > 10)) {
            addNote('workers', 'คนงานปกติอยู่ช่วง 5–10 ตัว')
        }
        if (draft.huts > 28) addNote('huts', 'อาคารปกติทั้งเกมไม่เกิน 28 ใบ')
        if (draft.farmLevel > 10) addNote('farmLevel', 'ระดับเกษตรกรรมสูงสุด 10')
    } else {
        if (draft.culture1 > 8 || draft.culture2 > 8) addNote('culture', 'สัญลักษณ์การ์ดเขียวมีไม่เกิน 8 แบบ')
    }
    return notes
}

function renderMiniStepper(field, label, value, max, opts = {}) {
    const { sub = '', note = '', wide = false } = opts
    const cardCls = `scan-field-card${wide ? ' is-wide' : ''}${note ? ' is-uncertain' : ''}`
    return `
        <div class="${cardCls}" data-scan-field="${field}">
            <span class="scan-field-label">${label}</span>
            <div class="scan-mini-stepper">
                <button type="button" data-scan-delta="-1" data-scan-target="${field}" data-scan-max="${max}" aria-label="ลด ${label}">−</button>
                <span>${value}</span>
                <button type="button" data-scan-delta="1" data-scan-target="${field}" data-scan-max="${max}" aria-label="เพิ่ม ${label}">+</button>
            </div>
            ${sub ? `<span class="scan-field-sub">${sub}</span>` : ''}
            ${note ? `<span class="scan-field-note">⚠ ${note}</span>` : ''}
        </div>
    `
}

function renderOverlayBadge(field, label, value, max, opts = {}) {
    const { icon = '', sub = '', note = '' } = opts
    const titleHTML = icon
        ? `<img src="${icon}" alt="">${label}`
        : label
    return `
        <div class="scan-ov-badge${note ? ' is-uncertain' : ''}">
            <span class="scan-ov-title">${titleHTML}</span>
            <div class="scan-ov-ctrl">
                <button type="button" data-scan-delta="-1" data-scan-target="${field}" data-scan-max="${max}" aria-label="ลด ${label}">−</button>
                <span>${value}</span>
                <button type="button" data-scan-delta="1" data-scan-target="${field}" data-scan-max="${max}" aria-label="เพิ่ม ${label}">+</button>
            </div>
            ${sub ? `<span class="scan-ov-sub">${sub}</span>` : ''}
            ${note ? `<span class="scan-ov-warn">⚠ ${note}</span>` : ''}
        </div>
    `
}

function renderOverlayDots(items, variant = '') {
    if (!Array.isArray(items) || items.length === 0) return ''
    return items.map((pt, i) => {
        const left = Math.max(2, Math.min(98, (Number(pt?.x) || 0) / 10)).toFixed(1)
        const top = Math.max(2, Math.min(98, (Number(pt?.y) || 0) / 10)).toFixed(1)
        const label = pt?.label != null ? pt.label : String(i + 1)
        return `<span class="scan-ov-dot${variant ? ` is-${variant}` : ''}" style="left:${left}%;top:${top}%;" aria-hidden="true">${label}</span>`
    }).join('')
}

function renderScanReviewOverlays(notes) {
    if (!scanReviewOverlays || !scanDraft) return
    const isBusy = scanReviewLoading && !scanReviewLoading.hidden
    if (isBusy || scanNotGame) {
        scanReviewOverlays.hidden = true
        scanReviewOverlays.innerHTML = ''
        return
    }
    scanReviewOverlays.hidden = false
    const pts = scanDraft.points || {}

    if (scanDraft.mode === 'round1') {
        const metaMap = {
            resources: { field: 'resources', label: 'ทรัพยากร',   max: 99, sub: '1 VP/ชิ้น', dots: pts.resources || [] },
            tools:     { field: 'toolTotal', label: 'เครื่องมือ', max: 12, sub: scanDraft.toolsList.length ? `[${scanDraft.toolsList.join(',')}]` : 'รวม 3 อัน', dots: (pts.tools || []).map(t => ({ ...t, label: `+${t.value}` })) },
            workers:   { field: 'workers',   label: 'คนงาน',     max: 10, dots: pts.workers || [] },
            huts:      { field: 'huts',      label: 'บ้าน/อาคาร', max: 28, dots: pts.huts || [] }
        }
        scanReviewOverlays.innerHTML = SCAN_ZONES.round1.map(z => {
            const m = metaMap[z.key]
            const note = notes[m.field] || ''
            const style = `left:${(z.x * 100).toFixed(2)}%;top:${(z.y * 100).toFixed(2)}%;width:${(z.w * 100).toFixed(2)}%;height:${(z.h * 100).toFixed(2)}%;`
            return `<div class="scan-ov-zone is-pinned${note ? ' is-uncertain' : ''}" style="${style}">
                ${renderOverlayDots(m.dots, z.key)}
                ${renderOverlayBadge(m.field, m.label, scanDraft[m.field], m.max, { sub: m.sub, note })}
            </div>`
        }).join('')
    } else {
        const chipsHTML = scanDraft.cultureList.length
            ? `<div class="scan-symbol-chips">${scanDraft.cultureList.map(s => `<span class="scan-symbol-chip">${(CULTURE_LABEL_TH[s] || s).split(' ')[0]}</span>`).join('')}</div>`
            : ''
        const cols = [
            { key: 'farmers',  label: 'ชาวนา',    max: 12 },
            { key: 'tools',    label: 'เครื่องมือ', max: 12 },
            { key: 'builders', label: 'ก่อสร้าง',  max: 12 },
            { key: 'shamans',  label: 'หมอผี',    max: 12 }
        ]
        scanReviewOverlays.innerHTML = [
            `<div class="scan-ov-zone is-green is-pinned is-col-ov${notes.culture ? ' is-uncertain' : ''}" style="left:0%;top:0;width:20%;height:100%;">
                ${renderOverlayDots(pts.culture || [], 'culture')}
                <div class="scan-ov-stack">
                    ${renderOverlayBadge('culture1', 'ชุด1', scanDraft.culture1, 8, { sub: `${scanDraft.culture1}²` })}
                    ${renderOverlayBadge('culture2', 'ชุด2', scanDraft.culture2, 8, { sub: `${scanDraft.culture2}²` })}
                </div>
                ${notes.culture ? `<span class="scan-ov-warn">⚠ ${notes.culture}</span>` : ''}
            </div>`,
            ...cols.map((c, i) => {
                const left = (i + 1) * 20
                const colDots = (pts[c.key] || []).map(item => ({ ...item, label: `+${item.count}` }))
                const note = notes[c.key] || ''
                return `<div class="scan-ov-zone is-sand is-pinned is-col-ov${note ? ' is-uncertain' : ''}" style="left:${left}%;top:0;width:20%;height:100%;">
                    ${renderOverlayDots(colDots, 'mult')}
                    ${renderOverlayBadge(c.key, c.label, scanDraft[c.key], c.max, { note })}
                </div>`
            })
        ].join('')
    }
}

function renderScanReviewFields() {
    if (!scanReviewFields || !scanDraft) return
    const notes = validateScanDraft(scanDraft)
    renderScanReviewOverlays(notes)
    if (scanDraft.mode === 'round1') {
        const warnEntries = Object.entries(notes)
        scanReviewFields.innerHTML = [
            `<div class="scan-field-card is-wide">
                <span class="scan-field-label">ทรัพยากร ${scanDraft.resources} · เครื่องมือ ${scanDraft.toolTotal} · คนงาน ${scanDraft.workers} · บ้าน ${scanDraft.huts}</span>
                <span class="scan-field-sub">แตะ +/− บนรูปได้โดยตรง</span>
                ${warnEntries.length ? `<span class="scan-field-note">⚠ ตรวจ ${warnEntries.length} ช่องที่มีกรอบสีส้มบนรูป</span>` : ''}
            </div>`,
            renderMiniStepper('farmLevel', 'ระดับข้าว (เกษตรกรรม)', scanDraft.farmLevel, 10, { sub: 'กรอกเองจากกระดานหลัก', note: notes.farmLevel, wide: true })
        ].join('')
    } else {
        const greenPts = scanDraft.culture1 * scanDraft.culture1 + scanDraft.culture2 * scanDraft.culture2
        const chipsHTML = scanDraft.cultureList.length
            ? `<div class="scan-symbol-chips">${scanDraft.cultureList.map(s => `<span class="scan-symbol-chip">${CULTURE_LABEL_TH[s] || s}</span>`).join('')}</div>`
            : '<span class="scan-field-sub">แตะ +/− บนรูปได้โดยตรง</span>'
        scanReviewFields.innerHTML = [
            `<div class="scan-field-card is-wide${notes.culture ? ' is-uncertain' : ''}">
                <span class="scan-field-label">การ์ดเขียว: ${scanDraft.culture1}² + ${scanDraft.culture2}² = ${greenPts} VP</span>
                ${chipsHTML}
                <span class="scan-field-sub">ชาวนา ${scanDraft.farmers} · เครื่องมือ ${scanDraft.tools} · ก่อสร้าง ${scanDraft.builders} · หมอผี ${scanDraft.shamans}</span>
            </div>`
        ].join('')
    }

    if (scanApplyBtn) {
        if (scanMode === 'round1') {
            scanApplyBtn.innerText = 'บันทึก & ไปรอบที่ 2'
        } else {
            const nextPlayer = activePlayers[scanPlayerIdx + 1]
            scanApplyBtn.innerText = nextPlayer
                ? `บันทึก & สแกน ${nextPlayer.name}`
                : 'บันทึก & ดูโพเดียม'
        }
    }
}

function setScanReviewBanner(text, tone = '') {
    if (!scanReviewBanner) return
    if (!text) {
        scanReviewBanner.hidden = true
        return
    }
    scanReviewBanner.hidden = false
    scanReviewBanner.className = `scan-review-banner${tone ? ` is-${tone}` : ''}`
    scanReviewBanner.innerText = text
}

async function analyzeCapturedZones(zones, mode) {
    scanNotGame = false
    if (scanReviewLoading) scanReviewLoading.hidden = false
    if (scanReviewOverlays) scanReviewOverlays.hidden = true
    if (scanReanalyzeBtn) scanReanalyzeBtn.hidden = true
    setScanReviewBanner('')

    try {
        const controller = new AbortController()
        const timer = setTimeout(() => controller.abort(), 30000)
        let res
        try {
            res = await fetch('/.netlify/functions/score-scan', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ mode, zones }),
                signal: controller.signal
            })
        } finally {
            clearTimeout(timer)
        }
        const json = await res.json().catch(() => ({}))
        if (!res.ok || !json?.ok) {
            const baseMsg = res.status === 404
                ? 'ยังไม่พบ Netlify Function (ต้องรันผ่าน netlify dev หรือ deploy บน Netlify) — สามารถกรอก/แก้ตัวเลขด้านล่างเทียบกับรูปได้เลย'
                : (json?.error || `วิเคราะห์ไม่สำเร็จ (${res.status}) — กรอกหรือแก้ตัวเลขเองได้ด้านล่าง`)
            const msg = json?.detail ? `${baseMsg}\nรายละเอียด: ${json.detail}` : baseMsg
            setScanReviewBanner(msg, 'error')
            if (scanReanalyzeBtn) scanReanalyzeBtn.hidden = false
            return
        }

        if (json.notGame) {
            scanNotGame = true
            setScanReviewBanner(
                `ปฏิเสธรูปภาพ: ${json.rejectReason || 'ไม่พบอุปกรณ์เกม Stone Age ในภาพนี้'} — กรุณากด "ถ่ายใหม่"`,
                'error'
            )
            showToast('ไม่พบอุปกรณ์เกมในรูป กรุณาถ่ายใหม่', { color: 'red', duration: 2800 })
            if (scanReanalyzeBtn) scanReanalyzeBtn.hidden = false
            return
        }

        const data = json.data || {}
        const uncertainMap = {}
        ;(Array.isArray(data.uncertain) ? data.uncertain : []).forEach(u => {
            if (!u?.field || !u?.reason) return
            const key = u.field === 'tools' && mode === 'round1' ? 'toolTotal' : u.field
            uncertainMap[key] = uncertainMap[key] ? `${uncertainMap[key]} · ${u.reason}` : u.reason
        })

        if (mode === 'round1') {
            const resourceItems = Array.isArray(data.resourceItems) ? data.resourceItems : []
            const toolItems = Array.isArray(data.toolItems) ? data.toolItems : []
            const workerItems = Array.isArray(data.workerItems) ? data.workerItems : []
            const hutItems = Array.isArray(data.hutItems) ? data.hutItems : []
            const toolsList = Array.isArray(data.tools) ? data.tools : toolItems.map(t => Number(t.value) || 0)
            const sumTools = Math.min(12, toolsList.reduce((acc, n) => acc + (Number(n) || 0), 0))
            scanDraft = {
                ...scanDraft,
                resources: Number(data.resources) || resourceItems.length,
                toolsList,
                toolTotal: sumTools,
                workers: Number(data.workers) || workerItems.length,
                huts: Number(data.huts) || hutItems.length,
                points: { resources: resourceItems, tools: toolItems, workers: workerItems, huts: hutItems },
                uncertain: uncertainMap
            }
        } else {
            const sets = computeCultureSets(data.culture)
            const cultureItems = Array.isArray(data.cultureItems) ? data.cultureItems : []
            const farmerItems = Array.isArray(data.farmerItems) ? data.farmerItems : []
            const toolCardItems = Array.isArray(data.toolCardItems) ? data.toolCardItems : []
            const builderItems = Array.isArray(data.builderItems) ? data.builderItems : []
            const shamanItems = Array.isArray(data.shamanItems) ? data.shamanItems : []
            const sumCounts = (arr) => Math.min(12, arr.reduce((acc, m) => acc + (Number(m?.count) || 0), 0))
            scanDraft = {
                ...scanDraft,
                cultureList: sets.list,
                culture1: sets.culture1,
                culture2: sets.culture2,
                farmers: sumCounts(farmerItems),
                tools: sumCounts(toolCardItems),
                builders: sumCounts(builderItems),
                shamans: sumCounts(shamanItems),
                points: {
                    culture: cultureItems,
                    farmers: farmerItems,
                    tools: toolCardItems,
                    builders: builderItems,
                    shamans: shamanItems
                },
                uncertain: uncertainMap
            }
        }

        const warnCount = Object.keys(validateScanDraft(scanDraft)).length
        setScanReviewBanner(
            warnCount > 0
                ? `AI วิเคราะห์เสร็จแล้ว — มี ${warnCount} ช่องที่ควรตรวจสอบ (กรอบสีส้ม)`
                : 'AI วิเคราะห์เสร็จแล้ว ตรวจความถูกต้องเทียบกับรูปแล้วกดบันทึกได้เลย',
            warnCount > 0 ? '' : 'ok'
        )
        if (scanReanalyzeBtn) scanReanalyzeBtn.hidden = false
    } catch (err) {
        setScanReviewBanner(
            err?.name === 'AbortError'
                ? 'หมดเวลารอผลวิเคราะห์ กรุณากด "ถ่ายใหม่" หรือกรอกตัวเลขด้านล่าง'
                : 'เชื่อมต่อระบบวิเคราะห์ไม่ได้ (เน็ตหลุดหรือเปิดไฟล์แบบ local) — กรอกหรือแก้ตัวเลขเทียบกับรูปด้านล่างได้เลย',
            'error'
        )
        if (scanReanalyzeBtn) scanReanalyzeBtn.hidden = false
    } finally {
        if (scanReviewLoading) scanReviewLoading.hidden = true
        renderScanReviewFields()
    }
}

function enterScanReview(pkg) {
    scanLastZones = pkg.zones
    scanDraft = createInitialScanDraft(scanMode, scanPlayerIdx)
    if (scanReviewImg) scanReviewImg.src = pkg.previewUrl
    if (scanLiveStage) scanLiveStage.hidden = true
    if (scanControls) scanControls.hidden = true
    if (scanReview) scanReview.hidden = false
    renderScanReviewFields()
    analyzeCapturedZones(pkg.zones, scanMode)
}

function returnToScanLive() {
    if (scanReview) scanReview.hidden = true
    if (scanLiveStage) scanLiveStage.hidden = false
    if (scanControls) scanControls.hidden = false
    scanCapturing = false
    scanHoldProgress = 0
    scanLastTickTime = 0
    setScanRingProgress(0)
    if (!scanStream) {
        startScanCamera()
    }
}

function captureFromVideo(isAuto = false) {
    if (!scanStream || !scanVideo || scanVideo.readyState < 2 || scanCapturing) return
    scanCapturing = true
    if (isAuto && navigator.vibrate) {
        try { navigator.vibrate(40) } catch {}
    }
    playScanShutterSound()
    const crop = getGuideCropRect(scanVideo.videoWidth, scanVideo.videoHeight, scanLiveStage, scanGuideBox)
    const pkg = buildCroppedPackage(scanVideo, crop, scanMode)
    enterScanReview(pkg)
}

function handleScanFilePick(file) {
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
        const img = new Image()
        img.onload = () => {
            const crop = { sx: 0, sy: 0, sw: img.naturalWidth, sh: img.naturalHeight }
            const pkg = buildCroppedPackage(img, crop, scanMode)
            enterScanReview(pkg)
        }
        img.src = String(reader.result || '')
    }
    reader.readAsDataURL(file)
}

function applyScanDraftToPlayer() {
    if (!scanDraft) return
    ensureEndScoresState()
    const target = endScoresState[scanPlayerIdx]
    if (!target) return
    if (scanDraft.mode === 'round1') {
        target.resources = Math.min(99, Math.max(0, scanDraft.resources))
        target.toolTotal = Math.min(12, Math.max(0, scanDraft.toolTotal))
        target.workerCount = Math.min(10, Math.max(0, scanDraft.workers))
        target.hutCount = Math.min(28, Math.max(0, scanDraft.huts))
        target.farmLevel = Math.min(10, Math.max(0, scanDraft.farmLevel))
        scanDoneMap[`${scanPlayerIdx}_round1`] = true
        showToast(`บันทึกข้อมูลรอบ 1 ของ ${activePlayers[scanPlayerIdx].name} แล้ว`, { color: activePlayers[scanPlayerIdx].color })
        setScanMode('round2')
        renderScanPlayers()
    } else {
        target.culture1 = Math.min(8, Math.max(0, scanDraft.culture1))
        target.culture2 = Math.min(8, Math.max(0, scanDraft.culture2))
        target.farmers = Math.min(12, Math.max(0, scanDraft.farmers))
        target.tools = Math.min(12, Math.max(0, scanDraft.tools))
        target.builders = Math.min(12, Math.max(0, scanDraft.builders))
        target.shamans = Math.min(12, Math.max(0, scanDraft.shamans))
        scanDoneMap[`${scanPlayerIdx}_round2`] = true
        showToast(`บันทึกการ์ดของ ${activePlayers[scanPlayerIdx].name} แล้ว`, { color: activePlayers[scanPlayerIdx].color })

        const nextIdx = scanPlayerIdx + 1
        if (nextIdx < activePlayers.length) {
            scanPlayerIdx = nextIdx
            setScanMode('round1')
            renderScanPlayers()
        } else {
            closeScanModal()
            endCurrentStep = END_STEPS.length - 1
            endViewMode = 'podium'
            window.scrollTo({ top: 0, behavior: getScrollBehavior() })
            renderEndScoringPage()
            return
        }
    }
    renderEndScoringPage()
}

function renderScanFarmStep() {
    if (!scanFarmList) return
    ensureEndScoresState()
    scanFarmList.innerHTML = activePlayers.map((p, idx) => {
        const val = Math.max(0, Math.min(10, endScoresState[idx]?.farmLevel || 0))
        const accent = COLOR_META[p.color]?.hex || '#e09132'
        const btns = Array.from({ length: 11 }, (_, n) =>
            `<button type="button" class="scan-farm-num${n === val ? ' is-selected' : ''}" data-farm-player="${idx}" data-farm-val="${n}">${n}</button>`
        ).join('')
        return `
            <article class="scan-farm-card" data-player="${idx}" data-color="${p.color}" style="--farm-accent:${accent};">
                <div class="scan-farm-card-head">
                    <span class="scan-farm-player">
                        <span class="scan-farm-dot"></span>
                        <span>${p.name.replace(/</g, '&lt;')}</span>
                    </span>
                    <span class="scan-farm-val">ข้าว: ${val}</span>
                </div>
                <div class="scan-farm-btns" role="group" aria-label="เลือกระดับข้าวของ ${p.name.replace(/"/g, '&quot;')}">${btns}</div>
            </article>
        `
    }).join('')
}

function showScanFarmStep() {
    stopScanCamera()
    if (scanFarmStep) scanFarmStep.hidden = false
    if (scanModeBar) scanModeBar.hidden = true
    if (scanLiveStage) scanLiveStage.hidden = true
    if (scanControls) scanControls.hidden = true
    if (scanReview) scanReview.hidden = true
    if (scanAutoToggle) scanAutoToggle.hidden = true
    if (scanPlayersBar) scanPlayersBar.innerHTML = ''
    renderScanFarmStep()
}

function startCameraFromFarmStep() {
    if (scanFarmStep) scanFarmStep.hidden = true
    if (scanModeBar) scanModeBar.hidden = false
    if (scanLiveStage) scanLiveStage.hidden = false
    if (scanControls) scanControls.hidden = false
    if (scanAutoToggle) scanAutoToggle.hidden = false
    scanPlayerIdx = 0
    renderScanPlayers()
    setScanMode('round1')
    startScanCamera()
}

function openScanModal() {
    if (!scanModal) return
    ensureEndScoresState()
    if (activePlayers.length === 0) return
    scanPlayerIdx = 0
    scanDoneMap = {}
    isScanModalOpen = true
    scanModal.hidden = false
    document.body.style.overflow = 'hidden'
    showScanFarmStep()
}

function closeScanModal() {
    if (!scanModal || scanModal.hidden) {
        isScanModalOpen = false
        return
    }
    stopScanCamera()
    isScanModalOpen = false
    scanModal.hidden = true
    if (scanFarmStep) scanFarmStep.hidden = true
    if (scanModeBar) scanModeBar.hidden = false
    if (scanAutoToggle) scanAutoToggle.hidden = false
    document.body.style.overflow = ''
    scanCapturing = false
    scanDraft = null
    scanLastZones = null
}

if (endCameraBtn) endCameraBtn.addEventListener('click', openScanModal)
if (scanCloseBtn) scanCloseBtn.addEventListener('click', closeScanModal)
if (scanFarmNextBtn) scanFarmNextBtn.addEventListener('click', startCameraFromFarmStep)
if (scanFarmList) {
    scanFarmList.addEventListener('click', (e) => {
        const btn = e.target.closest('.scan-farm-num')
        if (!btn) return
        const playerIdx = Number(btn.dataset.farmPlayer)
        const val = Math.max(0, Math.min(10, Number(btn.dataset.farmVal) || 0))
        ensureEndScoresState()
        endScoresState[playerIdx].farmLevel = val
        const card = scanFarmList.querySelector(`.scan-farm-card[data-player="${playerIdx}"]`)
        if (card) {
            const valEl = card.querySelector('.scan-farm-val')
            if (valEl) valEl.innerText = `ข้าว: ${val}`
            card.querySelectorAll('.scan-farm-num').forEach(b => {
                b.classList.toggle('is-selected', Number(b.dataset.farmVal) === val)
            })
        }
    })
}
if (scanShutterBtn) scanShutterBtn.addEventListener('click', () => captureFromVideo(false))
if (scanRetryCamBtn) scanRetryCamBtn.addEventListener('click', startScanCamera)
if (scanPickFallbackBtn) scanPickFallbackBtn.addEventListener('click', () => scanFileInput?.click())
if (scanRetakeBtn) scanRetakeBtn.addEventListener('click', returnToScanLive)
if (scanReanalyzeBtn) {
    scanReanalyzeBtn.addEventListener('click', () => {
        if (scanLastZones && scanDraft) analyzeCapturedZones(scanLastZones, scanDraft.mode)
    })
}
if (scanApplyBtn) scanApplyBtn.addEventListener('click', applyScanDraftToPlayer)

if (scanAutoToggle) {
    scanAutoToggle.addEventListener('click', () => {
        scanAutoEnabled = !scanAutoEnabled
        scanAutoToggle.classList.toggle('is-on', scanAutoEnabled)
        scanAutoToggle.setAttribute('aria-pressed', String(scanAutoEnabled))
        scanHoldProgress = 0
        scanLastTickTime = 0
        setScanRingProgress(0)
    })
}

scanModeTabs.forEach(tab => {
    tab.addEventListener('click', () => setScanMode(tab.dataset.scanMode))
})

if (scanFileInput) {
    scanFileInput.addEventListener('change', () => {
        const file = scanFileInput.files?.[0]
        if (file) handleScanFilePick(file)
        scanFileInput.value = ''
    })
}

function handleScanStepperClick(e) {
    const btn = e.target.closest('button[data-scan-target]')
    if (!btn || !scanDraft) return
    const field = btn.dataset.scanTarget
    const delta = Number(btn.dataset.scanDelta) || 0
    const max = Number(btn.dataset.scanMax) || 99
    scanDraft[field] = Math.max(0, Math.min(max, (scanDraft[field] || 0) + delta))
    if (scanDraft.uncertain && scanDraft.uncertain[field]) {
        delete scanDraft.uncertain[field]
    }
    renderScanReviewFields()
}

if (scanReviewFields) {
    scanReviewFields.addEventListener('click', handleScanStepperClick)
}
if (scanReviewOverlays) {
    scanReviewOverlays.addEventListener('click', handleScanStepperClick)
}



