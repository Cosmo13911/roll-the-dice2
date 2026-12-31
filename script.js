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

    loadAndReveal(gameBgUrl, '.game-bg')
    loadAndReveal(externalBgUrl, externalSel, () => {
        // Fallback to local background.jpeg if external spielplan.jpg is unreachable
        loadAndReveal(gameBgUrl, externalSel, null)
        document.querySelectorAll(externalSel).forEach(el => el.classList.add('is-bg-fallback'))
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

const VALID_ROUTES = ['/home', '/guide', '/start', '/order', '/game']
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
    document.body.classList.remove('is-hero', 'is-guide', 'is-start', 'is-order', 'is-game')
    if (activeRoute === '/home') document.body.classList.add('is-hero')
    else if (activeRoute === '/guide') document.body.classList.add('is-guide')
    else if (activeRoute === '/start') document.body.classList.add('is-start')
    else if (activeRoute === '/order') document.body.classList.add('is-order')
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

    if (activeRoute === '/game' && !hasStartedGame) {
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
    if (heroSection) heroSection.classList.remove('is-hidden')

    setBodyRouteClass(activeRoute)

    if (activeRoute === '/order') {
        requestAnimationFrame(() => renderOrderIdleFrame())
    }
    if (activeRoute === '/game' && hasStartedGame) {
        requestAnimationFrame(() => positionTurnPointer({ immediate: true }))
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
    enteringEl.style.opacity = '0.94'
    enteringEl.style.transition = 'none'
    void enteringEl.offsetWidth

    requestAnimationFrame(() => {
        enteringEl.style.transition = 'clip-path 920ms cubic-bezier(0.22, 1, 0.36, 1), opacity 320ms ease-out'
        enteringEl.style.clipPath = `circle(${maxRadius}px at ${x}px ${y}px)`
        enteringEl.style.opacity = '1'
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

function restoreCharacterModelVisibility() {
    if (!characterModel) return
    const prevTransition = characterModel.style.transition
    characterModel.style.transition = 'none'
    characterModel.style.opacity = ''
    void characterModel.offsetWidth
    characterModel.style.transition = prevTransition
}

function clearPaintWipe(commitPending = false) {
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
    characterStage.querySelectorAll('.character-paint-layer').forEach(node => node.remove())
    if (commitPending && pendingPaintColor) {
        commitModelTintImmediate(pendingPaintColor)
    }
    restoreCharacterModelVisibility()
    pendingPaintColor = null
}

function commitModelTintImmediate(color) {
    if (!characterModel) return
    const prevTransition = characterModel.style.transition
    characterModel.style.transition = 'none'
    applyModelTint(color)
    void characterModel.offsetWidth
    characterModel.style.transition = prevTransition
}

function runPaintReveal(newColor, prevColor) {
    if (!newColor || !COLOR_META[newColor]) return
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    clearCharacterGhosts()
    // If another color is clicked mid-wipe, commit the previous pending color first
    clearPaintWipe(true)

    if (prefersReduced) {
        applyModelTint(newColor)
        return
    }

    // 3D <model-viewer> path: mirror the live WebGL canvas into two lockstep layers
    // (prevColor base + newColor masked wipe) so silhouettes align pixel-for-pixel even during fast rotation
    if (isModelLoaded && characterModel && characterModel.classList.contains('is-ready')) {
        const sourceCanvas = characterModel.shadowRoot
            ? characterModel.shadowRoot.querySelector('canvas')
            : null
        const gl = sourceCanvas
            ? (sourceCanvas.getContext('webgl2') || sourceCanvas.getContext('webgl'))
            : null
        const canMirrorDirect = Boolean(
            sourceCanvas &&
            sourceCanvas.width > 0 &&
            sourceCanvas.height > 0 &&
            gl &&
            gl.getContextAttributes &&
            gl.getContextAttributes()?.preserveDrawingBuffer === true
        )

        if (canMirrorDirect) {
            const baseLayer = document.createElement('canvas')
            baseLayer.className = 'character-paint-layer is-paint-base'
            baseLayer.setAttribute('aria-hidden', 'true')
            baseLayer.style.filter = prevColor && COLOR_META[prevColor]
                ? COLOR_META[prevColor].filter
                : 'none'

            const wipeLayer = document.createElement('canvas')
            wipeLayer.className = 'character-paint-layer'
            wipeLayer.setAttribute('aria-hidden', 'true')
            wipeLayer.style.filter = COLOR_META[newColor].filter

            const baseCtx = baseLayer.getContext('2d')
            const wipeCtx = wipeLayer.getContext('2d')

            function drawMirrorFrame() {
                const w = sourceCanvas.width
                const h = sourceCanvas.height
                if (!w || !h || !baseCtx || !wipeCtx) return false
                if (baseLayer.width !== w || baseLayer.height !== h) {
                    baseLayer.width = w
                    baseLayer.height = h
                    wipeLayer.width = w
                    wipeLayer.height = h
                }
                baseCtx.clearRect(0, 0, w, h)
                baseCtx.drawImage(sourceCanvas, 0, 0, w, h)
                wipeCtx.clearRect(0, 0, w, h)
                wipeCtx.drawImage(baseLayer, 0, 0, w, h)
                return true
            }

            let drewFirst = false
            try {
                drewFirst = drawMirrorFrame()
            } catch {
                drewFirst = false
            }

            if (drewFirst) {
                pendingPaintColor = newColor
                characterStage.append(baseLayer, wipeLayer)

                // Keep live <model-viewer> interactive (for dragging) while hidden behind lockstep mirrors
                const prevOpacityTransition = characterModel.style.transition
                characterModel.style.transition = 'none'
                characterModel.style.opacity = '0.001'
                void characterModel.offsetWidth
                characterModel.style.transition = prevOpacityTransition

                function syncCanvasFrame() {
                    if (!pendingPaintColor || !wipeLayer.isConnected) return
                    try {
                        drawMirrorFrame()
                    } catch {}
                    paintWipeRaf = requestAnimationFrame(syncCanvasFrame)
                }
                paintWipeRaf = requestAnimationFrame(syncCanvasFrame)

                void wipeLayer.offsetWidth
                requestAnimationFrame(() => {
                    wipeLayer.classList.add('is-wiping')
                })

                paintWipeTimer = setTimeout(() => {
                    paintWipeTimer = null
                    // Commit newColor onto the live model and reveal it BEHIND the completed newColor overlay
                    // Wait 2 rAFs before tearing down overlays so zero previous-color edges ever flash
                    commitModelTintImmediate(newColor)
                    restoreCharacterModelVisibility()
                    baseLayer.remove()
                    paintCleanupRaf = requestAnimationFrame(() => {
                        paintCleanupRaf = requestAnimationFrame(() => {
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
                }, 2040)
                return
            }
        }

        // Lockstep double-<img> fallback (safe when WebGL preserveDrawingBuffer is false):
        // Both base (prevColor) and wipe (newColor) decode and display the exact same frame together
        let dataUrl = ''
        try {
            dataUrl = characterModel.toDataURL('image/png')
        } catch {
            applyModelTint(newColor)
            return
        }
        if (!dataUrl || dataUrl === 'data:,') {
            applyModelTint(newColor)
            return
        }

        pendingPaintColor = newColor

        const baseImg = document.createElement('img')
        baseImg.className = 'character-paint-layer is-paint-base'
        baseImg.src = dataUrl
        baseImg.alt = ''
        baseImg.setAttribute('aria-hidden', 'true')
        baseImg.style.filter = prevColor && COLOR_META[prevColor]
            ? COLOR_META[prevColor].filter
            : 'none'

        const wipeImg = document.createElement('img')
        wipeImg.className = 'character-paint-layer'
        wipeImg.src = dataUrl
        wipeImg.alt = ''
        wipeImg.setAttribute('aria-hidden', 'true')
        wipeImg.style.filter = COLOR_META[newColor].filter

        characterStage.append(baseImg, wipeImg)

        const prevOpacityTransition = characterModel.style.transition
        characterModel.style.transition = 'none'
        characterModel.style.opacity = '0.001'
        void characterModel.offsetWidth
        characterModel.style.transition = prevOpacityTransition

        let isDecoding = false
        function syncFrame() {
            if (!pendingPaintColor || !wipeImg.isConnected) return
            if (!isDecoding) {
                try {
                    const frame = characterModel.toDataURL('image/png')
                    if (frame && frame !== 'data:,') {
                        isDecoding = true
                        const preloader = new Image()
                        preloader.src = frame
                        const applyBoth = () => {
                            isDecoding = false
                            if (!pendingPaintColor || !wipeImg.isConnected) return
                            baseImg.src = frame
                            wipeImg.src = frame
                        }
                        if (preloader.decode) {
                            preloader.decode().then(applyBoth).catch(applyBoth)
                        } else {
                            preloader.onload = applyBoth
                            preloader.onerror = () => { isDecoding = false }
                        }
                    }
                } catch {
                    isDecoding = false
                }
            }
            paintWipeRaf = requestAnimationFrame(syncFrame)
        }
        paintWipeRaf = requestAnimationFrame(syncFrame)

        void wipeImg.offsetWidth
        requestAnimationFrame(() => {
            wipeImg.classList.add('is-wiping')
        })

        paintWipeTimer = setTimeout(() => {
            paintWipeTimer = null
            commitModelTintImmediate(newColor)
            restoreCharacterModelVisibility()
            baseImg.remove()
            paintCleanupRaf = requestAnimationFrame(() => {
                paintCleanupRaf = requestAnimationFrame(() => {
                    paintCleanupRaf = null
                    if (paintWipeRaf) {
                        cancelAnimationFrame(paintWipeRaf)
                        paintWipeRaf = null
                    }
                    if (pendingPaintColor === newColor) {
                        pendingPaintColor = null
                    }
                    wipeImg.remove()
                })
            })
        }, 2040)
        return
    }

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
    saveDraftNameOnly()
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
            saveDraftNameOnly()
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
        playerNameInput.focus({ preventScroll: true })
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


