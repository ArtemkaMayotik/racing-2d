const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const WIDTH = canvas.width;
const HEIGHT = canvas.height;

const ROAD_LEFT = 60;
const ROAD_RIGHT = WIDTH - 60;
const ROAD_WIDTH = ROAD_RIGHT - ROAD_LEFT;

const laneMarks = [];
const laneMarkHeight = 40;
const laneMarkGap = 30;
const laneMarkSpeed = 5;

for (let y = -laneMarkHeight; y < HEIGHT; y += laneMarkHeight + laneMarkGap) {
    laneMarks.push({ y: y });
}

// === ИГРОК ===
const player = {
    x: WIDTH / 2,
    y: HEIGHT - 100,
    width: 36,
    height: 64,
    speed: 5,
    angle: 0 // наклон машины при повороте (в радианах)
};

// === УПРАВЛЕНИЕ ===
const keys = {};
window.addEventListener('keydown', (e) => {
    keys[e.key] = true;
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' '].includes(e.key)) {
        e.preventDefault();
    }
});
window.addEventListener('keyup', (e) => {
    keys[e.key] = false;
});

function update() {
    // Разметка едет вниз
    for (let i = 0; i < laneMarks.length; i++) {
        laneMarks[i].y += laneMarkSpeed;
        if (laneMarks[i].y > HEIGHT) {
            laneMarks[i].y = -laneMarkHeight;
        }
    }

    // Управление машиной
    const half = player.width / 2;
    if (keys['ArrowLeft'] && player.x - half > ROAD_LEFT) {
        player.x -= player.speed;
        player.angle = -0.15;
    } else if (keys['ArrowRight'] && player.x + half < ROAD_RIGHT) {
        player.x += player.speed;
        player.angle = 0.15;
    } else {
        // плавно выравниваем руль
        player.angle *= 0.85;
    }
}

// Рисуем машину с поворотом
function drawCar(x, y, w, h, bodyColor, glassColor, angle = 0) {
    ctx.save();
    ctx.translate(x, y + h / 2);
    ctx.rotate(angle);

    // Кузов
    ctx.fillStyle = bodyColor;
    ctx.fillRect(-w / 2, -h / 2, w, h);

    // Стёкла
    ctx.fillStyle = glassColor;
    ctx.fillRect(-w / 2 + 4, -h / 2 + 8, w - 8, h * 0.22);
    ctx.fillRect(-w / 2 + 4, h / 2 - 8 - h * 0.22, w - 8, h * 0.22);

    // Фары
    ctx.fillStyle = '#ffffaa';
    ctx.fillRect(-w / 2 + 3, -h / 2, 6, 4);
    ctx.fillRect(w / 2 - 9, -h / 2, 6, 4);

    // Задние фонари
    ctx.fillStyle = '#aa0000';
    ctx.fillRect(-w / 2 + 3, h / 2 - 4, 6, 4);
    ctx.fillRect(w / 2 - 9, h / 2 - 4, 6, 4);

    ctx.restore();
}

function draw() {
    // Трава
    ctx.fillStyle = '#1a4d1a';
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    // Асфальт
    ctx.fillStyle = '#444';
    ctx.fillRect(ROAD_LEFT, 0, ROAD_WIDTH, HEIGHT);

    // Края дороги
    ctx.fillStyle = '#fff';
    ctx.fillRect(ROAD_LEFT - 4, 0, 4, HEIGHT);
    ctx.fillRect(ROAD_RIGHT, 0, 4, HEIGHT);

    // Разметка
    const laneX = ROAD_LEFT + ROAD_WIDTH / 2;
    laneMarks.forEach(mark => {
        ctx.fillRect(laneX - 3, mark.y, 6, laneMarkHeight);
    });

    // Игрок
    drawCar(player.x, player.y, player.width, player.height, '#00aaff', '#aaddff', player.angle);
}

function gameLoop() {
    update();
    draw();
    requestAnimationFrame(gameLoop);
}

gameLoop();