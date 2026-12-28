const Renderer = {
  canvas: document.getElementById('gameCanvas'),
  ctx: null,
  cellSize: 40,

  init() {
    this.ctx = this.canvas.getContext('2d');
    this.resize();
    window.addEventListener('resize', () => this.resize());
  },

  resize() {
    const container = document.getElementById('game-container');
    const size = Math.min(container.clientWidth - 20, container.clientHeight - 20, 420);
    this.canvas.width = size;
    this.canvas.height = size;
    this.cellSize = size / GRID_SIZE;
  },

  draw() {
    const { ctx, canvas, cellSize } = this;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // グリッド線
    ctx.strokeStyle = '#3d405b';
    ctx.lineWidth = 1;
    for (let i = 0; i <= GRID_SIZE; i++) {
      ctx.beginPath();
      ctx.moveTo(i * cellSize, 0);
      ctx.lineTo(i * cellSize, canvas.height);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, i * cellSize);
      ctx.lineTo(canvas.width, i * cellSize);
      ctx.stroke();
    }

    // 施設・ベルト描画
    for (let y = 0; y < GRID_SIZE; y++) {
      for (let x = 0; x < GRID_SIZE; x++) {
        const tile = GameState.grid[y][x];
        if (!tile) continue;

        const px = x * cellSize;
        const py = y * cellSize;

        if (tile.type === 'spawner') {
          ctx.fillStyle = '#f77f00';
          ctx.fillRect(px + 4, py + 4, cellSize - 8, cellSize - 8);
          ctx.fillStyle = '#fff';
          ctx.font = 'bold 12px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('採掘', px + cellSize / 2, py + cellSize / 2);
        } else if (tile.type === 'goal') {
          ctx.fillStyle = '#06d6a0';
          ctx.fillRect(px + 4, py + 4, cellSize - 8, cellSize - 8);
          ctx.fillStyle = '#1e1e24';
          ctx.font = 'bold 12px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('納品', px + cellSize / 2, py + cellSize / 2);
        } else if (tile.type === 'belt') {
          ctx.fillStyle = '#4a4e69';
          ctx.fillRect(px + 6, py + 6, cellSize - 12, cellSize - 12);

          ctx.save();
          ctx.translate(px + cellSize / 2, py + cellSize / 2);
          ctx.rotate(Math.atan2(tile.dir.dy, tile.dir.dx));
          ctx.fillStyle = '#4cc9f0';
          ctx.beginPath();
          ctx.moveTo(8, 0);
          ctx.lineTo(-6, -6);
          ctx.lineTo(-6, 6);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
      }
    }

    // アイテム描画
    for (const it of GameState.items) {
      const curX = it.x + (it.targetX - it.x) * Math.min(it.progress, 1);
      const curY = it.y + (it.targetY - it.y) * Math.min(it.progress, 1);
      const cx = (curX + 0.5) * cellSize;
      const cy = (curY + 0.5) * cellSize;

      ctx.fillStyle = '#ffd166';
      ctx.beginPath();
      ctx.arc(cx, cy, cellSize * 0.22, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#1e1e24';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }
};
