// Apple Match 10 — an original Canvas implementation of the classic
// "sum-to-10 grid selection" puzzle mechanic (the mechanic itself, like
// tic-tac-toe or match-3, isn't anyone's IP; this code and art are written
// from scratch for Calcury — see CLAUDE.md "Content provenance").
//
// This view is the one deliberate exception to the "no ad-hoc listeners in
// mount()" rule in CLAUDE.md: canvas drag/drawing is a self-contained,
// continuous-input widget that doesn't fit the discrete data-action click
// model the rest of the app uses. The Start/Restart/Back buttons still go
// through the normal data-action dispatcher.
import { t } from "../i18n/index.js";

const COLS = 17;
const ROWS = 10;
const GAME_SECONDS = 120;
const REMOVE_ANIM_MS = 220;
const FLASH_MS = 260;
const SCORE_COUNTUP_MS = 600;

const APPLE_FILL_TOP = "#FF8B7A";
const APPLE_FILL_BOTTOM = "#E0503A";
const APPLE_FILL_TOP_ACTIVE = "#FFB199";
const APPLE_FILL_BOTTOM_ACTIVE = "#E8492A";
const LEAF_COLOR = "#5EB35E";
const SELECT_FILL = "rgba(108, 92, 231, 0.14)";
const SELECT_STROKE = "#6C5CE7";
const SELECT_FILL_BAD = "rgba(220, 60, 60, 0.16)";
const SELECT_STROKE_BAD = "#DC3C3C";

// All mutable game state lives in this one module-level object so the
// pointer handlers / draw loop (plain functions, not closures per-instance)
// can share it. Always replaced wholesale via freshState() on mount/restart
// so nothing leaks between sessions.
let state = null;
let drawScheduled = false;
let resizeTimer = null;

function randomValue() {
  return 1 + Math.floor(Math.random() * 9);
}

function createGrid() {
  const cells = [];
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      cells.push({ row, col, value: randomValue(), removed: false, anim: null });
    }
  }
  return cells;
}

// `cells: []` and `started: false` are what keep the board blank behind the
// start screen — draw() simply has nothing to paint until startRound() fills
// `cells` in.
function freshState() {
  return {
    cells: [],
    started: false,
    score: 0,
    timeLeft: GAME_SECONDS,
    gameOver: false,
    dragging: false,
    dragStart: null,
    dragCurrent: null,
    flashBad: false,
    flashUntil: 0,
    cellSize: 0,
    board: null,
    canvas: null,
    ctx: null,
    intervalId: null,
    rafId: null
  };
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

export function render() {
  return `
    <div class="apple-match-view">
      <div class="apple-match-score-card">
        <span class="apple-match-score-label">${t("appleMatch.scoreLabel")}</span>
        <span class="apple-match-score-value" id="am-score">0</span>
      </div>

      <div class="apple-match-timebar-row">
        <span class="apple-match-timebar-label">${t("appleMatch.timeLabel")}</span>
        <div class="apple-match-timebar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="100">
          <div class="apple-match-timebar-fill" id="am-time-fill"></div>
        </div>
      </div>

      <div class="apple-match-board" id="am-board">
        <canvas id="am-canvas"></canvas>

        <div class="apple-match-overlay apple-match-overlay-start" id="am-start-overlay">
          <p class="apple-match-overlay-emoji" aria-hidden="true">🍎</p>
          <p class="apple-match-overlay-title">${t("appleMatch.startTitle")}</p>
          <p class="apple-match-overlay-desc">${t("appleMatch.hint")}</p>
          <button class="apple-match-primary-btn" type="button" data-action="start-apple-match">
            ${t("appleMatch.startButton")}
          </button>
        </div>

        <div class="apple-match-overlay apple-match-overlay-gameover" id="am-overlay" hidden>
          <p class="apple-match-overlay-emoji" aria-hidden="true">🎉</p>
          <p class="apple-match-overlay-title">${t("appleMatch.gameOverTitle")}</p>
          <div class="apple-match-final-score">
            <span class="apple-match-final-score-label">${t("appleMatch.finalScoreLabel")}</span>
            <span class="apple-match-final-score-value" id="am-final-score">0</span>
          </div>
          <button class="apple-match-primary-btn" type="button" data-action="start-apple-match">
            ${t("appleMatch.restartButton")}
          </button>
        </div>
      </div>

      <button class="apple-match-back" type="button" data-action="go" data-route="#/games">
        ${t("appleMatch.backButton")}
      </button>
    </div>
  `;
}

export function mount() {
  state = freshState();

  const board = document.getElementById("am-board");
  const canvas = document.getElementById("am-canvas");
  state.board = board;
  state.canvas = canvas;
  state.ctx = canvas.getContext("2d");

  sizeCanvas(board);
  draw();
  updateHud();

  // pointerdown is bound to the (padded) board rather than the canvas so the
  // padding itself is a real, generous "hit zone" for starting/extending a
  // drag — see sizeCanvas(), which sizes the canvas to the board's content
  // box minus that padding. pointermove/up are bound to `window`, not the
  // board, so a drag that continues past the board's edges (or the browser
  // viewport) keeps tracking smoothly instead of stalling / changing cursor
  // the moment the pointer leaves the element — getCanvasPoint() clamps the
  // result back into valid grid coordinates either way.
  board.addEventListener("pointerdown", onPointerDown);
  window.addEventListener("pointermove", onPointerMove);
  window.addEventListener("pointerup", onPointerUp);
  window.addEventListener("resize", onResize);
}

export function unmount() {
  if (!state) return;

  clearInterval(state.intervalId);
  if (state.rafId) cancelAnimationFrame(state.rafId);

  if (state.board) {
    state.board.removeEventListener("pointerdown", onPointerDown);
  }
  window.removeEventListener("pointermove", onPointerMove);
  window.removeEventListener("pointerup", onPointerUp);
  window.removeEventListener("resize", onResize);
  clearTimeout(resizeTimer);

  state = null;
}

/** Shared by the Start button and the Play Again button — (re)generates the
 * grid and kicks off a fresh round. */
export function startRound() {
  if (!state) return;

  clearInterval(state.intervalId);
  if (state.rafId) cancelAnimationFrame(state.rafId);

  const board = state.board;
  const canvas = state.canvas;
  const ctx = state.ctx;
  state = freshState();
  state.board = board;
  state.canvas = canvas;
  state.ctx = ctx;
  state.cells = createGrid();
  state.started = true;

  sizeCanvas(board);

  const startOverlay = document.getElementById("am-start-overlay");
  const gameOverOverlay = document.getElementById("am-overlay");
  if (startOverlay) startOverlay.hidden = true;
  if (gameOverOverlay) gameOverOverlay.hidden = true;

  draw();
  updateHud();
  state.intervalId = setInterval(tick, 1000);
}

// ---------------------------------------------------------------------------
// Sizing
// ---------------------------------------------------------------------------

function sizeCanvas(board) {
  if (!state || !board) return;

  // The board has real CSS padding around the canvas (the "generous edge"
  // buffer requested for easier edge-column/edge-row selection) — subtract
  // it out so the canvas fills the content box exactly rather than
  // overflowing into (or leaving a gap in) that padding.
  const boardStyle = window.getComputedStyle(board);
  const paddingX = parseFloat(boardStyle.paddingLeft) + parseFloat(boardStyle.paddingRight);

  const cssWidth = board.clientWidth - paddingX;
  const cellSize = cssWidth / COLS;
  const cssHeight = cellSize * ROWS;
  const dpr = window.devicePixelRatio || 1;

  state.cellSize = cellSize;
  state.canvas.style.width = `${cssWidth}px`;
  state.canvas.style.height = `${cssHeight}px`;
  state.canvas.width = Math.round(cssWidth * dpr);
  state.canvas.height = Math.round(cssHeight * dpr);
  state.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function onResize() {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    if (!state) return;
    sizeCanvas(document.getElementById("am-board"));
    draw();
  }, 120);
}

// ---------------------------------------------------------------------------
// Pointer / selection handling
// ---------------------------------------------------------------------------

function getCanvasPoint(evt) {
  const rect = state.canvas.getBoundingClientRect();
  const cssWidth = state.cellSize * COLS;
  const cssHeight = state.cellSize * ROWS;
  // Clamp into the grid's own coordinate space — pointermove is tracked on
  // `window` (see mount()), so this routinely receives positions from well
  // outside the canvas (the board's padding, or beyond it entirely) and
  // clamping is what turns that into "drag past the edge to grab the last
  // row/column" instead of a selection box that trails off into nothing.
  return {
    x: clamp(evt.clientX - rect.left, 0, cssWidth),
    y: clamp(evt.clientY - rect.top, 0, cssHeight)
  };
}

function onPointerDown(evt) {
  if (!state || !state.started || state.gameOver) return;
  evt.preventDefault();
  try {
    state.canvas.setPointerCapture(evt.pointerId);
  } catch {
    // Some browsers disallow capture outside a real pointerdown target chain — safe to ignore.
  }
  state.dragging = true;
  state.dragStart = getCanvasPoint(evt);
  state.dragCurrent = state.dragStart;
  scheduleDraw();
}

function onPointerMove(evt) {
  if (!state || !state.dragging) return;
  evt.preventDefault();
  state.dragCurrent = getCanvasPoint(evt);
  scheduleDraw();
}

function onPointerUp() {
  if (!state || !state.dragging) return;
  state.dragging = false;

  const selected = getCellsInSelection();
  const sum = selected.reduce((total, cell) => total + cell.value, 0);

  if (selected.length > 0 && sum === 10) {
    const now = performance.now();
    selected.forEach((cell) => {
      cell.anim = { startedAt: now };
    });
    state.score += selected.length;
    updateHud();
    runRemovalAnimation();
  } else if (selected.length > 0) {
    state.flashBad = true;
    state.flashUntil = performance.now() + FLASH_MS;
    setTimeout(() => {
      if (state) {
        state.flashBad = false;
        scheduleDraw();
      }
    }, FLASH_MS);
  }

  state.dragStart = null;
  state.dragCurrent = null;
  scheduleDraw();
}

function getCellsInSelection() {
  if (!state.dragStart || !state.dragCurrent) return [];

  const x1 = Math.min(state.dragStart.x, state.dragCurrent.x);
  const x2 = Math.max(state.dragStart.x, state.dragCurrent.x);
  const y1 = Math.min(state.dragStart.y, state.dragCurrent.y);
  const y2 = Math.max(state.dragStart.y, state.dragCurrent.y);

  return state.cells.filter((cell) => {
    if (cell.removed || cell.anim) return false;
    const cx = (cell.col + 0.5) * state.cellSize;
    const cy = (cell.row + 0.5) * state.cellSize;
    return cx >= x1 && cx <= x2 && cy >= y1 && cy <= y2;
  });
}

// ---------------------------------------------------------------------------
// Timer / HUD / game over
// ---------------------------------------------------------------------------

function tick() {
  if (!state || state.gameOver) return;
  state.timeLeft -= 1;
  updateHud();
  if (state.timeLeft <= 0) {
    endGame();
  }
}

function endGame() {
  state.gameOver = true;
  clearInterval(state.intervalId);

  const overlay = document.getElementById("am-overlay");
  if (overlay) overlay.hidden = false;
  animateScoreCountUp(state.score);
}

function animateScoreCountUp(target) {
  const el = document.getElementById("am-final-score");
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
  const scoreEl = document.getElementById("am-score");
  const fillEl = document.getElementById("am-time-fill");
  if (scoreEl) scoreEl.textContent = String(state.score);
  if (fillEl) {
    const clamped = Math.max(0, state.timeLeft);
    const pct = (clamped / GAME_SECONDS) * 100;
    fillEl.style.width = `${pct}%`;
    fillEl.classList.toggle("apple-match-timebar-fill-warning", clamped <= 30 && clamped > 10);
    fillEl.classList.toggle("apple-match-timebar-fill-danger", clamped <= 10);
    fillEl.parentElement.setAttribute("aria-valuenow", String(Math.round(pct)));
  }
}

// ---------------------------------------------------------------------------
// Drawing
// ---------------------------------------------------------------------------

function scheduleDraw() {
  if (drawScheduled) return;
  drawScheduled = true;
  requestAnimationFrame(() => {
    drawScheduled = false;
    draw();
  });
}

function runRemovalAnimation() {
  function step() {
    if (!state) return;
    const now = performance.now();
    let stillAnimating = false;

    state.cells.forEach((cell) => {
      if (cell.anim) {
        if (now - cell.anim.startedAt >= REMOVE_ANIM_MS) {
          cell.removed = true;
          cell.anim = null;
        } else {
          stillAnimating = true;
        }
      }
    });

    draw();
    state.rafId = stillAnimating ? requestAnimationFrame(step) : null;
  }
  state.rafId = requestAnimationFrame(step);
}

function draw() {
  if (!state || !state.ctx) return;
  const { ctx, cellSize } = state;
  const cssWidth = cellSize * COLS;
  const cssHeight = cellSize * ROWS;
  ctx.clearRect(0, 0, cssWidth, cssHeight);

  if (!state.started) return;

  const now = performance.now();
  const selectedSet = state.dragging ? new Set(getCellsInSelection()) : null;

  state.cells.forEach((cell) => {
    if (cell.removed) return;

    let scale = 1;
    let alpha = 1;
    if (cell.anim) {
      const progress = Math.min(1, (now - cell.anim.startedAt) / REMOVE_ANIM_MS);
      scale = 1 - progress;
      alpha = 1 - progress;
    }

    drawApple(ctx, cell, cellSize, {
      scale,
      alpha,
      highlighted: selectedSet ? selectedSet.has(cell) : false
    });
  });

  if (state.dragging && state.dragStart && state.dragCurrent) {
    drawSelectionBox(ctx);
  }
}

function drawApple(ctx, cell, cellSize, { scale, alpha, highlighted }) {
  if (scale <= 0) return;

  const cx = (cell.col + 0.5) * cellSize;
  const cy = (cell.row + 0.5) * cellSize;
  const radius = cellSize * 0.38 * scale;

  ctx.save();
  ctx.globalAlpha = alpha;

  ctx.fillStyle = LEAF_COLOR;
  ctx.beginPath();
  ctx.ellipse(cx + radius * 0.35, cy - radius * 0.95, radius * 0.32, radius * 0.16, -0.6, 0, Math.PI * 2);
  ctx.fill();

  const gradient = ctx.createRadialGradient(cx - radius * 0.3, cy - radius * 0.3, radius * 0.1, cx, cy, radius);
  gradient.addColorStop(0, highlighted ? APPLE_FILL_TOP_ACTIVE : APPLE_FILL_TOP);
  gradient.addColorStop(1, highlighted ? APPLE_FILL_BOTTOM_ACTIVE : APPLE_FILL_BOTTOM);
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fill();

  if (highlighted) {
    ctx.lineWidth = Math.max(1.5, radius * 0.12);
    ctx.strokeStyle = SELECT_STROKE;
    ctx.stroke();
  }

  ctx.fillStyle = "#FFFFFF";
  ctx.font = `700 ${Math.max(9, radius * 0.9)}px system-ui, -apple-system, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(String(cell.value), cx, cy + radius * 0.05);

  ctx.restore();
}

function drawSelectionBox(ctx) {
  const x1 = Math.min(state.dragStart.x, state.dragCurrent.x);
  const y1 = Math.min(state.dragStart.y, state.dragCurrent.y);
  const w = Math.abs(state.dragCurrent.x - state.dragStart.x);
  const h = Math.abs(state.dragCurrent.y - state.dragStart.y);

  const flashing = state.flashBad && performance.now() < state.flashUntil;

  ctx.save();
  ctx.fillStyle = flashing ? SELECT_FILL_BAD : SELECT_FILL;
  ctx.strokeStyle = flashing ? SELECT_STROKE_BAD : SELECT_STROKE;
  ctx.lineWidth = 2;
  ctx.fillRect(x1, y1, w, h);
  ctx.strokeRect(x1, y1, w, h);
  ctx.restore();
}
