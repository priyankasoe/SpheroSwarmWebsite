const DIRECTIONS = 8;
const POSITION_CHANGE = {
  0: [0, 0],
  1: [0, 1],
  2: [1, 1],
  3: [1, 0],
  4: [1, -1],
  5: [0, -1],
  6: [-1, -1],
  7: [-1, 0],
  8: [-1, 1]
};

const COLORS = ["#6dd6c2", "#f26b3a", "#f1c453", "#5aa7a0", "#6c9af7", "#f18fd2"];
const EPSILON = 0.01;

class Sphero {
  constructor({ id, x, y, color, speed = 1.4, direction = 1 }) {
    this.id = id;
    this.x = x;
    this.y = y;
    this.targetX = x;
    this.targetY = y;
    this.previousDirection = direction;
    this.direction = direction;
    this.speed = speed;
    this.color = color;
  }

  computeTargetPosition(direction) {
    const [dx, dy] = POSITION_CHANGE[direction];
    return [this.x + dx, this.y + dy];
  }

  updateTarget() {
    const [nextX, nextY] = this.computeTargetPosition(this.direction);
    this.targetX = nextX;
    this.targetY = nextY;
  }

  updateDirection(direction) {
    this.previousDirection = this.direction;
    this.direction = direction;
  }

  updateMovement(direction) {
    this.updateDirection(direction);
    this.updateTarget();
  }

  canBond(adjacent) {
    return Math.abs(this.x - adjacent.x) <= 1 && Math.abs(this.y - adjacent.y) <= 1;
  }
}

class Swarm {
  constructor(n) {
    this.bondedGroups = Array.from({ length: n }, (_, index) => [index + 1]);
    this.bondedGroupIndex = Array.from({ length: n }, (_, index) => index);
  }

  findBondingGroup(id) {
    return this.bondedGroups[this.bondedGroupIndex[id - 1]];
  }

  isBonded(id1, id2) {
    return this.bondedGroupIndex[id1 - 1] === this.bondedGroupIndex[id2 - 1];
  }

  combine(id1, id2) {
    const groupIndex1 = this.bondedGroupIndex[id1 - 1];
    const groupIndex2 = this.bondedGroupIndex[id2 - 1];

    if (groupIndex1 === groupIndex2) {
      return false;
    }

    for (const memberId of this.bondedGroups[groupIndex2]) {
      this.bondedGroupIndex[memberId - 1] = groupIndex1;
    }
    this.bondedGroups[groupIndex1].push(...this.bondedGroups[groupIndex2]);
    this.bondedGroups[groupIndex2] = [];
    return true;
  }
}

class Algorithm {
  constructor({ gridWidth, gridHeight, nSpheros }) {
    this.gridWidth = gridWidth;
    this.gridHeight = gridHeight;
    this.nodes = Array.from({ length: gridWidth }, () => Array(gridHeight).fill(0));
    this.nSpheros = nSpheros;
    this.spheros = Array.from({ length: nSpheros });

    const initialPositions = this.generateRandomGrid();
    const colors = this.generateColors();

    let id = 1;
    for (const [x, y] of initialPositions) {
      const color = colors[(id - 1) % colors.length];
      this.spheros[id - 1] = new Sphero({ id, x, y, color });
      this.nodes[x][y] = id;
      id += 1;
    }

    this.swarm = new Swarm(nSpheros);
  }

  generateColors() {
    return Array.from({ length: this.nSpheros }, (_, index) => COLORS[index % COLORS.length]);
  }

  randomInitialPosition() {
    let x = Math.floor(Math.random() * this.gridWidth);
    let y = Math.floor(Math.random() * this.gridHeight);
    while (this.nodes[x][y]) {
      x = Math.floor(Math.random() * this.gridWidth);
      y = Math.floor(Math.random() * this.gridHeight);
    }
    this.nodes[x][y] = -1;
    return [x, y];
  }

  generateRandomGrid() {
    const positions = [];
    for (let i = 0; i < this.nSpheros; i += 1) {
      positions.push(this.randomInitialPosition());
    }
    return positions;
  }

  findSphero(id) {
    if (id) {
      return this.spheros[id - 1];
    }
    return null;
  }

  inBounds(x, y) {
    return x >= 0 && x < this.gridWidth && y >= 0 && y < this.gridHeight;
  }

  isValidMove(direction, sphero) {
    const [targetX, targetY] = sphero.computeTargetPosition(direction);
    if (!this.inBounds(targetX, targetY)) {
      return false;
    }

    const occupant = this.nodes[targetX][targetY];
    return !occupant || this.swarm.isBonded(sphero.id, occupant);
  }

  findValidMove(sphero, possibleDirections) {
    const valid = [];
    for (const direction of possibleDirections) {
      if (this.isValidMove(direction, sphero)) {
        valid.push(direction);
      }
    }
    return valid;
  }

  findBondedGroupMove(bondedGroup) {
    let possibleDirections = Array.from({ length: DIRECTIONS }, (_, index) => index + 1);
    for (const id of bondedGroup) {
      const sphero = this.findSphero(id);
      possibleDirections = this.findValidMove(sphero, possibleDirections);
    }
    if (!possibleDirections.length) {
      return 0;
    }
    return possibleDirections[Math.floor(Math.random() * possibleDirections.length)];
  }

  updateNodes(sphero) {
    this.nodes[Math.round(sphero.x)][Math.round(sphero.y)] = 0;
    this.nodes[sphero.targetX][sphero.targetY] = sphero.id;
  }

  updateBondedGroupMove(bondedGroup) {
    const direction = this.findBondedGroupMove(bondedGroup);
    for (const id of bondedGroup) {
      const sphero = this.findSphero(id);
      if (sphero) {
        sphero.updateMovement(direction);
        this.updateNodes(sphero);
      }
    }
  }

  updateGridMove() {
    for (const bondedGroup of this.swarm.bondedGroups) {
      if (bondedGroup.length) {
        this.updateBondedGroupMove(bondedGroup);
      }
    }
  }

  updateSpheroBonds(sphero) {
    for (let direction = 1; direction <= DIRECTIONS; direction += 1) {
      const [dx, dy] = POSITION_CHANGE[direction];
      const adjX = sphero.x + dx;
      const adjY = sphero.y + dy;

      if (this.inBounds(adjX, adjY)) {
        const adjId = this.nodes[adjX][adjY];
        if (adjId) {
          const adjSphero = this.findSphero(adjId);
          if (adjSphero && sphero.canBond(adjSphero)) {
            this.swarm.combine(sphero.id, adjId);
          }
        }
      }
    }
  }

  updateGridBonds() {
    for (const sphero of this.spheros) {
      this.updateSpheroBonds(sphero);
    }
  }
}

function calculateGrid(width, height) {
  const targetCell = Math.max(48, Math.min(width, height) / 12);
  return {
    gridWidth: Math.max(12, Math.floor(width / targetCell)),
    gridHeight: Math.max(8, Math.floor(height / targetCell))
  };
}

function createCanvasState(canvas) {
  const context = canvas.getContext("2d");
  const initialGrid = calculateGrid(window.innerWidth, window.innerHeight);
  const state = {
    canvas,
    context,
    width: 0,
    height: 0,
    dpr: window.devicePixelRatio || 1,
    gridWidth: initialGrid.gridWidth,
    gridHeight: initialGrid.gridHeight,
    cellSize: 0,
    offsetX: 0,
    offsetY: 0,
    algorithm: null,
    lastTime: 0,
    running: false
  };

  const resize = () => {
    state.width = window.innerWidth;
    state.height = window.innerHeight;
    state.dpr = window.devicePixelRatio || 1;
    canvas.width = Math.floor(state.width * state.dpr);
    canvas.height = Math.floor(state.height * state.dpr);
    canvas.style.width = `${state.width}px`;
    canvas.style.height = `${state.height}px`;
    context.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);

    state.cellSize = Math.min(
      state.width / (state.gridWidth - 1),
      state.height / (state.gridHeight - 1)
    );
    state.offsetX = (state.width - state.cellSize * (state.gridWidth - 1)) / 2;
    state.offsetY = (state.height - state.cellSize * (state.gridHeight - 1)) / 2;
  };

  resize();
  return { state, resize };
}

function reachedTarget(sphero) {
  return (
    Math.abs(sphero.targetX - sphero.x) <= EPSILON &&
    Math.abs(sphero.targetY - sphero.y) <= EPSILON
  );
}

function moveSpheroToTarget(sphero, dt) {
  if (reachedTarget(sphero)) {
    sphero.x = sphero.targetX;
    sphero.y = sphero.targetY;
    return false;
  }

  const [dx, dy] = POSITION_CHANGE[sphero.direction];
  sphero.x += dx * sphero.speed * dt;
  sphero.y += dy * sphero.speed * dt;
  return true;
}

function drawBackground(context, width, height) {
  const gradient = context.createRadialGradient(
    width * 0.2,
    height * 0.2,
    40,
    width * 0.6,
    height * 0.3,
    Math.max(width, height)
  );
  gradient.addColorStop(0, "rgba(15, 32, 45, 0.95)");
  gradient.addColorStop(1, "rgba(6, 12, 20, 1)");

  context.fillStyle = gradient;
  context.fillRect(0, 0, width, height);
}

function drawGrid(context, { gridWidth, gridHeight, cellSize, offsetX, offsetY }) {
  context.save();
  context.strokeStyle = "rgba(109, 214, 194, 0.08)";
  context.lineWidth = 1;

  for (let x = 0; x < gridWidth; x += 1) {
    const lineX = offsetX + x * cellSize;
    context.beginPath();
    context.moveTo(lineX, offsetY);
    context.lineTo(lineX, offsetY + (gridHeight - 1) * cellSize);
    context.stroke();
  }

  for (let y = 0; y < gridHeight; y += 1) {
    const lineY = offsetY + y * cellSize;
    context.beginPath();
    context.moveTo(offsetX, lineY);
    context.lineTo(offsetX + (gridWidth - 1) * cellSize, lineY);
    context.stroke();
  }

  context.restore();
}

function drawBonds(context, state) {
  const { algorithm, cellSize, offsetX, offsetY } = state;
  context.save();
  context.strokeStyle = "rgba(241, 196, 83, 0.45)";
  context.lineWidth = 2;

  for (const group of algorithm.swarm.bondedGroups) {
    if (group.length < 2) {
      continue;
    }

    for (let i = 0; i < group.length; i += 1) {
      const spheroA = algorithm.findSphero(group[i]);
      for (let j = i + 1; j < group.length; j += 1) {
        const spheroB = algorithm.findSphero(group[j]);
        if (!spheroA || !spheroB) {
          continue;
        }

        const dx = Math.abs(spheroA.x - spheroB.x);
        const dy = Math.abs(spheroA.y - spheroB.y);
        if (dx <= 1 && dy <= 1) {
          context.beginPath();
          context.moveTo(offsetX + spheroA.x * cellSize, offsetY + spheroA.y * cellSize);
          context.lineTo(offsetX + spheroB.x * cellSize, offsetY + spheroB.y * cellSize);
          context.stroke();
        }
      }
    }
  }

  context.restore();
}

function drawSpheros(context, state) {
  const { algorithm, cellSize, offsetX, offsetY } = state;
  context.save();

  for (const sphero of algorithm.spheros) {
    const x = offsetX + sphero.x * cellSize;
    const y = offsetY + sphero.y * cellSize;
    const radius = Math.max(6, cellSize * 0.22);

    context.beginPath();
    context.fillStyle = sphero.color;
    context.shadowColor = sphero.color;
    context.shadowBlur = 16;
    context.arc(x, y, radius, 0, Math.PI * 2);
    context.fill();

    context.shadowBlur = 0;
    context.strokeStyle = "rgba(255, 255, 255, 0.55)";
    context.lineWidth = 1.2;
    context.stroke();
  }

  context.restore();
}

export function createSwarmSimulation(canvas, options = {}) {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const { state, resize } = createCanvasState(canvas);
  const nSpheros = Math.min(options.nSpheros || 24, state.gridWidth * state.gridHeight - 2);

  state.algorithm = new Algorithm({
    gridWidth: state.gridWidth,
    gridHeight: state.gridHeight,
    nSpheros
  });

  for (const sphero of state.algorithm.spheros) {
    sphero.speed = options.speed || 1.6;
  }

  const update = (timestamp) => {
    if (!state.running) {
      return;
    }

    const now = timestamp || performance.now();
    const deltaMs = now - (state.lastTime || now);
    state.lastTime = now;
    const dt = Math.min(deltaMs / 1000, 0.05);

    drawBackground(state.context, state.width, state.height);
    drawGrid(state.context, state);

    let allReached = true;
    for (const sphero of state.algorithm.spheros) {
      if (moveSpheroToTarget(sphero, dt)) {
        allReached = false;
      }
    }

    if (allReached) {
      for (const sphero of state.algorithm.spheros) {
        sphero.x = sphero.targetX;
        sphero.y = sphero.targetY;
      }
      state.algorithm.updateGridBonds();
      state.algorithm.updateGridMove();
    }

    drawBonds(state.context, state);
    drawSpheros(state.context, state);

    requestAnimationFrame(update);
  };

  const start = () => {
    state.running = true;
    state.lastTime = 0;
    requestAnimationFrame(update);
  };

  const stop = () => {
    state.running = false;
  };

  const handleResize = () => {
    resize();
  };

  window.addEventListener("resize", handleResize);

  drawBackground(state.context, state.width, state.height);
  drawGrid(state.context, state);
  drawBonds(state.context, state);
  drawSpheros(state.context, state);

  if (!prefersReducedMotion) {
    start();
  }

  return {
    destroy() {
      stop();
      window.removeEventListener("resize", handleResize);
    }
  };
}
