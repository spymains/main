/**
 * Five Nights at Freddy's 2 - Fan Recreation
 * A complete recreation of FNAF 2 mechanics
 */

// ===== GAME CONFIGURATION =====
const CONFIG = {
    // Time settings (in milliseconds)
    HOUR_DURATION: 89000, // ~89 seconds per hour (about 9 minutes per night)
    TICK_RATE: 100, // Game logic tick rate

    // Battery settings
    MAX_BATTERY: 100,
    FLASHLIGHT_DRAIN: 0.15, // Per tick when flashlight is on
    CAMERA_DRAIN: 0.05, // Per tick when cameras are up

    // Music box settings
    MUSIC_BOX_MAX: 100,
    MUSIC_BOX_DRAIN: 0.08, // Per tick
    MUSIC_BOX_WIND: 2, // Per tick when winding

    // Animatronic movement intervals (base, in ticks)
    MOVEMENT_CHECK_INTERVAL: 50, // ~5 seconds between movement opportunities

    // Camera locations
    CAMERAS: {
        '01': { name: 'Show Stage', x: 40, y: 5 },
        '02': { name: 'Game Area', x: 25, y: 20 },
        '03': { name: 'Prize Corner', x: 55, y: 20 },
        '04': { name: 'Main Hall', x: 40, y: 35 },
        '05': { name: 'Parts/Service', x: 15, y: 35 },
        '06': { name: 'Party Room 1', x: 20, y: 50 },
        '07': { name: 'Party Room 2', x: 60, y: 50 },
        '08': { name: 'Party Room 3', x: 25, y: 65 },
        '09': { name: 'Party Room 4', x: 55, y: 65 },
        '10': { name: 'Left Air Vent', x: 20, y: 80 },
        '11': { name: 'Right Air Vent', x: 60, y: 80 },
        '12': { name: 'Office Entrance', x: 40, y: 80 }
    }
};

// ===== ANIMATRONIC DEFINITIONS =====
const ANIMATRONICS = {
    toyFreddy: {
        name: 'Toy Freddy',
        emoji: '🐻',
        color: '#8B4513',
        startLocation: '01',
        path: ['01', '02', '04', '12', 'office'],
        usesVent: false,
        canBeMasked: true,
        description: 'Moves through the main areas to reach your office'
    },
    toyBonnie: {
        name: 'Toy Bonnie',
        emoji: '🐰',
        color: '#4169E1',
        startLocation: '01',
        path: ['01', '02', '06', '08', '10', 'leftVent'],
        usesVent: true,
        ventSide: 'left',
        canBeMasked: true,
        description: 'Uses the left air vent to reach your office'
    },
    toyChica: {
        name: 'Toy Chica',
        emoji: '🐤',
        color: '#FFD700',
        startLocation: '01',
        path: ['01', '07', '09', '11', 'rightVent'],
        usesVent: true,
        ventSide: 'right',
        canBeMasked: true,
        description: 'Uses the right air vent to reach your office'
    },
    mangle: {
        name: 'Mangle',
        emoji: '🦊',
        color: '#FF69B4',
        startLocation: '03',
        path: ['03', '02', '06', '08', '10', 'leftVent'],
        usesVent: true,
        ventSide: 'left',
        canBeMasked: true,
        makesStatic: true,
        description: 'Crawls through vents, causes audio disturbance when in vent'
    },
    balloonBoy: {
        name: 'Balloon Boy',
        emoji: '🎈',
        color: '#FF6347',
        startLocation: '02',
        path: ['02', '06', '08', '10', 'leftVent'],
        usesVent: true,
        ventSide: 'left',
        canBeMasked: true,
        disablesFlashlight: true,
        description: 'Disables your flashlight if he gets into the office'
    },
    puppet: {
        name: 'The Puppet',
        emoji: '🎭',
        color: '#000000',
        startLocation: '03',
        path: ['03', 'attack'],
        usesVent: false,
        canBeMasked: false,
        musicBoxControlled: true,
        description: 'Keep the music box wound or it will attack - cannot be stopped!'
    },
    witheredFreddy: {
        name: 'Withered Freddy',
        emoji: '🧸',
        color: '#654321',
        startLocation: '05',
        path: ['05', '04', '12', 'office'],
        usesVent: false,
        canBeMasked: true,
        description: 'Old and damaged, approaches from Parts/Service'
    },
    witheredBonnie: {
        name: 'Withered Bonnie',
        emoji: '🐇',
        color: '#4B0082',
        startLocation: '05',
        path: ['05', '04', '08', '10', 'leftVent'],
        usesVent: true,
        ventSide: 'left',
        canBeMasked: true,
        description: 'Missing face, uses left vent system'
    },
    witheredChica: {
        name: 'Withered Chica',
        emoji: '🐔',
        color: '#DAA520',
        startLocation: '05',
        path: ['05', '04', '09', '11', 'rightVent'],
        usesVent: true,
        ventSide: 'right',
        canBeMasked: true,
        description: 'Broken jaw, uses right vent system'
    },
    witheredFoxy: {
        name: 'Withered Foxy',
        emoji: '🏴‍☠️',
        color: '#8B0000',
        startLocation: '05',
        path: ['05', '04', '12', 'office'],
        usesVent: false,
        canBeMasked: false,
        requiresFlashlight: true,
        description: 'Must be flashed with light to reset, cannot be masked!'
    },
    goldenFreddy: {
        name: 'Golden Freddy',
        emoji: '⭐',
        color: '#FFD700',
        startLocation: null,
        path: ['office'],
        usesVent: false,
        canBeMasked: true,
        isRare: true,
        description: 'Rare appearance - put on mask immediately!'
    }
};

// ===== NIGHT DIFFICULTY CONFIGURATIONS =====
const NIGHT_CONFIGS = {
    1: {
        toyFreddy: 0,
        toyBonnie: 3,
        toyChica: 1,
        mangle: 0,
        balloonBoy: 0,
        puppet: 5,
        witheredFreddy: 0,
        witheredBonnie: 0,
        witheredChica: 0,
        witheredFoxy: 0,
        goldenFreddy: 0
    },
    2: {
        toyFreddy: 2,
        toyBonnie: 5,
        toyChica: 4,
        mangle: 2,
        balloonBoy: 2,
        puppet: 8,
        witheredFreddy: 0,
        witheredBonnie: 0,
        witheredChica: 0,
        witheredFoxy: 0,
        goldenFreddy: 0
    },
    3: {
        toyFreddy: 5,
        toyBonnie: 7,
        toyChica: 6,
        mangle: 4,
        balloonBoy: 4,
        puppet: 10,
        witheredFreddy: 2,
        witheredBonnie: 3,
        witheredChica: 3,
        witheredFoxy: 1,
        goldenFreddy: 1
    },
    4: {
        toyFreddy: 7,
        toyBonnie: 10,
        toyChica: 9,
        mangle: 6,
        balloonBoy: 5,
        puppet: 12,
        witheredFreddy: 5,
        witheredBonnie: 6,
        witheredChica: 6,
        witheredFoxy: 4,
        goldenFreddy: 2
    },
    5: {
        toyFreddy: 10,
        toyBonnie: 12,
        toyChica: 11,
        mangle: 8,
        balloonBoy: 7,
        puppet: 15,
        witheredFreddy: 8,
        witheredBonnie: 9,
        witheredChica: 9,
        witheredFoxy: 7,
        goldenFreddy: 3
    },
    6: {
        toyFreddy: 15,
        toyBonnie: 15,
        toyChica: 15,
        mangle: 12,
        balloonBoy: 10,
        puppet: 18,
        witheredFreddy: 12,
        witheredBonnie: 13,
        witheredChica: 13,
        witheredFoxy: 10,
        goldenFreddy: 5
    },
    7: { // Custom Night - values set dynamically
        toyFreddy: 0,
        toyBonnie: 0,
        toyChica: 0,
        mangle: 0,
        balloonBoy: 0,
        puppet: 0,
        witheredFreddy: 0,
        witheredBonnie: 0,
        witheredChica: 0,
        witheredFoxy: 0,
        goldenFreddy: 0
    }
};

// ===== GAME STATE =====
let gameState = {
    currentScreen: 'main-menu',
    night: 1,
    hour: 0, // 0 = 12AM, 5 = 5AM, 6 = WIN
    battery: CONFIG.MAX_BATTERY,
    musicBoxLevel: CONFIG.MUSIC_BOX_MAX,

    // Camera state
    cameraUp: false,
    currentCamera: '01',

    // Player actions
    maskOn: false,
    flashlightOn: false,
    leftVentLight: false,
    rightVentLight: false,
    windingMusicBox: false,

    // Animatronic states
    animatronics: {},

    // Attack state
    beingAttacked: false,
    attacker: null,

    // Special states
    flashlightDisabled: false,
    foxyResetTimer: 0,
    goldenFreddyTimer: 0,
    puppetAttacking: false,

    // Timers
    gameTimer: null,
    hourTimer: 0,
    movementTimer: 0,

    // Game progress
    nightsCompleted: 0,
    customNightEnabled: false
};

// ===== DOM ELEMENTS =====
const elements = {};

// ===== INITIALIZATION =====
function initGame() {
    cacheElements();
    setupEventListeners();
    createStars();
    loadProgress();
    showScreen('main-menu');
}

function cacheElements() {
    // Screens
    elements.mainMenu = document.getElementById('main-menu');
    elements.nightIntro = document.getElementById('night-intro');
    elements.gameScreen = document.getElementById('game-screen');
    elements.jumpscareScreen = document.getElementById('jumpscare-screen');
    elements.gameOver = document.getElementById('game-over');
    elements.victoryScreen = document.getElementById('victory-screen');
    elements.customNightScreen = document.getElementById('custom-night-screen');

    // Night intro
    elements.nightNumber = document.getElementById('night-number');
    elements.nightLabel = document.getElementById('night-label');

    // HUD
    elements.currentTime = document.getElementById('current-time');
    elements.currentNight = document.getElementById('current-night');
    elements.batteryLevel = document.getElementById('battery-level');
    elements.batteryText = document.getElementById('battery-text');

    // Controls
    elements.maskBtn = document.getElementById('mask-btn');
    elements.flashlightBtn = document.getElementById('flashlight-btn');
    elements.leftVentBtn = document.getElementById('left-vent-btn');
    elements.rightVentBtn = document.getElementById('right-vent-btn');
    elements.monitorButton = document.getElementById('monitor-button');

    // Office elements
    elements.maskOverlay = document.getElementById('mask-overlay');
    elements.flashlightBeam = document.getElementById('flashlight-beam');
    elements.hallwayAnimatronic = document.getElementById('hallway-animatronic');
    elements.leftVentAnimatronic = document.getElementById('left-vent-animatronic');
    elements.rightVentAnimatronic = document.getElementById('right-vent-animatronic');

    // Camera system
    elements.cameraSystem = document.getElementById('camera-system');
    elements.cameraContent = document.getElementById('camera-content');
    elements.cameraAnimatronic = document.getElementById('camera-animatronic');
    elements.cameraLabel = document.getElementById('camera-label');
    elements.closeCamera = document.getElementById('close-camera');

    // Music box
    elements.musicBoxLevel = document.getElementById('music-box-level');
    elements.windMusicBox = document.getElementById('wind-music-box');
    elements.puppetWarning = document.getElementById('puppet-warning');

    // Jump scare
    elements.jumpscareAnimatronic = document.getElementById('jumpscare-animatronic');

    // Victory
    elements.victoryMessage = document.getElementById('victory-message');

    // Custom night
    elements.animatronicSliders = document.getElementById('animatronic-sliders');
}

function setupEventListeners() {
    // Menu buttons
    document.getElementById('new-game-btn').addEventListener('click', () => startGame(1));
    document.getElementById('continue-btn').addEventListener('click', continueGame);
    document.getElementById('custom-night-btn').addEventListener('click', showCustomNight);
    document.getElementById('extras-btn').addEventListener('click', showExtras);

    // Game controls
    elements.maskBtn.addEventListener('mousedown', () => toggleMask(true));
    elements.maskBtn.addEventListener('mouseup', () => toggleMask(false));
    elements.maskBtn.addEventListener('mouseleave', () => toggleMask(false));

    elements.flashlightBtn.addEventListener('mousedown', () => toggleFlashlight(true));
    elements.flashlightBtn.addEventListener('mouseup', () => toggleFlashlight(false));
    elements.flashlightBtn.addEventListener('mouseleave', () => toggleFlashlight(false));

    elements.leftVentBtn.addEventListener('click', () => toggleVentLight('left'));
    elements.rightVentBtn.addEventListener('click', () => toggleVentLight('right'));

    elements.monitorButton.addEventListener('click', () => toggleCamera(true));
    elements.closeCamera.addEventListener('click', () => toggleCamera(false));

    // Camera buttons
    document.querySelectorAll('.cam-btn').forEach(btn => {
        btn.addEventListener('click', () => switchCamera(btn.dataset.cam));
    });

    // Music box
    elements.windMusicBox.addEventListener('mousedown', () => {
        gameState.windingMusicBox = true;
    });
    elements.windMusicBox.addEventListener('mouseup', () => {
        gameState.windingMusicBox = false;
    });
    elements.windMusicBox.addEventListener('mouseleave', () => {
        gameState.windingMusicBox = false;
    });

    // Game over / Victory buttons
    document.getElementById('retry-btn').addEventListener('click', () => startGame(gameState.night));
    document.getElementById('menu-btn').addEventListener('click', () => showScreen('main-menu'));
    document.getElementById('next-night-btn').addEventListener('click', nextNight);

    // Custom night
    document.getElementById('start-custom-btn').addEventListener('click', startCustomNight);
    document.getElementById('back-custom-btn').addEventListener('click', () => showScreen('main-menu'));

    // Presets
    document.querySelectorAll('.preset-btn').forEach(btn => {
        btn.addEventListener('click', () => applyPreset(btn.dataset.preset));
    });

    // Keyboard controls
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('keyup', handleKeyUp);
}

function handleKeyDown(e) {
    if (gameState.currentScreen !== 'game-screen') return;

    switch(e.code) {
        case 'Space':
            e.preventDefault();
            toggleCamera(!gameState.cameraUp);
            break;
        case 'KeyQ':
        case 'ControlLeft':
            toggleMask(true);
            break;
        case 'KeyF':
        case 'ShiftLeft':
            toggleFlashlight(true);
            break;
        case 'KeyA':
            toggleVentLight('left');
            break;
        case 'KeyD':
            toggleVentLight('right');
            break;
        case 'KeyW':
            if (gameState.cameraUp) {
                gameState.windingMusicBox = true;
            }
            break;
    }
}

function handleKeyUp(e) {
    if (gameState.currentScreen !== 'game-screen') return;

    switch(e.code) {
        case 'KeyQ':
        case 'ControlLeft':
            toggleMask(false);
            break;
        case 'KeyF':
        case 'ShiftLeft':
            toggleFlashlight(false);
            break;
        case 'KeyW':
            gameState.windingMusicBox = false;
            break;
    }
}

// ===== SCREEN MANAGEMENT =====
function showScreen(screenId) {
    // Hide all screens
    document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.remove('active');
    });

    // Show target screen
    const targetScreen = document.getElementById(screenId);
    if (targetScreen) {
        targetScreen.classList.add('active');
        gameState.currentScreen = screenId;
    }
}

// ===== GAME START =====
function startGame(night) {
    gameState.night = night;
    gameState.customNightEnabled = false;

    // Show night intro
    showNightIntro();
}

function showNightIntro() {
    elements.nightNumber.textContent = '12:00 AM';
    elements.nightLabel.textContent = `Night ${gameState.night}`;

    showScreen('night-intro');

    // After intro, start the night
    setTimeout(() => {
        initializeNight();
        showScreen('game-screen');
        startGameLoop();
    }, 4000);
}

function initializeNight() {
    // Reset game state
    gameState.hour = 0;
    gameState.battery = CONFIG.MAX_BATTERY;
    gameState.musicBoxLevel = CONFIG.MUSIC_BOX_MAX;
    gameState.cameraUp = false;
    gameState.currentCamera = '01';
    gameState.maskOn = false;
    gameState.flashlightOn = false;
    gameState.leftVentLight = false;
    gameState.rightVentLight = false;
    gameState.windingMusicBox = false;
    gameState.beingAttacked = false;
    gameState.attacker = null;
    gameState.flashlightDisabled = false;
    gameState.foxyResetTimer = 0;
    gameState.goldenFreddyTimer = 0;
    gameState.puppetAttacking = false;
    gameState.hourTimer = 0;
    gameState.movementTimer = 0;

    // Get night configuration
    const nightConfig = gameState.customNightEnabled
        ? NIGHT_CONFIGS[7]
        : NIGHT_CONFIGS[gameState.night] || NIGHT_CONFIGS[6];

    // Initialize animatronics
    gameState.animatronics = {};
    Object.keys(ANIMATRONICS).forEach(key => {
        const config = ANIMATRONICS[key];
        const aiLevel = nightConfig[key] || 0;

        gameState.animatronics[key] = {
            ...config,
            key: key,
            aiLevel: aiLevel,
            currentLocation: config.startLocation,
            pathIndex: 0,
            movementOpportunityCounter: 0,
            inVent: false,
            inOffice: false,
            attackTimer: 0,
            active: aiLevel > 0
        };
    });

    // Reset UI
    updateUI();
    updateCameraUI();
    toggleCamera(false);
    toggleMask(false);
    toggleFlashlight(false);

    // Hide attack elements
    elements.hallwayAnimatronic.classList.add('hidden');
    elements.leftVentAnimatronic.classList.add('hidden');
    elements.rightVentAnimatronic.classList.add('hidden');
}

// ===== GAME LOOP =====
function startGameLoop() {
    if (gameState.gameTimer) {
        clearInterval(gameState.gameTimer);
    }

    gameState.gameTimer = setInterval(() => {
        if (gameState.currentScreen !== 'game-screen') return;
        if (gameState.beingAttacked) return;

        gameTick();
    }, CONFIG.TICK_RATE);
}

function stopGameLoop() {
    if (gameState.gameTimer) {
        clearInterval(gameState.gameTimer);
        gameState.gameTimer = null;
    }
}

function gameTick() {
    // Update hour timer
    gameState.hourTimer += CONFIG.TICK_RATE;
    if (gameState.hourTimer >= CONFIG.HOUR_DURATION) {
        gameState.hourTimer = 0;
        advanceHour();
    }

    // Battery drain
    if (gameState.flashlightOn && !gameState.flashlightDisabled) {
        gameState.battery -= CONFIG.FLASHLIGHT_DRAIN;
    }
    if (gameState.cameraUp) {
        gameState.battery -= CONFIG.CAMERA_DRAIN;
    }

    // Clamp battery
    gameState.battery = Math.max(0, gameState.battery);

    // Music box drain/wind
    if (gameState.windingMusicBox && gameState.cameraUp && gameState.currentCamera === '03') {
        gameState.musicBoxLevel = Math.min(CONFIG.MUSIC_BOX_MAX, gameState.musicBoxLevel + CONFIG.MUSIC_BOX_WIND);
    } else {
        gameState.musicBoxLevel -= CONFIG.MUSIC_BOX_DRAIN;
    }
    gameState.musicBoxLevel = Math.max(0, gameState.musicBoxLevel);

    // Check puppet attack
    if (gameState.musicBoxLevel <= 0 && !gameState.puppetAttacking) {
        triggerPuppetAttack();
    }

    // Animatronic movement
    gameState.movementTimer++;
    if (gameState.movementTimer >= CONFIG.MOVEMENT_CHECK_INTERVAL) {
        gameState.movementTimer = 0;
        processAnimatronicMovement();
    }

    // Check for attacks
    checkAnimatronicAttacks();

    // Process Foxy
    processFoxy();

    // Golden Freddy random appearance
    processGoldenFreddy();

    // Update UI
    updateUI();
    updateOfficeView();
}

function advanceHour() {
    gameState.hour++;

    if (gameState.hour >= 6) {
        winNight();
    }
}

// ===== ANIMATRONIC AI =====
function processAnimatronicMovement() {
    Object.keys(gameState.animatronics).forEach(key => {
        const animatronic = gameState.animatronics[key];

        if (!animatronic.active) return;
        if (animatronic.musicBoxControlled) return; // Puppet handled separately
        if (animatronic.isRare) return; // Golden Freddy handled separately
        if (animatronic.inOffice) return; // Already attacking

        // Movement opportunity check
        const moveChance = animatronic.aiLevel * (gameState.hour + 1);
        const roll = Math.random() * 20 * 20; // 0-400 range

        if (roll < moveChance) {
            moveAnimatronic(animatronic);
        }
    });
}

function moveAnimatronic(animatronic) {
    const path = animatronic.path;
    const currentIndex = animatronic.pathIndex;

    if (currentIndex >= path.length - 1) return;

    const nextLocation = path[currentIndex + 1];

    // Check if moving to attack position
    if (nextLocation === 'office' || nextLocation === 'leftVent' || nextLocation === 'rightVent') {
        animatronic.pathIndex++;

        if (nextLocation === 'leftVent') {
            animatronic.inVent = true;
            animatronic.currentLocation = 'leftVent';
        } else if (nextLocation === 'rightVent') {
            animatronic.inVent = true;
            animatronic.currentLocation = 'rightVent';
        } else {
            // Approaching from hallway
            animatronic.currentLocation = 'hallway';
        }

        animatronic.attackTimer = 50 + Math.random() * 100; // 5-15 seconds before attack
    } else {
        animatronic.pathIndex++;
        animatronic.currentLocation = nextLocation;
    }

    // Update camera UI if viewing that camera
    if (gameState.cameraUp) {
        updateCameraUI();
    }
}

function checkAnimatronicAttacks() {
    Object.keys(gameState.animatronics).forEach(key => {
        const animatronic = gameState.animatronics[key];

        if (!animatronic.active) return;
        if (animatronic.inOffice) return;

        // Check if in attack position
        const inAttackPosition = animatronic.currentLocation === 'hallway' ||
                                  animatronic.currentLocation === 'leftVent' ||
                                  animatronic.currentLocation === 'rightVent';

        if (!inAttackPosition) return;

        // Countdown attack timer
        if (animatronic.attackTimer > 0) {
            animatronic.attackTimer--;
            return;
        }

        // Attempt attack based on position
        if (animatronic.currentLocation === 'hallway') {
            attemptHallwayAttack(animatronic);
        } else if (animatronic.currentLocation === 'leftVent' || animatronic.currentLocation === 'rightVent') {
            attemptVentAttack(animatronic);
        }
    });
}

function attemptHallwayAttack(animatronic) {
    // If camera is up, attack
    if (gameState.cameraUp) {
        if (animatronic.canBeMasked) {
            // Move to office, player must put on mask
            animatronic.inOffice = true;
            animatronic.currentLocation = 'office';
        } else if (animatronic.requiresFlashlight) {
            // Foxy - must be flashed
            animatronic.inOffice = true;
            animatronic.currentLocation = 'office';
        } else {
            // Cannot be stopped
            triggerJumpscare(animatronic);
        }
    }
}

function attemptVentAttack(animatronic) {
    // Check if player is checking the vent
    const side = animatronic.ventSide;
    const checkingVent = (side === 'left' && gameState.leftVentLight) ||
                         (side === 'right' && gameState.rightVentLight);

    if (!checkingVent) {
        // Move to office
        animatronic.inOffice = true;
        animatronic.currentLocation = 'office';
        animatronic.inVent = false;
    } else {
        // Caught! Reset to earlier in path
        resetAnimatronic(animatronic);
    }
}

function resetAnimatronic(animatronic) {
    animatronic.pathIndex = Math.max(0, animatronic.pathIndex - 2);
    animatronic.currentLocation = animatronic.path[animatronic.pathIndex];
    animatronic.inVent = false;
    animatronic.inOffice = false;
    animatronic.attackTimer = 0;
}

// ===== SPECIAL ANIMATRONICS =====
function processFoxy() {
    const foxy = gameState.animatronics.witheredFoxy;
    if (!foxy || !foxy.active) return;

    // Foxy's unique behavior - must be flashed periodically
    if (foxy.inOffice) {
        // Player must flash Foxy
        if (gameState.flashlightOn && !gameState.flashlightDisabled && !gameState.cameraUp) {
            gameState.foxyResetTimer++;
            if (gameState.foxyResetTimer > 30) { // Flash for 3 seconds
                resetAnimatronic(foxy);
                gameState.foxyResetTimer = 0;
            }
        } else if (!gameState.maskOn) {
            // Not flashing and not masked - attack!
            foxy.attackTimer--;
            if (foxy.attackTimer <= 0) {
                triggerJumpscare(foxy);
            }
        }
    }
}

function processGoldenFreddy() {
    const goldenFreddy = gameState.animatronics.goldenFreddy;
    if (!goldenFreddy || !goldenFreddy.active) return;

    // Random chance to appear
    if (!goldenFreddy.inOffice) {
        const appearChance = goldenFreddy.aiLevel * 0.001;
        if (Math.random() < appearChance) {
            goldenFreddy.inOffice = true;
            goldenFreddy.currentLocation = 'office';
            goldenFreddy.attackTimer = 50; // 5 seconds to put on mask
        }
    } else {
        // Count down and attack
        if (!gameState.maskOn) {
            goldenFreddy.attackTimer--;
            if (goldenFreddy.attackTimer <= 0) {
                triggerJumpscare(goldenFreddy);
            }
        } else {
            // Masked - Golden Freddy disappears
            goldenFreddy.inOffice = false;
            goldenFreddy.currentLocation = null;
        }
    }
}

function triggerPuppetAttack() {
    gameState.puppetAttacking = true;
    const puppet = gameState.animatronics.puppet;

    // Puppet attack is delayed but inevitable
    setTimeout(() => {
        if (gameState.currentScreen === 'game-screen' && gameState.puppetAttacking) {
            triggerJumpscare(puppet);
        }
    }, 3000 + Math.random() * 5000);
}

// ===== PLAYER ACTIONS =====
function toggleMask(on) {
    if (gameState.cameraUp && on) return; // Can't wear mask with camera up

    gameState.maskOn = on;
    elements.maskOverlay.classList.toggle('hidden', !on);
    elements.maskBtn.classList.toggle('active', on);

    // Check if mask saves from animatronics in office
    if (on) {
        checkMaskEffectiveness();
    }
}

function checkMaskEffectiveness() {
    Object.keys(gameState.animatronics).forEach(key => {
        const animatronic = gameState.animatronics[key];

        if (animatronic.inOffice && animatronic.canBeMasked) {
            // Mask successful - animatronic leaves after delay
            setTimeout(() => {
                if (gameState.maskOn && animatronic.inOffice) {
                    // Special case: Balloon Boy disables flashlight
                    if (animatronic.disablesFlashlight) {
                        gameState.flashlightDisabled = true;
                    }
                    resetAnimatronic(animatronic);
                }
            }, 2000 + Math.random() * 3000);
        } else if (animatronic.inOffice && !animatronic.canBeMasked && !animatronic.requiresFlashlight) {
            // Cannot be masked - will attack
            triggerJumpscare(animatronic);
        }
    });
}

function toggleFlashlight(on) {
    if (gameState.cameraUp && on) return; // Can't use flashlight with camera up
    if (gameState.flashlightDisabled) {
        // Show disabled state
        elements.flashlightBtn.classList.add('disabled');
        return;
    }
    if (gameState.battery <= 0) return;

    gameState.flashlightOn = on;
    elements.flashlightBeam.classList.toggle('hidden', !on);
    elements.flashlightBtn.classList.toggle('active', on);
}

function toggleVentLight(side) {
    if (gameState.cameraUp) return;

    if (side === 'left') {
        gameState.leftVentLight = !gameState.leftVentLight;
        elements.leftVentBtn.classList.toggle('active', gameState.leftVentLight);
        // Flash effect
        setTimeout(() => {
            gameState.leftVentLight = false;
            elements.leftVentBtn.classList.remove('active');
        }, 500);
    } else {
        gameState.rightVentLight = !gameState.rightVentLight;
        elements.rightVentBtn.classList.toggle('active', gameState.rightVentLight);
        setTimeout(() => {
            gameState.rightVentLight = false;
            elements.rightVentBtn.classList.remove('active');
        }, 500);
    }
}

function toggleCamera(up) {
    gameState.cameraUp = up;
    elements.cameraSystem.classList.toggle('hidden', !up);

    if (up) {
        toggleMask(false);
        toggleFlashlight(false);
    }

    if (up) {
        updateCameraUI();
    }
}

function switchCamera(camId) {
    gameState.currentCamera = camId;

    // Update camera button states
    document.querySelectorAll('.cam-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.cam === camId);
    });

    updateCameraUI();
}

// ===== UI UPDATES =====
function updateUI() {
    // Time display
    const hours = gameState.hour === 0 ? 12 : gameState.hour;
    elements.currentTime.textContent = `${hours} AM`;

    // Night display
    elements.currentNight.textContent = gameState.night;

    // Battery display
    const batteryPercent = Math.round(gameState.battery);
    elements.batteryText.textContent = `${batteryPercent}%`;
    elements.batteryLevel.style.width = `${batteryPercent}%`;

    elements.batteryLevel.classList.remove('low', 'critical');
    if (batteryPercent < 20) {
        elements.batteryLevel.classList.add('critical');
    } else if (batteryPercent < 50) {
        elements.batteryLevel.classList.add('low');
    }

    // Music box display
    const musicPercent = Math.round(gameState.musicBoxLevel);
    elements.musicBoxLevel.style.width = `${musicPercent}%`;

    elements.musicBoxLevel.classList.remove('warning', 'danger');
    if (musicPercent < 20) {
        elements.musicBoxLevel.classList.add('danger');
        elements.puppetWarning.classList.remove('hidden');
    } else if (musicPercent < 50) {
        elements.musicBoxLevel.classList.add('warning');
        elements.puppetWarning.classList.add('hidden');
    } else {
        elements.puppetWarning.classList.add('hidden');
    }

    // Update flashlight button if disabled
    if (gameState.flashlightDisabled) {
        elements.flashlightBtn.style.opacity = '0.5';
        elements.flashlightBtn.title = 'Disabled by Balloon Boy!';
    } else {
        elements.flashlightBtn.style.opacity = '1';
        elements.flashlightBtn.title = '';
    }
}

function updateOfficeView() {
    // Check for animatronics in positions
    let hallwayAnimatronic = null;
    let leftVentAnimatronic = null;
    let rightVentAnimatronic = null;

    Object.values(gameState.animatronics).forEach(a => {
        if (a.currentLocation === 'hallway' || (a.inOffice && !a.usesVent && !a.isRare)) {
            hallwayAnimatronic = a;
        }
        if ((a.currentLocation === 'leftVent' || a.inVent) && a.ventSide === 'left') {
            leftVentAnimatronic = a;
        }
        if ((a.currentLocation === 'rightVent' || a.inVent) && a.ventSide === 'right') {
            rightVentAnimatronic = a;
        }
    });

    // Hallway display (only visible with flashlight)
    if (hallwayAnimatronic && gameState.flashlightOn && !gameState.cameraUp) {
        elements.hallwayAnimatronic.textContent = hallwayAnimatronic.emoji;
        elements.hallwayAnimatronic.classList.remove('hidden');
    } else {
        elements.hallwayAnimatronic.classList.add('hidden');
    }

    // Left vent display (only visible with vent light)
    if (leftVentAnimatronic && gameState.leftVentLight && !gameState.cameraUp) {
        elements.leftVentAnimatronic.textContent = leftVentAnimatronic.emoji;
        elements.leftVentAnimatronic.classList.remove('hidden');
    } else {
        elements.leftVentAnimatronic.classList.add('hidden');
    }

    // Right vent display
    if (rightVentAnimatronic && gameState.rightVentLight && !gameState.cameraUp) {
        elements.rightVentAnimatronic.textContent = rightVentAnimatronic.emoji;
        elements.rightVentAnimatronic.classList.remove('hidden');
    } else {
        elements.rightVentAnimatronic.classList.add('hidden');
    }
}

function updateCameraUI() {
    const cam = CONFIG.CAMERAS[gameState.currentCamera];
    elements.cameraLabel.textContent = `CAM ${gameState.currentCamera} - ${cam.name}`;

    // Find animatronics at this location
    const animatronicsHere = Object.values(gameState.animatronics).filter(a =>
        a.currentLocation === gameState.currentCamera && !a.inVent && !a.inOffice
    );

    // Update camera content
    let cameraDescription = getCameraDescription(gameState.currentCamera);
    elements.cameraContent.innerHTML = `<div class="camera-room">${cameraDescription}</div>`;

    // Show animatronics
    if (animatronicsHere.length > 0) {
        const displayAnimatronic = animatronicsHere[0];
        elements.cameraAnimatronic.textContent = displayAnimatronic.emoji;
        elements.cameraAnimatronic.classList.remove('hidden');
    } else {
        elements.cameraAnimatronic.classList.add('hidden');
    }

    // Update camera button indicators
    document.querySelectorAll('.cam-btn').forEach(btn => {
        const camId = btn.dataset.cam;
        const hasAnimatronic = Object.values(gameState.animatronics).some(a =>
            a.currentLocation === camId && !a.inVent && !a.inOffice
        );
        btn.classList.toggle('animatronic-present', hasAnimatronic);
    });
}

function getCameraDescription(camId) {
    const descriptions = {
        '01': '🎪 Show Stage - Main stage area with curtains',
        '02': '🎮 Game Area - Arcade machines and play zone',
        '03': '🎁 Prize Corner - Gift boxes and the music box',
        '04': '🚪 Main Hall - Central corridor',
        '05': '🔧 Parts/Service - Spare parts and old animatronics',
        '06': '🎉 Party Room 1 - Tables and party decorations',
        '07': '🎈 Party Room 2 - Balloon decorations',
        '08': '🎂 Party Room 3 - Birthday setup',
        '09': '🍕 Party Room 4 - Pizza party area',
        '10': '⬛ Left Air Vent - Dark ventilation shaft',
        '11': '⬛ Right Air Vent - Dark ventilation shaft',
        '12': '🚶 Office Entrance - Hallway to your office'
    };
    return descriptions[camId] || 'Unknown location';
}

// ===== JUMP SCARE =====
function triggerJumpscare(animatronic) {
    if (gameState.beingAttacked) return;

    gameState.beingAttacked = true;
    gameState.attacker = animatronic;

    stopGameLoop();

    // Show jumpscare
    elements.jumpscareAnimatronic.textContent = animatronic.emoji;
    elements.jumpscareAnimatronic.style.color = animatronic.color;

    showScreen('jumpscare-screen');
    elements.jumpscareScreen.classList.add('active');

    // Play jumpscare sound (would be audio file in real game)
    // playSound('jumpscare');

    // Show game over after jumpscare
    setTimeout(() => {
        elements.jumpscareScreen.classList.remove('active');
        showGameOver();
    }, 2000);
}

function showGameOver() {
    showScreen('game-over');
}

// ===== WIN CONDITION =====
function winNight() {
    stopGameLoop();

    // Update progress
    if (gameState.night > gameState.nightsCompleted) {
        gameState.nightsCompleted = gameState.night;
        saveProgress();
    }

    // Show victory
    if (gameState.night >= 6) {
        elements.victoryMessage.textContent = 'You survived all nights! Congratulations!';
    } else {
        elements.victoryMessage.textContent = `Night ${gameState.night} Complete!`;
    }

    showScreen('victory-screen');
}

function nextNight() {
    if (gameState.night < 6) {
        startGame(gameState.night + 1);
    } else {
        showScreen('main-menu');
    }
}

// ===== CUSTOM NIGHT =====
function showCustomNight() {
    createCustomNightSliders();
    showScreen('custom-night-screen');
}

function createCustomNightSliders() {
    elements.animatronicSliders.innerHTML = '';

    Object.keys(ANIMATRONICS).forEach(key => {
        const animatronic = ANIMATRONICS[key];

        const sliderDiv = document.createElement('div');
        sliderDiv.className = 'animatronic-slider';

        sliderDiv.innerHTML = `
            <label>${animatronic.emoji} ${animatronic.name}</label>
            <input type="range" min="0" max="20" value="0" data-animatronic="${key}">
            <span class="level-display">0</span>
        `;

        const input = sliderDiv.querySelector('input');
        const display = sliderDiv.querySelector('.level-display');

        input.addEventListener('input', () => {
            display.textContent = input.value;
            NIGHT_CONFIGS[7][key] = parseInt(input.value);
        });

        elements.animatronicSliders.appendChild(sliderDiv);
    });
}

function applyPreset(preset) {
    const presets = {
        easy: { all: 5 },
        medium: { all: 10 },
        hard: { all: 15 },
        nightmare: { all: 20 }
    };

    const presetConfig = presets[preset];

    document.querySelectorAll('#animatronic-sliders input').forEach(input => {
        const value = presetConfig.all;
        input.value = value;
        input.nextElementSibling.textContent = value;
        NIGHT_CONFIGS[7][input.dataset.animatronic] = value;
    });
}

function startCustomNight() {
    gameState.night = 7;
    gameState.customNightEnabled = true;
    showNightIntro();
}

// ===== EXTRAS =====
function showExtras() {
    alert('Extras coming soon!\n\nAnimatronic Gallery, Jump Scare Collection, and more!');
}

// ===== SAVE/LOAD =====
function saveProgress() {
    try {
        localStorage.setItem('fnaf2_progress', JSON.stringify({
            nightsCompleted: gameState.nightsCompleted
        }));
    } catch (e) {
        console.log('Could not save progress');
    }
}

function loadProgress() {
    try {
        const saved = localStorage.getItem('fnaf2_progress');
        if (saved) {
            const data = JSON.parse(saved);
            gameState.nightsCompleted = data.nightsCompleted || 0;
        }
    } catch (e) {
        console.log('Could not load progress');
    }

    // Update continue button
    const continueBtn = document.getElementById('continue-btn');
    if (gameState.nightsCompleted > 0 && gameState.nightsCompleted < 6) {
        continueBtn.textContent = `Continue (Night ${gameState.nightsCompleted + 1})`;
        continueBtn.disabled = false;
    } else if (gameState.nightsCompleted >= 6) {
        continueBtn.textContent = 'All Nights Complete!';
        continueBtn.disabled = true;
    } else {
        continueBtn.textContent = 'Continue';
        continueBtn.disabled = true;
    }
}

function continueGame() {
    if (gameState.nightsCompleted > 0 && gameState.nightsCompleted < 6) {
        startGame(gameState.nightsCompleted + 1);
    }
}

// ===== VISUAL EFFECTS =====
function createStars() {
    const container = document.getElementById('stars');
    if (!container) return;

    for (let i = 0; i < 50; i++) {
        const star = document.createElement('div');
        star.className = 'star';
        star.style.width = Math.random() * 3 + 1 + 'px';
        star.style.height = star.style.width;
        star.style.left = Math.random() * 100 + '%';
        star.style.top = Math.random() * 100 + '%';
        star.style.animationDelay = Math.random() * 2 + 's';
        container.appendChild(star);
    }
}

// ===== START GAME =====
document.addEventListener('DOMContentLoaded', initGame);
