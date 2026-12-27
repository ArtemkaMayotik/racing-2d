const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const WIDTH = canvas.width;
const HEIGHT = canvas.height;

// === БОЛЬШОЙ МИР И ТРАССА ===
const WORLD_W = 2300;
const WORLD_H = 1600;
const CX1 = 580;
const CX2 = 1720;
const CY = 800;
const R = 440;
const HALF_ROAD = 62;

const STRAIGHT = CX2 - CX1;
const ARC = Math.PI * R;
const TOTAL_LEN = 2 * STRAIGHT + 2 * ARC;

const KMH = 45;
const EXPLODE_KMH = 200;

// === ПАРАМЕТРЫ ГОНКИ ===
const TOTAL_LAPS = 3;
const CAR_COUNT = 8;
let raceState = 'COUNTDOWN'; // COUNTDOWN | RACING | FINISHED
let countdown = 3.2;
let raceTime = 0;
let finishTime = null;

// Экран: 'CAR_SELECT' | 'RACE'
let gameScreen = 'CAR_SELECT';

// === РЕЕСТР МАШИН (25 моделей, 5 марок × 5) ===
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
worldCanvas.width = WORLD_W;
worldCanvas.height = WORLD_H;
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
    wctx.fillStyle = '#5aa647';
    wctx.fillRect(0, 0, WORLD_W, WORLD_H);
    wctx.fillStyle = '#51993f';
    for (let x = 0; x < WORLD_W; x += 90) {
        wctx.fillRect(x, 0, 45, WORLD_H);
    }

    const lakeX = (CX1 + CX2) / 2;
    const lakeY = CY;
    wctx.fillStyle = '#b08a5a';
    wctx.beginPath();
    wctx.ellipse(lakeX, lakeY, 270, 130, 0, 0, Math.PI * 2);
    wctx.fill();

    wctx.fillStyle = '#3b93cf';
    wctx.beginPath();
    wctx.ellipse(lakeX, lakeY, 240, 105, 0, 0, Math.PI * 2);
    wctx.fill();

    wctx.strokeStyle = 'rgba(255,255,255,0.25)';
    wctx.lineWidth = 3;
    for (let i = 0; i < 5; i++) {
        wctx.beginPath();
        wctx.ellipse(lakeX, lakeY, 60 + i * 42, 22 + i * 17, 0, 0.2, 2.4);
        wctx.stroke();
    }

    function drawTree(tx, ty, r) {
        wctx.fillStyle = 'rgba(0,0,0,0.22)';
        wctx.beginPath();
        wctx.arc(tx + 7, ty + 8, r, 0, Math.PI * 2);
        wctx.fill();

        wctx.fillStyle = '#2c6e27';
        wctx.beginPath();
        wctx.arc(tx, ty, r, 0, Math.PI * 2);
        wctx.fill();

        wctx.fillStyle = '#42943b';
        wctx.beginPath();
        wctx.arc(tx - r * 0.2, ty - r * 0.2, r * 0.72, 0, Math.PI * 2);
        wctx.fill();
    }
    [
        [820, 640, 38], [1480, 640, 38],
        [830, 980, 42], [1470, 980, 42],
        [1150, 560, 34], [1150, 1060, 34],
        [900, 800, 32], [1400, 800, 32]
    ].forEach(([x, y, r]) => drawTree(x, y, r));

    wctx.lineJoin = 'round';
    wctx.lineCap = 'round';

    wctx.strokeStyle = '#4d5358';
    wctx.lineWidth = (HALF_ROAD + 12) * 2;
    traceOval(wctx, 0);
    wctx.stroke();

    wctx.strokeStyle = '#f2f2f2';
    wctx.lineWidth = (HALF_ROAD + 2) * 2;
    traceOval(wctx, 0);
    wctx.stroke();

    wctx.strokeStyle = '#676d73';
    wctx.lineWidth = HALF_ROAD * 2;
    traceOval(wctx, 0);
    wctx.stroke();

    wctx.fillStyle = '#d8dde2';
    for (let s = 0; s < TOTAL_LEN; s += 44) {
        const p = pointAt(s, 0);
        wctx.save();
        wctx.translate(p.x, p.y);
        wctx.rotate(p.angle);
        wctx.fillRect(-12, -2.5, 22, 5);
        wctx.restore();
    }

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

    const crowdColors = ['#ff3b5c', '#ffffff', '#2e86ff', '#ffd633', '#ff7a00', '#e0e0e0'];
    for (let s = 0; s < TOTAL_LEN; s += 10) {
        const p = pointAt(s, HALF_ROAD + 18);
        const p2 = pointAt(s, HALF_ROAD + 56);
        const cx = (p.x + p2.x) / 2;
        const cy = (p.y + p2.y) / 2;

        wctx.fillStyle = crowdColors[Math.floor((s * 7) % crowdColors.length)];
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

renderWorld();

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
    raceState = 'COUNTDOWN';
    countdown = 3.2;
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
        aiCars.push({
            id: i + 1,
            s: slotS,
            model: randomModel,
            baseSpeed: randomModel.topSpeed / 55,
            speed: randomModel.topSpeed / 55,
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

const keys = {};
window.addEventListener('keydown', (e) => {
    keys[e.code] = true;

    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'Enter'].includes(e.code)) {
        e.preventDefault();
    }

    if (gameScreen === 'CAR_SELECT') {
        const brandCars = getBrandCars(BRANDS[selectedBrandIdx]);

        if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
            selectedBrandIdx = (selectedBrandIdx - 1 + BRANDS.length) % BRANDS.length;
            selectedModelIdx = 0;
        }
        if (e.code === 'ArrowRight' || e.code === 'KeyD') {
            selectedBrandIdx = (selectedBrandIdx + 1) % BRANDS.length;
            selectedModelIdx = 0;
        }
        if (e.code === 'ArrowUp' || e.code === 'KeyW') {
            selectedModelIdx = (selectedModelIdx - 1 + brandCars.length) % brandCars.length;
        }
        if (e.code === 'ArrowDown' || e.code === 'KeyS') {
            selectedModelIdx = (selectedModelIdx + 1) % brandCars.length;
        }
        if (e.code === 'Enter' || e.code === 'Space') {
            startRaceWithCar(getSelectedCar());
        }
        return;
    }

    if (e.code === 'KeyR') resetRace();
    if (e.code === 'KeyM' || e.code === 'Escape') gameScreen = 'CAR_SELECT';
});

window.addEventListener('keyup', (e) => {
    keys[e.code] = false;
});

canvas.addEventListener('click', (e) => {
    if (gameScreen !== 'CAR_SELECT') return;

    const rect = canvas.getBoundingClientRect();
    const mx = (e.clientX - rect.left) * (WIDTH / rect.width);
    const my = (e.clientY - rect.top) * (HEIGHT / rect.height);

    for (const zone of uiRects) {
        if (mx >= zone.x && mx <= zone.x + zone.w && my >= zone.y && my <= zone.y + zone.h) {
            if (zone.type === 'brand') {
                selectedBrandIdx = zone.index;
                selectedModelIdx = 0;
            } else if (zone.type === 'model') {
                selectedModelIdx = zone.index;
            } else if (zone.type === 'start') {
                startRaceWithCar(getSelectedCar());
            }
            break;
        }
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
    if (gameScreen !== 'RACE') return;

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
        if (countdown <= 0) {
            raceState = 'RACING';
            addFloatText(player.x, player.y - 30, 'GO!', '#44ff77');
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
// === ОТРИСОВКА ИНДИВИДУАЛЬНЫХ МАШИН (25 МОДЕЛЕЙ) ===
// ============================================================
function drawWheels(fx, rx, halfTrack, w, h) {
    ctx.fillStyle = '#141414';
    ctx.fillRect(fx - w / 2, -halfTrack - h / 2, w, h);
    ctx.fillRect(fx - w / 2, halfTrack - h / 2, w, h);
    ctx.fillRect(rx - w / 2, -halfTrack - h / 2, w, h);
    ctx.fillRect(rx - w / 2, halfTrack - h / 2, w, h);

    // Диски/блик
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

    // Тень
    ctx.fillStyle = 'rgba(0,0,0,0.36)';
    ctx.beginPath();
    ctx.roundRect(-24, -10, 52, 24, 6);
    ctx.fill();

    // Переключение по моделям
    switch (id) {
        // ==================== BMW ====================
        case 'bmw_m3_e30': {
            drawWheels(15, -14, 12.5, 7, 4.8);
            // Боксованный кузов E30
            ctx.fillStyle = bodyColor;
            ctx.beginPath();
            ctx.moveTo(21, -11); ctx.lineTo(24, -8); ctx.lineTo(24, 8); ctx.lineTo(21, 11);
            ctx.lineTo(-22, 11); ctx.lineTo(-23, 8); ctx.lineTo(-23, -8); ctx.lineTo(-22, -11);
            ctx.closePath(); ctx.fill();
            ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 1; ctx.stroke();

            // Крыша и стёкла
            drawGlass(-4, -8.8, 11, 17.6, 1.5);
            ctx.fillStyle = bodyColor;
            ctx.fillRect(-10, -8.5, 6, 17);
            drawGlass(-17, -8.2, 7, 16.4, 1.5);

            // M-полосы
            ctx.fillStyle = '#00a0de'; ctx.fillRect(4, 2, 17, 2.2);
            ctx.fillStyle = '#1c3f94'; ctx.fillRect(4, 4.5, 17, 2.2);
            ctx.fillStyle = '#e7222e'; ctx.fillRect(4, 7, 17, 2.2);

            // Ноздри BMW + фары
            ctx.fillStyle = '#111';
            ctx.fillRect(23.5, -5, 2, 4); ctx.fillRect(23.5, 1, 2, 4);
            ctx.strokeStyle = '#ddd'; ctx.lineWidth = 0.6;
            ctx.strokeRect(23.5, -5, 2, 4); ctx.strokeRect(23.5, 1, 2, 4);
            ctx.fillStyle = '#fffde0';
            ctx.beginPath(); ctx.arc(22, -7.5, 1.8, 0, Math.PI*2); ctx.arc(22, 7.5, 1.8, 0, Math.PI*2); ctx.fill();

            // Задний спойлер и фонари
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

            // Огромные ноздри G80
            ctx.fillStyle = '#111';
            ctx.beginPath(); ctx.roundRect(24.5, -6.5, 3.5, 5.5, 1); ctx.roundRect(24.5, 1, 3.5, 5.5, 1); ctx.fill();
            ctx.strokeStyle = '#555'; ctx.lineWidth = 0.8;
            ctx.beginPath(); ctx.roundRect(24.5, -6.5, 3.5, 5.5, 1); ctx.roundRect(24.5, 1, 3.5, 5.5, 1); ctx.stroke();

            // Капот с рёбрами, карбоновая крыша
            ctx.fillStyle = 'rgba(0,0,0,0.2)';
            ctx.fillRect(8, -5, 14, 1.5); ctx.fillRect(8, 3.5, 14, 1.5);
            drawGlass(-13, -9, 17, 18, 2);
            ctx.fillStyle = '#151a1e'; ctx.fillRect(-7, -8, 7, 16);

            // Диффузор, выхлопы, спойлер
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

            // Узкие ноздри и фары «акулий нос»
            ctx.fillStyle = '#111';
            ctx.fillRect(24, -3.2, 2, 2.2); ctx.fillRect(24, 1, 2, 2.2);
            ctx.fillStyle = '#fffde0';
            ctx.fillRect(21.5, -8.5, 3, 2); ctx.fillRect(21.5, 6.5, 3, 2);

            // 4-дверное остекление
            drawGlass(5, -8.5, 9, 17, 1.5);
            ctx.fillStyle = bodyColor; ctx.fillRect(-1, -8.5, 3, 17); // B-стойка
            ctx.fillStyle = '#151a1e'; ctx.fillRect(-12, -8, 10, 16);
            drawGlass(-19, -8, 7, 16, 1.5);

            // 4 выхлопа и L-фонари
            ctx.fillStyle = '#aaa';
            ctx.fillRect(-26.5, -6, 2, 2); ctx.fillRect(-26.5, -3, 2, 2);
            ctx.fillRect(-26.5, 1, 2, 2); ctx.fillRect(-26.5, 4, 2, 2);
            ctx.fillStyle = '#ff2a2a'; ctx.fillRect(-23.5, -9, 2, 4); ctx.fillRect(-23.5, 5, 2, 4);
            break;
        }
        case 'bmw_m1': {
            drawWheels(15, -15, 13.2, 7.5, 5.2);
            // Клин Джуджаро
            ctx.fillStyle = bodyColor;
            ctx.beginPath();
            ctx.moveTo(24, -9.5); ctx.lineTo(26.5, -5); ctx.lineTo(26.5, 5); ctx.lineTo(24, 9.5);
            ctx.lineTo(-22, 11.5); ctx.lineTo(-23, 9); ctx.lineTo(-23, -9); ctx.lineTo(-22, -11.5);
            ctx.closePath(); ctx.fill();
            ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.stroke();

            // Кабина сдвинута вперёд
            drawGlass(-1, -8, 12, 16, 2);
            ctx.fillStyle = '#141414'; ctx.fillRect(-2, -9.5, 2, 19);

            // Жалюзи мотора сзади (M1)
            ctx.fillStyle = '#1a1a1a';
            ctx.beginPath(); ctx.roundRect(-22, -9, 15, 18, 1.5); ctx.fill();
            ctx.strokeStyle = '#333'; ctx.lineWidth = 1;
            for (let lx = -20; lx < -8; lx += 2.5) {
                ctx.beginPath(); ctx.moveTo(lx, -8); ctx.lineTo(lx, 8); ctx.stroke();
            }
            // Боковые полосы и фары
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

            // «Летающие контрфорсы» сзади
            ctx.fillStyle = 'rgba(0,0,0,0.45)';
            ctx.fillRect(-23, -6, 17, 4); ctx.fillRect(-23, 2, 17, 4);
            ctx.fillStyle = bodyColor;
            ctx.fillRect(-23, -11, 17, 4); ctx.fillRect(-23, 7, 17, 4);

            // Узкая капсула кабины
            ctx.fillStyle = '#101820';
            ctx.beginPath(); ctx.ellipse(1, 0, 9, 6.2, 0, 0, Math.PI*2); ctx.fill();
            // Синие акценты i8
            ctx.strokeStyle = '#00c8ff'; ctx.lineWidth = 1.2;
            ctx.strokeRect(-22, -11.2, 15, 2); ctx.strokeRect(-22, 9.2, 15, 2);
            ctx.fillStyle = '#00c8ff';
            ctx.fillRect(24.5, -5, 1.5, 3.5); ctx.fillRect(24.5, 1.5, 1.5, 3.5);
            // Фары
            ctx.fillStyle = '#e0f7ff'; ctx.fillRect(22.5, -9, 2, 2); ctx.fillRect(22.5, 7, 2, 2);
            break;
        }

        // ==================== MERCEDES-BENZ ====================
        case 'mb_300sl': {
            drawWheels(14, -14, 11.8, 6.8, 4.5);
            // Округлый 50-х кузов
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

            // Центральная хромированная полоса и решётка
            ctx.fillStyle = '#eee'; ctx.fillRect(8, -1, 15, 2);
            ctx.fillStyle = '#222'; ctx.beginPath(); ctx.ellipse(23, 0, 1.5, 4, 0, 0, Math.PI*2); ctx.fill();
            ctx.fillStyle = '#ffd700'; ctx.beginPath(); ctx.arc(23, 0, 1, 0, Math.PI*2); ctx.fill();

            // Круглые фары на крыльях
            ctx.fillStyle = '#fffde0';
            ctx.beginPath(); ctx.arc(19, -7.5, 2.3, 0, Math.PI*2); ctx.arc(19, 7.5, 2.3, 0, Math.PI*2); ctx.fill();

            // Швы дверей «чайки» и овальное стекло
            ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.lineWidth = 0.9;
            ctx.beginPath(); ctx.moveTo(-12, -6); ctx.lineTo(4, -6); ctx.lineTo(4, 6); ctx.lineTo(-12, 6); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(-4, -6); ctx.lineTo(-4, 6); ctx.stroke();
            drawGlass(-9, -5, 11, 10, 2);
            // Хром бамперы
            ctx.fillStyle = '#ddd'; ctx.fillRect(-24.5, -10, 2, 20); ctx.fillRect(23, -7, 1.8, 14);
            break;
        }
        case 'mb_190e_evo2': {
            drawWheels(15, -14, 13.2, 7.8, 5.2);
            ctx.fillStyle = bodyColor;
            ctx.beginPath();
            ctx.roundRect(-22, -11.8, 45, 23.6, 2);
            ctx.fill();
            ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.stroke();

            // Гигантское крыло DTM Evo II
            ctx.fillStyle = '#1a1a1a';
            ctx.fillRect(-27, -14.5, 5, 29);
            ctx.fillStyle = bodyColor; ctx.fillRect(-26, -13, 3, 26);
            ctx.fillStyle = '#111'; ctx.fillRect(-23, -10, 3, 2.5); ctx.fillRect(-23, 7.5, 3, 2.5);

            // Боксовая кабина
            drawGlass(5, -8.8, 9, 17.6, 1);
            ctx.fillStyle = bodyColor; ctx.fillRect(-1, -9, 3, 18);
            ctx.fillStyle = '#151a1e'; ctx.fillRect(-12, -8.5, 10, 17);
            drawGlass(-19, -8.2, 7, 16.4, 1);

            // Прямоугольные фары и решётка со звездой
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

            // Длинный капот и боковые выхлопы
            ctx.fillStyle = '#222';
            ctx.fillRect(9, -12.5, 4, 2); ctx.fillRect(9, 10.5, 4, 2);
            ctx.fillStyle = '#bbb';
            ctx.fillRect(9.5, -12.5, 1, 2); ctx.fillRect(9.5, 10.5, 1, 2);

            // Кабина сдвинута назад
            drawGlass(-15, -8.2, 13, 16.4, 2.5);
            ctx.fillStyle = '#151a1e'; ctx.fillRect(-17, -7.5, 4, 15);

            // Двойные овальные фары
            ctx.fillStyle = '#fffde0';
            ctx.beginPath(); ctx.ellipse(23.5, -7.5, 2, 1.6, 0, 0, Math.PI*2); ctx.ellipse(23.5, 7.5, 2, 1.6, 0, 0, Math.PI*2); ctx.fill();
            // Спойлер и фонари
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

            // Панамерикана (вертикальные ламели)
            ctx.fillStyle = '#111'; ctx.fillRect(25, -6, 2.5, 12);
            ctx.strokeStyle = '#888'; ctx.lineWidth = 0.7;
            for (let gy = -5; gy <= 5; gy += 2) {
                ctx.beginPath(); ctx.moveTo(25, gy); ctx.lineTo(27.5, gy); ctx.stroke();
            }
            // Воздуховоды на длинном капоте
            ctx.fillStyle = '#111';
            ctx.fillRect(8, -4.5, 11, 2); ctx.fillRect(8, 2.5, 11, 2);

            // Кабина далеко сзади + чёрная крыша
            drawGlass(-18, -8.5, 12, 17, 2);
            ctx.fillStyle = '#111'; ctx.fillRect(-14, -7.8, 6, 15.6);

            // Гигантское двухэтажное чёрное крыло
            ctx.fillStyle = '#111'; ctx.fillRect(-30, -15.5, 5, 31);
            ctx.fillStyle = '#252525'; ctx.fillRect(-29, -14.5, 2, 29);
            ctx.fillStyle = '#111'; ctx.fillRect(-26, -11, 3, 2); ctx.fillRect(-26, 9, 3, 2);
            // Узкие фары
            ctx.fillStyle = '#fffde0'; ctx.fillRect(23, -9, 2.5, 1.8); ctx.fillRect(23, 7.2, 2.5, 1.8);
            break;
        }
        case 'mb_a45s': {
            drawWheels(13, -13, 12, 7, 4.8);
            // Компактный хот-хэтч 2-объёмный
            ctx.fillStyle = bodyColor;
            ctx.beginPath();
            ctx.roundRect(-19, -11.5, 40, 23, 4);
            ctx.fill();
            ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.stroke();

            // Панорамная чёрная крыша до кормы
            ctx.fillStyle = '#11161c';
            ctx.beginPath(); ctx.roundRect(-16, -8.2, 22, 16.4, 2); ctx.fill();
            drawGlass(4, -8, 7, 16, 1.5);
            // Спойлер на крыше
            ctx.fillStyle = '#151515'; ctx.fillRect(-20.5, -10.5, 3, 21);

            // Двойные «купола» на капоте + сплиттер
            ctx.fillStyle = 'rgba(0,0,0,0.22)';
            ctx.fillRect(10, -5, 8, 1.8); ctx.fillRect(10, 3.2, 8, 1.8);
            ctx.fillStyle = '#111'; ctx.fillRect(20.5, -11, 2.5, 22);
            // Решётка, фары
            ctx.fillStyle = '#111'; ctx.fillRect(21.5, -4.5, 2, 9);
            ctx.fillStyle = '#fffde0'; ctx.fillRect(19.5, -9, 2, 2); ctx.fillRect(19.5, 7, 2, 2);
            break;
        }

        // ==================== PORSCHE ====================
        case 'porsche_911_turbo_930': {
            drawWheels(13, -14, 13.2, 7.8, 5.4);
            // Узкий нос, широкие бёдра 911
            ctx.fillStyle = bodyColor;
            ctx.beginPath();
            ctx.moveTo(20, -6.5);
            ctx.quadraticCurveTo(23, 0, 20, 6.5);
            ctx.lineTo(12, 10);
            ctx.quadraticCurveTo(-2, 13.5, -14, 13.8);
            ctx.lineTo(-22, 12);
            ctx.lineTo(-22, -12);
            ctx.lineTo(-14, -13.8);
            ctx.quadraticCurveTo(-2, -13.5, 12, -10);
            ctx.closePath(); ctx.fill();
            ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.stroke();

            // Круглые «глаза-лягушки» на крыльях
            ctx.fillStyle = '#fffde0';
            ctx.beginPath(); ctx.arc(18, -7.5, 2.4, 0, Math.PI*2); ctx.arc(18, 7.5, 2.4, 0, Math.PI*2); ctx.fill();

            // Спадающая крыша фастбэк
            ctx.fillStyle = '#151a1e';
            ctx.beginPath();
            ctx.moveTo(7, -6.8); ctx.lineTo(-2, -6); ctx.lineTo(-13, -4.2); ctx.lineTo(-13, 4.2); ctx.lineTo(-2, 6); ctx.lineTo(7, 6.8);
            ctx.closePath(); ctx.fill();

            // Знаменитый «китовый хвост» Whale Tail!
            ctx.fillStyle = '#181818';
            ctx.beginPath();
            ctx.moveTo(-17, -14.2); ctx.quadraticCurveTo(-23, -13.5, -24, -10);
            ctx.lineTo(-24, 10); ctx.quadraticCurveTo(-23, 13.5, -17, 14.2);
            ctx.closePath(); ctx.fill();
            ctx.fillStyle = '#2c2c2c'; ctx.fillRect(-23, -11, 2, 22);
            // Задняя полоса фонарей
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

            // Двухэтажное крыло 959
            ctx.fillStyle = '#161616';
            ctx.fillRect(-25.5, -13.5, 4, 27);
            ctx.fillRect(-21, -11.5, 3, 23);
            ctx.strokeStyle = '#333'; ctx.strokeRect(-25.5, -13.5, 4, 27);

            // Фары и кабина
            ctx.fillStyle = '#fffde0'; ctx.fillRect(20.5, -8, 2.5, 2.2); ctx.fillRect(20.5, 5.8, 2.5, 2.2);
            drawGlass(3, -7.5, 10, 15, 2);
            ctx.fillStyle = '#151a1e'; ctx.beginPath(); ctx.moveTo(-3, -7); ctx.lineTo(-15, -5); ctx.lineTo(-15, 5); ctx.lineTo(-3, 7); ctx.closePath(); ctx.fill();
            // Решётка сзади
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

            // Боковые воздухозаборники
            ctx.fillStyle = '#181818';
            ctx.fillRect(-7, -13.8, 9, 2.5); ctx.fillRect(-7, 11.3, 9, 2.5);
            // Тарга: лобовое + две дуги за креслами
            drawGlass(0, -7, 6, 14, 1.5);
            ctx.fillStyle = '#151a1e'; ctx.fillRect(-10, -8, 7, 16);
            ctx.fillStyle = bodyColor;
            ctx.fillRect(-9, -8, 3.5, 6); ctx.fillRect(-9, 2, 3.5, 6);

            // Моторный отсек с прорезями и антикрыло
            ctx.fillStyle = '#1c1c1c'; ctx.fillRect(-20, -8, 9, 16);
            ctx.strokeStyle = '#444'; ctx.lineWidth = 0.8;
            for (let mx = -18; mx <= -13; mx += 2.5) {
                ctx.beginPath(); ctx.moveTo(mx, -7); ctx.lineTo(mx, 7); ctx.stroke();
            }
            ctx.fillStyle = '#181818'; ctx.fillRect(-25, -12, 3.5, 24);
            ctx.fillStyle = '#fffde0'; ctx.beginPath(); ctx.arc(21.5, -7.5, 2, 0, Math.PI*2); ctx.arc(21.5, 7.5, 2, 0, Math.PI*2); ctx.fill();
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

            // NACA-воздухозаборники на капоте
            ctx.fillStyle = '#111'; ctx.fillRect(12, -4, 4, 1.8); ctx.fillRect(12, 2.2, 4, 1.8);
            // Чёрная крыша и стёкла
            drawGlass(5, -7.5, 8, 15, 2);
            ctx.fillStyle = '#111'; ctx.fillRect(-6, -7.5, 10, 15);
            drawGlass(-14, -6.2, 7, 12.4, 1.5);

            // Огромное «лебединое» крыло GT3 RS (шире кузова!)
            ctx.fillStyle = '#141414';
            ctx.fillRect(-28, -16.5, 4.5, 33);
            ctx.fillStyle = '#222'; ctx.fillRect(-27.5, -15.5, 2, 31);
            ctx.fillStyle = '#111'; ctx.fillRect(-24, -11, 3, 2.5); ctx.fillRect(-24, 8.5, 3, 2.5);
            // Фары
            ctx.fillStyle = '#e8f4ff'; ctx.beginPath(); ctx.arc(19.5, -7.5, 2, 0, Math.PI*2); ctx.arc(19.5, 7.5, 2, 0, Math.PI*2); ctx.fill();
            break;
        }
        case 'porsche_taycan_turbo_s': {
            drawWheels(16, -15, 13.5, 8, 5.2);
            // 4-дверный лифтбек
            ctx.fillStyle = bodyColor;
            ctx.beginPath();
            ctx.moveTo(21, -11.5); ctx.lineTo(26, -8); ctx.lineTo(26, 8); ctx.lineTo(21, 11.5);
            ctx.lineTo(-24, 12.5); ctx.lineTo(-25, 8); ctx.lineTo(-25, -8); ctx.lineTo(-24, -12.5);
            ctx.closePath(); ctx.fill();
            ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.stroke();

            // Огромная панорамная стеклянная крыша
            ctx.fillStyle = '#121c24';
            ctx.beginPath(); ctx.roundRect(-19, -8.5, 27, 17, 3); ctx.fill();
            ctx.fillStyle = bodyColor;
            ctx.fillRect(-10, -8.5, 2.5, 17); ctx.fillRect(-1, -8.5, 2, 17);

            // Узкие матричные фары + вертикальные воздушные завесы
            ctx.fillStyle = '#fffde0'; ctx.fillRect(22, -9.5, 2.5, 2); ctx.fillRect(22, 7.5, 2.5, 2);
            ctx.fillStyle = '#111'; ctx.fillRect(22.5, -6.5, 2, 3); ctx.fillRect(22.5, 3.5, 2, 3);
            // Полоса фонарей сзади
            ctx.fillStyle = '#ff1e1e'; ctx.fillRect(-25.5, -9.5, 2, 19);
            break;
        }

        // ==================== AUDI ====================
        case 'audi_quattro_s1': {
            // Короткий широченный ралли-монстр
            drawWheels(12.5, -12.5, 14.5, 8.5, 6.2);
            ctx.fillStyle = bodyColor;
            ctx.beginPath();
            ctx.roundRect(-17, -13, 35, 26, 2.5);
            ctx.fill();
            ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.stroke();

            // Огромное переднее аэродинамическое крыло S1
            ctx.fillStyle = '#181818';
            ctx.fillRect(20, -15.5, 7, 31);
            ctx.fillStyle = '#2b2b2b'; ctx.fillRect(22.5, -14.5, 3, 29);
            // Огромное заднее двухэтажное крыло S1
            ctx.fillStyle = '#181818';
            ctx.fillRect(-27, -16.5, 8, 33);
            ctx.fillStyle = '#2e2e2e'; ctx.fillRect(-25.5, -15.5, 3, 31);
            ctx.fillStyle = '#181818'; ctx.fillRect(-21, -14.5, 3, 29);

            // Спортивные полосы Audi Sport
            ctx.fillStyle = '#333'; ctx.fillRect(-16, -3, 32, 2);
            ctx.fillStyle = '#c0392b'; ctx.fillRect(-16, -6, 32, 2);
            ctx.fillStyle = '#777'; ctx.fillRect(-16, 5, 32, 2);

            // Боксовая кабина и решётка с 4 кольцами
            drawGlass(-2, -9.5, 10, 19, 1);
            ctx.fillStyle = '#111'; ctx.fillRect(16, -7, 2.5, 14);
            ctx.fillStyle = '#ddd';
            ctx.beginPath(); ctx.arc(17.5, -2, 1.5, 0, Math.PI*2); ctx.arc(17.5, 2, 1.5, 0, Math.PI*2); ctx.fill();
            // Прямоугольные фары
            ctx.fillStyle = '#fffde0'; ctx.fillRect(15.5, -11.5, 2.5, 2.5); ctx.fillRect(15.5, 9, 2.5, 2.5);
            break;
        }
        case 'audi_rs2_avant': {
            drawWheels(15, -15, 12.8, 7.8, 5);
            // Боксовый универсал 90-х
            ctx.fillStyle = bodyColor;
            ctx.beginPath();
            ctx.roundRect(-24, -11.5, 48, 23, 2.5);
            ctx.fill();
            ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.stroke();

            // Длинная крыша универсала + рейлинги
            ctx.fillStyle = '#9aa0a6';
            ctx.fillRect(-21, -8.8, 26, 1.6); ctx.fillRect(-21, 7.2, 26, 1.6);
            ctx.fillStyle = '#141c22';
            ctx.fillRect(-21, -7.5, 26, 15);
            drawGlass(4, -7.5, 8, 15, 1);
            // Поперечины крыши
            ctx.fillStyle = bodyColor;
            ctx.fillRect(-11, -7.5, 2.5, 15); ctx.fillRect(-2, -7.5, 2, 15);

            // Тёмный низ кузова и расширенные арки
            ctx.fillStyle = '#222'; ctx.fillRect(-22, -12.2, 44, 1.6); ctx.fillRect(-22, 10.6, 44, 1.6);
            // Фары, решётка, задний фонарь во всю ширину
            ctx.fillStyle = '#111'; ctx.fillRect(22.5, -5, 2, 10);
            ctx.fillStyle = '#fffde0'; ctx.fillRect(20.5, -9, 2.5, 2.2); ctx.fillRect(20.5, 6.8, 2.5, 2.2);
            ctx.fillStyle = '#b81d1d'; ctx.fillRect(-24.5, -9.5, 1.8, 19);
            break;
        }
        case 'audi_tt_rs': {
            drawWheels(14, -14, 12.8, 7.8, 5.2);
            // Округлый «купол» TT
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

            // Округлая кабина
            ctx.fillStyle = '#141c24';
            ctx.beginPath(); ctx.ellipse(-2, 0, 11, 8.2, 0, 0, Math.PI*2); ctx.fill();
            drawGlass(2, -7.5, 6, 15, 3);

            // Заднее антикрыло TT RS + решётка Singleframe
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

            // Тёмные Sideblades R8 за дверями
            ctx.fillStyle = '#151515';
            ctx.fillRect(-10, -12.8, 13, 2.8); ctx.fillRect(-10, 10, 13, 2.8);

            // Низкая кабина
            drawGlass(-1, -7.2, 9, 14.4, 2);
            ctx.fillStyle = '#12181e'; ctx.fillRect(-5, -7, 4, 14);

            // Большая решётка Singleframe + сплиттер
            ctx.fillStyle = '#111'; ctx.fillRect(23.5, -6.5, 2, 13);
            ctx.fillStyle = '#1a1a1a'; ctx.fillRect(24, -10, 2, 20);

            // Задняя сетка мотора и антикрыло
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

            // Длинная крыша с рейлингами
            ctx.fillStyle = '#888'; ctx.fillRect(-23, -9, 28, 1.4); ctx.fillRect(-23, 7.6, 28, 1.4);
            ctx.fillStyle = '#121b22'; ctx.fillRect(-23, -7.8, 29, 15.6);
            drawGlass(6, -7.8, 8, 15.6, 1.5);
            ctx.fillStyle = bodyColor; ctx.fillRect(-4, -7.8, 2.5, 15.6);

            // Спойлер над задним стеклом + соты решётки
            ctx.fillStyle = '#1a1a1a'; ctx.fillRect(-27.5, -11, 2.5, 22);
            ctx.fillStyle = '#111'; ctx.fillRect(24.5, -6.5, 2, 13);
            ctx.fillStyle = '#fffde0'; ctx.fillRect(22, -10, 2.5, 2); ctx.fillRect(22, 8, 2.5, 2);
            ctx.fillStyle = '#ff2222'; ctx.fillRect(-25, -10.5, 2, 21);
            break;
        }

        // ==================== FORD ====================
        case 'ford_mustang_boss_429': {
            drawWheels(16, -15, 13.2, 8, 5.5);
            // Классический фастбэк 1970
            ctx.fillStyle = bodyColor;
            ctx.beginPath();
            ctx.moveTo(23, -11.5); ctx.lineTo(26.5, -8); ctx.lineTo(26.5, 8); ctx.lineTo(23, 11.5);
            ctx.lineTo(-24, 12.5); ctx.lineTo(-25, 8); ctx.lineTo(-25, -8); ctx.lineTo(-24, -12.5);
            ctx.closePath(); ctx.fill();
            ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.stroke();

            // Двойные чёрные полосы Boss 429
            ctx.fillStyle = '#111';
            ctx.fillRect(-24.5, -4.2, 50, 3); ctx.fillRect(-24.5, 1.2, 50, 3);

            // Большой воздухозаборник на капоте
            ctx.fillStyle = '#181818';
            ctx.beginPath(); ctx.roundRect(9, -4, 9, 8, 1.5); ctx.fill();
            ctx.fillStyle = '#333'; ctx.fillRect(10, -3, 7, 2);

            // Фастбэк-стекло сзади
            ctx.fillStyle = '#141c22';
            ctx.beginPath(); ctx.moveTo(2, -8); ctx.lineTo(-16, -5.5); ctx.lineTo(-16, 5.5); ctx.lineTo(2, 8); ctx.closePath(); ctx.fill();
            drawGlass(2, -8, 4, 16, 1);

            // Короткий спойлер и передняя решётка
            ctx.fillStyle = '#181818'; ctx.fillRect(-26.5, -11.5, 3, 23);
            ctx.fillStyle = '#111'; ctx.fillRect(25.5, -6.5, 1.8, 13);
            ctx.fillStyle = '#fffde0';
            ctx.beginPath(); ctx.arc(24.5, -9, 2, 0, Math.PI*2); ctx.arc(24.5, 9, 2, 0, Math.PI*2); ctx.fill();
            ctx.fillStyle = '#ff2222'; ctx.fillRect(-23.5, -9.5, 2, 3.5); ctx.fillRect(-23.5, 6, 2, 3.5);
            break;
        }
        case 'ford_sierra_rs500': {
            drawWheels(15, -14, 12.8, 7.8, 5);
            ctx.fillStyle = bodyColor;
            ctx.beginPath();
            ctx.roundRect(-23, -11.5, 46, 23, 2);
            ctx.fill();
            ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.stroke();

            // Знаменитое двухэтажное крыло Sierra RS500
            ctx.fillStyle = '#181818';
            ctx.fillRect(-27, -13.5, 4, 27);
            ctx.fillRect(-22.5, -12, 3, 24);
            ctx.fillStyle = '#2a2a2a'; ctx.fillRect(-26.5, -12.5, 2, 25);

            // Кабина 4-дверного хэтча
            drawGlass(4, -8.5, 9, 17, 1.2);
            ctx.fillStyle = bodyColor; ctx.fillRect(-2, -8.5, 3, 17);
            ctx.fillStyle = '#141c22'; ctx.fillRect(-13, -8, 11, 16);
            drawGlass(-20, -7.5, 7, 15, 1.2);

            // Двухэтажная решётка и вентиляция капота
            ctx.fillStyle = '#181818'; ctx.fillRect(23, -8, 2.5, 16);
            ctx.fillStyle = '#111';
            ctx.fillRect(11, -3.5, 4, 1.5); ctx.fillRect(11, -1, 4, 1.5);
            ctx.fillRect(11, 1, 4, 1.5); ctx.fillRect(11, 3.5, 4, 1.5);
            // Синие полосы RS500
            ctx.fillStyle = '#1d4ed8';
            ctx.fillRect(-22, -11.8, 43, 1.5); ctx.fillRect(-22, 10.3, 43, 1.5);
            ctx.fillStyle = '#fffde0'; ctx.fillRect(21, -10.5, 2.5, 2.2); ctx.fillRect(21, 8.3, 2.5, 2.2);
            break;
        }
        case 'ford_escort_rs_cosworth': {
            drawWheels(14, -14, 12.8, 7.8, 5.2);
            // Компактный 3-дверный хэтчбэк
            ctx.fillStyle = bodyColor;
            ctx.beginPath();
            ctx.roundRect(-19, -11.8, 40, 23.6, 3.5);
            ctx.fill();
            ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.stroke();

            // Гигантский «китовый хвост» Escort Cosworth
            ctx.fillStyle = '#161616';
            ctx.beginPath();
            ctx.moveTo(-20, -14); ctx.lineTo(-26, -13); ctx.lineTo(-26, 13); ctx.lineTo(-20, 14);
            ctx.closePath(); ctx.fill();
            ctx.fillStyle = '#2c2c2c'; ctx.fillRect(-24.5, -12, 2.2, 24);
            ctx.fillStyle = '#111'; ctx.fillRect(-21, -11, 2.5, 22); // нижний спойлер

            // Кабина-хэтч
            drawGlass(4, -8.2, 8, 16.4, 2);
            ctx.fillStyle = '#121a20'; ctx.fillRect(-15, -8, 18, 16);
            ctx.fillStyle = bodyColor; ctx.fillRect(-6, -8, 2.5, 16);

            // Большие вентиляционные прорези и противотуманки
            ctx.fillStyle = '#111';
            ctx.fillRect(10, -4.5, 5, 1.8); ctx.fillRect(10, 2.7, 5, 1.8);
            ctx.fillRect(19.5, -9, 2.5, 18);
            ctx.fillStyle = '#fffde0';
            ctx.beginPath(); ctx.arc(20.5, -5.5, 2, 0, Math.PI*2); ctx.arc(20.5, 5.5, 2, 0, Math.PI*2); ctx.fill();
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

            // Туннели за кабиной (flying buttresses)
            ctx.fillStyle = 'rgba(0,0,0,0.45)';
            ctx.fillRect(-24, -6.5, 16, 4); ctx.fillRect(-24, 2.5, 16, 4);
            ctx.fillStyle = bodyColor;
            ctx.fillRect(-24, -11.5, 16, 4.5); ctx.fillRect(-24, 7, 16, 4.5);
            // Белые гоночные полосы
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(-24, -5.5, 15, 1.5); ctx.fillRect(-24, 4, 15, 1.5);

            // Каплевидная кабина
            ctx.fillStyle = '#101820';
            ctx.beginPath(); ctx.ellipse(-1, 0, 9, 6.8, 0, 0, Math.PI*2); ctx.fill();

            // Узкий нос, фары, круглые задние фонари
            ctx.fillStyle = '#111'; ctx.fillRect(25, -6, 1.8, 12);
            ctx.fillStyle = '#fffde0'; ctx.fillRect(22.5, -8, 2, 1.8); ctx.fillRect(22.5, 6.2, 2, 1.8);
            ctx.fillStyle = '#ff2222';
            ctx.beginPath(); ctx.arc(-24.5, -6, 1.8, 0, Math.PI*2); ctx.arc(-24.5, 6, 1.8, 0, Math.PI*2); ctx.fill();
            break;
        }
        case 'ford_f150_raptor_r': {
            // Огромный пикап с большими внедорожными колёсами
            drawWheels(17, -17, 15.5, 9.5, 6.8);
            ctx.fillStyle = bodyColor;
            ctx.beginPath();
            ctx.moveTo(23, -14.2); ctx.lineTo(27, -10); ctx.lineTo(27, 10); ctx.lineTo(23, 14.2);
            ctx.lineTo(-27, 14.5); ctx.lineTo(-28, 10); ctx.lineTo(-28, -10); ctx.lineTo(-27, -14.5);
            ctx.closePath(); ctx.fill();
            ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.stroke();

            // Огромный грузовой кузов (bed) сзади
            ctx.fillStyle = '#1c2024';
            ctx.beginPath(); ctx.roundRect(-27, -11, 17, 22, 1.5); ctx.fill();
            ctx.strokeStyle = '#444'; ctx.lineWidth = 0.9;
            ctx.strokeRect(-25.5, -9.5, 14, 19);
            for (let bx = -23; bx <= -13; bx += 3.5) {
                ctx.beginPath(); ctx.moveTo(bx, -9); ctx.lineTo(bx, 9); ctx.stroke();
            }
            // Задний борт
            ctx.fillStyle = bodyColor; ctx.fillRect(-28.5, -12, 2, 24);

            // Двойная кабина (crew cab) с панорамной крышей
            ctx.fillStyle = '#121b22';
            ctx.beginPath(); ctx.roundRect(-9, -10.5, 15, 21, 2); ctx.fill();
            ctx.fillStyle = bodyColor; ctx.fillRect(-3, -10.5, 2.5, 21);
            drawGlass(4, -10, 5, 20, 1.5);

            // Капот с жабрами и гигантская решётка FORD
            ctx.fillStyle = '#111';
            ctx.fillRect(10, -4.5, 9, 2); ctx.fillRect(10, 2.5, 9, 2);
            ctx.fillStyle = '#151515'; ctx.fillRect(25.5, -9.5, 2.5, 19);
            // Буквы FORD (упрощённо полосками)
            ctx.fillStyle = '#ccc';
            ctx.fillRect(26, -6, 1.5, 3); ctx.fillRect(26, -1.5, 1.5, 3); ctx.fillRect(26, 3, 1.5, 3);
            // Расширенные арки и передние фары
            ctx.fillStyle = '#111'; ctx.fillRect(23.5, -11.5, 2, 2.5); ctx.fillRect(23.5, 9, 2, 2.5);
            ctx.fillStyle = '#ff2222'; ctx.fillRect(-28.5, -12.5, 1.8, 4); ctx.fillRect(-28.5, 8.5, 1.8, 4);
            break;
        }
    }

    // Повреждения на кузове у игрока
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

// === ОТРИСОВКА МЕНЮ ВЫБОРА МАШИНЫ ===
function drawCarSelect() {
    uiRects = [];

    const grad = ctx.createLinearGradient(0, 0, 0, HEIGHT);
    grad.addColorStop(0, '#0d1117');
    grad.addColorStop(1, '#161b22');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 26px Arial';
    ctx.textAlign = 'left';
    ctx.fillText('ВЫБОР МАШИНЫ', 30, 38);

    ctx.fillStyle = '#8b949e';
    ctx.font = '13px Arial';
    ctx.fillText('←/→ марка • ↑/↓ модель • Enter — старт гонки • клик мышью тоже работает', 30, 58);

    const tabW = 162;
    const tabH = 36;
    const tabGap = 10;
    const tabStartX = 30;
    const tabY = 72;

    BRANDS.forEach((brand, idx) => {
        const x = tabStartX + idx * (tabW + tabGap);
        const active = idx === selectedBrandIdx;
        uiRects.push({ type: 'brand', index: idx, x, y: tabY, w: tabW, h: tabH });

        ctx.fillStyle = active ? '#1f6feb' : '#21262d';
        ctx.strokeStyle = active ? '#58a6ff' : '#30363d';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(x, tabY, tabW, tabH, 6);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = active ? '#ffffff' : '#c9d1d9';
        ctx.font = active ? 'bold 14px Arial' : '14px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(brand, x + tabW / 2, tabY + 23);
    });

    const brand = BRANDS[selectedBrandIdx];
    const brandCars = getBrandCars(brand);

    const listX = 30;
    const listY = 122;
    const cardW = 430;
    const cardH = 82;
    const cardGap = 10;

    brandCars.forEach((car, idx) => {
        const y = listY + idx * (cardH + cardGap);
        const active = idx === selectedModelIdx;
        uiRects.push({ type: 'model', index: idx, x: listX, y, w: cardW, h: cardH });

        ctx.fillStyle = active ? 'rgba(31, 111, 235, 0.28)' : 'rgba(33, 38, 45, 0.85)';
        ctx.strokeStyle = active ? '#58a6ff' : '#30363d';
        ctx.lineWidth = active ? 2 : 1;
        ctx.beginPath();
        ctx.roundRect(listX, y, cardW, cardH, 8);
        ctx.fill();
        ctx.stroke();

        // Мини-моделька конкретной машины
        drawCar(listX + 62, y + cardH / 2, 0, car.color, false, 0.82, car);

        ctx.textAlign = 'left';
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 15px Arial';
        ctx.fillText(car.model, listX + 122, y + 28);

        ctx.fillStyle = '#8b949e';
        ctx.font = '12px Arial';
        ctx.fillText(`${car.year} • ${car.carClass}`, listX + 122, y + 48);

        ctx.fillStyle = '#ffdd44';
        ctx.font = 'bold 12px Arial';
        ctx.fillText(`★ ${getCarRating(car)}/10`, listX + 122, y + 68);
    });

    const prevX = 480;
    const prevY = 122;
    const prevW = 390;
    const prevH = 415;

    ctx.fillStyle = 'rgba(22, 27, 34, 0.9)';
    ctx.strokeStyle = '#30363d';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(prevX, prevY, prevW, prevH, 10);
    ctx.fill();
    ctx.stroke();

    const car = getSelectedCar();
    const rating = getCarRating(car);

    // Подиум и большая индивидуальная моделька
    ctx.fillStyle = 'rgba(88, 166, 255, 0.08)';
    ctx.beginPath();
    ctx.ellipse(prevX + prevW / 2, prevY + 88, 125, 52, 0, 0, Math.PI * 2);
    ctx.fill();

    drawCar(prevX + prevW / 2, prevY + 88, 0, car.color, false, 2.05, car);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 20px Arial';
    ctx.fillText(`${car.brand} ${car.model}`, prevX + prevW / 2, prevY + 168);

    ctx.fillStyle = '#8b949e';
    ctx.font = '14px Arial';
    ctx.fillText(`${car.year} • ${car.carClass} • Привод: ${car.drive}`, prevX + prevW / 2, prevY + 190);

    ctx.fillStyle = '#ffdd44';
    ctx.font = 'bold 16px Arial';
    ctx.fillText(`Рейтинг: ★ ${rating} / 10`, prevX + prevW / 2, prevY + 216);

    const stats = [
        { label: 'Мощность', val: `${car.power} л.с.`, pct: Math.min(1, car.power / 780), color: '#ff7b72' },
        { label: 'Масса', val: `${car.weight} кг`, pct: Math.min(1, car.weight / 2800), color: '#79c0ff' },
        { label: 'Макс. скорость', val: `${car.topSpeed} км/ч`, pct: Math.min(1, car.topSpeed / 360), color: '#7ee787' },
        { label: 'Разгон 0–100', val: `${car.accel.toFixed(1)} с`, pct: Math.min(1, (9 - car.accel) / 6.2), color: '#d2a8ff' }
    ];

    stats.forEach((st, i) => {
        const y = prevY + 246 + i * 38;
        ctx.textAlign = 'left';
        ctx.fillStyle = '#c9d1d9';
        ctx.font = '13px Arial';
        ctx.fillText(st.label, prevX + 20, y);

        ctx.textAlign = 'right';
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 13px Arial';
        ctx.fillText(st.val, prevX + prevW - 20, y);

        const barX = prevX + 20;
        const barY = y + 7;
        const barW = prevW - 40;
        ctx.fillStyle = '#21262d';
        ctx.beginPath();
        ctx.roundRect(barX, barY, barW, 8, 4);
        ctx.fill();

        ctx.fillStyle = st.color;
        ctx.beginPath();
        ctx.roundRect(barX, barY, Math.max(8, barW * st.pct), 8, 4);
        ctx.fill();
    });

    const btnX = 480;
    const btnY = 548;
    const btnW = 390;
    const btnH = 42;
    uiRects.push({ type: 'start', x: btnX, y: btnY, w: btnW, h: btnH });

    ctx.fillStyle = '#238636';
    ctx.strokeStyle = '#3fb950';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(btnX, btnY, btnW, btnH, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 17px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('НАЧАТЬ ГОНКУ (Enter / Пробел)', btnX + btnW / 2, btnY + 27);
}

// === ОТРИСОВКА ГОНКИ ===
function drawRace() {
    ctx.fillStyle = '#5aa647';
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    let camX = player.x - WIDTH / 2;
    let camY = player.y - HEIGHT / 2;
    camX = Math.max(0, Math.min(WORLD_W - WIDTH, camX));
    camY = Math.max(0, Math.min(WORLD_H - HEIGHT, camY));

    ctx.save();
    if (screenShakeTime > 0) {
        const power = screenShakePower * (screenShakeTime / 20);
        ctx.translate(
            (Math.random() - 0.5) * power * 2,
            (Math.random() - 0.5) * power * 2
        );
    }
    ctx.translate(-camX, -camY);

    ctx.drawImage(worldCanvas, 0, 0);

    drawPickups();

    // Соперники — каждый со своей моделькой
    aiCars.forEach(car => {
        if (car.wrecked) return;
        const p = pointAt(car.s, car.offset);
        drawCar(p.x, p.y, p.angle, car.color, false, 1, car.model);

        ctx.save();
        ctx.translate(p.x, p.y - 24);
        ctx.fillStyle = 'rgba(0,0,0,0.55)';
        ctx.fillRect(-14, -10, 28, 14);
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 11px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('#' + car.id, 0, 1);
        ctx.restore();
    });

    // Игрок
    if (!player.dead) {
        const blink = player.invulnerable > 0 && Math.floor(Date.now() / 90) % 2 === 0;
        if (!blink) {
            drawCar(player.x, player.y, player.angle, player.color, true, 1, player.car);

            if (player.shieldTimer > 0) {
                ctx.save();
                ctx.translate(player.x, player.y);
                ctx.strokeStyle = '#00ffff';
                ctx.lineWidth = 2.5;
                ctx.globalAlpha = 0.65 + Math.sin(Date.now() / 100) * 0.25;
                ctx.beginPath();
                ctx.arc(0, 0, 29, 0, Math.PI * 2);
                ctx.stroke();
                ctx.restore();
                ctx.globalAlpha = 1;
            }
        }
    }

    drawParticles();
    drawFloatTexts();
    ctx.restore();

    if (player.nitroActive && !player.dead && raceState === 'RACING') {
        const grad = ctx.createRadialGradient(
            WIDTH / 2, HEIGHT / 2, HEIGHT * 0.3,
            WIDTH / 2, HEIGHT / 2, WIDTH * 0.7
        );
        grad.addColorStop(0, 'rgba(0, 180, 255, 0)');
        grad.addColorStop(1, 'rgba(0, 180, 255, 0.22)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, WIDTH, HEIGHT);
    }

    if (damageFlash > 0) {
        ctx.fillStyle = `rgba(255, 0, 0, ${(damageFlash / 25) * 0.35})`;
        ctx.fillRect(0, 0, WIDTH, HEIGHT);
    }

    // === HUD ===
    ctx.fillStyle = 'rgba(0,0,0,0.62)';
    ctx.fillRect(10, 10, 365, 178);

    ctx.fillStyle = '#fff';
    ctx.font = 'bold 15px Arial';
    ctx.textAlign = 'left';

    const currentLap = Math.min(player.laps + 1, TOTAL_LAPS);
    ctx.fillText(`Круг: ${currentLap} / ${TOTAL_LAPS}`, 20, 34);

    ctx.fillStyle = '#ffdd44';
    ctx.fillText(`Время: ${raceTime.toFixed(2)} с`, 180, 34);

    ctx.fillStyle = '#bff4ff';
    ctx.font = '13px Arial';
    const bestLapStr = player.bestLap ? player.bestLap.toFixed(2) + ' с' : '--';
    ctx.fillText(`Лучший круг: ${bestLapStr}`, 20, 56);
    ctx.fillText(`Очки: ${player.score}`, 180, 56);

    ctx.fillStyle = '#aaddff';
    ctx.font = 'bold 12px Arial';
    ctx.fillText(`${player.car.brand} ${player.car.model} (${player.car.year})`, 20, 78);
    ctx.fillStyle = '#cccccc';
    ctx.font = '11px Arial';
    ctx.fillText(`${player.car.carClass} • ${player.car.power} л.с. • ${player.car.weight} кг • до ${player.car.topSpeed} км/ч`, 20, 96);

    const speedKmh = Math.round(Math.abs(player.speed) * KMH);
    ctx.fillStyle = player.nitroActive ? '#33ddff' : (speedKmh >= EXPLODE_KMH ? '#ff5533' : '#ffffff');
    ctx.font = 'bold 16px Arial';
    ctx.fillText(
        `Скорость: ${speedKmh} км/ч` +
        (player.nitroActive ? '  НИТРО!' : (speedKmh >= EXPLODE_KMH ? '  ОПАСНО!' : '')),
        20, 118
    );

    ctx.fillStyle = '#444';
    ctx.fillRect(20, 128, 190, 13);
    const hpColor = player.health > 50 ? '#33dd66' : (player.health > 25 ? '#ffcc00' : '#ff3344');
    ctx.fillStyle = hpColor;
    ctx.fillRect(20, 128, Math.max(0, (190 * player.health) / 100), 13);
    ctx.strokeStyle = '#aaa';
    ctx.lineWidth = 1;
    ctx.strokeRect(20, 128, 190, 13);
    ctx.fillStyle = '#fff';
    ctx.font = '12px Arial';
    ctx.fillText(`HP: ${Math.max(0, Math.round(player.health))}%`, 218, 139);

    ctx.fillStyle = '#333';
    ctx.fillRect(20, 148, 190, 13);
    ctx.fillStyle = player.nitroActive ? '#ffffff' : '#00c8ff';
    ctx.fillRect(20, 148, (190 * player.nitro) / 100, 13);
    ctx.strokeStyle = '#aaa';
    ctx.strokeRect(20, 148, 190, 13);
    ctx.fillStyle = '#bff4ff';
    ctx.fillText(`НИТРО: ${Math.round(player.nitro)}%`, 218, 159);

    ctx.fillStyle = '#aaa';
    ctx.font = '11px Arial';
    ctx.fillText('WASD/←→ руль • Space/Shift нитро • R рестарт • M/Esc гараж', 20, 178);

    // Таблица позиций
    const standings = getStandings();
    const lbX = WIDTH - 160;
    const lbY = 10;
    ctx.fillStyle = 'rgba(0,0,0,0.62)';
    ctx.fillRect(lbX, lbY, 150, 32 + standings.length * 22);

    ctx.fillStyle = '#ffdd44';
    ctx.font = 'bold 13px Arial';
    ctx.textAlign = 'left';
    ctx.fillText('ПОЗИЦИИ', lbX + 12, lbY + 20);

    standings.forEach((entry, idx) => {
        const y = lbY + 40 + idx * 22;
        if (entry.isPlayer) {
            ctx.fillStyle = 'rgba(0, 180, 255, 0.35)';
            ctx.fillRect(lbX + 4, y - 15, 142, 20);
        }
        ctx.fillStyle = entry.isPlayer ? '#ffffff' : '#dddddd';
        ctx.font = idx === 0 ? 'bold 13px Arial' : '13px Arial';
        ctx.fillText(`${idx + 1}. ${entry.name}`, lbX + 12, y);

        ctx.fillStyle = entry.color;
        ctx.beginPath();
        ctx.arc(lbX + 132, y - 4, 5, 0, Math.PI * 2);
        ctx.fill();
    });

    if (raceState === 'COUNTDOWN') {
        ctx.fillStyle = 'rgba(0,0,0,0.35)';
        ctx.fillRect(0, 0, WIDTH, HEIGHT);
        ctx.textAlign = 'center';
        const num = Math.ceil(countdown);
        ctx.fillStyle = num <= 1 ? '#44ff77' : '#ffdd44';
        ctx.font = 'bold 120px Arial';
        ctx.fillText(num > 0 ? num : 'GO!', WIDTH / 2, HEIGHT / 2 + 30);
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 20px Arial';
        ctx.fillText('Приготовься к гонке!', WIDTH / 2, HEIGHT / 2 + 90);
    }

    if (player.dead && raceState === 'RACING') {
        ctx.fillStyle = 'rgba(0,0,0,0.55)';
        ctx.fillRect(0, HEIGHT / 2 - 60, WIDTH, 120);
        ctx.textAlign = 'center';
        ctx.fillStyle = '#ff4433';
        ctx.font = 'bold 40px Arial';
        ctx.fillText('МАШИНА УНИЧТОЖЕНА', WIDTH / 2, HEIGHT / 2 - 5);
        ctx.fillStyle = '#fff';
        ctx.font = '19px Arial';
        const sec = Math.max(0, player.respawnTimer / 60).toFixed(1);
        ctx.fillText(`Возрождение на трассе через ${sec} с...`, WIDTH / 2, HEIGHT / 2 + 32);
    }

    if (raceState === 'FINISHED') {
        ctx.fillStyle = 'rgba(0,0,0,0.72)';
        ctx.fillRect(0, 0, WIDTH, HEIGHT);

        const finalStandings = getStandings();
        const playerPlace = finalStandings.findIndex(e => e.isPlayer) + 1;

        ctx.textAlign = 'center';
        ctx.fillStyle = '#ffdd44';
        ctx.font = 'bold 52px Arial';
        ctx.fillText('ФИНИШ!', WIDTH / 2, HEIGHT / 2 - 110);

        ctx.fillStyle = '#fff';
        ctx.font = 'bold 26px Arial';
        ctx.fillText(`Ваше место: ${playerPlace} из ${CAR_COUNT}`, WIDTH / 2, HEIGHT / 2 - 65);

        ctx.font = '20px Arial';
        ctx.fillText(`Машина: ${player.car.brand} ${player.car.model}`, WIDTH / 2, HEIGHT / 2 - 30);
        ctx.fillText(`Время гонки: ${(finishTime || raceTime).toFixed(2)} с`, WIDTH / 2, HEIGHT / 2 + 0);
        const bestStr = player.bestLap ? player.bestLap.toFixed(2) + ' с' : '--';
        ctx.fillText(`Лучший круг: ${bestStr}`, WIDTH / 2, HEIGHT / 2 + 30);
        ctx.fillStyle = '#ffdd44';
        ctx.fillText(`Очки: ${player.score}`, WIDTH / 2, HEIGHT / 2 + 60);

        ctx.fillStyle = '#aaa';
        ctx.font = '18px Arial';
        ctx.fillText('R — перезапустить гонку • M / Esc — выбор машины', WIDTH / 2, HEIGHT / 2 + 110);
    }
}

function draw() {
    if (gameScreen === 'CAR_SELECT') {
        drawCarSelect();
    } else {
        drawRace();
    }
}

// === ИГРОВОЙ ЦИКЛ ===
let lastTime = performance.now();
function gameLoop(now) {
    let dt = (now - lastTime) / 1000;
    lastTime = now;
    if (dt > 0.05) dt = 0.05;

    update(dt);
    draw();
    requestAnimationFrame(gameLoop);
}

requestAnimationFrame(gameLoop);