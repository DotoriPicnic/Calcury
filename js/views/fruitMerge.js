// Fruit Merge — an original Canvas + Matter.js implementation of the
// "drop matching circles, merge into the next tier" physics puzzle genre
// (the mechanic itself is a widely-cloned genre, not any single site's IP —
// see CLAUDE.md "Content provenance"). Named "Fruit Merge" rather than any
// specific commercial product's title; art is hand-drawn emoji-on-circle,
// not copied character art.
//
// Physics runs on Matter.js (MIT-licensed, loaded lazily from a CDN — see
// loadMatter() below) so this view owns real gravity/collision instead of
// hand-rolled physics. Everything is still drawn on our own <canvas> each
// frame (not Matter.Render) so fruit rendering stays consistent with Apple
// Match's hand-drawn style.
//
// Same "one deliberate exception" to the no-ad-hoc-listeners rule as
// appleMatch.js: continuous pointer input for aiming/dropping doesn't fit
// the discrete data-action click model. The Start/Restart/Back buttons still
// go through the normal dispatcher.
import { t } from "../i18n/index.js";
import { showToast } from "../toast.js";

const MATTER_CDN_URL = "https://cdnjs.cloudflare.com/ajax/libs/matter-js/0.19.0/matter.min.js";

// Radii/colors are tuned at this reference board width, then scaled by
// sizeCanvas() to whatever width the board actually renders at — keeps the
// requested proportions intact across viewports instead of overflowing a
// narrow phone screen.
const REFERENCE_WIDTH = 380;
const BOARD_ASPECT = 1.3; // board height = width * BOARD_ASPECT

// Radii grow by a constant ~28% per tier (min 15 / max 85 kept fixed at the
// ends) rather than a flat step — a fixed step front-loads the growth
// (cherry->strawberry is +47%, melon->watermelon only +21%), so merges near
// the top of the chain barely look bigger than the two fruit that made them
// — it reads as the result shrinking. Constant ratio keeps every merge
// feeling like real growth regardless of tier.
const TIERS = [
  { emoji: "🍒", radius: 15, color: "#E0503A", label: "cherry" },
  { emoji: "🍓", radius: 19, color: "#F06292", label: "strawberry" },
  { emoji: "🍇", radius: 24, color: "#8E5FD1", label: "grape" },
  { emoji: "🍊", radius: 31, color: "#F0913C", label: "orange" },
  { emoji: "🍏", radius: 40, color: "#8BC34A", label: "apple" },
  { emoji: "🍑", radius: 51, color: "#F4B183", label: "peach" },
  { emoji: "🍈", radius: 66, color: "#6AAF5E", label: "melon" },
  { emoji: "🍉", radius: 85, color: "#3E9B4F", label: "watermelon" }
];

// Only the bottom few tiers ever drop from the top — matches genre
// convention and keeps the board from filling instantly with huge fruit.
const DROP_POOL_SIZE = 5;

const WALL_THICKNESS = 40;
const DROP_COOLDOWN_MS = 350;
const GAME_OVER_LINE_RATIO = 0.16; // fraction of board height from the top
const GAME_OVER_GRACE_MS = 800; // ignore a just-spawned fruit poking over the line
const GAME_OVER_HOLD_MS = 3000;
const TOP_TIER_BONUS = 200;
const SCORE_COUNTUP_MS = 600;

let Matter = null;
let matterLoadPromise = null;

function loadMatter() {
  if (window.Matter) {
    Matter = window.Matter;
    return Promise.resolve(Matter);
  }
  if (matterLoadPromise) return matterLoadPromise;

  matterLoadPromise = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = MATTER_CDN_URL;
    script.async = true;
    script.onload = () => {
      Matter = window.Matter;
      resolve(Matter);
    };
    script.onerror = () => {
      matterLoadPromise = null;
      reject(new Error("Failed to load physics engine"));
    };
    document.head.appendChild(script);
  });
  return matterLoadPromise;
}

// All mutable game state lives in this one module-level object, same
// pattern as appleMatch.js — replaced wholesale via freshState() so nothing
// leaks between sessions or across mount/unmount.
let state = null;
let resizeTimer = null;

function randomDropTier() {
  return Math.floor(Math.random() * DROP_POOL_SIZE);
}

function freshState() {
  return {
    started: false,
    gameOver: false,
    score: 0,
    scale: 1,
    width: 0,
    height: 0,
    lineY: 0,
    currentTier: randomDropTier(),
    nextTier: randomDropTier(),
    previewX: REFERENCE_WIDTH / 2,
    dropCooldown: false,
    overLineSince: null,
    board: null,
    canvas: null,
    ctx: null,
    engine: null,
    world: null,
    walls: [],
    mergingIds: new Set(),
    mergeQueue: [],
    rafId: null
  };
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

export function render() {
  return `
    <div class="fruit-merge-view">
      <div class="fruit-merge-score-card">
        <div class="fruit-merge-score-block">
          <span class="fruit-merge-score-label">${t("fruitMerge.scoreLabel")}</span>
          <span class="fruit-merge-score-value" id="fm-score">0</span>
        </div>
        <div class="fruit-merge-next-block">
          <span class="fruit-merge-next-label">${t("fruitMerge.nextLabel")}</span>
          <span class="fruit-merge-next-emoji" id="fm-next-emoji" aria-hidden="true">🍒</span>
        </div>
      </div>

      <div class="fruit-merge-board" id="fm-board">
        <canvas id="fm-canvas"></canvas>

        <div class="fruit-merge-overlay fruit-merge-overlay-start" id="fm-start-overlay">
          <p class="fruit-merge-overlay-emoji" aria-hidden="true">🍉</p>
          <p class="fruit-merge-overlay-title">${t("fruitMerge.startTitle")}</p>
          <p class="fruit-merge-overlay-desc">${t("fruitMerge.hint")}</p>
          <button class="fruit-merge-primary-btn" type="button" id="fm-start-btn" data-action="start-fruit-merge">
            ${t("fruitMerge.startButton")}
          </button>
        </div>

        <div class="fruit-merge-overlay fruit-merge-overlay-gameover" id="fm-overlay" hidden>
          <p class="fruit-merge-overlay-emoji" aria-hidden="true">🎉</p>
          <p class="fruit-merge-overlay-title">${t("fruitMerge.gameOverTitle")}</p>
          <div class="fruit-merge-final-score">
            <span class="fruit-merge-final-score-label">${t("fruitMerge.finalScoreLabel")}</span>
            <span class="fruit-merge-final-score-value" id="fm-final-score">0</span>
          </div>
          <button class="fruit-merge-primary-btn" type="button" data-action="start-fruit-merge">
            ${t("fruitMerge.restartButton")}
          </button>
        </div>
      </div>

      <button class="fruit-merge-back" type="button" data-action="go" data-route="#/games">
        ${t("fruitMerge.backButton")}
      </button>
    </div>
  `;
}

export function mount() {
  state = freshState();

  const board = document.getElementById("fm-board");
  const canvas = document.getElementById("fm-canvas");
  state.board = board;
  state.canvas = canvas;
  state.ctx = canvas.getContext("2d");

  sizeCanvas(board);
  updateNextPreview();

  board.addEventListener("pointermove", onPointerMove);
  board.addEventListener("pointerdown", onPointerDown);
  window.addEventListener("resize", onResize);

  // Preload in the background so the engine is likely ready by the time the
  // player presses Start; startRound() awaits it either way if it isn't.
  loadMatter().catch(() => {
    // Swallowed here — startRound() surfaces the failure via toast when the
    // player actually tries to play.
  });
}

export function unmount() {
  if (!state) return;

  if (state.rafId) cancelAnimationFrame(state.rafId);
  teardownEngine();

  if (state.board) {
    state.board.removeEventListener("pointermove", onPointerMove);
    state.board.removeEventListener("pointerdown", onPointerDown);
  }
  window.removeEventListener("resize", onResize);
  clearTimeout(resizeTimer);

  state = null;
}

function teardownEngine() {
  if (!state || !state.engine || !Matter) return;
  Matter.Events.off(state.engine);
  Matter.World.clear(state.world, false);
  Matter.Engine.clear(state.engine);
  state.engine = null;
  state.world = null;
  state.walls = [];
}

/** Shared by the Start button and the Play Again button. */
export async function startRound() {
  if (!state) return;

  if (state.rafId) cancelAnimationFrame(state.rafId);
  teardownEngine();

  if (!Matter) {
    const startBtn = document.getElementById("fm-start-btn");
    if (startBtn) {
      startBtn.disabled = true;
      startBtn.textContent = t("fruitMerge.loadingButton");
    }
    try {
      await loadMatter();
    } catch (err) {
      showToast(t("fruitMerge.loadFailedToast"));
      if (startBtn) {
        startBtn.disabled = false;
        startBtn.textContent = t("fruitMerge.startButton");
      }
      return;
    }
    if (!state) return; // player navigated away while we were loading
    if (startBtn) {
      startBtn.disabled = false;
      startBtn.textContent = t("fruitMerge.startButton");
    }
  }

  const board = state.board;
  const canvas = state.canvas;
  const ctx = state.ctx;
  state = freshState();
  state.board = board;
  state.canvas = canvas;
  state.ctx = ctx;
  state.started = true;

  sizeCanvas(board);
  setupEngine();
  updateHud();
  updateNextPreview();

  const startOverlay = document.getElementById("fm-start-overlay");
  const gameOverOverlay = document.getElementById("fm-overlay");
  if (startOverlay) startOverlay.hidden = true;
  if (gameOverOverlay) gameOverOverlay.hidden = true;

  state.rafId = requestAnimationFrame(loop);
}

// ---------------------------------------------------------------------------
// Sizing
// ---------------------------------------------------------------------------

function sizeCanvas(board) {
  if (!state || !board) return;

  const cssWidth = board.clientWidth;
  const cssHeight = cssWidth * BOARD_ASPECT;
  const dpr = window.devicePixelRatio || 1;

  state.width = cssWidth;
  state.height = cssHeight;
  state.scale = cssWidth / REFERENCE_WIDTH;
  state.lineY = cssHeight * GAME_OVER_LINE_RATIO;
  state.previewX = clamp(state.previewX, 0, cssWidth);

  state.canvas.style.width = `${cssWidth}px`;
  state.canvas.style.height = `${cssHeight}px`;
  state.canvas.width = Math.round(cssWidth * dpr);
  state.canvas.height = Math.round(cssHeight * dpr);
  state.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  if (state.engine) rebuildWalls();
  drawIdle();
}

function onResize() {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    if (!state) return;
    sizeCanvas(state.board);
  }, 120);
}

function drawIdle() {
  if (!state || !state.started) {
    const { ctx, width, height } = state || {};
    if (ctx) ctx.clearRect(0, 0, width, height);
  }
}

// ---------------------------------------------------------------------------
// Matter.js world setup
// ---------------------------------------------------------------------------

function setupEngine() {
  const engine = Matter.Engine.create();
  engine.gravity.y = 1;
  state.engine = engine;
  state.world = engine.world;

  rebuildWalls();
  Matter.Events.on(engine, "collisionStart", onCollisionStart);
}

function rebuildWalls() {
  if (!state.engine) return;
  if (state.walls.length) {
    Matter.World.remove(state.world, state.walls);
  }

  const { width, height } = state;
  const t2 = WALL_THICKNESS;
  const opts = { isStatic: true, friction: 0.05, restitution: 0.1, label: "wall" };

  const floor = Matter.Bodies.rectangle(width / 2, height + t2 / 2, width + t2 * 2, t2, opts);
  const left = Matter.Bodies.rectangle(-t2 / 2, height / 2, t2, height * 3, opts);
  const right = Matter.Bodies.rectangle(width + t2 / 2, height / 2, t2, height * 3, opts);

  state.walls = [floor, left, right];
  Matter.World.add(state.world, state.walls);
}

function spawnFruit(tierIndex, x, y) {
  const tier = TIERS[tierIndex];
  const radius = tier.radius * state.scale;
  const body = Matter.Bodies.circle(x, y, radius, {
    restitution: 0.15,
    friction: 0.3,
    frictionAir: 0.001,
    label: "fruit"
  });
  body.tierIndex = tierIndex;
  body.spawnedAt = performance.now();
  Matter.World.add(state.world, body);
  return body;
}

function onCollisionStart(event) {
  event.pairs.forEach((pair) => {
    const { bodyA, bodyB } = pair;
    if (bodyA.label !== "fruit" || bodyB.label !== "fruit") return;
    if (bodyA.tierIndex !== bodyB.tierIndex) return;
    if (state.mergingIds.has(bodyA.id) || state.mergingIds.has(bodyB.id)) return;

    state.mergingIds.add(bodyA.id);
    state.mergingIds.add(bodyB.id);
    state.mergeQueue.push({
      tierIndex: bodyA.tierIndex,
      x: (bodyA.position.x + bodyB.position.x) / 2,
      y: (bodyA.position.y + bodyB.position.y) / 2,
      bodyA,
      bodyB
    });
  });
}

function processMergeQueue() {
  if (!state.mergeQueue.length) return;
  const queue = state.mergeQueue;
  state.mergeQueue = [];

  queue.forEach(({ tierIndex, x, y, bodyA, bodyB }) => {
    Matter.World.remove(state.world, [bodyA, bodyB]);

    if (tierIndex >= TIERS.length - 1) {
      addScore(TOP_TIER_BONUS);
    } else {
      const nextTier = tierIndex + 1;
      spawnFruit(nextTier, x, y);
      addScore((nextTier + 1) * 2);
    }
  });
}

function addScore(amount) {
  state.score += amount;
  const el = document.getElementById("fm-score");
  if (el) el.textContent = String(state.score);
}

// ---------------------------------------------------------------------------
// Pointer / drop handling
// ---------------------------------------------------------------------------

function getBoardX(evt) {
  const rect = state.canvas.getBoundingClientRect();
  return clamp(evt.clientX - rect.left, 0, state.width);
}

function onPointerMove(evt) {
  if (!state || !state.started || state.gameOver) return;
  state.previewX = getBoardX(evt);
}

function onPointerDown(evt) {
  if (!state || !state.started || state.gameOver || state.dropCooldown) return;

  const x = getBoardX(evt);
  const radius = TIERS[state.currentTier].radius * state.scale;
  const dropX = clamp(x, radius, state.width - radius);
  const dropY = radius + 4;

  spawnFruit(state.currentTier, dropX, dropY);

  state.currentTier = state.nextTier;
  state.nextTier = randomDropTier();
  state.previewX = x;
  updateNextPreview();

  state.dropCooldown = true;
  setTimeout(() => {
    if (state) state.dropCooldown = false;
  }, DROP_COOLDOWN_MS);
}

function updateNextPreview() {
  const el = document.getElementById("fm-next-emoji");
  if (el) el.textContent = TIERS[state.nextTier].emoji;
}

// ---------------------------------------------------------------------------
// Game loop / game over
// ---------------------------------------------------------------------------

function loop() {
  if (!state || !state.engine) return;

  Matter.Engine.update(state.engine, 1000 / 60);
  processMergeQueue();
  checkGameOver();
  draw();

  if (!state.gameOver) {
    state.rafId = requestAnimationFrame(loop);
  }
}

function checkGameOver() {
  const now = performance.now();
  const bodies = Matter.Composite.allBodies(state.world);

  const anyOverLine = bodies.some((body) => {
    if (body.label !== "fruit") return false;
    if (now - body.spawnedAt < GAME_OVER_GRACE_MS) return false;
    return body.position.y - body.circleRadius < state.lineY;
  });

  if (anyOverLine) {
    if (state.overLineSince === null) state.overLineSince = now;
    if (now - state.overLineSince >= GAME_OVER_HOLD_MS) {
      endGame();
    }
  } else {
    state.overLineSince = null;
  }
}

function endGame() {
  state.gameOver = true;
  if (state.rafId) cancelAnimationFrame(state.rafId);

  const overlay = document.getElementById("fm-overlay");
  if (overlay) overlay.hidden = false;
  animateScoreCountUp(state.score);
}

function animateScoreCountUp(target) {
  const el = document.getElementById("fm-final-score");
  if (!el) return;

  if (target === 0) {
    el.textContent = "0";
    return;
  }

  const start = performance.now();
  function step(now) {
    const progress = Math.min(1, (now - start) / SCORE_COUNTUP_MS);
    const eased = 1 - (1 - progress) ** 3;
    el.textContent = String(Math.round(target * eased));
    if (progress < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

function updateHud() {
  const scoreEl = document.getElementById("fm-score");
  if (scoreEl) scoreEl.textContent = String(state.score);
}

// ---------------------------------------------------------------------------
// Drawing
// ---------------------------------------------------------------------------

function draw() {
  if (!state || !state.ctx) return;
  const { ctx, width, height } = state;
  ctx.clearRect(0, 0, width, height);

  drawDeadLine(ctx);

  const bodies = Matter.Composite.allBodies(state.world);
  bodies.forEach((body) => {
    if (body.label !== "fruit") return;
    drawFruit(ctx, body);
  });

  drawPreview(ctx);
}

function drawDeadLine(ctx) {
  const { width, lineY, overLineSince } = state;
  const danger = overLineSince !== null;

  ctx.save();
  ctx.setLineDash([6, 6]);
  ctx.strokeStyle = danger ? "#DC3C3C" : "rgba(108, 92, 231, 0.35)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, lineY);
  ctx.lineTo(width, lineY);
  ctx.stroke();
  ctx.restore();
}

function drawFruit(ctx, body) {
  const tier = TIERS[body.tierIndex];
  const { x, y } = body.position;
  const radius = body.circleRadius;

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(body.angle);

  ctx.fillStyle = tier.color;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "rgba(255, 255, 255, 0.35)";
  ctx.beginPath();
  ctx.arc(-radius * 0.3, -radius * 0.3, radius * 0.3, 0, Math.PI * 2);
  ctx.fill();

  ctx.rotate(-body.angle); // keep the emoji glyph upright regardless of tumble
  ctx.font = `${Math.max(10, radius * 1.1)}px system-ui, -apple-system, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(tier.emoji, 0, radius * 0.05);

  ctx.restore();
}

function drawPreview(ctx) {
  if (state.gameOver) return;

  const tier = TIERS[state.currentTier];
  const radius = tier.radius * state.scale;
  const x = clamp(state.previewX, radius, state.width - radius);
  const y = radius + 4;

  ctx.save();
  ctx.globalAlpha = 0.55;
  ctx.setLineDash([4, 6]);
  ctx.strokeStyle = "rgba(108, 92, 231, 0.4)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x, y + radius);
  ctx.lineTo(x, state.height);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = tier.color;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.globalAlpha = 0.85;
  ctx.font = `${Math.max(10, radius * 1.1)}px system-ui, -apple-system, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(tier.emoji, x, y + radius * 0.05);

  ctx.restore();
}
