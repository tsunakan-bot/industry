const GRID_SIZE = 8;
const SPAWN_INTERVAL = 1.2;
const BELT_SPEED = 2.0;

const COSTS = {
  belt: 1,
  crafter: 20,
  spawner: 15
};

const GameState = {
  money: 20,
  tool: 'belt',
  grid: Array.from({ length: GRID_SIZE }, () => Array(GRID_SIZE).fill(null)),
  items: [],
  spawnTimer: 0,
  goalPos: { x: 6, y: 6 },

  init() {
    // 初期の採掘機（撤去不可の固定施設）と納品口
    this.grid[1][1] = { type: 'spawner', fixed: true };
    this.grid[this.goalPos.y][this.goalPos.x] = { type: 'goal', fixed: true };
  },

  canAfford(type) {
    return this.money >= (COSTS[type] || 0);
  },

  placeBuilding(x, y, type, dir = { dx: 1, dy: 0 }) {
    const current = this.grid[y][x];
    // すでに何かある場合
    if (current) {
      // 加工機をタップしたら向きを90度回転
      if (current.type === 'crafter' && type === 'crafter') {
        const { dx, dy } = current.dir;
        current.dir = { dx: -dy, dy: dx };
        return true;
      }
      return false;
    }

    if (!this.canAfford(type)) return false;
    this.money -= COSTS[type];
    this.grid[y][x] = { type, dir, fixed: false };
    return true;
  },

  removeBuilding(x, y) {
    const tile = this.grid[y][x];
    if (!tile || tile.fixed) return false;
    this.money += COSTS[tile.type] || 0;
    this.grid[y][x] = null;
    // そのマスにあったアイテムも消去
    this.items = this.items.filter(it => !(it.x === x && it.y === y));
    return true;
  },

  spawnFromAllSpawners() {
    const dirs = [{dx:1,dy:0}, {dx:0,dy:1}, {dx:-1,dy:0}, {dx:0,dy:-1}];
    for (let y = 0; y < GRID_SIZE; y++) {
      for (let x = 0; x < GRID_SIZE; x++) {
        if (this.grid[y][x]?.type === 'spawner') {
          for (const d of dirs) {
            const nx = x + d.dx;
            const ny = y + d.dy;
            if (nx >= 0 && nx < GRID_SIZE && ny >= 0 && ny < GRID_SIZE) {
              const targetTile = this.grid[ny][nx];
              if (targetTile?.type === 'belt' || targetTile?.type === 'crafter') {
                const occupied = this.items.some(it =>
                  (it.x === nx && it.y === ny) || (it.targetX === nx && it.targetY === ny)
                );
                if (!occupied) {
                  this.items.push({
                    x, y,
                    targetX: nx,
                    targetY: ny,
                    progress: 0,
                    kind: 'raw' // 'raw'（原石:1G） | 'refined'（加工品:5G）
                  });
                  break;
                }
              }
            }
          }
        }
      }
    }
  },

  update(dt, onMoneyChange) {
    this.spawnTimer += dt;
    if (this.spawnTimer >= SPAWN_INTERVAL) {
      this.spawnTimer = 0;
      this.spawnFromAllSpawners();
    }

    for (let i = this.items.length - 1; i >= 0; i--) {
      const it = this.items[i];
      // 加工機の中は少しゆっくり処理する
      const currentTile = this.grid[it.y][it.x];
      const speed = currentTile?.type === 'crafter' ? BELT_SPEED * 0.6 : BELT_SPEED;
      it.progress += speed * dt;

      if (it.progress >= 1) {
        it.x = it.targetX;
        it.y = it.targetY;
        it.progress = 0;

        const tile = this.grid[it.y][it.x];
        if (!tile) {
          this.items.splice(i, 1);
          continue;
        }

        // 納品口に到達
        if (tile.type === 'goal') {
          const reward = it.kind === 'refined' ? 5 : 1;
          this.money += reward;
          onMoneyChange(this.money);
          this.items.splice(i, 1);
          continue;
        }

        // 加工機を通過したらアイテムをアップグレード
        if (tile.type === 'crafter') {
          it.kind = 'refined';
        }

        // ベルトまたは加工機からの搬出
        if (tile.type === 'belt' || tile.type === 'crafter') {
          const nextX = it.x + tile.dir.dx;
          const nextY = it.y + tile.dir.dy;
          if (nextX >= 0 && nextX < GRID_SIZE && nextY >= 0 && nextY < GRID_SIZE) {
            const nextTile = this.grid[nextY][nextX];
            const canEnter = nextTile?.type === 'belt' || nextTile?.type === 'crafter' || nextTile?.type === 'goal';
            const blocked = this.items.some(other =>
              other !== it && ((other.x === nextX && other.y === nextY) || (other.targetX === nextX && other.targetY === nextY))
            );
            if (canEnter && !blocked) {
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
