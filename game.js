const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const WIDTH = canvas.width;
const HEIGHT = canvas.height;

// === ПАРАМЕТРЫ ОВАЛЬНОЙ ТРАССЫ ===
const CX1 = 250;
const CX2 = 650;
const CY = 300;
const R = 135;
const HALF_ROAD = 44;

const STRAIGHT = CX2 - CX1;
const ARC = Math.PI * R;
const TOTAL_LEN = 2 * STRAIGHT + 2 * ARC;

// Перевод внутренней скорости в км/ч
const KMH = 45;
const EXPLODE_KMH = 200; // порог мгновенного взрыва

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

// === ПРЕДРЕНДЕР МИРА (как было) ===
const worldCanvas = document.createElement('canvas');
worldCanvas.width = WIDTH;
worldCanvas.height = HEIGHT;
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
    wctx.fillRect(0, 0, WIDTH, HEIGHT);
    wctx.fillStyle = '#51993f';
    for (let x = 0; x < WIDTH; x += 60) {
        wctx.fillRect(x, 0, 30, HEIGHT);
    }

    // Озеро
    wctx.fillStyle = '#b08a5a';
    wctx.beginPath();
    wctx.ellipse(450, 300, 175, 70, 0, 0, Math.PI * 2);
    wctx.fill();

    wctx.fillStyle = '#3b93cf';
    wctx.beginPath();
    wctx.ellipse(450, 300, 155, 55, 0, 0, Math.PI * 2);
    wctx.fill();

    wctx.strokeStyle = 'rgba(255,255,255,0.25)';
    wctx.lineWidth = 2;
    for (let i = 0; i < 4; i++) {
        wctx.beginPath();
        wctx.ellipse(450, 300, 40 + i * 28, 14 + i * 10, 0, 0.2, 2.4);
        wctx.stroke();
    }

    // Деревья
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

    // Трасса
    wctx.lineJoin = 'round';
    wctx.lineCap = 'round';

    wctx.strokeStyle = '#4d5358';
    wctx.lineWidth = (HALF_ROAD + 10) * 2;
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

    // Пунктир
    wctx.fillStyle = '#d8dde2';
    for (let s = 0; s < TOTAL_LEN; s += 36) {
        const p = pointAt(s, 0);
        wctx.save();
        wctx.translate(p.x, p.y);
        wctx.rotate(p.angle);
        wctx.fillRect(-10, -2, 18, 4);
        wctx.restore();
    }

    // Трибуны
    const crowdColors = ['#ff3b5c', '#ffffff', '#2e86ff', '#ffd633', '#ff7a00', '#e0e0e0'];
    for (let s = 0; s < TOTAL_LEN; s += 8) {
        const p = pointAt(s, HALF_ROAD + 14);
        const p2 = pointAt(s, HALF_ROAD + 48);
        const cx = (p.x + p2.x) / 2;
        const cy = (p.y + p2.y) / 2;

        wctx.fillStyle = crowdColors[Math.floor((s * 7) % crowdColors.length)];
        wctx.beginPath();
        wctx.arc(cx, cy, 6, 0, Math.PI * 2);
        wctx.fill();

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
    color: '#00a2ff',
    health: 100,
    dead: false,
    respawnTimer: 0,
    invulnerable: 0
};

// === СОПЕРНИКИ ===
const aiCars = [
    { s: 140, baseSpeed: 3.4, speed: 3.4, offset: 22, color: '#ff3b5c', wrecked: false, respawnTimer: 0, stunned: 0 },
    { s: 260, baseSpeed: 3.8, speed: 3.8, offset: -24, color: '#ffd633', wrecked: false, respawnTimer: 0, stunned: 0 },
    { s: 420, baseSpeed: 3.2, speed: 3.2, offset: 5, color: '#33cc66', wrecked: false, respawnTimer: 0, stunned: 0 },
    { s: 580, baseSpeed: 3.6, speed: 3.6, offset: -25, color: '#b84dff', wrecked: false, respawnTimer: 0, stunned: 0 },
    { s: 760, baseSpeed: 3.5, speed: 3.5, offset: 24, color: '#ff8800', wrecked: false, respawnTimer: 0, stunned: 0 },
    { s: 920, baseSpeed: 3.3, speed: 3.3, offset: -5, color: '#ffffff', wrecked: false, respawnTimer: 0, stunned: 0 },
    { s: 1100, baseSpeed: 3.7, speed: 3.7, offset: 22, color: '#00e5ff', wrecked: false, respawnTimer: 0, stunned: 0 }
];

// === ЭФФЕКТЫ ===
let particles = [];
let rings = [];
let screenShakeTime = 0;
let screenShakePower = 0;
let damageFlash = 0;

function shake(power, duration) {
    screenShakePower = Math.max(screenShakePower, power);
    screenShakeTime = Math.max(screenShakeTime, duration);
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

function spawnExplosion(x, y, carColor) {
    // Ударная волна
    rings.push({
        x, y,
        r: 10,
        maxR: 85,
        life: 24,
        maxLife: 24,
        color: '#ffbb33'
    });

    // Огонь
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

    // Искры
    spawnSparks(x, y, 28);

    // Дым
    for (let i = 0; i < 14; i++) {
        spawnSmoke(x, y, true);
    }

    // Обломки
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

function updateParticles() {
    for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;

        if (p.type === 'spark' || p.type === 'debris') {
            p.vx *= 0.96;
            p.vy *= 0.96;
        }
        if (p.type === 'smoke' || p.type === 'fire') {
            p.vx *= 0.94;
            p.vy *= 0.94;
            p.size *= 1.02;
        }
        if (p.type === 'debris') {
            p.rot += p.vrot;
        }

        p.life--;
        if (p.life <= 0) {
            particles.splice(i, 1);
        }
    }

    for (let i = rings.length - 1; i >= 0; i--) {
        const r = rings[i];
        r.r += (r.maxR - r.r) * 0.18;
        r.life--;
        if (r.life <= 0) rings.splice(i, 1);
    }
}

function drawParticles() {
    // Дым и огонь
    particles.forEach(p => {
        const t = p.life / p.maxLife;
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
            ctx.arc(p.x, p.y, p.size * t, 0, Math.PI * 2);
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

    // Ударные волны
    rings.forEach(r => {
        const t = r.life / r.maxLife;
        ctx.globalAlpha = t * 0.85;
        ctx.strokeStyle = r.color;
        ctx.lineWidth = 4 * t + 1;
        ctx.beginPath();
        ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
        ctx.stroke();
    });

    ctx.globalAlpha = 1;
}

// === УНИЧТОЖЕНИЕ И ВОЗРОЖДЕНИЕ ===
function killPlayer() {
    if (player.dead) return;
    player.dead = true;
    player.respawnTimer = 115; // ~2 секунды
    player.speed = 0;
    player.health = 0;
    spawnExplosion(player.x, player.y, player.color);
    shake(16, 0.55);
    damageFlash = 25;
}

function wreckAICar(car) {
    if (car.wrecked) return;
    car.wrecked = true;
    car.respawnTimer = 90 + Math.floor(Math.random() * 60);
    const p = pointAt(car.s, car.offset);
    spawnExplosion(p.x, p.y, car.color);
}

function findSafeSpawnS() {
    for (let tries = 0; tries < 30; tries++) {
        const s = (Math.random() * TOTAL_LEN);
        const p = pointAt(s, -14);
        const blocked = aiCars.some(car => {
            if (car.wrecked) return false;
            const ap = pointAt(car.s, car.offset);
            return Math.hypot(ap.x - p.x, ap.y - p.y) < 130;
        });
        if (!blocked) return s;
    }
    return 40;
}

function respawnPlayer() {
    const s = findSafeSpawnS();
    const p = pointAt(s, -14);
    player.x = p.x;
    player.y = p.y;
    player.angle = p.angle;
    player.speed = 0;
    player.health = 100;
    player.dead = false;
    player.respawnTimer = 0;
    player.invulnerable = 120; // ~2 сек мигания и защиты
}

// === УПРАВЛЕНИЕ ===
const keys = {};
window.addEventListener('keydown', (e) => {
    keys[e.code] = true;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
    }
    if (e.code === 'KeyR' && !player.dead) {
        // Ручной возврат на трассу (без взрыва)
        const s = findSafeSpawnS();
        const p = pointAt(s, -14);
        player.x = p.x;
        player.y = p.y;
        player.angle = p.angle;
        player.speed = 0;
    }
});
window.addEventListener('keyup', (e) => {
    keys[e.code] = false;
});

function update() {
    // Таймеры экрана
    if (screenShakeTime > 0) {
        screenShakeTime--;
        if (screenShakeTime === 0) screenShakePower = 0;
    }
    if (damageFlash > 0) damageFlash--;
    if (player.invulnerable > 0) player.invulnerable--;

    updateParticles();

    // Обновление соперников
    aiCars.forEach(car => {
        if (car.wrecked) {
            car.respawnTimer--;
            if (car.respawnTimer <= 0) {
                car.wrecked = false;
                car.s = Math.random() * TOTAL_LEN;
                car.speed = car.baseSpeed;
                car.stunned = 0;
            }
            return;
        }

        if (car.stunned > 0) {
            car.stunned--;
            car.s += car.speed * 0.25;
        } else {
            car.s += car.speed;
        }
    });

    // Если игрок мёртв — ждём возрождения
    if (player.dead) {
        player.respawnTimer--;
        if (player.respawnTimer <= 0) {
            respawnPlayer();
        }
        return;
    }

    // Управление игроком
    const up = keys['KeyW'] || keys['ArrowUp'];
    const down = keys['KeyS'] || keys['ArrowDown'];
    const left = keys['KeyA'] || keys['ArrowLeft'];
    const right = keys['KeyD'] || keys['ArrowRight'];

    const healthFactor = player.health < 30 ? 0.82 : 1; // повреждённый двигатель чуть слабее

    if (up) {
        player.speed += player.accel * healthFactor;
    } else if (down) {
        player.speed -= player.accel * 1.3;
    } else {
        player.speed *= 0.985;
    }

    const currentMaxSpeed = player.maxSpeed * healthFactor;
    if (player.speed > currentMaxSpeed) player.speed = currentMaxSpeed;
    if (player.speed < -2) player.speed = -2;

    if (Math.abs(player.speed) > 0.15) {
        const dir = player.speed > 0 ? 1 : -1;
        if (left) player.angle -= player.turnSpeed * dir;
        if (right) player.angle += player.turnSpeed * dir;
    }

    const newX = player.x + Math.cos(player.angle) * player.speed;
    const newY = player.y + Math.sin(player.angle) * player.speed;
    const dist = distToTrack(newX, newY);
    const kmh = Math.abs(player.speed) * KMH;

    // Проверка вылета с трассы / удара о барьер
    if (dist > HALF_ROAD) {
        if (dist > HALF_ROAD + 14 && kmh >= EXPLODE_KMH) {
            // Влетел в барьер/трибуны на 200+ км/ч
            player.x = newX;
            player.y = newY;
            killPlayer();
            return;
        } else if (dist > HALF_ROAD + 38) {
            // Сильно ушёл с трассы — отбрасываем обратно и тормозим
            player.speed *= -0.25;
            if (kmh > 70 && player.invulnerable <= 0) {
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
            // Просто трава — сопротивление
            player.speed *= 0.92;
        }
    }

    // Применяем движение
    player.x = newX;
    player.y = newY;

    // Столкновения с машинами-соперниками
    for (let i = 0; i < aiCars.length; i++) {
        const car = aiCars[i];
        if (car.wrecked) continue;

        const ap = pointAt(car.s, car.offset);
        const dx = player.x - ap.x;
        const dy = player.y - ap.y;
        const d = Math.hypot(dx, dy);

        if (d < 27) {
            const nx = d > 0.01 ? dx / d : 1;
            const ny = d > 0.01 ? dy / d : 0;

            // Расталкиваем
            const push = 27 - d;
            player.x += nx * push;
            player.y += ny * push;

            if (player.invulnerable > 0) continue;

            const impactKmh = Math.abs(player.speed) * KMH;

            if (impactKmh >= EXPLODE_KMH) {
                // Жёсткое столкновение на 200+ — взрыв обоих
                wreckAICar(car);
                killPlayer();
                return;
            } else if (impactKmh > 35) {
                // Урон и искры
                const dmg = Math.round((impactKmh - 30) * 0.30);
                player.health -= dmg;
                damageFlash = 16;
                shake(6 + Math.min(6, dmg * 0.15), 0.22);
                spawnSparks((player.x + ap.x) / 2, (player.y + ap.y) / 2, 10 + Math.floor(dmg / 5));

                // Отскок игрока
                player.speed *= -0.35;
                player.x += nx * 8;
                player.y += ny * 8;

                // Соперника оглушаем и слегка сдвигаем по ширине трассы
                car.stunned = 35;
                const sideDot = nx * Math.cos(ap.angle) + ny * Math.sin(ap.angle);
                car.offset = Math.max(-HALF_ROAD + 14, Math.min(HALF_ROAD - 14, car.offset + sideDot * 12));

                if (player.health <= 0) {
                    player.health = 0;
                    killPlayer();
                    return;
                }
            }
        }
    }

    // Дым и искры от повреждений
    if (player.health < 50 && Math.random() < 0.4) {
        const rearX = player.x - Math.cos(player.angle) * 16;
        const rearY = player.y - Math.sin(player.angle) * 16;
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

    // Тень
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fillRect(-20, -9, 44, 22);

    // Колёса
    ctx.fillStyle = '#151515';
    ctx.fillRect(-15, -13, 10, 5);
    ctx.fillRect(-15, 8, 10, 5);
    ctx.fillRect(10, -13, 10, 5);
    ctx.fillRect(10, 8, 10, 5);

    // Кузов
    ctx.fillStyle = bodyColor;
    ctx.beginPath();
    ctx.moveTo(23, 0);
    ctx.lineTo(10, -9);
    ctx.lineTo(-19, -9);
    ctx.lineTo(-21, 9);
    ctx.lineTo(10, 9);
    ctx.closePath();
    ctx.fill();

    // Повреждения на кузове
    if (isPlayer && player.health < 75) {
        ctx.fillStyle = 'rgba(0,0,0,0.28)';
        ctx.fillRect(-10, -8, 12, 16);
    }
    if (isPlayer && player.health < 40) {
        ctx.fillStyle = 'rgba(0,0,0,0.45)';
        ctx.fillRect(2, -6, 10, 12);
    }

    // Полоса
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
    // Фон под тряску
    ctx.fillStyle = '#5aa647';
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    ctx.save();
    if (screenShakeTime > 0) {
        const power = screenShakePower * (screenShakeTime / 20);
        ctx.translate(
            (Math.random() - 0.5) * power * 2,
            (Math.random() - 0.5) * power * 2
        );
    }

    // Мир
    ctx.drawImage(worldCanvas, 0, 0);

    // Машины-соперники
    aiCars.forEach(car => {
        if (car.wrecked) return;
        const p = pointAt(car.s, car.offset);
        drawCar(p.x, p.y, p.angle, car.color, false);
    });

    // Игрок (если жив; при неуязвимости мигает)
    if (!player.dead) {
        const blink = player.invulnerable > 0 && Math.floor(Date.now() / 90) % 2 === 0;
        if (!blink) {
            drawCar(player.x, player.y, player.angle, player.color, true);
        }
    }

    // Частицы (взрывы, искры, дым поверх)
    drawParticles();

    ctx.restore();

    // Красная вспышка урона
    if (damageFlash > 0) {
        ctx.fillStyle = `rgba(255, 0, 0, ${(damageFlash / 25) * 0.35})`;
        ctx.fillRect(0, 0, WIDTH, HEIGHT);
    }

    // === HUD ===
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillRect(10, 10, 340, 86);

    ctx.fillStyle = '#fff';
    ctx.font = 'bold 14px Arial';
    ctx.textAlign = 'left';
    ctx.fillText('WASD / Стрелки — газ, тормоз, руль (R — на трассу)', 20, 30);

    // Скорость
    const speedKmh = Math.round(Math.abs(player.speed) * KMH);
    ctx.fillStyle = speedKmh >= EXPLODE_KMH ? '#ff5533' : '#ffffff';
    ctx.font = 'bold 16px Arial';
    ctx.fillText(`Скорость: ${speedKmh} км/ч` + (speedKmh >= EXPLODE_KMH ? '  ОПАСНО!' : ''), 20, 52);

    // Шкала прочности
    ctx.fillStyle = '#444';
    ctx.fillRect(20, 64, 200, 14);
    const hpColor = player.health > 50 ? '#33dd66' : (player.health > 25 ? '#ffcc00' : '#ff3344');
    ctx.fillStyle = hpColor;
    ctx.fillRect(20, 64, Math.max(0, (200 * player.health) / 100), 14);

    ctx.strokeStyle = '#aaa';
    ctx.lineWidth = 1;
    ctx.strokeRect(20, 64, 200, 14);

    ctx.fillStyle = '#fff';
    ctx.font = '12px Arial';
    ctx.fillText(`Прочность: ${Math.max(0, Math.round(player.health))}%`, 228, 76);

    // Надпись при смерти / возрождении
    if (player.dead) {
        ctx.fillStyle = 'rgba(0,0,0,0.55)';
        ctx.fillRect(0, HEIGHT / 2 - 70, WIDTH, 140);

        ctx.textAlign = 'center';
        ctx.fillStyle = '#ff4433';
        ctx.font = 'bold 42px Arial';
        ctx.fillText('МАШИНА УНИЧТОЖЕНА', WIDTH / 2, HEIGHT / 2 - 10);

        ctx.fillStyle = '#fff';
        ctx.font = '20px Arial';
        const sec = Math.max(0, (player.respawnTimer / 60)).toFixed(1);
        ctx.fillText(`Возрождение через ${sec} с...`, WIDTH / 2, HEIGHT / 2 + 32);
    } else if (player.invulnerable > 0) {
        ctx.textAlign = 'center';
        ctx.fillStyle = 'rgba(0, 255, 255, 0.85)';
        ctx.font = 'bold 18px Arial';
        ctx.fillText('ЗАЩИТА ПОСЛЕ ВОЗРОЖДЕНИЯ', WIDTH / 2, 30);
    }
}

function gameLoop() {
    update();
    draw();
    requestAnimationFrame(gameLoop);
}

gameLoop();