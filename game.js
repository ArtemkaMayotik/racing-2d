const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const WIDTH = canvas.width;
const HEIGHT = canvas.height;

// === 5 ТРАСС ===
const TRACKS = [
    {
        id: 'forest',
        name: 'ЛЕСНОЕ КОЛЬЦО',
        desc: 'Классическая трасса среди деревьев',
        worldW: 2300, worldH: 1600,
        cx1: 580, cx2: 1720, cy: 800, r: 440, halfRoad: 62,
        groundA: '#5aa647', groundB: '#51993f',
        sandColor: '#b08a5a', waterColor: '#3b93cf',
        treeColor: '#2c6e27', treeColor2: '#42943b',
        roadEdge: '#4d5358', roadLine: '#f2f2f2', roadSurface: '#676d73',
        dashColor: '#d8dde2',
        crowdColors: ['#ff3b5c', '#ffffff', '#2e86ff', '#ffd633', '#ff7a00', '#e0e0e0'],
        decor: 'trees'
    },
    {
        id: 'desert',
        name: 'ПУСТЫННЫЙ ОВАЛ',
        desc: 'Быстрая трасса в пустыне',
        worldW: 2600, worldH: 1700,
        cx1: 500, cx2: 2100, cy: 850, r: 420, halfRoad: 70,
        groundA: '#e8c878', groundB: '#d9b565',
        sandColor: '#c2a050', waterColor: '#4a8a5a',
        treeColor: '#2d6a3e', treeColor2: '#3a8a4e',
        roadEdge: '#5a4a3a', roadLine: '#f2f2f2', roadSurface: '#7a6a5a',
        dashColor: '#e8d8b8',
        crowdColors: ['#ff6b35', '#ffd23f', '#ee4266', '#3bceac', '#ffffff'],
        decor: 'cactus'
    },
    {
        id: 'night',
        name: 'НОЧНОЙ ГОРОД',
        desc: 'Узкие улицы под неоном',
        worldW: 2200, worldH: 1500,
        cx1: 550, cx2: 1650, cy: 750, r: 400, halfRoad: 52,
        groundA: '#1a1a2e', groundB: '#16213e',
        sandColor: '#0f3460', waterColor: '#ff00ff',
        treeColor: '#0f3460', treeColor2: '#533483',
        roadEdge: '#1a1a1a', roadLine: '#00ffff', roadSurface: '#2a2a3a',
        dashColor: '#ff00ff',
        crowdColors: ['#ff00ff', '#00ffff', '#ffff00', '#ff0066', '#00ff88'],
        decor: 'buildings'
    },
    {
        id: 'winter',
        name: 'ЗИМНЯЯ ТРАССА',
        desc: 'Скользкий асфальт в снегах',
        worldW: 2400, worldH: 1600,
        cx1: 600, cx2: 1800, cy: 800, r: 430, halfRoad: 58,
        groundA: '#e8f4f8', groundB: '#d0e8f0',
        sandColor: '#c0d8e8', waterColor: '#a0d8f0',
        treeColor: '#2a5a3a', treeColor2: '#3a7a4a',
        roadEdge: '#4a5a6a', roadLine: '#ffffff', roadSurface: '#6a7a8a',
        dashColor: '#e0f0ff',
        crowdColors: ['#ff3333', '#33cc33', '#3366ff', '#ffffff', '#ffcc00'],
        decor: 'snowy_trees'
    },
    {
        id: 'volcano',
        name: 'ВУЛКАНИЧЕСКАЯ АРЕНА',
        desc: 'Экстремальная трасса у лавы',
        worldW: 2500, worldH: 1700,
        cx1: 550, cx2: 1950, cy: 850, r: 450, halfRoad: 65,
        groundA: '#3a2a2a', groundB: '#2a1a1a',
        sandColor: '#4a2020', waterColor: '#ff4400',
        treeColor: '#1a1a1a', treeColor2: '#3a2a2a',
        roadEdge: '#1a0a0a', roadLine: '#ff8800', roadSurface: '#3a2a2a',
        dashColor: '#ffcc00',
        crowdColors: ['#ff4400', '#ffaa00', '#ffdd00', '#ff2200', '#ffffff'],
        decor: 'rocks'
    }
];

const KMH = 45;
const EXPLODE_KMH = 200;

let currentTrackIdx = 0;
let WORLD_W, WORLD_H, CX1, CX2, CY, R, HALF_ROAD;
let STRAIGHT, ARC, TOTAL_LEN;

function getTrack() {
    return TRACKS[currentTrackIdx];
}

// === ПАРАМЕТРЫ ГОНКИ ===
let TOTAL_LAPS = 3;
const CAR_COUNT = 8;
let raceState = 'COUNTDOWN';
let countdown = 3.2;
let raceTime = 0;
let finishTime = null;
let lastCountdownSec = -1;

// Экраны: 'MAIN_MENU' | 'SETTINGS' | 'EXIT' | 'CAR_SELECT' | 'TRACK_SELECT' | 'RACE' | 'PAUSE'
let gameScreen = 'MAIN_MENU';
let mainMenuIdx = 0;
let pauseMenuIdx = 0;
let settingsIdx = 0;
let trackSelectIdx = 0;

// === НАСТРОЙКИ ===
const DEFAULT_SETTINGS = {
    sound: true,
    screenShake: true,
    laps: 3,
    aiSpeed: 1.0
};

let settings = { ...DEFAULT_SETTINGS };

function loadSettings() {
    try {
        const raw = localStorage.getItem('racing2d_settings');
        if (raw) {
            const parsed = JSON.parse(raw);
            settings = { ...DEFAULT_SETTINGS, ...parsed };
            if (![1, 3, 5].includes(settings.laps)) settings.laps = 3;
        }
    } catch (e) {
        settings = { ...DEFAULT_SETTINGS };
    }
}

function saveSettings() {
    try {
        localStorage.setItem('racing2d_settings', JSON.stringify(settings));
    } catch (e) {}
}

loadSettings();

// === ПРОЦЕДУРНЫЕ ЗВУКИ ===
let audioCtx = null;

function initAudio() {
    if (!audioCtx) {
        try {
            const AC = window.AudioContext || window.webkitAudioContext;
            if (AC) audioCtx = new AC();
        } catch (e) {}
    }
    if (audioCtx && audioCtx.state === 'suspended') {
        audioCtx.resume().catch(() => {});
    }
}

function playSound(type) {
    if (!settings.sound) return;
    if (!audioCtx) return;
    try {
        const now = audioCtx.currentTime;
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.connect(gain);
        gain.connect(audioCtx.destination);

        if (type === 'click') {
            osc.type = 'square';
            osc.frequency.setValueAtTime(520, now);
            osc.frequency.exponentialRampToValueAtTime(320, now + 0.05);
            gain.gain.setValueAtTime(0.06, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
            osc.start(now);
            osc.stop(now + 0.07);
        } else if (type === 'beep') {
            osc.type = 'sine';
            osc.frequency.setValueAtTime(440, now);
            gain.gain.setValueAtTime(0.09, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
            osc.start(now);
            osc.stop(now + 0.16);
        } else if (type === 'go') {
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(880, now);
            gain.gain.setValueAtTime(0.12, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
            osc.start(now);
            osc.stop(now + 0.36);
        } else if (type === 'pickup') {
            osc.type = 'sine';
            osc.frequency.setValueAtTime(600, now);
            osc.frequency.exponentialRampToValueAtTime(950, now + 0.1);
            gain.gain.setValueAtTime(0.08, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
            osc.start(now);
            osc.stop(now + 0.13);
        } else if (type === 'crash') {
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(140, now);
            osc.frequency.exponentialRampToValueAtTime(45, now + 0.22);
            gain.gain.setValueAtTime(0.15, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
            osc.start(now);
            osc.stop(now + 0.26);
        } else if (type === 'explosion') {
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(110, now);
            osc.frequency.exponentialRampToValueAtTime(30, now + 0.5);
            gain.gain.setValueAtTime(0.22, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
            osc.start(now);
            osc.stop(now + 0.56);
        }
    } catch (e) {}
}

// === РЕЕСТР МАШИН ===
const CAR_MODELS = [
    // --- BMW ---
    { id: 'bmw_m3_e30', brand: 'BMW', model: 'M3 E30', year: 1986, carClass: 'Классика DTM', drive: 'RWD', power: 200, weight: 1200, topSpeed: 235, accel: 6.7, color: '#1e90ff' },
    { id: 'bmw_m3_g80', brand: 'BMW', model: 'M3 G80', year: 2021, carClass: 'Спорткар', drive: 'AWD', power: 510, weight: 1730, topSpeed: 290, accel: 3.9, color: '#2ecc71' },
    { id: 'bmw_m5_e60', brand: 'BMW', model: 'M5 E60', year: 2005, carClass: 'Суперседан', drive: 'RWD', power: 507, weight: 1830, topSpeed: 250, accel: 4.7, color: '#34495e' },
    { id: 'bmw_m1', brand: 'BMW', model: 'M1', year: 1978, carClass: 'Классический суперкар', drive: 'RWD', power: 277, weight: 1300, topSpeed: 265, accel: 5.6, color: '#e67e22' },
    { id: 'bmw_i8', brand: 'BMW', model: 'i8', year: 2020, carClass: 'Гибридный спорткар', drive: 'AWD', power: 374, weight: 1588, topSpeed: 250, accel: 4.4, color: '#9b59b6' },
    // --- Mercedes-Benz ---
    { id: 'mb_300sl', brand: 'Mercedes-Benz', model: '300SL Gullwing', year: 1954, carClass: 'Легенда 50-х', drive: 'RWD', power: 215, weight: 1295, topSpeed: 260, accel: 8.8, color: '#bdc3c7' },
    { id: 'mb_190e_evo2', brand: 'Mercedes-Benz', model: '190E 2.5-16 Evo II', year: 1990, carClass: 'Классика DTM', drive: 'RWD', power: 235, weight: 1340, topSpeed: 250, accel: 7.1, color: '#e74c3c' },
    { id: 'mb_slr_mclaren', brand: 'Mercedes-Benz', model: 'SLR McLaren', year: 2005, carClass: 'Суперкар', drive: 'RWD', power: 626, weight: 1768, topSpeed: 334, accel: 3.8, color: '#f39c12' },
    { id: 'mb_amg_gt_bs', brand: 'Mercedes-Benz', model: 'AMG GT Black Series', year: 2021, carClass: 'Трек-суперкар', drive: 'RWD', power: 730, weight: 1845, topSpeed: 325, accel: 3.2, color: '#2c3e50' },
    { id: 'mb_a45s', brand: 'Mercedes-Benz', model: 'AMG A45 S', year: 2020, carClass: 'Хот-хэтч', drive: 'AWD', power: 421, weight: 1660, topSpeed: 270, accel: 3.9, color: '#1abc9c' },
    // --- Porsche ---
    { id: 'porsche_911_turbo_930', brand: 'Porsche', model: '911 Turbo 930', year: 1975, carClass: 'Классика 70-х', drive: 'RWD', power: 260, weight: 1140, topSpeed: 250, accel: 5.5, color: '#c0392b' },
    { id: 'porsche_959', brand: 'Porsche', model: '959', year: 1987, carClass: 'Легенда 80-х', drive: 'AWD', power: 450, weight: 1450, topSpeed: 317, accel: 3.7, color: '#d35400' },
    { id: 'porsche_carrera_gt', brand: 'Porsche', model: 'Carrera GT', year: 2003, carClass: 'Суперкар V10', drive: 'RWD', power: 612, weight: 1380, topSpeed: 330, accel: 3.9, color: '#f1c40f' },
    { id: 'porsche_911_gt3_rs_992', brand: 'Porsche', model: '911 GT3 RS 992', year: 2022, carClass: 'Трек-спорткар', drive: 'RWD', power: 525, weight: 1450, topSpeed: 296, accel: 3.2, color: '#27ae60' },
    { id: 'porsche_taycan_turbo_s', brand: 'Porsche', model: 'Taycan Turbo S', year: 2020, carClass: 'Электрокар', drive: 'AWD', power: 761, weight: 2295, topSpeed: 260, accel: 2.8, color: '#3498db' },
    // --- Audi ---
    { id: 'audi_quattro_s1', brand: 'Audi', model: 'Quattro Sport S1', year: 1985, carClass: 'Ралли Группа B', drive: 'AWD', power: 476, weight: 1090, topSpeed: 240, accel: 3.1, color: '#ecf0f1' },
    { id: 'audi_rs2_avant', brand: 'Audi', model: 'RS2 Avant', year: 1994, carClass: 'Спорт-универсал', drive: 'AWD', power: 315, weight: 1595, topSpeed: 262, accel: 5.4, color: '#7f8c8d' },
    { id: 'audi_tt_rs', brand: 'Audi', model: 'TT RS', year: 2022, carClass: 'Спорткар', drive: 'AWD', power: 400, weight: 1475, topSpeed: 250, accel: 3.7, color: '#2980b9' },
    { id: 'audi_r8_v10', brand: 'Audi', model: 'R8 V10 Performance', year: 2019, carClass: 'Суперкар V10', drive: 'AWD', power: 620, weight: 1595, topSpeed: 331, accel: 3.1, color: '#8e44ad' },
    { id: 'audi_rs6_avant', brand: 'Audi', model: 'RS6 Avant', year: 2021, carClass: 'Супер-универсал', drive: 'AWD', power: 600, weight: 2075, topSpeed: 280, accel: 3.6, color: '#95a5a6' },
    // --- Ford ---
    { id: 'ford_mustang_boss_429', brand: 'Ford', model: 'Mustang Boss 429', year: 1970, carClass: 'Маслкар 60-х', drive: 'RWD', power: 375, weight: 1755, topSpeed: 220, accel: 5.1, color: '#e67e22' },
    { id: 'ford_sierra_rs500', brand: 'Ford', model: 'Sierra RS500 Cosworth', year: 1987, carClass: 'Классика турнинг', drive: 'RWD', power: 224, weight: 1207, topSpeed: 248, accel: 6.2, color: '#ecf0f1' },
    { id: 'ford_escort_rs_cosworth', brand: 'Ford', model: 'Escort RS Cosworth', year: 1992, carClass: 'Ралли 90-х', drive: 'AWD', power: 220, weight: 1275, topSpeed: 225, accel: 6.1, color: '#3498db' },
    { id: 'ford_gt', brand: 'Ford', model: 'GT', year: 2017, carClass: 'Суперкар', drive: 'RWD', power: 647, weight: 1385, topSpeed: 347, accel: 3.5, color: '#e74c3c' },
    { id: 'ford_f150_raptor_r', brand: 'Ford', model: 'F-150 Raptor R', year: 2023, carClass: 'Пикап-монстр', drive: 'AWD', power: 700, weight: 2750, topSpeed: 183, accel: 5.5, color: '#7f8c8d' }
];

const BRANDS = ['BMW', 'Mercedes-Benz', 'Porsche', 'Audi', 'Ford'];

let selectedBrandIdx = 0;
let selectedModelIdx = 0;
let uiRects = [];

function getBrandCars(brand) {
    return CAR_MODELS.filter(c => c.brand === brand);
}

function getSelectedCar() {
    const brand = BRANDS[selectedBrandIdx];
    const cars = getBrandCars(brand);
    return cars[selectedModelIdx] || cars[0];
}

function getCarRating(car) {
    const speedScore = Math.min(10, Math.max(1, ((car.topSpeed - 180) / (350 - 180)) * 10));
    const accelScore = Math.min(10, Math.max(1, ((9 - car.accel) / (9 - 2.8)) * 10));
    const powerScore = Math.min(10, Math.max(1, ((car.power - 180) / (760 - 180)) * 10));
    return (speedScore * 0.4 + accelScore * 0.35 + powerScore * 0.25).toFixed(1);
}

// === ФУНКЦИИ ТРАССЫ ===
function pointAt(s, offset = 0) {
    let u = ((s % TOTAL_LEN) + TOTAL_LEN) % TOTAL_LEN;

    if (u < STRAIGHT) {
        return { x: CX1 + u, y: CY - R - offset, angle: 0 };
    }
    u -= STRAIGHT;

    if (u < ARC) {
        const a = -Math.PI / 2 + u / R;
        const rad = R + offset;
        return {
            x: CX2 + Math.cos(a) * rad,
            y: CY + Math.sin(a) * rad,
            angle: a + Math.PI / 2
        };
    }
    u -= ARC;

    if (u < STRAIGHT) {
        return { x: CX2 - u, y: CY + R + offset, angle: Math.PI };
    }
    u -= STRAIGHT;

    const a = Math.PI / 2 + u / R;
    const rad = R + offset;
    return {
        x: CX1 + Math.cos(a) * rad,
        y: CY + Math.sin(a) * rad,
        angle: a + Math.PI / 2
    };
}

function distToTrack(px, py) {
    if (px >= CX1 && px <= CX2) {
        return Math.min(
            Math.abs(py - (CY - R)),
            Math.abs(py - (CY + R))
        );
    } else if (px < CX1) {
        return Math.abs(Math.hypot(px - CX1, py - CY) - R);
    } else {
        return Math.abs(Math.hypot(px - CX2, py - CY) - R);
    }
}

function findNearestS(px, py) {
    let bestS = 0;
    let bestD = Infinity;
    const step = 14;
    for (let s = 0; s < TOTAL_LEN; s += step) {
        const p = pointAt(s, 0);
        const d = (p.x - px) * (p.x - px) + (p.y - py) * (p.y - py);
        if (d < bestD) {
            bestD = d;
            bestS = s;
        }
    }
    const start = bestS - step;
    for (let ds = -step; ds <= step; ds += 2) {
        const s = ((start + ds) % TOTAL_LEN + TOTAL_LEN) % TOTAL_LEN;
        const p = pointAt(s, 0);
        const d = (p.x - px) * (p.x - px) + (p.y - py) * (p.y - py);
        if (d < bestD) {
            bestD = d;
            bestS = s;
        }
    }
    return { s: bestS, dist: Math.sqrt(bestD) };
}

// === ПРЕДРЕНДЕР МИРА ===
const worldCanvas = document.createElement('canvas');
const wctx = worldCanvas.getContext('2d');

function traceOval(c, offset = 0) {
    c.beginPath();
    const rad = R + offset;
    c.moveTo(CX1, CY - rad);
    c.lineTo(CX2, CY - rad);
    c.arc(CX2, CY, rad, -Math.PI / 2, Math.PI / 2, false);
    c.lineTo(CX1, CY + rad);
    c.arc(CX1, CY, rad, Math.PI / 2, Math.PI * 1.5, false);
    c.closePath();
}

function renderWorld() {
    const t = getTrack();

    wctx.fillStyle = t.groundA;
    wctx.fillRect(0, 0, WORLD_W, WORLD_H);
    wctx.fillStyle = t.groundB;
    for (let x = 0; x < WORLD_W; x += 90) {
        wctx.fillRect(x, 0, 45, WORLD_H);
    }

    // Центральный объект
    const fx = (CX1 + CX2) / 2;
    const fy = CY;
    wctx.fillStyle = t.sandColor;
    wctx.beginPath();
    wctx.ellipse(fx, fy, 270, 130, 0, 0, Math.PI * 2);
    wctx.fill();

    wctx.fillStyle = t.waterColor;
    wctx.beginPath();
    wctx.ellipse(fx, fy, 240, 105, 0, 0, Math.PI * 2);
    wctx.fill();

    wctx.strokeStyle = 'rgba(255,255,255,0.25)';
    wctx.lineWidth = 3;
    for (let i = 0; i < 5; i++) {
        wctx.beginPath();
        wctx.ellipse(fx, fy, 60 + i * 42, 22 + i * 17, 0, 0.2, 2.4);
        wctx.stroke();
    }

    // Декорации
    if (t.decor === 'trees' || t.decor === 'snowy_trees') {
        const treePositions = [
            [CX1 + 240, CY - 160, 38], [CX2 - 240, CY - 160, 38],
            [CX1 + 250, CY + 180, 42], [CX2 - 250, CY + 180, 42],
            [(CX1 + CX2) / 2, CY - 240, 34], [(CX1 + CX2) / 2, CY + 260, 34],
            [CX1 + 320, CY, 32], [CX2 - 320, CY, 32]
        ];
        treePositions.forEach(([tx, ty, r]) => {
            wctx.fillStyle = 'rgba(0,0,0,0.22)';
            wctx.beginPath(); wctx.arc(tx + 7, ty + 8, r, 0, Math.PI * 2); wctx.fill();
            wctx.fillStyle = t.treeColor;
            wctx.beginPath(); wctx.arc(tx, ty, r, 0, Math.PI * 2); wctx.fill();
            wctx.fillStyle = t.treeColor2;
            wctx.beginPath(); wctx.arc(tx - r * 0.2, ty - r * 0.2, r * 0.72, 0, Math.PI * 2); wctx.fill();
            if (t.decor === 'snowy_trees') {
                wctx.fillStyle = 'rgba(255,255,255,0.75)';
                wctx.beginPath(); wctx.arc(tx - r * 0.15, ty - r * 0.35, r * 0.35, 0, Math.PI * 2); wctx.fill();
            }
        });
    } else if (t.decor === 'cactus') {
        const cactusPositions = [
            [CX1 + 200, CY - 140], [CX2 - 200, CY - 140],
            [CX1 + 220, CY + 160], [CX2 - 220, CY + 160],
            [(CX1 + CX2) / 2, CY - 200], [(CX1 + CX2) / 2, CY + 220]
        ];
        cactusPositions.forEach(([tx, ty]) => {
            wctx.fillStyle = 'rgba(0,0,0,0.2)';
            wctx.beginPath(); wctx.ellipse(tx + 10, ty + 15, 20, 8, 0, 0, Math.PI * 2); wctx.fill();
            wctx.fillStyle = t.treeColor;
            wctx.fillRect(tx - 8, ty - 30, 16, 50);
            wctx.beginPath(); wctx.arc(tx, ty - 30, 8, 0, Math.PI * 2); wctx.fill();
            wctx.fillRect(tx - 22, ty - 10, 14, 8);
            wctx.fillRect(tx - 22, ty - 25, 8, 20);
            wctx.fillRect(tx + 8, ty - 5, 14, 8);
            wctx.fillRect(tx + 14, ty - 22, 8, 22);
        });
    } else if (t.decor === 'buildings') {
        const buildings = [
            [CX1 - 50, CY - 300, 80, 200], [CX1 - 50, CY + 100, 70, 180],
            [CX2 + 10, CY - 250, 90, 220], [CX2 + 10, CY + 30, 75, 190],
            [(CX1 + CX2) / 2 - 60, CY - 280, 60, 150], [(CX1 + CX2) / 2 - 60, CY + 130, 65, 160]
        ];
        buildings.forEach(([bx, by, bw, bh]) => {
            wctx.fillStyle = '#0a0a15';
            wctx.fillRect(bx, by, bw, bh);
            for (let wy = by + 10; wy < by + bh - 10; wy += 18) {
                for (let wx = bx + 8; wx < bx + bw - 8; wx += 16) {
                    const lit = (wx * 7 + wy * 13) % 5 < 2;
                    wctx.fillStyle = lit ? '#ffee88' : '#223344';
                    wctx.fillRect(wx, wy, 8, 10);
                }
            }
        });
    } else if (t.decor === 'rocks') {
        const rocks = [
            [CX1 + 180, CY - 180, 30], [CX2 - 180, CY - 180, 35],
            [CX1 + 200, CY + 200, 28], [CX2 - 200, CY + 200, 32],
            [(CX1 + CX2) / 2, CY - 220, 26], [(CX1 + CX2) / 2, CY + 230, 30]
        ];
        rocks.forEach(([rx, ry, rr]) => {
            wctx.fillStyle = '#1a1010';
            wctx.beginPath();
            wctx.moveTo(rx - rr, ry + rr);
            wctx.lineTo(rx - rr * 0.6, ry - rr * 0.5);
            wctx.lineTo(rx, ry - rr);
            wctx.lineTo(rx + rr * 0.5, ry - rr * 0.3);
            wctx.lineTo(rx + rr, ry + rr);
            wctx.closePath();
            wctx.fill();
            wctx.fillStyle = '#ff4400';
            wctx.beginPath();
            wctx.moveTo(rx - rr * 0.3, ry - rr * 0.2);
            wctx.lineTo(rx, ry - rr * 0.8);
            wctx.lineTo(rx + rr * 0.3, ry - rr * 0.2);
            wctx.closePath();
            wctx.fill();
        });
    }

    // Дорога
    wctx.lineJoin = 'round';
    wctx.lineCap = 'round';

    wctx.strokeStyle = t.roadEdge;
    wctx.lineWidth = (HALF_ROAD + 12) * 2;
    traceOval(wctx, 0);
    wctx.stroke();

    wctx.strokeStyle = t.roadLine;
    wctx.lineWidth = (HALF_ROAD + 2) * 2;
    traceOval(wctx, 0);
    wctx.stroke();

    wctx.strokeStyle = t.roadSurface;
    wctx.lineWidth = HALF_ROAD * 2;
    traceOval(wctx, 0);
    wctx.stroke();

    // Разметка
    wctx.fillStyle = t.dashColor;
    for (let s = 0; s < TOTAL_LEN; s += 44) {
        const p = pointAt(s, 0);
        wctx.save();
        wctx.translate(p.x, p.y);
        wctx.rotate(p.angle);
        wctx.fillRect(-12, -2.5, 22, 5);
        wctx.restore();
    }

    // Старт/финиш
    const sf = pointAt(0, 0);
    wctx.save();
    wctx.translate(sf.x, sf.y);
    wctx.rotate(sf.angle);
    const cell = 12;
    for (let row = 0; row < 2; row++) {
        for (let col = -5; col < 6; col++) {
            wctx.fillStyle = (row + col) % 2 === 0 ? '#ffffff' : '#111111';
            wctx.fillRect(col * cell, -HALF_ROAD + row * cell, cell, cell);
            wctx.fillRect(col * cell, HALF_ROAD - (row + 1) * cell, cell, cell);
        }
    }
    for (let y = -HALF_ROAD; y < HALF_ROAD; y += cell) {
        for (let x = 0; x < 2; x++) {
            const idx = Math.floor((y + HALF_ROAD) / cell) + x;
            wctx.fillStyle = idx % 2 === 0 ? '#ffffff' : '#111111';
            wctx.fillRect(x * cell - cell, y, cell, cell);
        }
    }
    wctx.restore();

    // Зрители
    for (let s = 0; s < TOTAL_LEN; s += 10) {
        const p = pointAt(s, HALF_ROAD + 18);
        const p2 = pointAt(s, HALF_ROAD + 56);
        const cx = (p.x + p2.x) / 2;
        const cy = (p.y + p2.y) / 2;

        wctx.fillStyle = t.crowdColors[Math.floor((s * 7) % t.crowdColors.length)];
        wctx.beginPath();
        wctx.arc(cx, cy, 7, 0, Math.PI * 2);
        wctx.fill();

        if (Math.floor(s / 10) % 8 === 0) {
            wctx.strokeStyle = '#cfd3d6';
            wctx.lineWidth = 3;
            wctx.beginPath();
            wctx.moveTo(p.x, p.y);
            wctx.lineTo(p2.x, p2.y);
            wctx.stroke();
        }
    }
}

function applyTrack(idx) {
    currentTrackIdx = idx;
    const t = TRACKS[idx];
    WORLD_W = t.worldW;
    WORLD_H = t.worldH;
    CX1 = t.cx1;
    CX2 = t.cx2;
    CY = t.cy;
    R = t.r;
    HALF_ROAD = t.halfRoad;
    STRAIGHT = CX2 - CX1;
    ARC = Math.PI * R;
    TOTAL_LEN = 2 * STRAIGHT + 2 * ARC;

    worldCanvas.width = WORLD_W;
    worldCanvas.height = WORLD_H;
    renderWorld();
}

applyTrack(0);

// === ИГРОК ===
const player = {
    s: 0,
    laps: 0,
    lastLapTime: 0,
    bestLap: null,
    x: 0,
    y: 0,
    angle: 0,
    speed: 0,
    maxSpeed: 6.5,
    accel: 0.16,
    turnSpeed: 0.052,
    color: '#00a2ff',
    car: CAR_MODELS[0],
    health: 100,
    dead: false,
    respawnTimer: 0,
    invulnerable: 0,
    nitro: 100,
    nitroActive: false,
    shieldTimer: 0,
    score: 0
};

let aiCars = [];
const pickups = [];
let pickupSpawnTimer = 0;

let particles = [];
let rings = [];
let floatTexts = [];
let screenShakeTime = 0;
let screenShakePower = 0;
let damageFlash = 0;

function shake(power, duration) {
    if (!settings.screenShake) return;
    screenShakePower = Math.max(screenShakePower, power);
    screenShakeTime = Math.max(screenShakeTime, duration);
}

function addFloatText(x, y, text, color = '#ffffff') {
    floatTexts.push({ x, y, text, color, life: 50, maxLife: 50 });
}

function spawnSparks(x, y, count = 12) {
    for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const sp = 1 + Math.random() * 4;
        particles.push({
            type: 'spark', x, y,
            vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
            life: 15 + Math.random() * 15, maxLife: 30,
            size: 2 + Math.random() * 2,
            color: Math.random() < 0.5 ? '#ffff88' : '#ffaa33'
        });
    }
}

function spawnSmoke(x, y, dark = false) {
    particles.push({
        type: 'smoke',
        x: x + (Math.random() - 0.5) * 10,
        y: y + (Math.random() - 0.5) * 10,
        vx: (Math.random() - 0.5) * 0.6,
        vy: -0.4 - Math.random() * 0.8,
        life: 35 + Math.random() * 25, maxLife: 60,
        size: 6 + Math.random() * 8,
        color: dark ? 'rgba(30,30,30,' : 'rgba(160,160,160,'
    });
}

function spawnNitroFlame(x, y, angle) {
    const backX = x - Math.cos(angle) * 22;
    const backY = y - Math.sin(angle) * 22;
    const spread = angle + Math.PI + (Math.random() - 0.5) * 0.5;
    const sp = 2 + Math.random() * 3;
    const colors = ['#00ffff', '#33aaff', '#ffffff', '#66e0ff'];
    particles.push({
        type: 'fire',
        x: backX + (Math.random() - 0.5) * 6,
        y: backY + (Math.random() - 0.5) * 6,
        vx: Math.cos(spread) * sp, vy: Math.sin(spread) * sp,
        life: 10 + Math.random() * 10, maxLife: 20,
        size: 5 + Math.random() * 6,
        color: colors[Math.floor(Math.random() * colors.length)]
    });
}

function spawnExplosion(x, y, carColor) {
    playSound('explosion');
    rings.push({ x, y, r: 10, maxR: 95, life: 24, maxLife: 24, color: '#ffbb33' });

    for (let i = 0; i < 36; i++) {
        const a = Math.random() * Math.PI * 2;
        const sp = 1.5 + Math.random() * 5;
        const colors = ['#ff3300', '#ff8800', '#ffdd00', '#ffffff'];
        particles.push({
            type: 'fire', x, y,
            vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
            life: 18 + Math.random() * 22, maxLife: 40,
            size: 6 + Math.random() * 10,
            color: colors[Math.floor(Math.random() * colors.length)]
        });
    }

    spawnSparks(x, y, 28);
    for (let i = 0; i < 14; i++) spawnSmoke(x, y, true);

    for (let i = 0; i < 16; i++) {
        const a = Math.random() * Math.PI * 2;
        const sp = 2 + Math.random() * 5;
        particles.push({
            type: 'debris', x, y,
            vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
            rot: Math.random() * Math.PI * 2,
            vrot: (Math.random() - 0.5) * 0.4,
            life: 40 + Math.random() * 30, maxLife: 70,
            w: 4 + Math.random() * 6, h: 3 + Math.random() * 4,
            color: Math.random() < 0.5 ? carColor : '#222222'
        });
    }
}

function updateParticles(f) {
    for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx * f;
        p.y += p.vy * f;

        if (p.type === 'spark' || p.type === 'debris') {
            p.vx *= Math.pow(0.96, f);
            p.vy *= Math.pow(0.96, f);
        }
        if (p.type === 'smoke' || p.type === 'fire') {
            p.vx *= Math.pow(0.94, f);
            p.vy *= Math.pow(0.94, f);
            p.size *= Math.pow(1.02, f);
        }
        if (p.type === 'debris') p.rot += p.vrot * f;

        p.life -= f;
        if (p.life <= 0) particles.splice(i, 1);
    }

    for (let i = rings.length - 1; i >= 0; i--) {
        const r = rings[i];
        r.r += (r.maxR - r.r) * 0.18 * f;
        r.life -= f;
        if (r.life <= 0) rings.splice(i, 1);
    }

    for (let i = floatTexts.length - 1; i >= 0; i--) {
        const ft = floatTexts[i];
        ft.y -= 0.7 * f;
        ft.life -= f;
        if (ft.life <= 0) floatTexts.splice(i, 1);
    }
}

function drawParticles() {
    particles.forEach(p => {
        const t = Math.max(0, p.life / p.maxLife);
        if (p.type === 'spark') {
            ctx.globalAlpha = t;
            ctx.fillStyle = p.color;
            ctx.fillRect(p.x, p.y, p.size, p.size);
        } else if (p.type === 'smoke') {
            ctx.globalAlpha = t * 0.45;
            ctx.fillStyle = p.color + '1)';
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
        } else if (p.type === 'fire') {
            ctx.globalAlpha = t;
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, Math.max(0.5, p.size * t), 0, Math.PI * 2);
            ctx.fill();
        } else if (p.type === 'debris') {
            ctx.globalAlpha = Math.min(1, t * 1.5);
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rot);
            ctx.fillStyle = p.color;
            ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
            ctx.restore();
        }
    });

    rings.forEach(r => {
        const t = Math.max(0, r.life / r.maxLife);
        ctx.globalAlpha = t * 0.85;
        ctx.strokeStyle = r.color;
        ctx.lineWidth = 4 * t + 1;
        ctx.beginPath();
        ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
        ctx.stroke();
    });

    ctx.globalAlpha = 1;
}

function drawFloatTexts() {
    ctx.textAlign = 'center';
    ctx.font = 'bold 16px Arial';
    floatTexts.forEach(ft => {
        const alpha = Math.min(1, ft.life / 25);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = '#000';
        ctx.fillText(ft.text, ft.x + 1, ft.y + 1);
        ctx.fillStyle = ft.color;
        ctx.fillText(ft.text, ft.x, ft.y);
    });
    ctx.globalAlpha = 1;
}

function spawnPickup(type = null) {
    const types = ['nitro', 'repair', 'shield', 'coin'];
    const chosen = type || types[Math.floor(Math.random() * types.length)];
    const s = Math.random() * TOTAL_LEN;
    const offset = (Math.random() * 2 - 1) * (HALF_ROAD - 18);
    const pos = pointAt(s, offset);

    const tooClose = pickups.some(p => Math.hypot(p.x - pos.x, p.y - pos.y) < 90);
    if (tooClose) return;

    pickups.push({
        x: pos.x, y: pos.y, s, offset,
        type: chosen, radius: 15,
        pulse: Math.random() * Math.PI * 2
    });
}

function resetRace() {
    TOTAL_LAPS = settings.laps;
    raceState = 'COUNTDOWN';
    countdown = 3.2;
    lastCountdownSec = -1;
    raceTime = 0;
    finishTime = null;

    particles = [];
    rings = [];
    floatTexts = [];
    pickups.length = 0;
    screenShakeTime = 0;
    damageFlash = 0;

    player.color = player.car.color;
    player.maxSpeed = player.car.topSpeed / KMH;
    const powerToWeight = player.car.power / player.car.weight;
    player.accel = 0.11 + powerToWeight * 0.22;
    player.turnSpeed = 0.048 + (10 - Math.min(10, player.car.weight / 300)) * 0.0015;

    const baseS = 90;
    const stepS = 38;
    const offsets = [-28, 28];

    aiCars = [];
    for (let i = 0; i < CAR_COUNT - 1; i++) {
        const slotS = baseS + i * stepS;
        const off = offsets[i % 2];
        const randomModel = CAR_MODELS[Math.floor(Math.random() * CAR_MODELS.length)];
        const aiBase = (randomModel.topSpeed / 55) * settings.aiSpeed;
        aiCars.push({
            id: i + 1,
            s: slotS,
            model: randomModel,
            baseSpeed: aiBase,
            speed: aiBase,
            offset: off,
            color: randomModel.color,
            wrecked: false,
            respawnTimer: 0,
            stunned: 0,
            finished: false
        });
    }

    const playerS = baseS + (CAR_COUNT - 1) * stepS;
    const playerOff = offsets[(CAR_COUNT - 1) % 2];
    const sp = pointAt(playerS, playerOff);

    player.s = playerS;
    player.laps = 0;
    player.lastLapTime = 0;
    player.bestLap = null;
    player.x = sp.x;
    player.y = sp.y;
    player.angle = sp.angle;
    player.speed = 0;
    player.health = 100;
    player.dead = false;
    player.respawnTimer = 0;
    player.invulnerable = 0;
    player.nitro = 100;
    player.nitroActive = false;
    player.shieldTimer = 0;
    player.score = 0;

    for (let i = 0; i < 12; i++) spawnPickup();
    pickupSpawnTimer = 180;
}

function startRaceWithCar(car) {
    player.car = car;
    resetRace();
    gameScreen = 'RACE';
    playSound('click');
}

function killPlayer() {
    if (player.dead) return;

    if (player.shieldTimer > 0) {
        player.shieldTimer = 0;
        player.invulnerable = 60;
        player.speed *= 0.5;
        addFloatText(player.x, player.y - 24, 'ЩИТ РАЗБИТ!', '#00ffff');
        shake(8, 0.25);
        spawnSparks(player.x, player.y, 20);
        playSound('crash');
        return;
    }

    player.dead = true;
    player.respawnTimer = 100;
    player.speed = 0;
    player.health = 0;
    player.nitroActive = false;
    spawnExplosion(player.x, player.y, player.color);
    shake(16, 0.55);
    damageFlash = 25;
}

function wreckAICar(car) {
    if (car.wrecked) return;
    car.wrecked = true;
    car.respawnTimer = 90 + Math.floor(Math.random() * 50);
    const p = pointAt(car.s, car.offset);
    spawnExplosion(p.x, p.y, car.color);
    player.score += 150;
    addFloatText(p.x, p.y - 20, '+150', '#ffdd44');
}

function respawnPlayer() {
    const p = pointAt(player.s, -14);
    player.x = p.x;
    player.y = p.y;
    player.angle = p.angle;
    player.speed = 0;
    player.health = 100;
    player.dead = false;
    player.respawnTimer = 0;
    player.invulnerable = 110;
    player.nitro = Math.max(player.nitro, 50);
}

// === УПРАВЛЕНИЕ ===
const keys = {};
window.addEventListener('keydown', (e) => {
    initAudio();
    keys[e.code] = true;

    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'Enter'].includes(e.code)) {
        e.preventDefault();
    }

    // --- ГЛАВНОЕ МЕНЮ ---
    if (gameScreen === 'MAIN_MENU') {
        if (e.code === 'ArrowUp' || e.code === 'KeyW') {
            mainMenuIdx = (mainMenuIdx - 1 + 3) % 3;
            playSound('click');
        }
        if (e.code === 'ArrowDown' || e.code === 'KeyS') {
            mainMenuIdx = (mainMenuIdx + 1) % 3;
            playSound('click');
        }
        if (e.code === 'Enter' || e.code === 'Space') {
            playSound('click');
            if (mainMenuIdx === 0) gameScreen = 'CAR_SELECT';
            else if (mainMenuIdx === 1) gameScreen = 'SETTINGS';
            else if (mainMenuIdx === 2) triggerExit();
        }
        return;
    }

    // --- НАСТРОЙКИ ---
    if (gameScreen === 'SETTINGS') {
        if (e.code === 'ArrowUp' || e.code === 'KeyW') {
            settingsIdx = (settingsIdx - 1 + 6) % 6;
            playSound('click');
        }
        if (e.code === 'ArrowDown' || e.code === 'KeyS') {
            settingsIdx = (settingsIdx + 1) % 6;
            playSound('click');
        }
        if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
            changeSetting(settingsIdx, -1);
        }
        if (e.code === 'ArrowRight' || e.code === 'KeyD' || e.code === 'Enter' || e.code === 'Space') {
            if (settingsIdx === 4) {
                settings = { ...DEFAULT_SETTINGS };
                saveSettings();
                playSound('click');
            } else if (settingsIdx === 5) {
                gameScreen = 'MAIN_MENU';
                playSound('click');
            } else {
                changeSetting(settingsIdx, 1);
            }
        }
        if (e.code === 'Escape') {
            gameScreen = 'MAIN_MENU';
            playSound('click');
        }
        return;
    }

    // --- ЭКРАН ВЫХОДА ---
    if (gameScreen === 'EXIT') {
        if (e.code === 'Enter' || e.code === 'Space' || e.code === 'Escape') {
            gameScreen = 'MAIN_MENU';
            playSound('click');
        }
        return;
    }

    // --- ВЫБОР МАШИНЫ ---
    if (gameScreen === 'CAR_SELECT') {
        const brandCars = getBrandCars(BRANDS[selectedBrandIdx]);

        if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
            selectedBrandIdx = (selectedBrandIdx - 1 + BRANDS.length) % BRANDS.length;
            selectedModelIdx = 0;
            playSound('click');
        }
        if (e.code === 'ArrowRight' || e.code === 'KeyD') {
            selectedBrandIdx = (selectedBrandIdx + 1) % BRANDS.length;
            selectedModelIdx = 0;
            playSound('click');
        }
        if (e.code === 'ArrowUp' || e.code === 'KeyW') {
            selectedModelIdx = (selectedModelIdx - 1 + brandCars.length) % brandCars.length;
            playSound('click');
        }
        if (e.code === 'ArrowDown' || e.code === 'KeyS') {
            selectedModelIdx = (selectedModelIdx + 1) % brandCars.length;
            playSound('click');
        }
        if (e.code === 'Enter' || e.code === 'Space') {
            gameScreen = 'TRACK_SELECT';
            trackSelectIdx = 0;
            playSound('click');
        }
        if (e.code === 'Escape') {
            gameScreen = 'MAIN_MENU';
            playSound('click');
        }
        return;
    }

    // --- ВЫБОР ТРАССЫ ---
    if (gameScreen === 'TRACK_SELECT') {
        if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
            trackSelectIdx = (trackSelectIdx - 1 + TRACKS.length) % TRACKS.length;
            playSound('click');
        }
        if (e.code === 'ArrowRight' || e.code === 'KeyD') {
            trackSelectIdx = (trackSelectIdx + 1) % TRACKS.length;
            playSound('click');
        }
        if (e.code === 'Enter' || e.code === 'Space') {
            applyTrack(trackSelectIdx);
            startRaceWithCar(getSelectedCar());
        }
        if (e.code === 'Escape') {
            gameScreen = 'CAR_SELECT';
            playSound('click');
        }
        return;
    }

    // --- ПАУЗА ---
    if (gameScreen === 'PAUSE') {
        if (e.code === 'ArrowUp' || e.code === 'KeyW') {
            pauseMenuIdx = (pauseMenuIdx - 1 + 4) % 4;
            playSound('click');
        }
        if (e.code === 'ArrowDown' || e.code === 'KeyS') {
            pauseMenuIdx = (pauseMenuIdx + 1) % 4;
            playSound('click');
        }
        if (e.code === 'Enter' || e.code === 'Space') {
            playSound('click');
            if (pauseMenuIdx === 0) gameScreen = 'RACE';
            else if (pauseMenuIdx === 1) { gameScreen = 'RACE'; resetRace(); }
            else if (pauseMenuIdx === 2) gameScreen = 'CAR_SELECT';
            else if (pauseMenuIdx === 3) gameScreen = 'MAIN_MENU';
        }
        if (e.code === 'Escape' || e.code === 'KeyP') {
            gameScreen = 'RACE';
            playSound('click');
        }
        return;
    }

    // --- В ГОНКЕ ---
    if (gameScreen === 'RACE') {
        if (e.code === 'KeyR') resetRace();
        if (e.code === 'KeyM') gameScreen = 'CAR_SELECT';
        if (e.code === 'Escape' || e.code === 'KeyP') {
            pauseMenuIdx = 0;
            gameScreen = 'PAUSE';
            playSound('click');
        }
    }
});

window.addEventListener('keyup', (e) => {
    keys[e.code] = false;
});

function changeSetting(idx, dir) {
    playSound('click');
    if (idx === 0) {
        settings.sound = !settings.sound;
    } else if (idx === 1) {
        settings.screenShake = !settings.screenShake;
    } else if (idx === 2) {
        const opts = [1, 3, 5];
        let cur = opts.indexOf(settings.laps);
        if (cur < 0) cur = 1;
        cur = (cur + dir + opts.length) % opts.length;
        settings.laps = opts[cur];
    } else if (idx === 3) {
        const opts = [0.88, 1.0, 1.15];
        let cur = opts.findIndex(v => Math.abs(v - settings.aiSpeed) < 0.03);
        if (cur < 0) cur = 1;
        cur = (cur + dir + opts.length) % opts.length;
        settings.aiSpeed = opts[cur];
    }
    saveSettings();
}

function triggerExit() {
    playSound('click');
    try {
        window.close();
    } catch (e) {}
    gameScreen = 'EXIT';
}

// === МЫШЬ ===
canvas.addEventListener('click', (e) => {
    initAudio();
    const rect = canvas.getBoundingClientRect();
    const mx = (e.clientX - rect.left) * (WIDTH / rect.width);
    const my = (e.clientY - rect.top) * (HEIGHT / rect.height);

    const hits = (zone) => mx >= zone.x && mx <= zone.x + zone.w && my >= zone.y && my <= zone.y + zone.h;

    for (const zone of uiRects) {
        if (!hits(zone)) continue;

        if (gameScreen === 'MAIN_MENU') {
            mainMenuIdx = zone.index;
            playSound('click');
            if (zone.index === 0) gameScreen = 'CAR_SELECT';
            else if (zone.index === 1) gameScreen = 'SETTINGS';
            else if (zone.index === 2) triggerExit();
        } else if (gameScreen === 'SETTINGS') {
            if (zone.type === 'setting') {
                settingsIdx = zone.index;
                changeSetting(zone.index, zone.dir || 1);
            } else if (zone.type === 'reset') {
                settings = { ...DEFAULT_SETTINGS };
                saveSettings();
                playSound('click');
            } else if (zone.type === 'back') {
                gameScreen = 'MAIN_MENU';
                playSound('click');
            }
        } else if (gameScreen === 'EXIT') {
            gameScreen = 'MAIN_MENU';
            playSound('click');
        } else if (gameScreen === 'CAR_SELECT') {
            if (zone.type === 'brand') {
                selectedBrandIdx = zone.index;
                selectedModelIdx = 0;
                playSound('click');
            } else if (zone.type === 'model') {
                selectedModelIdx = zone.index;
                playSound('click');
            } else if (zone.type === 'start') {
                gameScreen = 'TRACK_SELECT';
                trackSelectIdx = 0;
                playSound('click');
            } else if (zone.type === 'back') {
                gameScreen = 'MAIN_MENU';
                playSound('click');
            }
        } else if (gameScreen === 'TRACK_SELECT') {
            if (zone.type === 'track') {
                trackSelectIdx = zone.index;
                playSound('click');
            } else if (zone.type === 'back') {
                gameScreen = 'CAR_SELECT';
                playSound('click');
            }
        } else if (gameScreen === 'PAUSE') {
            pauseMenuIdx = zone.index;
            playSound('click');
            if (zone.index === 0) gameScreen = 'RACE';
            else if (zone.index === 1) { gameScreen = 'RACE'; resetRace(); }
            else if (zone.index === 2) gameScreen = 'CAR_SELECT';
            else if (zone.index === 3) gameScreen = 'MAIN_MENU';
        }
        break;
    }
});

function updatePickups(f) {
    pickupSpawnTimer -= f;
    if (pickupSpawnTimer <= 0 && pickups.length < 14) {
        spawnPickup();
        pickupSpawnTimer = 150 + Math.floor(Math.random() * 120);
    }

    if (player.dead) return;

    for (let i = pickups.length - 1; i >= 0; i--) {
        const pk = pickups[i];
        pk.pulse += 0.08 * f;

        const d = Math.hypot(player.x - pk.x, player.y - pk.y);
        if (d < 26) {
            playSound('pickup');
            if (pk.type === 'nitro') {
                player.nitro = Math.min(100, player.nitro + 40);
                addFloatText(pk.x, pk.y - 18, '+40 NITRO', '#33d6ff');
            } else if (pk.type === 'repair') {
                player.health = Math.min(100, player.health + 30);
                addFloatText(pk.x, pk.y - 18, '+30 HP', '#44ff77');
            } else if (pk.type === 'shield') {
                player.shieldTimer = 300;
                addFloatText(pk.x, pk.y - 18, 'ЩИТ!', '#00ffff');
            } else if (pk.type === 'coin') {
                player.score += 100;
                addFloatText(pk.x, pk.y - 18, '+100', '#ffdd44');
            }

            spawnSparks(pk.x, pk.y, 10);
            pickups.splice(i, 1);
        }
    }
}

function drawPickups() {
    pickups.forEach(pk => {
        const pulse = 1 + Math.sin(pk.pulse) * 0.12;
        ctx.save();
        ctx.translate(pk.x, pk.y);
        ctx.scale(pulse, pulse);

        ctx.fillStyle = 'rgba(0,0,0,0.3)';
        ctx.beginPath();
        ctx.arc(2, 4, 15, 0, Math.PI * 2);
        ctx.fill();

        if (pk.type === 'nitro') {
            ctx.fillStyle = '#0099ff';
            ctx.beginPath();
            ctx.arc(0, 0, 15, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#fff';
            ctx.font = 'bold 17px Arial';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('⚡', 0, 1);
        } else if (pk.type === 'repair') {
            ctx.fillStyle = '#22bb55';
            ctx.beginPath();
            ctx.arc(0, 0, 15, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#fff';
            ctx.fillRect(-9, -3, 18, 6);
            ctx.fillRect(-3, -9, 6, 18);
        } else if (pk.type === 'shield') {
            ctx.fillStyle = '#00cccc';
            ctx.beginPath();
            ctx.arc(0, 0, 15, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#fff';
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.arc(0, 0, 8.5, 0, Math.PI * 2);
            ctx.stroke();
        } else if (pk.type === 'coin') {
            ctx.fillStyle = '#ffcc00';
            ctx.beginPath();
            ctx.arc(0, 0, 15, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#fff5aa';
            ctx.beginPath();
            ctx.arc(-3, -3, 5.5, 0, Math.PI * 2);
            ctx.fill();
        }

        ctx.restore();
    });
    ctx.textBaseline = 'alphabetic';
}

function getStandings() {
    const list = [];
    list.push({
        name: 'ВЫ',
        isPlayer: true,
        progress: player.laps * TOTAL_LEN + player.s,
        color: player.color
    });
    aiCars.forEach(car => {
        list.push({
            name: '#' + car.id,
            isPlayer: false,
            progress: car.s,
            color: car.color
        });
    });
    list.sort((a, b) => b.progress - a.progress);
    return list;
}

function update(dt) {
    if (gameScreen !== 'RACE' && gameScreen !== 'PAUSE') return;
    if (gameScreen === 'PAUSE') return;

    const f = dt * 60;

    if (screenShakeTime > 0) {
        screenShakeTime -= f;
        if (screenShakeTime <= 0) {
            screenShakeTime = 0;
            screenShakePower = 0;
        }
    }
    if (damageFlash > 0) damageFlash = Math.max(0, damageFlash - f);
    if (player.invulnerable > 0) player.invulnerable = Math.max(0, player.invulnerable - f);
    if (player.shieldTimer > 0) player.shieldTimer = Math.max(0, player.shieldTimer - f);

    updateParticles(f);
    updatePickups(f);

    if (raceState === 'COUNTDOWN') {
        countdown -= dt;
        const sec = Math.ceil(countdown);
        if (sec !== lastCountdownSec && sec >= 1 && sec <= 3) {
            lastCountdownSec = sec;
            playSound('beep');
        }
        if (countdown <= 0) {
            raceState = 'RACING';
            addFloatText(player.x, player.y - 30, 'GO!', '#44ff77');
            playSound('go');
        }
        return;
    }

    if (raceState === 'FINISHED') return;

    raceTime += dt;

    aiCars.forEach(car => {
        if (car.finished) return;

        if (car.wrecked) {
            car.respawnTimer -= f;
            if (car.respawnTimer <= 0) {
                car.wrecked = false;
                car.stunned = 50;
            }
            return;
        }

        if (car.stunned > 0) {
            car.stunned = Math.max(0, car.stunned - f);
            car.s += car.speed * 0.25 * f;
        } else {
            car.s += car.speed * f;
        }

        if (car.s >= TOTAL_LAPS * TOTAL_LEN) car.finished = true;
    });

    if (player.dead) {
        player.respawnTimer -= f;
        if (player.respawnTimer <= 0) respawnPlayer();
        return;
    }

    const up = keys['KeyW'] || keys['ArrowUp'];
    const down = keys['KeyS'] || keys['ArrowDown'];
    const left = keys['KeyA'] || keys['ArrowLeft'];
    const right = keys['KeyD'] || keys['ArrowRight'];
    const boostKey = keys['Space'] || keys['ShiftLeft'] || keys['ShiftRight'];

    player.nitroActive = boostKey && player.nitro > 0 && player.speed >= 0;
    if (player.nitroActive) {
        player.nitro = Math.max(0, player.nitro - 0.65 * f);
        if (player.nitro === 0) player.nitroActive = false;
    } else {
        player.nitro = Math.min(100, player.nitro + 0.09 * f);
    }

    const healthFactor = player.health < 30 ? 0.82 : 1;
    const currentMaxSpeed = (player.nitroActive ? player.maxSpeed * 1.5 : player.maxSpeed) * healthFactor;
    const currentAccel = player.accel * (player.nitroActive ? 1.6 : 1) * healthFactor;

    if (up || player.nitroActive) {
        player.speed += currentAccel * f;
    } else if (down) {
        player.speed -= player.accel * 1.3 * f;
    } else {
        player.speed *= Math.pow(0.985, f);
    }

    if (player.speed > currentMaxSpeed) player.speed = currentMaxSpeed;
    if (player.speed < -2) player.speed = -2;

    if (Math.abs(player.speed) > 0.15) {
        const dir = player.speed > 0 ? 1 : -1;
        if (left) player.angle -= player.turnSpeed * dir * f;
        if (right) player.angle += player.turnSpeed * dir * f;
    }

    if (player.nitroActive) {
        spawnNitroFlame(player.x, player.y, player.angle);
        if (Math.random() < 0.5) spawnNitroFlame(player.x, player.y, player.angle);
    }

    const newX = player.x + Math.cos(player.angle) * player.speed * f;
    const newY = player.y + Math.sin(player.angle) * player.speed * f;
    const dist = distToTrack(newX, newY);
    const kmh = Math.abs(player.speed) * KMH;

    if (dist > HALF_ROAD) {
        if (dist > HALF_ROAD + 14 && kmh >= EXPLODE_KMH) {
            player.x = newX;
            player.y = newY;
            killPlayer();
            return;
        } else if (dist > HALF_ROAD + 45) {
            player.speed *= -0.25;
            if (kmh > 70 && player.invulnerable <= 0 && player.shieldTimer <= 0) {
                player.health = Math.max(0, player.health - 15);
                damageFlash = 15;
                shake(7, 0.2);
                spawnSparks(newX, newY, 12);
                playSound('crash');
                if (player.health <= 0) {
                    killPlayer();
                    return;
                }
            }
        } else {
            player.speed *= Math.pow(0.92, f);
        }
    }

    player.x = newX;
    player.y = newY;

    const nearest = findNearestS(player.x, player.y);
    const newS = nearest.s;
    const diff = newS - player.s;

    if (diff < -TOTAL_LEN * 0.5) {
        if (nearest.dist < HALF_ROAD + 40) {
            player.laps++;
            const lapT = raceTime - player.lastLapTime;
            player.lastLapTime = raceTime;
            if (lapT > 2) {
                if (player.bestLap === null || lapT < player.bestLap) {
                    player.bestLap = lapT;
                }
            }
            if (player.laps < TOTAL_LAPS) {
                addFloatText(player.x, player.y - 30, `КРУГ ${player.laps + 1}/${TOTAL_LAPS}`, '#33ddff');
            }
        }
    } else if (diff > TOTAL_LEN * 0.5) {
        if (nearest.dist < HALF_ROAD + 40 && player.laps > 0) {
            player.laps--;
        }
    }
    player.s = newS;

    if (player.laps >= TOTAL_LAPS) {
        raceState = 'FINISHED';
        finishTime = raceTime;
        addFloatText(player.x, player.y - 34, 'ФИНИШ!', '#ffdd44');
        player.speed *= 0.5;
        return;
    }

    for (let i = 0; i < aiCars.length; i++) {
        const car = aiCars[i];
        if (car.wrecked) continue;

        const ap = pointAt(car.s, car.offset);
        const dx = player.x - ap.x;
        const dy = player.y - ap.y;
        const d = Math.hypot(dx, dy);

        if (d < 30) {
            const nx = d > 0.01 ? dx / d : 1;
            const ny = d > 0.01 ? dy / d : 0;

            const push = 30 - d;
            player.x += nx * push;
            player.y += ny * push;

            if (player.invulnerable > 0) continue;

            const impactKmh = Math.abs(player.speed) * KMH;

            if (player.shieldTimer > 0) {
                wreckAICar(car);
                player.speed *= 0.85;
                shake(7, 0.2);
                continue;
            }

            if (impactKmh >= EXPLODE_KMH) {
                wreckAICar(car);
                killPlayer();
                return;
            } else if (impactKmh > 35) {
                const dmg = Math.round((impactKmh - 30) * 0.30);
                player.health -= dmg;
                damageFlash = 16;
                shake(6 + Math.min(6, dmg * 0.15), 0.22);
                spawnSparks((player.x + ap.x) / 2, (player.y + ap.y) / 2, 10 + Math.floor(dmg / 5));
                playSound('crash');

                player.speed *= -0.35;
                player.x += nx * 8;
                player.y += ny * 8;

                car.stunned = 35;
                const sideDot = nx * Math.cos(ap.angle) + ny * Math.sin(ap.angle);
                car.offset = Math.max(-HALF_ROAD + 16, Math.min(HALF_ROAD - 16, car.offset + sideDot * 12));

                if (player.health <= 0) {
                    player.health = 0;
                    killPlayer();
                    return;
                }
            }
        }
    }

    if (player.health < 50 && Math.random() < 0.4) {
        const rearX = player.x - Math.cos(player.angle) * 18;
        const rearY = player.y - Math.sin(player.angle) * 18;
        spawnSmoke(rearX, rearY, player.health < 25);
    }
    if (player.health < 25 && Math.random() < 0.12) {
        spawnSparks(player.x, player.y, 2);
    }
}

// ============================================================
// === ОТРИСОВКА МАШИН ===
// ============================================================
function drawWheels(fx, rx, halfTrack, w, h) {
    ctx.fillStyle = '#141414';
    ctx.fillRect(fx - w / 2, -halfTrack - h / 2, w, h);
    ctx.fillRect(fx - w / 2, halfTrack - h / 2, w, h);
    ctx.fillRect(rx - w / 2, -halfTrack - h / 2, w, h);
    ctx.fillRect(rx - w / 2, halfTrack - h / 2, w, h);

    ctx.fillStyle = '#3a3a3a';
    ctx.fillRect(fx - w * 0.25, -halfTrack - h * 0.3, w * 0.5, h * 0.6);
    ctx.fillRect(fx - w * 0.25, halfTrack - h * 0.3, w * 0.5, h * 0.6);
    ctx.fillRect(rx - w * 0.25, -halfTrack - h * 0.3, w * 0.5, h * 0.6);
    ctx.fillRect(rx - w * 0.25, halfTrack - h * 0.3, w * 0.5, h * 0.6);
}

function drawGlass(x, y, w, h, r = 2) {
    ctx.fillStyle = '#16222c';
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.fill();
    ctx.fillStyle = 'rgba(130,190,255,0.22)';
    ctx.fillRect(x + w * 0.15, y + 1, w * 0.3, h - 2);
}

function drawCar(x, y, angle, bodyColor, isPlayer = false, scale = 1, car = null) {
    const id = car ? car.id : 'bmw_m3_e30';

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(scale, scale);

    ctx.fillStyle = 'rgba(0,0,0,0.36)';
    ctx.beginPath();
    ctx.roundRect(-24, -10, 52, 24, 6);
    ctx.fill();

    switch (id) {
        case 'bmw_m3_e30': {
            drawWheels(15, -14, 12.5, 7, 4.8);
            ctx.fillStyle = bodyColor;
            ctx.beginPath();
            ctx.moveTo(21, -11); ctx.lineTo(24, -8); ctx.lineTo(24, 8); ctx.lineTo(21, 11);
            ctx.lineTo(-22, 11); ctx.lineTo(-23, 8); ctx.lineTo(-23, -8); ctx.lineTo(-22, -11);
            ctx.closePath(); ctx.fill();
            ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 1; ctx.stroke();
            drawGlass(-4, -8.8, 11, 17.6, 1.5);
            ctx.fillStyle = bodyColor; ctx.fillRect(-10, -8.5, 6, 17);
            drawGlass(-17, -8.2, 7, 16.4, 1.5);
            ctx.fillStyle = '#00a0de'; ctx.fillRect(4, 2, 17, 2.2);
            ctx.fillStyle = '#1c3f94'; ctx.fillRect(4, 4.5, 17, 2.2);
            ctx.fillStyle = '#e7222e'; ctx.fillRect(4, 7, 17, 2.2);
            ctx.fillStyle = '#111';
            ctx.fillRect(23.5, -5, 2, 4); ctx.fillRect(23.5, 1, 2, 4);
            ctx.strokeStyle = '#ddd'; ctx.lineWidth = 0.6;
            ctx.strokeRect(23.5, -5, 2, 4); ctx.strokeRect(23.5, 1, 2, 4);
            ctx.fillStyle = '#fffde0';
            ctx.beginPath(); ctx.arc(22, -7.5, 1.8, 0, Math.PI * 2); ctx.arc(22, 7.5, 1.8, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#1a1a1a'; ctx.fillRect(-25, -10, 3, 20);
            ctx.fillStyle = '#ff2a2a'; ctx.fillRect(-23.5, -9.5, 2, 4); ctx.fillRect(-23.5, 5.5, 2, 4);
            break;
        }
        case 'bmw_m3_g80': {
            drawWheels(16, -15, 13.8, 8, 5.5);
            ctx.fillStyle = bodyColor;
            ctx.beginPath();
            ctx.moveTo(22, -12); ctx.lineTo(26, -8); ctx.lineTo(26, 8); ctx.lineTo(22, 12);
            ctx.lineTo(-24, 12); ctx.lineTo(-25, 8); ctx.lineTo(-25, -8); ctx.lineTo(-24, -12);
            ctx.closePath(); ctx.fill();
            ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.stroke();
            ctx.fillStyle = '#111';
            ctx.beginPath(); ctx.roundRect(24.5, -6.5, 3.5, 5.5, 1); ctx.roundRect(24.5, 1, 3.5, 5.5, 1); ctx.fill();
            ctx.strokeStyle = '#555'; ctx.lineWidth = 0.8;
            ctx.beginPath(); ctx.roundRect(24.5, -6.5, 3.5, 5.5, 1); ctx.roundRect(24.5, 1, 3.5, 5.5, 1); ctx.stroke();
            ctx.fillStyle = 'rgba(0,0,0,0.2)';
            ctx.fillRect(8, -5, 14, 1.5); ctx.fillRect(8, 3.5, 14, 1.5);
            drawGlass(-13, -9, 17, 18, 2);
            ctx.fillStyle = '#151a1e'; ctx.fillRect(-7, -8, 7, 16);
            ctx.fillStyle = '#111'; ctx.fillRect(-26, -9, 3, 18);
            ctx.fillStyle = '#888';
            ctx.fillRect(-25, -6, 2, 2); ctx.fillRect(-25, -1, 2, 2);
            ctx.fillRect(-25, 3, 2, 2); ctx.fillRect(-25, 6, 2, 2);
            ctx.fillStyle = '#fffde0';
            ctx.fillRect(22, -10, 3, 2.5); ctx.fillRect(22, 7.5, 3, 2.5);
            break;
        }
        case 'bmw_m5_e60': {
            drawWheels(16, -15, 12.8, 7.5, 4.8);
            ctx.fillStyle = bodyColor;
            ctx.beginPath();
            ctx.moveTo(21, -11); ctx.lineTo(25, -7); ctx.lineTo(25, 7); ctx.lineTo(21, 11);
            ctx.lineTo(-24, 11); ctx.lineTo(-25, 7); ctx.lineTo(-25, -7); ctx.lineTo(-24, -11);
            ctx.closePath(); ctx.fill();
            ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.stroke();
            ctx.fillStyle = '#111';
            ctx.fillRect(24, -3.2, 2, 2.2); ctx.fillRect(24, 1, 2, 2.2);
            ctx.fillStyle = '#fffde0';
            ctx.fillRect(21.5, -8.5, 3, 2); ctx.fillRect(21.5, 6.5, 3, 2);
            drawGlass(5, -8.5, 9, 17, 1.5);
            ctx.fillStyle = bodyColor; ctx.fillRect(-1, -8.5, 3, 17);
            ctx.fillStyle = '#151a1e'; ctx.fillRect(-12, -8, 10, 16);
            drawGlass(-19, -8, 7, 16, 1.5);
            ctx.fillStyle = '#aaa';
            ctx.fillRect(-26.5, -6, 2, 2); ctx.fillRect(-26.5, -3, 2, 2);
            ctx.fillRect(-26.5, 1, 2, 2); ctx.fillRect(-26.5, 4, 2, 2);
            ctx.fillStyle = '#ff2a2a'; ctx.fillRect(-23.5, -9, 2, 4); ctx.fillRect(-23.5, 5, 2, 4);
            break;
        }
        case 'bmw_m1': {
            drawWheels(15, -15, 13.2, 7.5, 5.2);
            ctx.fillStyle = bodyColor;
            ctx.beginPath();
            ctx.moveTo(24, -9.5); ctx.lineTo(26.5, -5); ctx.lineTo(26.5, 5); ctx.lineTo(24, 9.5);
            ctx.lineTo(-22, 11.5); ctx.lineTo(-23, 9); ctx.lineTo(-23, -9); ctx.lineTo(-22, -11.5);
            ctx.closePath(); ctx.fill();
            ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.stroke();
            drawGlass(-1, -8, 12, 16, 2);
            ctx.fillStyle = '#141414'; ctx.fillRect(-2, -9.5, 2, 19);
            ctx.fillStyle = '#1a1a1a';
            ctx.beginPath(); ctx.roundRect(-22, -9, 15, 18, 1.5); ctx.fill();
            ctx.strokeStyle = '#333'; ctx.lineWidth = 1;
            for (let lx = -20; lx < -8; lx += 2.5) {
                ctx.beginPath(); ctx.moveTo(lx, -8); ctx.lineTo(lx, 8); ctx.stroke();
            }
            ctx.fillStyle = '#111'; ctx.fillRect(-22, -11.2, 40, 1.5); ctx.fillRect(-22, 9.7, 40, 1.5);
            ctx.fillStyle = '#fffde0'; ctx.fillRect(23.5, -8, 2.5, 3); ctx.fillRect(23.5, 5, 2.5, 3);
            break;
        }
        case 'bmw_i8': {
            drawWheels(15, -15, 13.2, 7.5, 5.2);
            ctx.fillStyle = bodyColor;
            ctx.beginPath();
            ctx.moveTo(22, -10.5); ctx.lineTo(25, -6); ctx.lineTo(25, 6); ctx.lineTo(22, 10.5);
            ctx.lineTo(-23, 12.5); ctx.lineTo(-24, 9); ctx.lineTo(-24, -9); ctx.lineTo(-23, -12.5);
            ctx.closePath(); ctx.fill();
            ctx.fillStyle = 'rgba(0,0,0,0.45)';
            ctx.fillRect(-23, -6, 17, 4); ctx.fillRect(-23, 2, 17, 4);
            ctx.fillStyle = bodyColor;
            ctx.fillRect(-23, -11, 17, 4); ctx.fillRect(-23, 7, 17, 4);
            ctx.fillStyle = '#101820';
            ctx.beginPath(); ctx.ellipse(1, 0, 9, 6.2, 0, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = '#00c8ff'; ctx.lineWidth = 1.2;
            ctx.strokeRect(-22, -11.2, 15, 2); ctx.strokeRect(-22, 9.2, 15, 2);
            ctx.fillStyle = '#00c8ff';
            ctx.fillRect(24.5, -5, 1.5, 3.5); ctx.fillRect(24.5, 1.5, 1.5, 3.5);
            ctx.fillStyle = '#e0f7ff'; ctx.fillRect(22.5, -9, 2, 2); ctx.fillRect(22.5, 7, 2, 2);
            break;
        }
        case 'mb_300sl': {
            drawWheels(14, -14, 11.8, 6.8, 4.5);
            ctx.fillStyle = bodyColor;
            ctx.beginPath();
            ctx.moveTo(22, -6);
            ctx.quadraticCurveTo(24, 0, 22, 6);
            ctx.quadraticCurveTo(15, 10.5, 5, 10.5);
            ctx.lineTo(-16, 11.5);
            ctx.quadraticCurveTo(-23, 10, -23, 0);
            ctx.quadraticCurveTo(-23, -10, -16, -11.5);
            ctx.lineTo(5, -10.5);
            ctx.quadraticCurveTo(15, -10.5, 22, -6);
            ctx.closePath(); ctx.fill();
            ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.stroke();
            ctx.fillStyle = '#eee'; ctx.fillRect(8, -1, 15, 2);
            ctx.fillStyle = '#222'; ctx.beginPath(); ctx.ellipse(23, 0, 1.5, 4, 0, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#ffd700'; ctx.beginPath(); ctx.arc(23, 0, 1, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#fffde0';
            ctx.beginPath(); ctx.arc(19, -7.5, 2.3, 0, Math.PI * 2); ctx.arc(19, 7.5, 2.3, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.lineWidth = 0.9;
            ctx.beginPath(); ctx.moveTo(-12, -6); ctx.lineTo(4, -6); ctx.lineTo(4, 6); ctx.lineTo(-12, 6); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(-4, -6); ctx.lineTo(-4, 6); ctx.stroke();
            drawGlass(-9, -5, 11, 10, 2);
            ctx.fillStyle = '#ddd'; ctx.fillRect(-24.5, -10, 2, 20); ctx.fillRect(23, -7, 1.8, 14);
            break;
        }
        case 'mb_190e_evo2': {
            drawWheels(15, -14, 13.2, 7.8, 5.2);
            ctx.fillStyle = bodyColor;
            ctx.beginPath(); ctx.roundRect(-22, -11.8, 45, 23.6, 2); ctx.fill();
            ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.stroke();
            ctx.fillStyle = '#1a1a1a'; ctx.fillRect(-27, -14.5, 5, 29);
            ctx.fillStyle = bodyColor; ctx.fillRect(-26, -13, 3, 26);
            ctx.fillStyle = '#111'; ctx.fillRect(-23, -10, 3, 2.5); ctx.fillRect(-23, 7.5, 3, 2.5);
            drawGlass(5, -8.8, 9, 17.6, 1);
            ctx.fillStyle = bodyColor; ctx.fillRect(-1, -9, 3, 18);
            ctx.fillStyle = '#151a1e'; ctx.fillRect(-12, -8.5, 10, 17);
            drawGlass(-19, -8.2, 7, 16.4, 1);
            ctx.fillStyle = '#111'; ctx.fillRect(22, -5, 2, 10);
            ctx.fillStyle = '#ddd'; ctx.fillRect(22.5, -1, 1, 2);
            ctx.fillStyle = '#fffde0'; ctx.fillRect(21, -9.5, 2.5, 2.5); ctx.fillRect(21, 7, 2.5, 2.5);
            ctx.fillStyle = '#ff2a2a'; ctx.fillRect(-23, -10, 2, 4); ctx.fillRect(-23, 6, 2, 4);
            break;
        }
        case 'mb_slr_mclaren': {
            drawWheels(16, -15, 13.8, 8, 5.5);
            ctx.fillStyle = bodyColor;
            ctx.beginPath();
            ctx.moveTo(22, -10); ctx.lineTo(26, -6); ctx.lineTo(26, 6); ctx.lineTo(22, 10);
            ctx.lineTo(-23, 12.5); ctx.lineTo(-24, 8); ctx.lineTo(-24, -8); ctx.lineTo(-23, -12.5);
            ctx.closePath(); ctx.fill();
            ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.stroke();
            ctx.fillStyle = '#222';
            ctx.fillRect(9, -12.5, 4, 2); ctx.fillRect(9, 10.5, 4, 2);
            ctx.fillStyle = '#bbb';
            ctx.fillRect(9.5, -12.5, 1, 2); ctx.fillRect(9.5, 10.5, 1, 2);
            drawGlass(-15, -8.2, 13, 16.4, 2.5);
            ctx.fillStyle = '#151a1e'; ctx.fillRect(-17, -7.5, 4, 15);
            ctx.fillStyle = '#fffde0';
            ctx.beginPath(); ctx.ellipse(23.5, -7.5, 2, 1.6, 0, 0, Math.PI * 2); ctx.ellipse(23.5, 7.5, 2, 1.6, 0, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#222'; ctx.fillRect(-26, -10, 3, 20);
            ctx.fillStyle = '#ff2a2a'; ctx.fillRect(-22.5, -9.5, 2, 4); ctx.fillRect(-22.5, 5.5, 2, 4);
            break;
        }
        case 'mb_amg_gt_bs': {
            drawWheels(17, -15, 14.2, 8.5, 5.8);
            ctx.fillStyle = bodyColor;
            ctx.beginPath();
            ctx.moveTo(23, -10); ctx.lineTo(27, -5.5); ctx.lineTo(27, 5.5); ctx.lineTo(23, 10);
            ctx.lineTo(-24, 13); ctx.lineTo(-25, 8); ctx.lineTo(-25, -8); ctx.lineTo(-24, -13);
            ctx.closePath(); ctx.fill();
            ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.stroke();
            ctx.fillStyle = '#111'; ctx.fillRect(25, -6, 2.5, 12);
            ctx.strokeStyle = '#888'; ctx.lineWidth = 0.7;
            for (let gy = -5; gy <= 5; gy += 2) {
                ctx.beginPath(); ctx.moveTo(25, gy); ctx.lineTo(27.5, gy); ctx.stroke();
            }
            ctx.fillStyle = '#111';
            ctx.fillRect(8, -4.5, 11, 2); ctx.fillRect(8, 2.5, 11, 2);
            drawGlass(-18, -8.5, 12, 17, 2);
            ctx.fillStyle = '#111'; ctx.fillRect(-14, -7.8, 6, 15.6);
            ctx.fillStyle = '#111'; ctx.fillRect(-30, -15.5, 5, 31);
            ctx.fillStyle = '#252525'; ctx.fillRect(-29, -14.5, 2, 29);
            ctx.fillStyle = '#111'; ctx.fillRect(-26, -11, 3, 2); ctx.fillRect(-26, 9, 3, 2);
            ctx.fillStyle = '#fffde0'; ctx.fillRect(23, -9, 2.5, 1.8); ctx.fillRect(23, 7.2, 2.5, 1.8);
            break;
        }
        case 'mb_a45s': {
            drawWheels(13, -13, 12, 7, 4.8);
            ctx.fillStyle = bodyColor;
            ctx.beginPath(); ctx.roundRect(-19, -11.5, 40, 23, 4); ctx.fill();
            ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.stroke();
            ctx.fillStyle = '#11161c';
            ctx.beginPath(); ctx.roundRect(-16, -8.2, 22, 16.4, 2); ctx.fill();
            drawGlass(4, -8, 7, 16, 1.5);
            ctx.fillStyle = '#151515'; ctx.fillRect(-20.5, -10.5, 3, 21);
            ctx.fillStyle = 'rgba(0,0,0,0.22)';
            ctx.fillRect(10, -5, 8, 1.8); ctx.fillRect(10, 3.2, 8, 1.8);
            ctx.fillStyle = '#111'; ctx.fillRect(20.5, -11, 2.5, 22);
            ctx.fillStyle = '#111'; ctx.fillRect(21.5, -4.5, 2, 9);
            ctx.fillStyle = '#fffde0'; ctx.fillRect(19.5, -9, 2, 2); ctx.fillRect(19.5, 7, 2, 2);
            break;
        }
        case 'porsche_911_turbo_930': {
            drawWheels(13, -14, 13.2, 7.8, 5.4);
            ctx.fillStyle = bodyColor;
            ctx.beginPath();
            ctx.moveTo(20, -6.5);
            ctx.quadraticCurveTo(23, 0, 20, 6.5);
            ctx.lineTo(12, 10);
            ctx.quadraticCurveTo(-2, 13.5, -14, 13.8);
            ctx.lineTo(-22, 12); ctx.lineTo(-22, -12); ctx.lineTo(-14, -13.8);
            ctx.quadraticCurveTo(-2, -13.5, 12, -10);
            ctx.closePath(); ctx.fill();
            ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.stroke();
            ctx.fillStyle = '#fffde0';
            ctx.beginPath(); ctx.arc(18, -7.5, 2.4, 0, Math.PI * 2); ctx.arc(18, 7.5, 2.4, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#151a1e';
            ctx.beginPath();
            ctx.moveTo(7, -6.8); ctx.lineTo(-2, -6); ctx.lineTo(-13, -4.2); ctx.lineTo(-13, 4.2); ctx.lineTo(-2, 6); ctx.lineTo(7, 6.8);
            ctx.closePath(); ctx.fill();
            ctx.fillStyle = '#181818';
            ctx.beginPath();
            ctx.moveTo(-17, -14.2); ctx.quadraticCurveTo(-23, -13.5, -24, -10);
            ctx.lineTo(-24, 10); ctx.quadraticCurveTo(-23, 13.5, -17, 14.2);
            ctx.closePath(); ctx.fill();
            ctx.fillStyle = '#2c2c2c'; ctx.fillRect(-23, -11, 2, 22);
            ctx.fillStyle = '#ff2222'; ctx.fillRect(-22.5, -9, 1.8, 18);
            break;
        }
        case 'porsche_959': {
            drawWheels(14, -14, 13.8, 8.2, 5.6);
            ctx.fillStyle = bodyColor;
            ctx.beginPath();
            ctx.moveTo(22, -7.5); ctx.lineTo(23.5, -5); ctx.lineTo(23.5, 5); ctx.lineTo(22, 7.5);
            ctx.lineTo(14, 11); ctx.lineTo(-14, 13.8); ctx.lineTo(-23, 12); ctx.lineTo(-23, -12);
            ctx.lineTo(-14, -13.8); ctx.lineTo(14, -11); ctx.closePath(); ctx.fill();
            ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.stroke();
            ctx.fillStyle = '#161616';
            ctx.fillRect(-25.5, -13.5, 4, 27);
            ctx.fillRect(-21, -11.5, 3, 23);
            ctx.strokeStyle = '#333'; ctx.strokeRect(-25.5, -13.5, 4, 27);
            ctx.fillStyle = '#fffde0'; ctx.fillRect(20.5, -8, 2.5, 2.2); ctx.fillRect(20.5, 5.8, 2.5, 2.2);
            drawGlass(3, -7.5, 10, 15, 2);
            ctx.fillStyle = '#151a1e'; ctx.beginPath(); ctx.moveTo(-3, -7); ctx.lineTo(-15, -5); ctx.lineTo(-15, 5); ctx.lineTo(-3, 7); ctx.closePath(); ctx.fill();
            ctx.fillStyle = '#1a1a1a'; ctx.fillRect(-20, -5, 3, 10);
            break;
        }
        case 'porsche_carrera_gt': {
            drawWheels(16, -15, 14.2, 8.2, 5.6);
            ctx.fillStyle = bodyColor;
            ctx.beginPath();
            ctx.moveTo(23, -7); ctx.lineTo(24.5, -5); ctx.lineTo(24.5, 5); ctx.lineTo(23, 7);
            ctx.lineTo(15, 12); ctx.lineTo(-15, 13.8); ctx.lineTo(-22, 12); ctx.lineTo(-22, -12);
            ctx.lineTo(-15, -13.8); ctx.lineTo(15, -12); ctx.closePath(); ctx.fill();
            ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.stroke();
            ctx.fillStyle = '#181818';
            ctx.fillRect(-7, -13.8, 9, 2.5); ctx.fillRect(-7, 11.3, 9, 2.5);
            drawGlass(0, -7, 6, 14, 1.5);
            ctx.fillStyle = '#151a1e'; ctx.fillRect(-10, -8, 7, 16);
            ctx.fillStyle = bodyColor;
            ctx.fillRect(-9, -8, 3.5, 6); ctx.fillRect(-9, 2, 3.5, 6);
            ctx.fillStyle = '#1c1c1c'; ctx.fillRect(-20, -8, 9, 16);
            ctx.strokeStyle = '#444'; ctx.lineWidth = 0.8;
            for (let mx = -18; mx <= -13; mx += 2.5) {
                ctx.beginPath(); ctx.moveTo(mx, -7); ctx.lineTo(mx, 7); ctx.stroke();
            }
            ctx.fillStyle = '#181818'; ctx.fillRect(-25, -12, 3.5, 24);
            ctx.fillStyle = '#fffde0'; ctx.beginPath(); ctx.arc(21.5, -7.5, 2, 0, Math.PI * 2); ctx.arc(21.5, 7.5, 2, 0, Math.PI * 2); ctx.fill();
            break;
        }
        case 'porsche_911_gt3_rs_992': {
            drawWheels(15, -15, 14.2, 8.2, 5.6);
            ctx.fillStyle = bodyColor;
            ctx.beginPath();
            ctx.moveTo(21, -7); ctx.lineTo(22.5, -5); ctx.lineTo(22.5, 5); ctx.lineTo(21, 7);
            ctx.lineTo(13, 11.5); ctx.lineTo(-15, 14.2); ctx.lineTo(-23, 12.5); ctx.lineTo(-23, -12.5);
            ctx.lineTo(-15, -14.2); ctx.lineTo(13, -11.5); ctx.closePath(); ctx.fill();
            ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.stroke();
            ctx.fillStyle = '#111'; ctx.fillRect(12, -4, 4, 1.8); ctx.fillRect(12, 2.2, 4, 1.8);
            drawGlass(5, -7.5, 8, 15, 2);
            ctx.fillStyle = '#111'; ctx.fillRect(-6, -7.5, 10, 15);
            drawGlass(-14, -6.2, 7, 12.4, 1.5);
            ctx.fillStyle = '#141414';
            ctx.fillRect(-28, -16.5, 4.5, 33);
            ctx.fillStyle = '#222'; ctx.fillRect(-27.5, -15.5, 2, 31);
            ctx.fillStyle = '#111'; ctx.fillRect(-24, -11, 3, 2.5); ctx.fillRect(-24, 8.5, 3, 2.5);
            ctx.fillStyle = '#e8f4ff'; ctx.beginPath(); ctx.arc(19.5, -7.5, 2, 0, Math.PI * 2); ctx.arc(19.5, 7.5, 2, 0, Math.PI * 2); ctx.fill();
            break;
        }
        case 'porsche_taycan_turbo_s': {
            drawWheels(16, -15, 13.5, 8, 5.2);
            ctx.fillStyle = bodyColor;
            ctx.beginPath();
            ctx.moveTo(21, -11.5); ctx.lineTo(26, -8); ctx.lineTo(26, 8); ctx.lineTo(21, 11.5);
            ctx.lineTo(-24, 12.5); ctx.lineTo(-25, 8); ctx.lineTo(-25, -8); ctx.lineTo(-24, -12.5);
            ctx.closePath(); ctx.fill();
            ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.stroke();
            ctx.fillStyle = '#121c24';
            ctx.beginPath(); ctx.roundRect(-19, -8.5, 27, 17, 3); ctx.fill();
            ctx.fillStyle = bodyColor;
            ctx.fillRect(-10, -8.5, 2.5, 17); ctx.fillRect(-1, -8.5, 2, 17);
            ctx.fillStyle = '#fffde0'; ctx.fillRect(22, -9.5, 2.5, 2); ctx.fillRect(22, 7.5, 2.5, 2);
            ctx.fillStyle = '#111'; ctx.fillRect(22.5, -6.5, 2, 3); ctx.fillRect(22.5, 3.5, 2, 3);
            ctx.fillStyle = '#ff1e1e'; ctx.fillRect(-25.5, -9.5, 2, 19);
            break;
        }
        case 'audi_quattro_s1': {
            drawWheels(12.5, -12.5, 14.5, 8.5, 6.2);
            ctx.fillStyle = bodyColor;
            ctx.beginPath(); ctx.roundRect(-17, -13, 35, 26, 2.5); ctx.fill();
            ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.stroke();
            ctx.fillStyle = '#181818';
            ctx.fillRect(20, -15.5, 7, 31);
            ctx.fillStyle = '#2b2b2b'; ctx.fillRect(22.5, -14.5, 3, 29);
            ctx.fillStyle = '#181818';
            ctx.fillRect(-27, -16.5, 8, 33);
            ctx.fillStyle = '#2e2e2e'; ctx.fillRect(-25.5, -15.5, 3, 31);
            ctx.fillStyle = '#181818'; ctx.fillRect(-21, -14.5, 3, 29);
            ctx.fillStyle = '#333'; ctx.fillRect(-16, -3, 32, 2);
            ctx.fillStyle = '#c0392b'; ctx.fillRect(-16, -6, 32, 2);
            ctx.fillStyle = '#777'; ctx.fillRect(-16, 5, 32, 2);
            drawGlass(-2, -9.5, 10, 19, 1);
            ctx.fillStyle = '#111'; ctx.fillRect(16, -7, 2.5, 14);
            ctx.fillStyle = '#ddd';
            ctx.beginPath(); ctx.arc(17.5, -2, 1.5, 0, Math.PI * 2); ctx.arc(17.5, 2, 1.5, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#fffde0'; ctx.fillRect(15.5, -11.5, 2.5, 2.5); ctx.fillRect(15.5, 9, 2.5, 2.5);
            break;
        }
        case 'audi_rs2_avant': {
            drawWheels(15, -15, 12.8, 7.8, 5);
            ctx.fillStyle = bodyColor;
            ctx.beginPath(); ctx.roundRect(-24, -11.5, 48, 23, 2.5); ctx.fill();
            ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.stroke();
            ctx.fillStyle = '#9aa0a6';
            ctx.fillRect(-21, -8.8, 26, 1.6); ctx.fillRect(-21, 7.2, 26, 1.6);
            ctx.fillStyle = '#141c22';
            ctx.fillRect(-21, -7.5, 26, 15);
            drawGlass(4, -7.5, 8, 15, 1);
            ctx.fillStyle = bodyColor;
            ctx.fillRect(-11, -7.5, 2.5, 15); ctx.fillRect(-2, -7.5, 2, 15);
            ctx.fillStyle = '#222'; ctx.fillRect(-22, -12.2, 44, 1.6); ctx.fillRect(-22, 10.6, 44, 1.6);
            ctx.fillStyle = '#111'; ctx.fillRect(22.5, -5, 2, 10);
            ctx.fillStyle = '#fffde0'; ctx.fillRect(20.5, -9, 2.5, 2.2); ctx.fillRect(20.5, 6.8, 2.5, 2.2);
            ctx.fillStyle = '#b81d1d'; ctx.fillRect(-24.5, -9.5, 1.8, 19);
            break;
        }
        case 'audi_tt_rs': {
            drawWheels(14, -14, 12.8, 7.8, 5.2);
            ctx.fillStyle = bodyColor;
            ctx.beginPath();
            ctx.moveTo(21, -9);
            ctx.quadraticCurveTo(24.5, -5, 24.5, 0);
            ctx.quadraticCurveTo(24.5, 5, 21, 9);
            ctx.lineTo(-19, 12);
            ctx.quadraticCurveTo(-22, 6, -22, 0);
            ctx.quadraticCurveTo(-22, -6, -19, -12);
            ctx.closePath(); ctx.fill();
            ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.stroke();
            ctx.fillStyle = '#141c24';
            ctx.beginPath(); ctx.ellipse(-2, 0, 11, 8.2, 0, 0, Math.PI * 2); ctx.fill();
            drawGlass(2, -7.5, 6, 15, 3);
            ctx.fillStyle = '#1c1c1c'; ctx.fillRect(-24.5, -11.5, 3.5, 23);
            ctx.fillStyle = '#111'; ctx.fillRect(22.5, -5.5, 2, 11);
            ctx.fillStyle = '#fffde0'; ctx.fillRect(20.5, -9, 2, 2); ctx.fillRect(20.5, 7, 2, 2);
            ctx.fillStyle = '#ff2222'; ctx.fillRect(-21.5, -9.5, 2, 3.5); ctx.fillRect(-21.5, 6, 2, 3.5);
            break;
        }
        case 'audi_r8_v10': {
            drawWheels(16, -15, 14.2, 8.2, 5.6);
            ctx.fillStyle = bodyColor;
            ctx.beginPath();
            ctx.moveTo(19, -11); ctx.lineTo(25, -7); ctx.lineTo(25, 7); ctx.lineTo(19, 11);
            ctx.lineTo(-22, 12.5); ctx.lineTo(-23, 8); ctx.lineTo(-23, -8); ctx.lineTo(-22, -12.5);
            ctx.closePath(); ctx.fill();
            ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.stroke();
            ctx.fillStyle = '#151515';
            ctx.fillRect(-10, -12.8, 13, 2.8); ctx.fillRect(-10, 10, 13, 2.8);
            drawGlass(-1, -7.2, 9, 14.4, 2);
            ctx.fillStyle = '#12181e'; ctx.fillRect(-5, -7, 4, 14);
            ctx.fillStyle = '#111'; ctx.fillRect(23.5, -6.5, 2, 13);
            ctx.fillStyle = '#1a1a1a'; ctx.fillRect(24, -10, 2, 20);
            ctx.fillStyle = '#181818'; ctx.fillRect(-21, -8.5, 8, 17);
            ctx.strokeStyle = '#444'; ctx.lineWidth = 0.7;
            for (let rx = -19.5; rx <= -14; rx += 2.5) {
                ctx.beginPath(); ctx.moveTo(rx, -8); ctx.lineTo(rx, 8); ctx.stroke();
            }
            ctx.fillStyle = '#181818'; ctx.fillRect(-24.5, -11, 3, 22);
            ctx.fillStyle = '#fffde0'; ctx.fillRect(20, -10.5, 2.5, 2); ctx.fillRect(20, 8.5, 2.5, 2);
            break;
        }
        case 'audi_rs6_avant': {
            drawWheels(16, -15, 13.6, 8.2, 5.4);
            ctx.fillStyle = bodyColor;
            ctx.beginPath();
            ctx.moveTo(21, -11.5); ctx.lineTo(26, -8); ctx.lineTo(26, 8); ctx.lineTo(21, 11.5);
            ctx.lineTo(-25, 12.5); ctx.lineTo(-26, 8); ctx.lineTo(-26, -8); ctx.lineTo(-25, -12.5);
            ctx.closePath(); ctx.fill();
            ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.stroke();
            ctx.fillStyle = '#888'; ctx.fillRect(-23, -9, 28, 1.4); ctx.fillRect(-23, 7.6, 28, 1.4);
            ctx.fillStyle = '#121b22'; ctx.fillRect(-23, -7.8, 29, 15.6);
            drawGlass(6, -7.8, 8, 15.6, 1.5);
            ctx.fillStyle = bodyColor; ctx.fillRect(-4, -7.8, 2.5, 15.6);
            ctx.fillStyle = '#1a1a1a'; ctx.fillRect(-27.5, -11, 2.5, 22);
            ctx.fillStyle = '#111'; ctx.fillRect(24.5, -6.5, 2, 13);
            ctx.fillStyle = '#fffde0'; ctx.fillRect(22, -10, 2.5, 2); ctx.fillRect(22, 8, 2.5, 2);
            ctx.fillStyle = '#ff2222'; ctx.fillRect(-25, -10.5, 2, 21);
            break;
        }
        case 'ford_mustang_boss_429': {
            drawWheels(16, -15, 13.2, 8, 5.5);
            ctx.fillStyle = bodyColor;
            ctx.beginPath();
            ctx.moveTo(23, -11.5); ctx.lineTo(26.5, -8); ctx.lineTo(26.5, 8); ctx.lineTo(23, 11.5);
            ctx.lineTo(-24, 12.5); ctx.lineTo(-25, 8); ctx.lineTo(-25, -8); ctx.lineTo(-24, -12.5);
            ctx.closePath(); ctx.fill();
            ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.stroke();
            ctx.fillStyle = '#111';
            ctx.fillRect(-24.5, -4.2, 50, 3); ctx.fillRect(-24.5, 1.2, 50, 3);
            ctx.fillStyle = '#181818';
            ctx.beginPath(); ctx.roundRect(9, -4, 9, 8, 1.5); ctx.fill();
            ctx.fillStyle = '#333'; ctx.fillRect(10, -3, 7, 2);
            ctx.fillStyle = '#141c22';
            ctx.beginPath(); ctx.moveTo(2, -8); ctx.lineTo(-16, -5.5); ctx.lineTo(-16, 5.5); ctx.lineTo(2, 8); ctx.closePath(); ctx.fill();
            drawGlass(2, -8, 4, 16, 1);
            ctx.fillStyle = '#181818'; ctx.fillRect(-26.5, -11.5, 3, 23);
            ctx.fillStyle = '#111'; ctx.fillRect(25.5, -6.5, 1.8, 13);
            ctx.fillStyle = '#fffde0';
            ctx.beginPath(); ctx.arc(24.5, -9, 2, 0, Math.PI * 2); ctx.arc(24.5, 9, 2, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#ff2222'; ctx.fillRect(-23.5, -9.5, 2, 3.5); ctx.fillRect(-23.5, 6, 2, 3.5);
            break;
        }
        case 'ford_sierra_rs500': {
            drawWheels(15, -14, 12.8, 7.8, 5);
            ctx.fillStyle = bodyColor;
            ctx.beginPath(); ctx.roundRect(-23, -11.5, 46, 23, 2); ctx.fill();
            ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.stroke();
            ctx.fillStyle = '#181818';
            ctx.fillRect(-27, -13.5, 4, 27);
            ctx.fillRect(-22.5, -12, 3, 24);
            ctx.fillStyle = '#2a2a2a'; ctx.fillRect(-26.5, -12.5, 2, 25);
            drawGlass(4, -8.5, 9, 17, 1.2);
            ctx.fillStyle = bodyColor; ctx.fillRect(-2, -8.5, 3, 17);
            ctx.fillStyle = '#141c22'; ctx.fillRect(-13, -8, 11, 16);
            drawGlass(-20, -7.5, 7, 15, 1.2);
            ctx.fillStyle = '#181818'; ctx.fillRect(23, -8, 2.5, 16);
            ctx.fillStyle = '#111';
            ctx.fillRect(11, -3.5, 4, 1.5); ctx.fillRect(11, -1, 4, 1.5);
            ctx.fillRect(11, 1, 4, 1.5); ctx.fillRect(11, 3.5, 4, 1.5);
            ctx.fillStyle = '#1d4ed8';
            ctx.fillRect(-22, -11.8, 43, 1.5); ctx.fillRect(-22, 10.3, 43, 1.5);
            ctx.fillStyle = '#fffde0'; ctx.fillRect(21, -10.5, 2.5, 2.2); ctx.fillRect(21, 8.3, 2.5, 2.2);
            break;
        }
        case 'ford_escort_rs_cosworth': {
            drawWheels(14, -14, 12.8, 7.8, 5.2);
            ctx.fillStyle = bodyColor;
            ctx.beginPath(); ctx.roundRect(-19, -11.8, 40, 23.6, 3.5); ctx.fill();
            ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.stroke();
            ctx.fillStyle = '#161616';
            ctx.beginPath();
            ctx.moveTo(-20, -14); ctx.lineTo(-26, -13); ctx.lineTo(-26, 13); ctx.lineTo(-20, 14);
            ctx.closePath(); ctx.fill();
            ctx.fillStyle = '#2c2c2c'; ctx.fillRect(-24.5, -12, 2.2, 24);
            ctx.fillStyle = '#111'; ctx.fillRect(-21, -11, 2.5, 22);
            drawGlass(4, -8.2, 8, 16.4, 2);
            ctx.fillStyle = '#121a20'; ctx.fillRect(-15, -8, 18, 16);
            ctx.fillStyle = bodyColor; ctx.fillRect(-6, -8, 2.5, 16);
            ctx.fillStyle = '#111';
            ctx.fillRect(10, -4.5, 5, 1.8); ctx.fillRect(10, 2.7, 5, 1.8);
            ctx.fillRect(19.5, -9, 2.5, 18);
            ctx.fillStyle = '#fffde0';
            ctx.beginPath(); ctx.arc(20.5, -5.5, 2, 0, Math.PI * 2); ctx.arc(20.5, 5.5, 2, 0, Math.PI * 2); ctx.fill();
            break;
        }
        case 'ford_gt': {
            drawWheels(17, -15, 14.2, 8.2, 5.6);
            ctx.fillStyle = bodyColor;
            ctx.beginPath();
            ctx.moveTo(18, -10); ctx.lineTo(26, -5.5); ctx.lineTo(26, 5.5); ctx.lineTo(18, 10);
            ctx.lineTo(-24, 12.5); ctx.lineTo(-25, 7); ctx.lineTo(-25, -7); ctx.lineTo(-24, -12.5);
            ctx.closePath(); ctx.fill();
            ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.stroke();
            ctx.fillStyle = 'rgba(0,0,0,0.45)';
            ctx.fillRect(-24, -6.5, 16, 4); ctx.fillRect(-24, 2.5, 16, 4);
            ctx.fillStyle = bodyColor;
            ctx.fillRect(-24, -11.5, 16, 4.5); ctx.fillRect(-24, 7, 16, 4.5);
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(-24, -5.5, 15, 1.5); ctx.fillRect(-24, 4, 15, 1.5);
            ctx.fillStyle = '#101820';
            ctx.beginPath(); ctx.ellipse(-1, 0, 9, 6.8, 0, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#111'; ctx.fillRect(25, -6, 1.8, 12);
            ctx.fillStyle = '#fffde0'; ctx.fillRect(22.5, -8, 2, 1.8); ctx.fillRect(22.5, 6.2, 2, 1.8);
            ctx.fillStyle = '#ff2222';
            ctx.beginPath(); ctx.arc(-24.5, -6, 1.8, 0, Math.PI * 2); ctx.arc(-24.5, 6, 1.8, 0, Math.PI * 2); ctx.fill();
            break;
        }
        case 'ford_f150_raptor_r': {
            drawWheels(17, -17, 15.5, 9.5, 6.8);
            ctx.fillStyle = bodyColor;
            ctx.beginPath();
            ctx.moveTo(23, -14.2); ctx.lineTo(27, -10); ctx.lineTo(27, 10); ctx.lineTo(23, 14.2);
            ctx.lineTo(-27, 14.5); ctx.lineTo(-28, 10); ctx.lineTo(-28, -10); ctx.lineTo(-27, -14.5);
            ctx.closePath(); ctx.fill();
            ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.stroke();
            ctx.fillStyle = '#1c2024';
            ctx.beginPath(); ctx.roundRect(-27, -11, 17, 22, 1.5); ctx.fill();
            ctx.strokeStyle = '#444'; ctx.lineWidth = 0.9;
            ctx.strokeRect(-25.5, -9.5, 14, 19);
            for (let bx = -23; bx <= -13; bx += 3.5) {
                ctx.beginPath(); ctx.moveTo(bx, -9); ctx.lineTo(bx, 9); ctx.stroke();
            }
            ctx.fillStyle = bodyColor; ctx.fillRect(-28.5, -12, 2, 24);
            ctx.fillStyle = '#121b22';
            ctx.beginPath(); ctx.roundRect(-9, -10.5, 15, 21, 2); ctx.fill();
            ctx.fillStyle = bodyColor; ctx.fillRect(-3, -10.5, 2.5, 21);
            drawGlass(4, -10, 5, 20, 1.5);
            ctx.fillStyle = '#111';
            ctx.fillRect(10, -4.5, 9, 2); ctx.fillRect(10, 2.5, 9, 2);
            ctx.fillStyle = '#151515'; ctx.fillRect(25.5, -9.5, 2.5, 19);
            ctx.fillStyle = '#ccc';
            ctx.fillRect(26, -6, 1.5, 3); ctx.fillRect(26, -1.5, 1.5, 3); ctx.fillRect(26, 3, 1.5, 3);
            ctx.fillStyle = '#111'; ctx.fillRect(23.5, -11.5, 2, 2.5); ctx.fillRect(23.5, 9, 2, 2.5);
            ctx.fillStyle = '#ff2222'; ctx.fillRect(-28.5, -12.5, 1.8, 4); ctx.fillRect(-28.5, 8.5, 1.8, 4);
            break;
        }
    }

    if (isPlayer && player.health < 75) {
        ctx.fillStyle = 'rgba(0,0,0,0.28)';
        ctx.fillRect(-10, -8, 12, 16);
    }
    if (isPlayer && player.health < 40) {
        ctx.fillStyle = 'rgba(0,0,0,0.45)';
        ctx.fillRect(2, -6, 10, 12);
    }

    ctx.restore();
}

// ============================================================
// === ЭКРАНЫ МЕНЮ ===
// ============================================================
let menuAnimTime = 0;

function drawMainMenu() {
    uiRects = [];
    menuAnimTime += 0.016;

    const grad = ctx.createLinearGradient(0, 0, 0, HEIGHT);
    grad.addColorStop(0, '#090d14');
    grad.addColorStop(0.6, '#111927');
    grad.addColorStop(1, '#0b1018');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    ctx.save();
    ctx.strokeStyle = 'rgba(88, 166, 255, 0.08)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 12; i++) {
        const y = ((i * 70 + menuAnimTime * 120) % (HEIGHT + 100)) - 50;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(WIDTH, y - 90);
        ctx.stroke();
    }
    ctx.restore();

    const demoCars = [
        { car: CAR_MODELS[1], x: (menuAnimTime * 220) % (WIDTH + 200) - 100, y: 440, angle: -0.12 },
        { car: CAR_MODELS[12], x: WIDTH - ((menuAnimTime * 170) % (WIDTH + 200) - 100), y: 510, angle: Math.PI + 0.12 },
        { car: CAR_MODELS[18], x: (menuAnimTime * 260 + 300) % (WIDTH + 200) - 100, y: 560, angle: -0.1 }
    ];
    demoCars.forEach(dc => {
        drawCar(dc.x, dc.y, dc.angle, dc.car.color, false, 1.35, dc.car);
    });

    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 68px Arial';
    ctx.fillText('RACING 2D', WIDTH / 2, 145);

    ctx.fillStyle = '#58a6ff';
    ctx.font = 'bold 20px Arial';
    ctx.fillText('ГОНОЧНЫЙ СИМУЛЯТОР • 5 МАРОК • 25 МАШИН • 5 ТРАСС', WIDTH / 2, 180);

    ctx.strokeStyle = 'rgba(88, 166, 255, 0.4)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(230, 200);
    ctx.lineTo(WIDTH - 230, 200);
    ctx.stroke();

    const items = ['СТАРТ ИГРЫ', 'НАСТРОЙКИ', 'ВЫХОД'];
    const btnW = 340;
    const btnH = 56;
    const startY = 245;
    const gap = 22;

    items.forEach((label, idx) => {
        const x = (WIDTH - btnW) / 2;
        const y = startY + idx * (btnH + gap);
        const active = idx === mainMenuIdx;
        uiRects.push({ type: 'menu', index: idx, x, y, w: btnW, h: btnH });

        ctx.fillStyle = active ? '#1f6feb' : 'rgba(33, 38, 45, 0.92)';
        ctx.strokeStyle = active ? '#79c0ff' : '#30363d';
        ctx.lineWidth = active ? 2.5 : 1.5;
        ctx.beginPath();
        ctx.roundRect(x, y, btnW, btnH, 10);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = active ? '#ffffff' : '#c9d1d9';
        ctx.font = active ? 'bold 22px Arial' : '20px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(label, WIDTH / 2, y + 37);
    });

    ctx.fillStyle = '#8b949e';
    ctx.font = '14px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('↑↓ — выбор  •  ENTER — подтвердить  •  ESC — назад', WIDTH / 2, HEIGHT - 20);
}

function drawSettings() {
    uiRects = [];

    const grad = ctx.createLinearGradient(0, 0, 0, HEIGHT);
    grad.addColorStop(0, '#090d14');
    grad.addColorStop(1, '#0b1018');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 48px Arial';
    ctx.fillText('НАСТРОЙКИ', WIDTH / 2, 100);

    ctx.fillStyle = '#8b949e';
    ctx.font = '14px Arial';
    ctx.fillText('↑↓ — выбор  •  ←→ — изменение  •  ESC — назад', WIDTH / 2, 135);

    const items = [
        { label: 'Звук', value: settings.sound ? 'ВКЛ' : 'ВЫКЛ' },
        { label: 'Тряска экрана', value: settings.screenShake ? 'ВКЛ' : 'ВЫКЛ' },
        { label: 'Круги', value: `${settings.laps}` },
        { label: 'Скорость ИИ', value: `${settings.aiSpeed.toFixed(2)}x` },
        { label: 'Сбросить настройки', value: '' },
        { label: '← Назад', value: '' }
    ];

    const rowW = 620;
    const rowH = 56;
    const gap = 14;
    const startY = 180;
    const startX = (WIDTH - rowW) / 2;

    items.forEach((item, idx) => {
        const y = startY + idx * (rowH + gap);
        const active = idx === settingsIdx;

        if (idx === 4) {
            uiRects.push({ type: 'reset', x: startX, y, w: rowW, h: rowH });
        } else if (idx === 5) {
            uiRects.push({ type: 'back', x: startX, y, w: rowW, h: rowH });
        } else {
            // Зона стрелки "назад"
            uiRects.push({ type: 'setting', index: idx, dir: -1, x: startX + rowW - 155, y: y + 8, w: 34, h: rowH - 16 });
            // Зона стрелки "вперёд"
            uiRects.push({ type: 'setting', index: idx, dir: 1, x: startX + rowW - 42, y: y + 8, w: 34, h: rowH - 16 });
            // Вся строка как fallback (вперёд)
            uiRects.push({ type: 'setting', index: idx, dir: 1, x: startX, y, w: rowW, h: rowH });
        }

        ctx.fillStyle = active ? 'rgba(31, 111, 235, 0.25)' : 'rgba(33, 38, 45, 0.9)';
        ctx.strokeStyle = active ? '#79c0ff' : '#30363d';
        ctx.lineWidth = active ? 2.5 : 1.5;
        ctx.beginPath();
        ctx.roundRect(startX, y, rowW, rowH, 10);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = active ? '#ffffff' : '#c9d1d9';
        ctx.font = active ? 'bold 20px Arial' : '18px Arial';
        ctx.textAlign = 'left';
        ctx.fillText(item.label, startX + 30, y + 36);

        if (idx < 4 && item.value) {
            ctx.textAlign = 'right';
            ctx.fillStyle = '#58a6ff';
            ctx.font = 'bold 18px Arial';
            ctx.fillText(item.value, startX + rowW - 95, y + 36);

            ctx.fillStyle = active ? '#79c0ff' : '#484f58';
            ctx.font = 'bold 22px Arial';
            ctx.fillText('◀', startX + rowW - 140, y + 37);
            ctx.fillText('▶', startX + rowW - 26, y + 37);
        }
    });
}

function drawExit() {
    uiRects = [];
    ctx.fillStyle = '#0a0e17';
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 40px Arial';
    ctx.fillText('ВЫХОД ИЗ ИГРЫ', WIDTH / 2, HEIGHT / 2 - 50);

    ctx.fillStyle = '#8b949e';
    ctx.font = '18px Arial';
    ctx.fillText('Браузер не разрешил закрыть вкладку автоматически', WIDTH / 2, HEIGHT / 2);
    ctx.fillText('Закройте её вручную или нажмите ENTER', WIDTH / 2, HEIGHT / 2 + 32);

    ctx.fillStyle = '#58a6ff';
    ctx.font = '16px Arial';
    ctx.fillText('ENTER / SPACE / ESC — вернуться в меню', WIDTH / 2, HEIGHT / 2 + 90);
}

function drawCarSelect() {
    uiRects = [];

    const grad = ctx.createLinearGradient(0, 0, 0, HEIGHT);
    grad.addColorStop(0, '#090d14');
    grad.addColorStop(1, '#0b1018');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 38px Arial';
    ctx.fillText('ВЫБОР МАШИНЫ', WIDTH / 2, 55);

    const tabW = 180;
    const tabH = 48;
    const tabGap = 15;
    const totalTabW = BRANDS.length * tabW + (BRANDS.length - 1) * tabGap;
    const tabStartX = (WIDTH - totalTabW) / 2;
    const tabY = 78;

    BRANDS.forEach((brand, idx) => {
        const x = tabStartX + idx * (tabW + tabGap);
        const active = idx === selectedBrandIdx;
        uiRects.push({ type: 'brand', index: idx, x, y: tabY, w: tabW, h: tabH });

        ctx.fillStyle = active ? '#1f6feb' : 'rgba(33, 38, 45, 0.92)';
        ctx.strokeStyle = active ? '#79c0ff' : '#30363d';
        ctx.lineWidth = active ? 2 : 1.5;
        ctx.beginPath();
        ctx.roundRect(x, tabY, tabW, tabH, 8);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = active ? '#ffffff' : '#c9d1d9';
        ctx.font = active ? 'bold 16px Arial' : '15px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(brand, x + tabW / 2, tabY + 30);
    });

    const brandCars = getBrandCars(BRANDS[selectedBrandIdx]);
    const listX = 40;
    const listY = 150;
    const itemW = 320;
    const itemH = 68;
    const itemGap = 8;

    brandCars.forEach((car, idx) => {
        const y = listY + idx * (itemH + itemGap);
        const active = idx === selectedModelIdx;
        uiRects.push({ type: 'model', index: idx, x: listX, y, w: itemW, h: itemH });

        ctx.fillStyle = active ? 'rgba(31, 111, 235, 0.25)' : 'rgba(33, 38, 45, 0.9)';
        ctx.strokeStyle = active ? '#79c0ff' : '#30363d';
        ctx.lineWidth = active ? 2.5 : 1.5;
        ctx.beginPath();
        ctx.roundRect(listX, y, itemW, itemH, 8);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = car.color;
        ctx.beginPath();
        ctx.arc(listX + 35, y + itemH / 2, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.3)';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.textAlign = 'left';
        ctx.fillStyle = active ? '#ffffff' : '#c9d1d9';
        ctx.font = active ? 'bold 16px Arial' : '15px Arial';
        ctx.fillText(car.model, listX + 62, y + 28);

        ctx.fillStyle = '#8b949e';
        ctx.font = '12px Arial';
        ctx.fillText(`${car.year} • ${car.carClass}`, listX + 62, y + 48);
    });

    const prevX = 400;
    const prevY = 150;
    const prevW = WIDTH - prevX - 40;
    const prevH = 420;

    ctx.fillStyle = 'rgba(33, 38, 45, 0.92)';
    ctx.strokeStyle = '#30363d';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(prevX, prevY, prevW, prevH, 12);
    ctx.fill();
    ctx.stroke();

    const selectedCar = getSelectedCar();
    const previewCX = prevX + prevW / 2;
    const previewCY = prevY + 130;
    drawCar(previewCX, previewCY, 0, selectedCar.color, false, 2.2, selectedCar);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 24px Arial';
    ctx.fillText(`${selectedCar.brand} ${selectedCar.model}`, prevX + prevW / 2, prevY + 215);

    ctx.fillStyle = '#8b949e';
    ctx.font = '14px Arial';
    ctx.fillText(`${selectedCar.year} • ${selectedCar.carClass}`, prevX + prevW / 2, prevY + 240);

    const stats = [
        ['Мощность', `${selectedCar.power} л.с.`],
        ['Масса', `${selectedCar.weight} кг`],
        ['Макс. скорость', `${selectedCar.topSpeed} км/ч`],
        ['0-100 км/ч', `${selectedCar.accel} с`],
        ['Привод', selectedCar.drive],
        ['Рейтинг', getCarRating(selectedCar)]
    ];

    let statY = prevY + 275;
    stats.forEach(([label, val]) => {
        ctx.textAlign = 'left';
        ctx.fillStyle = '#8b949e';
        ctx.font = '14px Arial';
        ctx.fillText(label, prevX + 30, statY);

        ctx.textAlign = 'right';
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 14px Arial';
        ctx.fillText(val, prevX + prevW - 30, statY);

        statY += 22;
    });

    const btnW = 220;
    const btnH = 52;
    const btnY = HEIGHT - 70;
    const startX = (WIDTH - btnW * 2 - 20) / 2;

    uiRects.push({ type: 'start', x: startX, y: btnY, w: btnW, h: btnH });

    ctx.fillStyle = '#1f6feb';
    ctx.strokeStyle = '#79c0ff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(startX, btnY, btnW, btnH, 10);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 20px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('ДАЛЕЕ →', startX + btnW / 2, btnY + 33);

    const backX = startX + btnW + 20;
    uiRects.push({ type: 'back', x: backX, y: btnY, w: btnW, h: btnH });

    ctx.fillStyle = 'rgba(33, 38, 45, 0.92)';
    ctx.strokeStyle = '#30363d';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(backX, btnY, btnW, btnH, 10);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#c9d1d9';
    ctx.font = '18px Arial';
    ctx.fillText('← НАЗАД', backX + btnW / 2, btnY + 33);
}

function drawTrackSelect() {
    uiRects = [];

    const grad = ctx.createLinearGradient(0, 0, 0, HEIGHT);
    grad.addColorStop(0, '#090d14');
    grad.addColorStop(1, '#0b1018');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 42px Arial';
    ctx.fillText('ВЫБОР ТРАССЫ', WIDTH / 2, 55);

    ctx.fillStyle = '#58a6ff';
    ctx.font = '14px Arial';
    ctx.fillText('← → — выбор  •  ENTER — старт  •  ESC — назад', WIDTH / 2, 85);

    const cardW = 232;
    const cardH = 400;
    const gap = 16;
    const totalW = TRACKS.length * cardW + (TRACKS.length - 1) * gap;
    const startX = (WIDTH - totalW) / 2;
    const startY = 110;

    TRACKS.forEach((track, idx) => {
        const x = startX + idx * (cardW + gap);
        const y = startY;
        const active = idx === trackSelectIdx;

        uiRects.push({ type: 'track', index: idx, x, y, w: cardW, h: cardH });

        ctx.fillStyle = active ? 'rgba(31, 111, 235, 0.25)' : 'rgba(33, 38, 45, 0.9)';
        ctx.strokeStyle = active ? '#79c0ff' : '#30363d';
        ctx.lineWidth = active ? 3 : 1.5;
        ctx.beginPath();
        ctx.roundRect(x, y, cardW, cardH, 12);
        ctx.fill();
        ctx.stroke();

        // Превью трассы
        const pvX = x + 16;
        const pvY = y + 14;
        const pvW = cardW - 32;
        const pvH = 160;

        ctx.fillStyle = track.groundA;
        ctx.beginPath();
        ctx.roundRect(pvX, pvY, pvW, pvH, 8);
        ctx.fill();

        ctx.save();
        ctx.beginPath();
        ctx.roundRect(pvX, pvY, pvW, pvH, 8);
        ctx.clip();

        // Мини-трасса
        const mCX1 = pvX + pvW * 0.24;
        const mCX2 = pvX + pvW * 0.76;
        const mCY = pvY + pvH / 2;
        const mR = pvH * 0.34;
        const mRoad = 9;

        ctx.strokeStyle = track.roadEdge;
        ctx.lineWidth = mRoad * 2 + 4;
        ctx.beginPath();
        ctx.moveTo(mCX1, mCY - mR);
        ctx.lineTo(mCX2, mCY - mR);
        ctx.arc(mCX2, mCY, mR, -Math.PI / 2, Math.PI / 2, false);
        ctx.lineTo(mCX1, mCY + mR);
        ctx.arc(mCX1, mCY, mR, Math.PI / 2, Math.PI * 1.5, false);
        ctx.closePath();
        ctx.stroke();

        ctx.strokeStyle = track.roadSurface;
        ctx.lineWidth = mRoad * 2;
        ctx.stroke();

        // Центральный водоём/лава
        ctx.fillStyle = track.sandColor;
        ctx.beginPath();
        ctx.ellipse(pvX + pvW / 2, pvY + pvH / 2, 32, 16, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = track.waterColor;
        ctx.beginPath();
        ctx.ellipse(pvX + pvW / 2, pvY + pvH / 2, 26, 12, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();

        // Название
        ctx.textAlign = 'center';
        ctx.fillStyle = active ? '#ffffff' : '#c9d1d9';
        ctx.font = active ? 'bold 16px Arial' : '15px Arial';
        ctx.fillText(track.name, x + cardW / 2, y + 200);

        // Описание с переносом
        ctx.fillStyle = '#8b949e';
        ctx.font = '12px Arial';
        const words = track.desc.split(' ');
        let line = '';
        let lineY = y + 224;
        words.forEach(word => {
            const test = line + word + ' ';
            if (ctx.measureText(test).width > cardW - 30) {
                ctx.fillText(line.trim(), x + cardW / 2, lineY);
                line = word + ' ';
                lineY += 16;
            } else {
                line = test;
            }
        });
        ctx.fillText(line.trim(), x + cardW / 2, lineY);

        // Длина
        const len = 2 * (track.cx2 - track.cx1) + 2 * Math.PI * track.r;
        ctx.fillStyle = '#58a6ff';
        ctx.font = '12px Arial';
        ctx.fillText(`Длина: ${Math.round(len)} м`, x + cardW / 2, y + 295);
        ctx.fillText(`Ширина: ${track.halfRoad * 2} м`, x + cardW / 2, y + 313);

        // Опасность/скорость
        const speedRating = track.halfRoad >= 65 ? '★★★' : track.halfRoad >= 58 ? '★★' : '★';
        ctx.fillStyle = '#ffaa33';
        ctx.fillText(`Скоростная: ${speedRating}`, x + cardW / 2, y + 340);

        if (active) {
            ctx.fillStyle = '#79c0ff';
            ctx.font = 'bold 14px Arial';
            ctx.fillText('▶ ВЫБРАНО', x + cardW / 2, y + 375);
        }
    });

    const backW = 200;
    const backH = 42;
    const backX = (WIDTH - backW) / 2;
    const backY = HEIGHT - 58;
    uiRects.push({ type: 'back', x: backX, y: backY, w: backW, h: backH });

    ctx.fillStyle = 'rgba(33, 38, 45, 0.92)';
    ctx.strokeStyle = '#30363d';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(backX, backY, backW, backH, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#c9d1d9';
    ctx.font = '16px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('← НАЗАД', WIDTH / 2, backY + 27);
}

function drawPauseOverlay() {
    uiRects = [];

    ctx.fillStyle = 'rgba(0, 0, 0, 0.72)';
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 56px Arial';
    ctx.fillText('ПАУЗА', WIDTH / 2, 180);

    const items = ['ПРОДОЛЖИТЬ', 'НАЧАТЬ ЗАНОВО', 'ВЫБОР МАШИНЫ', 'В ГЛАВНОЕ МЕНЮ'];
    const btnW = 380;
    const btnH = 60;
    const startY = 240;
    const gap = 18;

    items.forEach((label, idx) => {
        const x = (WIDTH - btnW) / 2;
        const y = startY + idx * (btnH + gap);
        const active = idx === pauseMenuIdx;
        uiRects.push({ type: 'pause', index: idx, x, y, w: btnW, h: btnH });

        ctx.fillStyle = active ? '#1f6feb' : 'rgba(33, 38, 45, 0.92)';
        ctx.strokeStyle = active ? '#79c0ff' : '#30363d';
        ctx.lineWidth = active ? 2.5 : 1.5;
        ctx.beginPath();
        ctx.roundRect(x, y, btnW, btnH, 10);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = active ? '#ffffff' : '#c9d1d9';
        ctx.font = active ? 'bold 22px Arial' : '20px Arial';
        ctx.fillText(label, WIDTH / 2, y + 39);
    });

    ctx.fillStyle = '#8b949e';
    ctx.font = '14px Arial';
    ctx.fillText('ESC / P — продолжить', WIDTH / 2, HEIGHT - 30);
}

// ============================================================
// === HUD ГОНКИ ===
// ============================================================
function drawRaceHUD() {
    // Инфо слева сверху
    ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
    ctx.beginPath();
    ctx.roundRect(15, 15, 250, 95, 8);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 18px Arial';
    ctx.textAlign = 'left';
    ctx.fillText(`КРУГ ${Math.min(player.laps + 1, TOTAL_LAPS)}/${TOTAL_LAPS}`, 28, 45);
    ctx.font = '15px Arial';
    ctx.fillStyle = '#c9d1d9';
    ctx.fillText(`ВРЕМЯ: ${raceTime.toFixed(1)} с`, 28, 70);
    if (player.bestLap !== null) {
        ctx.fillStyle = '#ffdd44';
        ctx.fillText(`ЛУЧШИЙ: ${player.bestLap.toFixed(1)} с`, 28, 94);
    }

    // Очки справа сверху
    ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
    ctx.beginPath();
    ctx.roundRect(WIDTH - 230, 15, 215, 95, 8);
    ctx.fill();

    ctx.fillStyle = '#ffdd44';
    ctx.font = 'bold 22px Arial';
    ctx.textAlign = 'right';
    ctx.fillText(`${player.score}`, WIDTH - 30, 48);
    ctx.fillStyle = '#8b949e';
    ctx.font = '12px Arial';
    ctx.fillText('ОЧКОВ', WIDTH - 30, 64);

    const standings = getStandings();
    const myPos = standings.findIndex(s => s.isPlayer) + 1;
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 16px Arial';
    ctx.fillText(`ПОЗИЦИЯ: ${myPos}/${standings.length}`, WIDTH - 30, 92);

    // Здоровье / нитро слева снизу
    ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
    ctx.beginPath();
    ctx.roundRect(15, HEIGHT - 100, 290, 85, 8);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.font = '12px Arial';
    ctx.textAlign = 'left';
    ctx.fillText('ЗДОРОВЬЕ', 28, HEIGHT - 78);

    ctx.fillStyle = '#222';
    ctx.fillRect(28, HEIGHT - 72, 250, 14);
    const hpColor = player.health > 60 ? '#44dd66' : player.health > 30 ? '#ffaa33' : '#ff3333';
    ctx.fillStyle = hpColor;
    ctx.fillRect(28, HEIGHT - 72, 250 * (player.health / 100), 14);

    ctx.fillStyle = '#ffffff';
    ctx.font = '12px Arial';
    ctx.fillText('НИТРО', 28, HEIGHT - 42);

    ctx.fillStyle = '#222';
    ctx.fillRect(28, HEIGHT - 36, 250, 12);
    ctx.fillStyle = player.nitroActive ? '#00ffff' : '#0088ff';
    ctx.fillRect(28, HEIGHT - 36, 250 * (player.nitro / 100), 12);

    if (player.shieldTimer > 0) {
        ctx.fillStyle = '#00ffff';
        ctx.font = 'bold 14px Arial';
        ctx.textAlign = 'left';
        ctx.fillText(`ЩИТ: ${Math.ceil(player.shieldTimer / 60)}с`, 28, HEIGHT - 15);
    }

    // Отсчёт
    if (raceState === 'COUNTDOWN' && countdown > 0) {
        const displaySec = Math.min(3, Math.ceil(countdown));
        if (displaySec >= 1) {
            const frac = countdown - Math.floor(countdown);
            const scale = 1 + (1 - frac) * 0.3;
            ctx.save();
            ctx.translate(WIDTH / 2, HEIGHT / 2);
            ctx.scale(scale, scale);
            ctx.fillStyle = '#ffffff';
            ctx.strokeStyle = '#000000';
            ctx.lineWidth = 8;
            ctx.font = 'bold 140px Arial';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.strokeText(displaySec, 0, 0);
            ctx.fillText(displaySec, 0, 0);
            ctx.restore();
            ctx.textBaseline = 'alphabetic';
        }
    }

    // Надпись "GO!"
    if (raceState === 'RACING' && raceTime < 1.2) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, 1 - raceTime / 1.2);
        ctx.fillStyle = '#44ff77';
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 6;
        ctx.font = 'bold 120px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.strokeText('GO!', WIDTH / 2, HEIGHT / 2);
        ctx.fillText('GO!', WIDTH / 2, HEIGHT / 2);
        ctx.restore();
        ctx.textBaseline = 'alphabetic';
    }

    // Надпись "ФИНИШ"
    if (raceState === 'FINISHED') {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
        ctx.fillRect(0, 0, WIDTH, HEIGHT);

        ctx.textAlign = 'center';
        ctx.fillStyle = '#ffdd44';
        ctx.font = 'bold 72px Arial';
        ctx.fillText('ФИНИШ!', WIDTH / 2, HEIGHT / 2 - 60);

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 28px Arial';
        const timeStr = finishTime !== null ? `${finishTime.toFixed(2)} с` : '—';
        ctx.fillText(`Время: ${timeStr}`, WIDTH / 2, HEIGHT / 2);

        const standings = getStandings();
        const myPos = standings.findIndex(s => s.isPlayer) + 1;
        ctx.font = 'bold 24px Arial';
        ctx.fillStyle = myPos === 1 ? '#ffdd44' : myPos <= 3 ? '#c9d1d9' : '#8b949e';
        ctx.fillText(`Место: ${myPos} из ${standings.length}`, WIDTH / 2, HEIGHT / 2 + 50);

        ctx.fillStyle = '#58a6ff';
        ctx.font = '18px Arial';
        ctx.fillText(`Очки: ${player.score}`, WIDTH / 2, HEIGHT / 2 + 95);
        ctx.fillStyle = '#8b949e';
        ctx.font = '16px Arial';
        ctx.fillText('R — заново  •  ESC — пауза', WIDTH / 2, HEIGHT / 2 + 140);
    }

    // Миникарта
    drawMinimap();

    // Красная вспышка от урона
    if (damageFlash > 0) {
        ctx.fillStyle = `rgba(255, 0, 0, ${damageFlash / 25 * 0.4})`;
        ctx.fillRect(0, 0, WIDTH, HEIGHT);
    }
}

function drawMinimap() {
    const mmW = 200;
    const mmH = 155;
    const mmX = WIDTH - mmW - 15;
    const mmY = HEIGHT - mmH - 15;

    ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
    ctx.beginPath();
    ctx.roundRect(mmX, mmY, mmW, mmH, 8);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.15)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Масштаб под текущую трассу
    const scale = Math.min((mmW - 20) / WORLD_W, (mmH - 20) / WORLD_H);
    const offsetX = mmX + (mmW - WORLD_W * scale) / 2;
    const offsetY = mmY + (mmH - WORLD_H * scale) / 2;

    const mCX1 = offsetX + CX1 * scale;
    const mCX2 = offsetX + CX2 * scale;
    const mCY = offsetY + CY * scale;
    const mR = R * scale;
    const roadW = Math.max(4, HALF_ROAD * 2 * scale);

    ctx.strokeStyle = getTrack().roadSurface;
    ctx.lineWidth = roadW;
    ctx.beginPath();
    ctx.moveTo(mCX1, mCY - mR);
    ctx.lineTo(mCX2, mCY - mR);
    ctx.arc(mCX2, mCY, mR, -Math.PI / 2, Math.PI / 2, false);
    ctx.lineTo(mCX1, mCY + mR);
    ctx.arc(mCX1, mCY, mR, Math.PI / 2, Math.PI * 1.5, false);
    ctx.closePath();
    ctx.stroke();

    // AI
    aiCars.forEach(car => {
        if (car.wrecked) return;
        const p = pointAt(car.s, car.offset);
        const px = offsetX + p.x * scale;
        const py = offsetY + p.y * scale;
        ctx.fillStyle = car.color;
        ctx.beginPath();
        ctx.arc(px, py, 3, 0, Math.PI * 2);
        ctx.fill();
    });

    // Игрок
    const px = offsetX + player.x * scale;
    const py = offsetY + player.y * scale;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(px, py, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#00a2ff';
    ctx.lineWidth = 2;
    ctx.stroke();
}

// ============================================================
// === ОСНОВНАЯ ОТРИСОВКА ===
// ============================================================
function drawRace() {
    const camX = player.x - WIDTH / 2;
    const camY = player.y - HEIGHT / 2;

    let shakeX = 0, shakeY = 0;
    if (screenShakeTime > 0) {
        shakeX = (Math.random() - 0.5) * screenShakePower;
        shakeY = (Math.random() - 0.5) * screenShakePower;
    }

    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    ctx.save();
    ctx.translate(-camX + shakeX, -camY + shakeY);

    // Мир
    ctx.drawImage(worldCanvas, 0, 0);

    // Пикапы
    drawPickups();

    // AI-машины
    aiCars.forEach(car => {
        if (car.wrecked) return;
        const p = pointAt(car.s, car.offset);
        drawCar(p.x, p.y, p.angle, car.color, false, 1, car.model);
    });

    // Игрок
    if (!player.dead) {
        const blink = player.invulnerable > 0 && Math.floor(player.invulnerable / 5) % 2 === 0;
        if (!blink) {
            drawCar(player.x, player.y, player.angle, player.color, true, 1, player.car);
        }

        // Щит
        if (player.shieldTimer > 0) {
            const a = 0.5 + 0.3 * Math.sin(performance.now() / 120);
            ctx.strokeStyle = `rgba(0, 255, 255, ${a})`;
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(player.x, player.y, 30, 0, Math.PI * 2);
            ctx.stroke();
        }
    }

    // Частицы
    drawParticles();

    // Всплывающий текст
    drawFloatTexts();

    ctx.restore();

    // HUD
    drawRaceHUD();
}

function draw() {
    if (gameScreen === 'MAIN_MENU') {
        drawMainMenu();
    } else if (gameScreen === 'SETTINGS') {
        drawSettings();
    } else if (gameScreen === 'EXIT') {
        drawExit();
    } else if (gameScreen === 'CAR_SELECT') {
        drawCarSelect();
    } else if (gameScreen === 'TRACK_SELECT') {
        drawTrackSelect();
    } else if (gameScreen === 'RACE') {
        drawRace();
    } else if (gameScreen === 'PAUSE') {
        drawRace();
        drawPauseOverlay();
    }
}

// === ИГРОВОЙ ЦИКЛ ===
let lastTime = performance.now();

function gameLoop(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    update(dt);
    draw();

    requestAnimationFrame(gameLoop);
}

requestAnimationFrame(gameLoop);