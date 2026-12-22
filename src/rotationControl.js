/* ==========================================================================
   src/rotationControl.js — 3D 统一角速度状态管理、本地记忆与双端调速控件
   动态注入样式与控件 DOM，不修改 index.html / theme.css / ui.js
   ========================================================================== */

const STORAGE_KEY = 'poly_rot_speed_v1';
const DEFAULT_SPEED_DEG = 16; // 默认 16°/s（约 22.5 秒一圈，桌面/手机观感从容）
const MIN_SPEED_DEG = 0;
const MAX_SPEED_DEG = 60;

function ensureStylesheet() {
  if (document.getElementById('poly-rot-style')) return;
  const link = document.createElement('link');
  link.id = 'poly-rot-style';
  link.rel = 'stylesheet';
  link.href = 'styles/rotation.css?v=20261223-r1';
  document.head.appendChild(link);
}

function clampSpeed(v) {
  const n = Number(v);
  if (!Number.isFinite(n)) return DEFAULT_SPEED_DEG;
  return Math.max(MIN_SPEED_DEG, Math.min(MAX_SPEED_DEG, Math.round(n)));
}

function loadSavedState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { enabled: true, speedDeg: DEFAULT_SPEED_DEG, lastNonZero: DEFAULT_SPEED_DEG };
    }
    const parsed = JSON.parse(raw);
    const speedDeg = clampSpeed(parsed.speedDeg);
    const lastNonZero = Math.max(1, clampSpeed(parsed.lastNonZero || speedDeg || DEFAULT_SPEED_DEG));
    const enabled = parsed.enabled !== false && speedDeg > 0;
    return {
      enabled,
      speedDeg: enabled ? speedDeg : 0,
      lastNonZero
    };
  } catch {
    return { enabled: true, speedDeg: DEFAULT_SPEED_DEG, lastNonZero: DEFAULT_SPEED_DEG };
  }
}

function saveState(st) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      enabled: st.enabled,
      speedDeg: st.speedDeg,
      lastNonZero: st.lastNonZero
    }));
  } catch { /* ignore quota / private mode */ }
}

export function createRotationControl({ stageWrap, stageEl, topSpinBtn, onChange }) {
  ensureStylesheet();

  const state = loadSavedState();
  let pageAllowsSpin = true;
  let quizMode = false;
  let aboveAnim = false;

  const root = document.createElement('div');
  root.className = 'rot-ctrl';
  root.id = 'rot-ctrl';
  root.setAttribute('data-rotation-control', '1');
  root.setAttribute('role', 'region');
  root.setAttribute('aria-label', '3D 自动旋转速度调节');

  root.innerHTML =
    `<button type="button" class="rot-mob-pill" id="rot-mob-pill" aria-expanded="false" aria-controls="rot-panel" title="调节 3D 自动旋转速度">` +
      `<span class="rot-pill-dot" aria-hidden="true"></span>` +
      `<span class="rot-pill-lbl">转速</span>` +
      `<span class="rot-pill-val" id="rot-pill-val"></span>` +
    `</button>` +
    `<div class="rot-panel" id="rot-panel">` +
      `<div class="rot-slider-wrap">` +
        `<button type="button" class="rot-toggle" id="rot-toggle" title="停止或开启自动旋转"></button>` +
        `<input type="range" class="rot-range" id="rot-range" min="${MIN_SPEED_DEG}" max="${MAX_SPEED_DEG}" step="1" aria-label="自动旋转角速度（度每秒）" />` +
        `<output class="rot-readout" id="rot-readout" for="rot-range"></output>` +
        `<button type="button" class="rot-close" id="rot-close" title="收起调速条" aria-label="收起调速条">×</button>` +
      `</div>` +
    `</div>`;

  // 默认挂载在 #stage 内（确保展开页不压到 2D 展开面板），quiz 页临时切到 #stagewrap 顶层
  const defaultHost = stageEl || stageWrap || document.body;
  const quizHost = stageWrap || stageEl || document.body;
  defaultHost.appendChild(root);

  const mobPill = root.querySelector('#rot-mob-pill');
  const pillVal = root.querySelector('#rot-pill-val');
  const toggleBtn = root.querySelector('#rot-toggle');
  const rangeEl = root.querySelector('#rot-range');
  const readoutEl = root.querySelector('#rot-readout');
  const closeBtn = root.querySelector('#rot-close');

  function getEffectiveSpeedDeg() {
    return (state.enabled && state.speedDeg > 0) ? state.speedDeg : 0;
  }

  function syncUI() {
    const eff = getEffectiveSpeedDeg();
    const stopped = eff === 0;

    rangeEl.value = String(eff);
    readoutEl.textContent = stopped ? '0°/s' : `${eff}°/s`;
    readoutEl.classList.toggle('stopped', stopped);

    toggleBtn.textContent = stopped ? '▶ 启动' : '❚❚ 停止';
    toggleBtn.classList.toggle('stopped', stopped);
    toggleBtn.setAttribute('aria-pressed', String(!stopped));

    pillVal.textContent = stopped ? '停' : `${eff}°/s`;
    mobPill.classList.toggle('stopped', stopped);

    if (topSpinBtn) {
      topSpinBtn.classList.toggle('on', !stopped);
      topSpinBtn.setAttribute('aria-pressed', String(!stopped));
      topSpinBtn.title = stopped ? '开启自动旋转' : `停止自动旋转（当前 ${eff}°/s）`;
    }

    root.hidden = !pageAllowsSpin;
    root.classList.toggle('quiz-mode', quizMode);
    root.classList.toggle('above-anim', aboveAnim && !quizMode);
  }

  function emitChange() {
    saveState(state);
    syncUI();
    if (typeof onChange === 'function') {
      onChange({
        enabled: state.enabled && state.speedDeg > 0,
        speedDeg: getEffectiveSpeedDeg(),
        lastNonZero: state.lastNonZero
      });
    }
  }

  function setSpeedDeg(val) {
    const clamped = clampSpeed(val);
    if (clamped <= 0) {
      state.enabled = false;
      state.speedDeg = 0;
    } else {
      state.enabled = true;
      state.speedDeg = clamped;
      state.lastNonZero = clamped;
    }
    emitChange();
  }

  function setEnabled(on) {
    const next = !!on;
    if (next) {
      state.enabled = true;
      state.speedDeg = state.speedDeg > 0 ? state.speedDeg : (state.lastNonZero || DEFAULT_SPEED_DEG);
    } else {
      if (state.speedDeg > 0) state.lastNonZero = state.speedDeg;
      state.enabled = false;
      state.speedDeg = 0;
    }
    emitChange();
  }

  function toggle() {
    setEnabled(getEffectiveSpeedDeg() === 0);
  }

  function setOpen(open) {
    const isOpen = !!open;
    root.classList.toggle('open', isOpen);
    mobPill.setAttribute('aria-expanded', String(isOpen));
  }

  // 事件绑定
  toggleBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    toggle();
  });

  rangeEl.addEventListener('input', (e) => {
    e.stopPropagation();
    setSpeedDeg(rangeEl.value);
  });

  // 防止滑块拖动冒泡到 3D 画布触发旋转
  ['pointerdown', 'pointermove', 'touchstart', 'touchmove'].forEach((ev) => {
    root.addEventListener(ev, (e) => e.stopPropagation(), { passive: true });
  });

  closeBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    setOpen(false);
  });

  mobPill.addEventListener('click', (e) => {
    e.stopPropagation();
    setOpen(!root.classList.contains('open'));
  });

  // 点击外部收起手机端弹层
  document.addEventListener('pointerdown', (e) => {
    if (!root.classList.contains('open')) return;
    if (!root.contains(e.target)) setOpen(false);
  });

  if (topSpinBtn) {
    topSpinBtn.addEventListener('click', () => {
      toggle();
    });
  }

  function setContext({ allowSpin = true, isQuiz = false, hasAnimBar = false } = {}) {
    pageAllowsSpin = !!allowSpin || !!isQuiz;
    quizMode = !!isQuiz;
    aboveAnim = !!hasAnimBar;
    const targetHost = quizMode ? quizHost : defaultHost;
    if (root.parentElement !== targetHost) targetHost.appendChild(root);
    if (!pageAllowsSpin) setOpen(false);
    syncUI();
  }

  // 初始同步并触发回调
  syncUI();
  if (typeof onChange === 'function') {
    onChange({
      enabled: state.enabled && state.speedDeg > 0,
      speedDeg: getEffectiveSpeedDeg(),
      lastNonZero: state.lastNonZero
    });
  }

  return {
    el: root,
    getState: () => ({
      enabled: state.enabled && state.speedDeg > 0,
      speedDeg: getEffectiveSpeedDeg(),
      lastNonZero: state.lastNonZero,
      pageAllowsSpin
    }),
    setSpeedDeg,
    setEnabled,
    toggle,
    setOpen,
    setContext
  };
}
