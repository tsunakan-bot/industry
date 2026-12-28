const scoreEl = document.getElementById('score');
const buttons = {
  belt: document.getElementById('btn-belt'),
  crafter: document.getElementById('btn-crafter'),
  spawner: document.getElementById('btn-spawner'),
  erase: document.getElementById('btn-erase')
};

function updateMoneyUI(amount) {
  scoreEl.textContent = amount;
}

// 初期化
GameState.init();
Renderer.init();
updateMoneyUI(GameState.money);

// ツール切り替え
Object.keys(buttons).forEach(toolKey => {
  buttons[toolKey].addEventListener('click', () => {
    GameState.tool = toolKey;
    Object.values(buttons).forEach(btn => btn.classList.remove('active'));
    buttons[toolKey].classList.add('active');
  });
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

  const tool = GameState.tool;
  if (tool === 'erase') {
    if (GameState.removeBuilding(cell.x, cell.y)) {
      updateMoneyUI(GameState.money);
    }
  } else if (tool === 'crafter' || tool === 'spawner') {
    if (GameState.placeBuilding(cell.x, cell.y, tool)) {
      updateMoneyUI(GameState.money);
    }
  }
}

function handleMove(e) {
  if (!isDrawing) return;
  const cell = getCellFromEvent(e);
  if (!cell || !lastCell) return;

  if (GameState.tool === 'erase') {
    if (GameState.removeBuilding(cell.x, cell.y)) {
      updateMoneyUI(GameState.money);
    }
    lastCell = cell;
    return;
  }

  // ベルトは指でなぞって連続敷設
  if (GameState.tool === 'belt') {
    const dx = cell.x - lastCell.x;
    const dy = cell.y - lastCell.y;
    if (Math.abs(dx) + Math.abs(dy) === 1) {
      const prevTile = GameState.grid[lastCell.y][lastCell.x];
      if (!prevTile) {
        GameState.placeBuilding(lastCell.x, lastCell.y, 'belt', { dx, dy });
      } else if (prevTile.type === 'belt') {
        prevTile.dir = { dx, dy };
      }

      const currTile = GameState.grid[cell.y][cell.x];
      if (!currTile) {
        GameState.placeBuilding(cell.x, cell.y, 'belt', { dx, dy });
      }
      updateMoneyUI(GameState.money);
      lastCell = cell;
    }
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

  GameState.update(dt, updateMoneyUI);
  Renderer.draw();

  requestAnimationFrame(loop);
}

requestAnimationFrame(loop);
