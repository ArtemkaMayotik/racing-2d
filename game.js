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
let raceState = 'COUNTDOWN';
let countdown = 3.2;
let raceTime = 0;
let finishTime = null;

// === РЕЕСТР МАШИН (25 моделей, 5 марок × 5) ===
const CAR_MODELS = [
    // BMW
    { id: 'bmw_m3_e30', brand: 'BMW', model: 'M3 E30', year: 1986, power: 200, weight: 1200, topSpeed: 235, accel: 6.7, color: '#1e90ff' },
    { id: 'bmw_m3_g80', brand: 'BMW', model: 'M3 G80', year: 2021, power: 510, weight: 1730, topSpeed: 290, accel: 3.9, color: '#2ecc71' },
    { id: 'bmw_m5_e60', brand: 'BMW', model: 'M5 E60', year: 2005, power: 507, weight: 1830, topSpeed: 250, accel: 4.7, color: '#34495e' },
    { id: 'bmw_m1', brand: 'BMW', model: 'M1', year: 1978, power: 277, weight: 1300, topSpeed: 265, accel: 5.6, color: '#e67e22' },
    { id: 'bmw_i8', brand: 'BMW', model: 'i8', year: 2020, power: 374, weight: 1588, topSpeed: 250, accel: 4.4, color: '#9b59b6' },

    // Mercedes-Benz
    { id: 'mb_300sl', brand: 'Mercedes-Benz', model: '300SL Gullwing', year: 1954, power: 215, weight: 1295, topSpeed: 260, accel: 8.8, color: '#bdc3c7' },
    { id: 'mb_190e_evo2', brand: 'Mercedes-Benz', model: '190E 2.5-16 Evo II', year: 1990, power: 235, weight: 1340, topSpeed: 250, accel: 7.1, color: '#e74c3c' },
    { id: 'mb_slr_mclaren', brand: 'Mercedes-Benz', model: 'SLR McLaren', year: 2005, power: 626, weight: 1768, topSpeed: 334, accel: 3.8, color: '#f39c12' },
    { id: 'mb_amg_gt_bs', brand: 'Mercedes-Benz', model: 'AMG GT Black Series', year: 2021, power: 730, weight: 1845, topSpeed: 325, accel: 3.2, color: '#2c3e50' },
    { id: 'mb_a45s', brand: 'Mercedes-Benz', model: 'AMG A45 S', year: 2020, power: 421, weight: 1660, topSpeed: 270, accel: 3.9, color: '#1abc9c' },

    // Porsche
    { id: 'porsche_911_turbo_930', brand: 'Porsche', model: '911 Turbo 930', year: 1975, power: 260, weight: 1140, topSpeed: 250, accel: 5.5, color: '#c0392b' },
    { id: 'porsche_959', brand: 'Porsche', model: '959', year: 1987, power: 450, weight: 1450, topSpeed: 317, accel: 3.7, color: '#d35400' },
    { id: 'porsche_carrera_gt', brand: 'Porsche', model: 'Carrera GT', year: 2003, power: 612, weight: 1380, topSpeed: 330, accel: 3.9, color: '#f1c40f' },
    { id: 'porsche_911_gt3_rs_992', brand: 'Porsche', model: '911 GT3 RS 992', year: 2022, power: 525, weight: 1450, topSpeed: 296, accel: 3.2, color: '#27ae60' },
    { id: 'porsche_taycan_turbo_s', brand: 'Porsche', model: 'Taycan Turbo S', year: 2020, power: 761, weight: 2295, topSpeed: 260, accel: 2.8, color: '#3498db' },

    // Audi
    { id: 'audi_quattro_s1', brand: 'Audi', model: 'Quattro Sport S1', year: 1985, power: 476, weight: 1090, topSpeed: 240, accel: 3.1, color: '#ffffff' },
    { id: 'audi_rs2_avant', brand: 'Audi', model: 'RS2 Avant', year: 1994, power: 315, weight: 1595, topSpeed: 262, accel: 5.4, color: '#7f8c8d' },
    { id: 'audi_tt_rs', brand: 'Audi', model: 'TT RS', year: 2022, power: 400, weight: 1475, topSpeed: 250, accel: 3.7, color: '#2980b9' },
    { id: 'audi_r8_v10', brand: 'Audi', model: 'R8 V10 Performance', year: 2019, power: 620, weight: 1595, topSpeed: 331, accel: 3.1, color: '#8e44ad' },
    { id: 'audi_rs6_avant', brand: 'Audi', model: 'RS6 Avant', year: 2021, power: 600, weight: 2075, topSpeed: 280, accel: 3.6, color: '#95a5a6' },

    // Ford
    { id: 'ford_mustang_boss_429', brand: 'Ford', model: 'Mustang Boss 429', year: 1970, power: 375, weight: 1755, topSpeed: 220, accel: 5.1, color: '#e67e22' },
    { id: 'ford_sierra_rs500', brand: 'Ford', model: 'Sierra RS500 Cosworth', year: 1987, power: 224, weight: 1207, topSpeed: 248, accel: 6.2, color: '#ecf0f1' },
    { id: 'ford_escort_rs_cosworth', brand: 'Ford', model: 'Escort RS Cosworth', year: 1992, power: 220, weight: 1275, topSpeed: 225, accel: 6.1, color: '#3498db' },
    { id: 'ford_gt', brand: 'Ford', model: 'GT', year: 2017, power: 647, weight: 1385, topSpeed: 347, accel: 3.5, color: '#e74c3c' },
    { id: 'ford_f150_raptor_r', brand: 'Ford', model: 'F-150 Raptor R', year: 2023, power: 700, weight: 2750, topSpeed: 183, accel: 5.5, color: '#7f8c8d' }
];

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
    car: CAR_MODELS[0], // по умолчанию BMW M3 E30
    health: 100,
    dead: false,
    respawnTimer: 0,
    invulnerable: 0,
    nitro: 100,
    nitroActive: false,
    shieldTimer: 0,
    score: 0
};

// === СОПЕРНИКИ ===
let aiCars = [];

// === БОНУСЫ ===
const pickups = [];
let pickupSpawnTimer = 0;

// === ЭФФЕКТЫ ===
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
    floatTexts.push({
        x, y,
        text, color,
        life: 50,
        maxLife: 50
    });
}

function spawnSparks(x, y, count = 12) {
    for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const sp = 1 + Math.random() * 4;
        particles.push({
            type: 'spark',
            x, y,
            vx: Math.cos(a) * sp,
            vy: Math.sin(a) * sp,
            life: 15 + Math.random() * 15,
            maxLife: 30,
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
        life: 35 + Math.random() * 25,
        maxLife: 60,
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
        vx: Math.cos(spread) * sp,
        vy: Math.sin(spread) * sp,
        life: 10 + Math.random() * 10,
        maxLife: 20,
        size: 5 + Math.random() * 6,
        color: colors[Math.floor(Math.random() * colors.length)]
    });
}

function spawnExplosion(x, y, carColor) {
    rings.push({
        x, y,
        r: 10,
        maxR: 95,
        life: 24,
        maxLife: 24,
        color: '#ffbb33'
    });

    for (let i = 0; i < 36; i++) {
        const a = Math.random() * Math.PI * 2;
        const sp = 1.5 + Math.random() * 5;
        const colors = ['#ff3300', '#ff8800', '#ffdd00', '#ffffff'];
        particles.push({
            type: 'fire',
            x, y,
            vx: Math.cos(a) * sp,
            vy: Math.sin(a) * sp,
            life: 18 + Math.random() * 22,
            maxLife: 40,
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
            type: 'debris',
            x, y,
            vx: Math.cos(a) * sp,
            vy: Math.sin(a) * sp,
            rot: Math.random() * Math.PI * 2,
            vrot: (Math.random() - 0.5) * 0.4,
            life: 40 + Math.random() * 30,
            maxLife: 70,
            w: 4 + Math.random() * 6,
            h: 3 + Math.random() * 4,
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
        if (p.type === 'debris') {
            p.rot += p.vrot * f;
        }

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

// === СТАРТОВАЯ РЕШЁТКА И СБРОС ГОНКИ ===
function spawnPickup(type = null) {
    const types = ['nitro', 'repair', 'shield', 'coin'];
    const chosen = type || types[Math.floor(Math.random() * types.length)];
    const s = Math.random() * TOTAL_LEN;
    const offset = (Math.random() * 2 - 1) * (HALF_ROAD - 18);
    const pos = pointAt(s, offset);

    const tooClose = pickups.some(p => Math.hypot(p.x - pos.x, p.y - pos.y) < 90);
    if (tooClose) return;

    pickups.push({
        x: pos.x,
        y: pos.y,
        s, offset,
        type: chosen,
        radius: 15,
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

    // Игрок на BMW M3 E30
    player.car = CAR_MODELS[0];
    player.color = player.car.color;
    player.maxSpeed = player.car.topSpeed / 45;
    player.accel = player.car.power / 1250;
    player.turnSpeed = 0.052;

    const baseS = 90;
    const stepS = 35;
    const offsets = [-28, 28];

    // Соперники: случайные машины из списка
    aiCars = [];
    for (let i = 0; i < CAR_COUNT - 1; i++) {
        const slotS = baseS + i * stepS;
        const off = offsets[i % 2];
        const randomModel = CAR_MODELS[Math.floor(Math.random() * CAR_MODELS.length)];
        const p = pointAt(slotS, off);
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

    // Игрок на последнем слоте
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

    // Бонусы
    for (let i = 0; i < 12; i++) spawnPickup();
    pickupSpawnTimer = 180;
}

// === УНИЧТОЖЕНИЕ И ВОЗРОЖДЕНИЕ ===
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

// === УПРАВЛЕНИЕ ===
const keys = {};
window.addEventListener('keydown', (e) => {
    keys[e.code] = true;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
    }
    if (e.code === 'KeyR') {
        resetRace();
    }
});
window.addEventListener('keyup', (e) => {
    keys[e.code] = false;
});

// === БОНУСЫ ===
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

// === ТАБЛИЦА ПОЗИЦИЙ ===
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

// === ОСНОВНОЕ ОБНОВЛЕНИЕ ===
function update(dt) {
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

    if (raceState === 'FINISHED') {
        return;
    }

    raceTime += dt;

    // Соперники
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

        if (car.s >= TOTAL_LAPS * TOTAL_LEN) {
            car.finished = true;
        }
    });

    // Игрок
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

    // Нитро
    player.nitroActive = boostKey && player.nitro > 0 && player.speed >= 0;
    if (player.nitroActive) {
        player.nitro = Math.max(0, player.nitro - 0.65 * f);
        if (player.nitro === 0) player.nitroActive = false;
    } else {
        player.nitro = Math.min(100, player.nitro + 0.09 * f);
    }

    const healthFactor = player.health < 30 ? 0.82 : 1;
    const currentMaxSpeed = (player.nitroActive ? player.maxSpeed * 1.6 : player.maxSpeed) * healthFactor;
    const currentAccel = player.accel * (player.nitroActive ? 1.7 : 1) * healthFactor;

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

    // === КРУГИ ИГРОКА ===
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

    // Столкновения с соперниками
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

// === ОТРИСОВКА ===
function drawCar(x, y, angle, bodyColor, isPlayer = false) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);

    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fillRect(-22, -10, 48, 24);

    ctx.fillStyle = '#151515';
    ctx.fillRect(-17, -14, 11, 5);
    ctx.fillRect(-17, 9, 11, 5);
    ctx.fillRect(11, -14, 11, 5);
    ctx.fillRect(11, 9, 11, 5);

    ctx.fillStyle = bodyColor;
    ctx.beginPath();
    ctx.moveTo(25, 0);
    ctx.lineTo(11, -10);
    ctx.lineTo(-21, -10);
    ctx.lineTo(-23, 10);
    ctx.lineTo(11, 10);
    ctx.closePath();
    ctx.fill();

    if (isPlayer && player.health < 75) {
        ctx.fillStyle = 'rgba(0,0,0,0.28)';
        ctx.fillRect(-11, -9, 13, 18);
    }
    if (isPlayer && player.health < 40) {
        ctx.fillStyle = 'rgba(0,0,0,0.45)';
        ctx.fillRect(2, -7, 11, 14);
    }

    ctx.fillStyle = isPlayer ? '#ffffff' : 'rgba(0,0,0,0.35)';
    ctx.fillRect(-9, -2, 24, 4);

    ctx.fillStyle = '#121820';
    ctx.beginPath();
    ctx.ellipse(4, 0, 8, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#1e1e1e';
    ctx.fillRect(-26, -11, 4, 22);

    ctx.restore();
}

function draw() {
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

    // Соперники
    aiCars.forEach(car => {
        if (car.wrecked) return;
        const p = pointAt(car.s, car.offset);
        drawCar(p.x, p.y, p.angle, car.color, false);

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
            drawCar(player.x, player.y, player.angle, player.color, true);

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
    ctx.fillRect(10, 10, 365, 175);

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

    // Информация о машине игрока
    ctx.fillStyle = '#aaddff';
    ctx.font = 'bold 12px Arial';
    ctx.fillText(`${player.car.brand} ${player.car.model} (${player.car.year})`, 20, 78);
    ctx.fillStyle = '#cccccc';
    ctx.font = '11px Arial';
    ctx.fillText(`${player.car.power} л.с. • ${player.car.weight} кг • ${player.car.topSpeed} км/ч`, 20, 96);

    // Скорость
    const speedKmh = Math.round(Math.abs(player.speed) * KMH);
    ctx.fillStyle = player.nitroActive ? '#33ddff' : (speedKmh >= EXPLODE_KMH ? '#ff5533' : '#ffffff');
    ctx.font = 'bold 16px Arial';
    ctx.fillText(
        `Скорость: ${speedKmh} км/ч` +
        (player.nitroActive ? '  НИТРО!' : (speedKmh >= EXPLODE_KMH ? '  ОПАСНО!' : '')),
        20, 118
    );

    // HP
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

    // Нитро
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
    ctx.fillText('WASD/←→ руль • Space/Shift — нитро • R — рестарт', 20, 176);

    // === ТАБЛИЦА ПОЗИЦИЙ СПРАВА ===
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

    // Обратный отсчёт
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

    // Смерть игрока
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

    // Экран финиша
    if (raceState === 'FINISHED') {
        ctx.fillStyle = 'rgba(0,0,0,0.72)';
        ctx.fillRect(0, 0, WIDTH, HEIGHT);

        const finalStandings = getStandings();
        const playerPlace = finalStandings.findIndex(e => e.isPlayer) + 1;

        ctx.textAlign = 'center';
        ctx.fillStyle = '#ffdd44';
        ctx.font = 'bold 52px Arial';
        ctx.fillText('ФИНИШ!', WIDTH / 2, HEIGHT / 2 - 90);

        ctx.fillStyle = '#fff';
        ctx.font = 'bold 26px Arial';
        ctx.fillText(`Ваше место: ${playerPlace} из ${CAR_COUNT}`, WIDTH / 2, HEIGHT / 2 - 45);

        ctx.font = '20px Arial';
        ctx.fillText(`Время гонки: ${(finishTime || raceTime).toFixed(2)} с`, WIDTH / 2, HEIGHT / 2 - 5);
        const bestStr = player.bestLap ? player.bestLap.toFixed(2) + ' с' : '--';
        ctx.fillText(`Лучший круг: ${bestStr}`, WIDTH / 2, HEIGHT / 2 + 25);
        ctx.fillStyle = '#ffdd44';
        ctx.fillText(`Очки: ${player.score}`, WIDTH / 2, HEIGHT / 2 + 55);

        ctx.fillStyle = '#aaa';
        ctx.font = '18px Arial';
        ctx.fillText('Нажми R, чтобы перезапустить гонку', WIDTH / 2, HEIGHT / 2 + 105);
    }
}

// === ИГРОВОЙ ЦИКЛ ===
resetRace();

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