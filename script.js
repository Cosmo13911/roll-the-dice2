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

const formContainer = document.querySelector('.form')
const gameContainer = document.querySelector('.container')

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
const characterPlaceholder = document.querySelector('#character-placeholder')
let isModelLoaded = false

const player = document.querySelectorAll('.score-container .player')
const scoreAddButtons = document.querySelectorAll('.score-add-btn')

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
let hasStartedGame = false

const VALID_ROUTES = ['/home', '/start', '/game']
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
    if (route === '/start') return formContainer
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

function applyRouteDOM(activeRoute) {
    document.body.classList.remove('is-hero', 'is-start', 'is-game')
    if (heroSection) {
        heroSection.classList.remove('is-hidden')
    }
    clearTransitionClasses(heroSection)
    clearTransitionClasses(formContainer)
    clearTransitionClasses(gameContainer)

    if (activeRoute === '/home') {
        document.body.classList.add('is-hero')
    } else if (activeRoute === '/start') {
        document.body.classList.add('is-start')
        if (heroSection) heroSection.classList.add('is-hidden')
    } else {
        document.body.classList.add('is-game')
        if (heroSection) heroSection.classList.add('is-hidden')
    }
    formContainer.style.display = ''
    gameContainer.style.display = ''
    timeCotainer.style.display = ''
}

function renderRoute(route, options = {}) {
    let activeRoute = VALID_ROUTES.includes(route) ? route : '/home'
    const { immediate = false } = options

    if (activeRoute === '/game' && !hasStartedGame) {
        activeRoute = '/home'
        if (window.location.hash !== '#/home') {
            window.history.replaceState(null, '', '#/home')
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
    clearTransitionClasses(formContainer)
    clearTransitionClasses(gameContainer)
    if (heroSection) heroSection.classList.remove('is-hidden')

    document.body.classList.remove('is-hero', 'is-start', 'is-game')
    if (activeRoute === '/home') document.body.classList.add('is-hero')
    else if (activeRoute === '/start') document.body.classList.add('is-start')
    else document.body.classList.add('is-game')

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

// formContainer.style.display = 'none'
// gameContainer.style.display = 'flex'
// timer()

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

inputScorePlayer1.addEventListener('keydown', addScore)
inputScorePlayer2.addEventListener('keydown', addScore)
inputScorePlayer3.addEventListener('keydown', addScore)
inputScorePlayer4.addEventListener('keydown', addScore)

scoreAddButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        const input = document.querySelector(`.${btn.dataset.target}`)
        if (input) addScore(input)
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
let pendingPaintColor = null

function clearPaintWipe(commitPending = false) {
    if (paintWipeTimer) {
        clearTimeout(paintWipeTimer)
        paintWipeTimer = null
    }
    if (paintWipeRaf) {
        cancelAnimationFrame(paintWipeRaf)
        paintWipeRaf = null
    }
    characterStage.querySelectorAll('.character-paint-layer').forEach(node => node.remove())
    if (commitPending && pendingPaintColor) {
        commitModelTintImmediate(pendingPaintColor)
    }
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

    // 3D <model-viewer> path: capture live WebGL frame, overlay new color, wavy brush wipe top-to-bottom
    if (isModelLoaded && characterModel && characterModel.classList.contains('is-ready')) {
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

        // Keep auto-rotate running; sync the painted layer frame-by-frame to the spinning 3D model
        if (prevColor) {
            commitModelTintImmediate(prevColor)
        }
        pendingPaintColor = newColor

        const layer = document.createElement('img')
        layer.className = 'character-paint-layer'
        layer.src = dataUrl
        layer.alt = ''
        layer.setAttribute('aria-hidden', 'true')
        layer.style.filter = COLOR_META[newColor].filter
        characterStage.appendChild(layer)

        let lastSync = performance.now()
        function syncFrame(now) {
            if (!pendingPaintColor || !layer.isConnected) return
            if (now - lastSync >= 33) {
                lastSync = now
                try {
                    const frame = characterModel.toDataURL('image/png')
                    if (frame && frame !== 'data:,') {
                        layer.src = frame
                    }
                } catch {}
            }
            paintWipeRaf = requestAnimationFrame(syncFrame)
        }
        paintWipeRaf = requestAnimationFrame(syncFrame)

        void layer.offsetWidth
        requestAnimationFrame(() => {
            layer.classList.add('is-wiping')
        })

        paintWipeTimer = setTimeout(() => {
            paintWipeTimer = null
            if (paintWipeRaf) {
                cancelAnimationFrame(paintWipeRaf)
                paintWipeRaf = null
            }
            commitModelTintImmediate(newColor)
            pendingPaintColor = null
            layer.remove()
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
        const spacer = document.createElement('div')
        spacer.style.width = '100%'
        spacer.style.height = '100%'
        ghostModel.replaceWith(spacer)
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
    if (!characterModel) return
    const meta = color && COLOR_META[color]
    // Preserve full wood grain PBR texture (baked red-magenta) and shift hue cleanly
    characterModel.style.filter = meta ? meta.filter : 'none'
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

if (characterModel) {
    characterModel.addEventListener('load', () => {
        isModelLoaded = true
        characterModel.classList.add('is-ready')
        characterPlaceholder.hidden = true
        applyModelTint(playersData[currentSetupIdx].color)
    })

    characterModel.addEventListener('error', () => {
        isModelLoaded = false
        characterModel.classList.remove('is-ready')
        characterPlaceholder.hidden = false
    })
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

function start() {
    if (playersData[currentSetupIdx].color) {
        commitCurrentPlayer()
    } else if (getReadyPlayerCount() < 2) {
        setupError.innerText = 'Please add at least 2 players with colors to start.'
        return
    }

    const activePlayers = playersData.filter(p => p.color !== '')
    if (activePlayers.length < 2) {
        setupError.innerText = 'Please add at least 2 players to start.'
        return
    }

    player.forEach(p => {
        p.style.display = 'none'
        p.removeAttribute('data-color')
    })
    activePlayers.forEach((p, i) => {
        const displayName = p.name.trim() || `Player ${i + 1}`
        player[i].style.display = 'flex'
        player[i].dataset.color = p.color
        const nameEl = player[i].querySelector('.text')
        nameEl.innerText = displayName
    })
    hasStartedGame = true
    setupError.innerText = ''
    navigateTo('/game')
    timer()
}

function addScore(el) {
    const targetInput = el.target ? el.target : el;

    if (el.target && el.key !== 'Enter') return;

    const raw = targetInput.value.trim()
    if (raw === '' || isNaN(raw)) return;

    let updatedScoreEl = null
    if (targetInput.classList.contains('score-player1')) {
        scorePlayer1 += Number(raw);
        updatedScoreEl = score1
    } 
    else if (targetInput.classList.contains('score-player2')) {
        scorePlayer2 += Number(raw);
        updatedScoreEl = score2
    }
    else if (targetInput.classList.contains('score-player3')) {
        scorePlayer3 += Number(raw);
        updatedScoreEl = score3
    }
    else {
        scorePlayer4 += Number(raw);
        updatedScoreEl = score4
    }

    targetInput.value = '';
    score1.innerText = scorePlayer1;
    score2.innerText = scorePlayer2;
    score3.innerText = scorePlayer3;
    score4.innerText = scorePlayer4;
    replayAnimation(updatedScoreEl, 'is-value-bump')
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

function showRollToast(label, points) {
    const noti = document.createElement('p')
    noti.innerText = label === '+1' ? `+1 Bonus | Total: ${points}` : `Rolled ${label} dice | Total: ${points}`
    notiContainer.style.display = 'flex'
    notiContainer.prepend(noti)

    setTimeout(() => {
        noti.classList.add('is-toast-leaving')
        setTimeout(() => {
            noti.remove()
            if (notiContainer.children.length === 0) {
                notiContainer.style.display = 'none'
            }
        }, 160)
    }, 2850)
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
    if (n === '+1') {
        if (isRollingDice) {
            settleRollImmediately()
        }
        totalPoints += 1
        total.innerText = totalPoints
        triggerDicePop(total, 0)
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
        updateSupplyDisplay(totalPoints)
        showRollToast(n, totalPoints)
    }

    tick()
}


