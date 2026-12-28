const GRID_SIZE = 8;
const SPAWN_INTERVAL = 1.2;
const BELT_SPEED = 2.0;

const GameState = {
  score: 0,
  tool: 'belt',
  grid: Array.from({ length: GRID_SIZE }, () => Array(GRID_SIZE).fill(null)),
  items: [],
  spawnTimer: 0,
  spawnerPos: { x: 1, y: 1 },
  goalPos: { x: 6, y: 6 },

  init() {
    this.grid[this.spawnerPos.y][this.spawnerPos.x] = { type: 'spawner' };
    this.grid[this.goalPos.y][this.goalPos.x] = { type: 'goal' };
  },

  clearBelts() {
    for (let y = 0; y < GRID_SIZE; y++) {
      for (let x = 0; x < GRID_SIZE; x++) {
        if (this.grid[y][x]?.type === 'belt') {
          this.grid[y][x] = null;
        }
      }
    }
    this.items = [];
  },

  spawnItem() {
    const dirs = [{dx:1,dy:0}, {dx:0,dy:1}, {dx:-1,dy:0}, {dx:0,dy:-1}];
    for (const d of dirs) {
      const nx = this.spawnerPos.x + d.dx;
      const ny = this.spawnerPos.y + d.dy;
      if (nx >= 0 && nx < GRID_SIZE && ny >= 0 && ny < GRID_SIZE) {
        if (this.grid[ny][nx]?.type === 'belt') {
          const occupied = this.items.some(it =>
            (it.x === nx && it.y === ny) || (it.targetX === nx && it.targetY === ny)
          );
          if (!occupied) {
            this.items.push({
              x: this.spawnerPos.x,
              y: this.spawnerPos.y,
              targetX: nx,
              targetY: ny,
              progress: 0
            });
            break;
          }
        }
      }
    }
  },

  update(dt, onScoreChange) {
    this.spawnTimer += dt;
    if (this.spawnTimer >= SPAWN_INTERVAL) {
      this.spawnTimer = 0;
      this.spawnItem();
    }

    for (let i = this.items.length - 1; i >= 0; i--) {
      const it = this.items[i];
      it.progress += BELT_SPEED * dt;

      if (it.progress >= 1) {
        it.x = it.targetX;
        it.y = it.targetY;
        it.progress = 0;

        const tile = this.grid[it.y][it.x];
        if (!tile) {
          this.items.splice(i, 1);
          continue;
        }
        if (tile.type === 'goal') {
          this.score++;
          onScoreChange(this.score);
          this.items.splice(i, 1);
          continue;
        }
        if (tile.type === 'belt') {
          const nextX = it.x + tile.dir.dx;
          const nextY = it.y + tile.dir.dy;
          if (nextX >= 0 && nextX < GRID_SIZE && nextY >= 0 && nextY < GRID_SIZE) {
            const nextTile = this.grid[nextY][nextX];
            const blocked = this.items.some(other =>
              other !== it && ((other.x === nextX && other.y === nextY) || (other.targetX === nextX && other.targetY === nextY))
            );
            if ((nextTile?.type === 'belt' || nextTile?.type === 'goal') && !blocked) {
              it.targetX = nextX;
              it.targetY = nextY;
            } else {
              it.progress = 1;
            }
          } else {
            this.items.splice(i, 1);
          }
        }
      }
    }
  }
};
