const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const WIDTH = canvas.width;
const HEIGHT = canvas.height;

// === ПАРАМЕТРЫ ОВАЛЬНОЙ ТРАССЫ (СТАДИОН) ===
const CX1 = 250;      // центр левого полукруга
const CX2 = 650;      // центр правого полукруга
const CY = 300;       // центр по вертикали
const R = 135;        // радиус поворотов (по центру дороги)
const HALF_ROAD = 44; // половина ширины асфальта (88px ширина)

const STRAIGHT = CX2 - CX1;           // длина прямой
const ARC = Math.PI * R;              // длина полукруга
const TOTAL_LEN = 2 * STRAIGHT + 2 * ARC;

// Получить точку на трассе по дистанции s и смещению offset от центра
// offset > 0 — наружу от овала, offset < 0 — внутрь
function pointAt(s, offset = 0) {
    let u = ((s % TOTAL_LEN) + TOTAL_LEN) % TOTAL_LEN;

    // 1. Верхняя прямая (слева направо)
    if (u < STRAIGHT) {
        return {
            x: CX1 + u,
            y: CY - R - offset,
            angle: 0
        };
    }
    u -= STRAIGHT;

    // 2. Правый поворот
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

    // 3. Нижняя прямая (справа налево)
    if (u < STRAIGHT) {
        return {
            x: CX2 - u,
            y: CY + R + offset,
            angle: Math.PI
        };
    }
    u -= STRAIGHT;

    // 4. Левый поворот
    const a = Math.PI / 2 + u / R;
    const rad = R + offset;
    return {
        x: CX1 + Math.cos(a) * rad,
        y: CY + Math.sin(a) * rad,
        angle: a + Math.PI / 2
    };
}

// Точное расстояние от точки до центральной линии овала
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

// === ПРЕДРЕНДЕР СТАТИЧНОГО МИРА ===
const worldCanvas = document.createElement('canvas');
worldCanvas.width = WIDTH;
worldCanvas.height = HEIGHT;
const wctx = worldCanvas.getContext('2d');

function traceOval(c, offset = 0) {
    c.beginPath();
    const rad = R + offset;
    // Верхняя прямая
    c.moveTo(CX1, CY - rad);
    c.lineTo(CX2, CY - rad);
    // Правый полукруг
    c.arc(CX2, CY, rad, -Math.PI / 2, Math.PI / 2, false);
    // Нижняя прямая
    c.lineTo(CX1, CY + rad);
    // Левый полукруг
    c.arc(CX1, CY, rad, Math.PI / 2, Math.PI * 1.5, false);
    c.closePath();
}

function renderWorld() {
    // 1. Трава с полосами
    wctx.fillStyle = '#5aa647';
    wctx.fillRect(0, 0, WIDTH, HEIGHT);
    wctx.fillStyle = '#51993f';
    for (let x = 0; x < WIDTH; x += 60) {
        wctx.fillRect(x, 0, 30, HEIGHT);
    }

    // 2. Внутреннее поле: озеро и деревья
    // Песчаный берег озера
    wctx.fillStyle = '#b08a5a';
    wctx.beginPath();
    wctx.ellipse(450, 300, 175, 70, 0, 0, Math.PI * 2);
    wctx.fill();

    // Вода
    wctx.fillStyle = '#3b93cf';
    wctx.beginPath();
    wctx.ellipse(450, 300, 155, 55, 0, 0, Math.PI * 2);
    wctx.fill();

    // Блики на воде
    wctx.strokeStyle = 'rgba(255,255,255,0.25)';
    wctx.lineWidth = 2;
    for (let i = 0; i < 4; i++) {
        wctx.beginPath();
        wctx.ellipse(450, 300, 40 + i * 28, 14 + i * 10, 0, 0.2, 2.4);
        wctx.stroke();
    }

    // Деревья во внутреннем поле
    function drawTree(tx, ty, r) {
        wctx.fillStyle = 'rgba(0,0,0,0.22)';
        wctx.beginPath();
        wctx.arc(tx + 5, ty + 6, r, 0, Math.PI * 2);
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
        [315, 235, 24], [585, 235, 24],
        [330, 365, 26], [570, 365, 26],
        [450, 220, 22], [450, 380, 22]
    ].forEach(([x, y, r]) => drawTree(x, y, r));

    // 3. Трибуны снаружи овала
    // Внешняя серая подложка трибун
    wctx.lineJoin = 'round';
    wctx.lineCap = 'round';

    // Тёмный внешний барьер/отбойник
    wctx.strokeStyle = '#4d5358';
    wctx.lineWidth = (HALF_ROAD + 10) * 2;
    traceOval(wctx, 0);
    wctx.stroke();

    // Белая линия по краю асфальта
    wctx.strokeStyle = '#f2f2f2';
    wctx.lineWidth = (HALF_ROAD + 2) * 2;
    traceOval(wctx, 0);
    wctx.stroke();

    // Асфальт
    wctx.strokeStyle = '#676d73';
    wctx.lineWidth = HALF_ROAD * 2;
    traceOval(wctx, 0);
    wctx.stroke();

    // Пунктирная разметка по центру
    wctx.fillStyle = '#d8dde2';
    for (let s = 0; s < TOTAL_LEN; s += 36) {
        const p = pointAt(s, 0);
        wctx.save();
        wctx.translate(p.x, p.y);
        wctx.rotate(p.angle);
        wctx.fillRect(-10, -2, 18, 4);
        wctx.restore();
    }

    // Трибуны снаружи (цветная толпа по всему периметру)
    const crowdColors = ['#ff3b5c', '#ffffff', '#2e86ff', '#ffd633', '#ff7a00', '#e0e0e0'];
    for (let s = 0; s < TOTAL_LEN; s += 8) {
        const p = pointAt(s, HALF_ROAD + 14);
        const p2 = pointAt(s, HALF_ROAD + 48);
        const cx = (p.x + p2.x) / 2;
        const cy = (p.y + p2.y) / 2;
        const nx = (p2.x - p.x);
        const ny = (p2.y - p.y);

        wctx.fillStyle = crowdColors[Math.floor((s * 7) % crowdColors.length)];
        wctx.beginPath();
        wctx.arc(cx, cy, 6, 0, Math.PI * 2);
        wctx.fill();

        // Небольшой разделитель секторов
        if (Math.floor(s / 8) % 6 === 0) {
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
const startPos = pointAt(40, -20);
const player = {
    x: startPos.x,
    y: startPos.y,
    angle: startPos.angle,
    speed: 0,
    maxSpeed: 6.5,
    accel: 0.16,
    turnSpeed: 0.052,
    color: '#00a2ff'
};

// === МАШИНЫ-СОПЕРНИКИ (как на скриншоте) ===
const aiCars = [
    { s: 140, speed: 3.4, offset: 22, color: '#ff3b5c' },
    { s: 260, speed: 3.8, offset: -24, color: '#ffd633' },
    { s: 420, speed: 3.2, offset: 5, color: '#33cc66' },
    { s: 580, speed: 3.6, offset: -25, color: '#b84dff' },
    { s: 760, speed: 3.5, offset: 24, color: '#ff8800' },
    { s: 920, speed: 3.3, offset: -5, color: '#ffffff' },
    { s: 1100, speed: 3.7, offset: 22, color: '#00e5ff' }
];

// === УПРАВЛЕНИЕ (e.code — работает в любой раскладке) ===
const keys = {};
window.addEventListener('keydown', (e) => {
    keys[e.code] = true;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
    }
    if (e.code === 'KeyR') {
        // Респавн на трассе
        const sp = pointAt(40, -20);
        player.x = sp.x;
        player.y = sp.y;
        player.angle = sp.angle;
        player.speed = 0;
    }
});
window.addEventListener('keyup', (e) => {
    keys[e.code] = false;
});

function update() {
    const up = keys['KeyW'] || keys['ArrowUp'];
    const down = keys['KeyS'] || keys['ArrowDown'];
    const left = keys['KeyA'] || keys['ArrowLeft'];
    const right = keys['KeyD'] || keys['ArrowRight'];

    if (up) {
        player.speed += player.accel;
    } else if (down) {
        player.speed -= player.accel * 1.3;
    } else {
        player.speed *= 0.985;
    }

    if (player.speed > player.maxSpeed) player.speed = player.maxSpeed;
    if (player.speed < -2) player.speed = -2;

    if (Math.abs(player.speed) > 0.15) {
        const dir = player.speed > 0 ? 1 : -1;
        if (left) player.angle -= player.turnSpeed * dir;
        if (right) player.angle += player.turnSpeed * dir;
    }

    const newX = player.x + Math.cos(player.angle) * player.speed;
    const newY = player.y + Math.sin(player.angle) * player.speed;

    const dist = distToTrack(newX, newY);

    // На траве ехать медленно
    if (dist > HALF_ROAD) {
        player.speed *= 0.92;
    }

    player.x = newX;
    player.y = newY;

    // Двигаем машины-соперники по трассе
    aiCars.forEach(car => {
        car.s += car.speed;
    });
}

// Отрисовка машины (вид сверху)
function drawCar(x, y, angle, bodyColor, isPlayer = false) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);

    // Тень
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fillRect(-20, -9, 44, 22);

    // Колёса
    ctx.fillStyle = '#151515';
    ctx.fillRect(-15, -13, 10, 5);
    ctx.fillRect(-15, 8, 10, 5);
    ctx.fillRect(10, -13, 10, 5);
    ctx.fillRect(10, 8, 10, 5);

    // Кузов (болид/спорткар)
    ctx.fillStyle = bodyColor;
    ctx.beginPath();
    ctx.moveTo(23, 0);       // нос
    ctx.lineTo(10, -9);
    ctx.lineTo(-19, -9);
    ctx.lineTo(-21, 9);
    ctx.lineTo(10, 9);
    ctx.closePath();
    ctx.fill();

    // Полоса/акцент
    ctx.fillStyle = isPlayer ? '#ffffff' : 'rgba(0,0,0,0.35)';
    ctx.fillRect(-8, -2, 22, 4);

    // Кокпит
    ctx.fillStyle = '#121820';
    ctx.beginPath();
    ctx.ellipse(4, 0, 7, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Антикрыло
    ctx.fillStyle = '#1e1e1e';
    ctx.fillRect(-23, -10, 4, 20);

    ctx.restore();
}

function draw() {
    ctx.clearRect(0, 0, WIDTH, HEIGHT);

    // Фон
    ctx.drawImage(worldCanvas, 0, 0);

    // Машины-соперники
    aiCars.forEach(car => {
        const p = pointAt(car.s, car.offset);
        drawCar(p.x, p.y, p.angle, car.color, false);
    });

    // Машина игрока
    drawCar(player.x, player.y, player.angle, player.color, true);

    // HUD
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.fillRect(10, 10, 310, 58);

    ctx.fillStyle = '#fff';
    ctx.font = 'bold 15px Arial';
    ctx.textAlign = 'left';
    ctx.fillText('WASD / Стрелки — газ, тормоз, руль', 20, 32);
    ctx.fillText('Скорость: ' + Math.round(Math.abs(player.speed) * 45) + ' км/ч  (R — на трассу)', 20, 54);
}

function gameLoop() {
    update();
    draw();
    requestAnimationFrame(gameLoop);
}

gameLoop();