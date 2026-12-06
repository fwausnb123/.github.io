const { W, H, RADII, IMAGE_PATHS, WIN_LEVEL, WIN_TARGET } = window.GAME_CONFIG;
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreDisplay = document.getElementById('scoreDisplay');
const fruitImages = IMAGE_PATHS.map(src => {
    const img = new Image();
    img.src = src;
    return img;
});
const dangerY = 70;
let fruits, currentFruit, score, cooldown, dangerFrames, state, targetCount;

function drawFruit(f) {
    const img = fruitImages[f.level];

    if (!img || !img.complete || img.naturalWidth === 0) {
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = '#999';
        ctx.fill();
        return;
    }

    const size = f.r * 2;
    ctx.drawImage(
        img,
        f.x - f.r,   
        f.y - f.r,   
        size,        
        size         
    );
}

function nextFruit(x) {
    const level = Math.floor(Math.random() * 2);
    const r = RADII[level];
    return { x: Math.max(r, Math.min(W - r, x)), y: r + 4, r, level, vx: 0, vy: 0 };
}

function resetGame() {
    fruits = [];
    currentFruit = nextFruit(W / 2);
    score = cooldown = dangerFrames = 0;
    scoreDisplay.textContent = score;
    state = 'playing';
    targetCount = 0;
}

function aim(event) {
    const box = canvas.getBoundingClientRect();
    const x = (event.clientX - box.left) * W / box.width;
    currentFruit.x = Math.max(currentFruit.r, Math.min(W - currentFruit.r, x));
}

canvas.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    canvas.setPointerCapture(event.pointerId);
    aim(event);
});
canvas.addEventListener('pointermove', event => {
    if (event.isPrimary) aim(event);
});
canvas.addEventListener('pointerup', event => {
    if (!canvas.hasPointerCapture(event.pointerId) || state !== 'playing' || cooldown) return;
    aim(event);
    fruits.push(currentFruit);
    currentFruit = nextFruit(currentFruit.x);
    cooldown = 24;
});
document.getElementById('restartBtn').addEventListener('click', resetGame);

function update() {
    if (state !== 'playing') return;
    const result = Physics.update(fruits);
    fruits = result.fruits;
    if (result.scoreDelta) {
        score += result.scoreDelta;
        scoreDisplay.textContent = score;
    }
    if (result.mergedLevel === WIN_LEVEL && ++targetCount >= WIN_TARGET) {
        state = 'won';
        return;
    }
    cooldown = Math.max(0, cooldown - 1);
    dangerFrames = Physics.isGameOver(fruits, dangerY) ? dangerFrames + 1 : 0;
    if (dangerFrames >= 90) state = 'lost';
}

function draw() {
    ctx.clearRect(0, 0, W, H);
    ctx.strokeStyle = '#ad5361';
    ctx.setLineDash([8, 8]);
    ctx.beginPath();
    ctx.moveTo(0, dangerY);
    ctx.lineTo(W, dangerY);
    ctx.stroke();
    for (const fruit of fruits) drawFruit(fruit);
    if (state === 'playing') {
        if (!cooldown) drawFruit(currentFruit);
        return;
    }
    ctx.fillStyle = '#16213ed9';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 32px sans-serif';
    ctx.textAlign = 'center';
    const title = state === 'won' ? '合成成功！' : '游戏结束';
    ctx.fillText(title + ' · 得分 ' + score, W / 2, H / 2);
}

const step = 1000 / 60;
let previous = performance.now();
let elapsed = 0;
function gameLoop(now) {
    elapsed += Math.min(now - previous, 100);
    previous = now;
    while (elapsed >= step) {
        update();
        elapsed -= step;
    }
    draw();
    requestAnimationFrame(gameLoop);
}
resetGame();
requestAnimationFrame(gameLoop);
