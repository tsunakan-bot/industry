const scoreEl = document.getElementById('score');
const btnBelt = document.getElementById('btn-belt');
const btnErase = document.getElementById('btn-erase');
const btnClear = document.getElementById('btn-clear');

// 初期化
GameState.init();
Renderer.init();

// ボタン操作
btnBelt.addEventListener('click', () => {
  GameState.tool = 'belt';
  btnBelt.classList.add('active');
  btnErase.classList.remove('active');
});

btnErase.addEventListener('click', () => {
  GameState.tool = 'erase';
  btnErase.classList.add('active');
  btnBelt.classList.remove('active');
});

btnClear.addEventListener('click', () => {
  GameState.clearBelts();
});

// タッチ・マウス操作
let isDrawing = false;
let lastCell = null;

function getCellFromEvent(e) {
  const rect = Renderer.canvas.getBoundingClientRect();
  const clientX = e.touches ? e.touches[0].clientX : e.clientX;
  const clientY = e.touches ? e.touches[0].clientY : e.clientY;
  const x = Math.floor((clientX - rect.left) / Renderer.cellSize);
  const y = Math.floor((clientY - rect.top) / Renderer.cellSize);
  if (x >= 0 && x < GRID_SIZE && y >= 0 && y < GRID_SIZE) {
    return { x, y };
  }
  return null;
}

function handleStart(e) {
  isDrawing = true;
  const cell = getCellFromEvent(e);
  if (!cell) return;
  lastCell = cell;

  if (GameState.tool === 'erase' && GameState.grid[cell.y][cell.x]?.type === 'belt') {
    GameState.grid[cell.y][cell.x] = null;
  }
}

function handleMove(e) {
  if (!isDrawing) return;
  const cell = getCellFromEvent(e);
  if (!cell || !lastCell) return;

  if (GameState.tool === 'erase') {
    if (GameState.grid[cell.y][cell.x]?.type === 'belt') {
      GameState.grid[cell.y][cell.x] = null;
    }
    lastCell = cell;
    return;
  }

  const dx = cell.x - lastCell.x;
  const dy = cell.y - lastCell.y;
  if (Math.abs(dx) + Math.abs(dy) === 1) {
    const prevTile = GameState.grid[lastCell.y][lastCell.x];
    if (!prevTile || prevTile.type === 'belt') {
      GameState.grid[lastCell.y][lastCell.x] = { type: 'belt', dir: { dx, dy } };
    }
    const currTile = GameState.grid[cell.y][cell.x];
    if (!currTile) {
      GameState.grid[cell.y][cell.x] = { type: 'belt', dir: { dx, dy } };
    }
    lastCell = cell;
  }
}

function handleEnd() {
  isDrawing = false;
  lastCell = null;
}

const canvas = Renderer.canvas;
canvas.addEventListener('touchstart', handleStart, { passive: false });
canvas.addEventListener('touchmove', handleMove, { passive: false });
canvas.addEventListener('touchend', handleEnd);
canvas.addEventListener('mousedown', handleStart);
canvas.addEventListener('mousemove', handleMove);
window.addEventListener('mouseup', handleEnd);

// メインループ
let lastTime = performance.now();
function loop(now) {
  const dt = (now - lastTime) / 1000;
  lastTime = now;

  GameState.update(dt, (newScore) => {
    scoreEl.textContent = newScore;
  });
  Renderer.draw();

  requestAnimationFrame(loop);
}

requestAnimationFrame(loop);
