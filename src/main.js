import {createDesk} from './desk.js?v=desk51';
/* ==========================================================================
   src/main.js — 立体几何 3D 互动课件主入口（全 51 页原生数学排版 + 防泄题联动）
   先加载本地全局 THREE 与本地 KaTeX，再动态导入 core/index.js 与 core/native.js
   ========================================================================== */
import { createStageRenderer } from './renderer3d.js?v=desk51';
import { renderNetPanel, highlightNetFace } from './net2d.js?v=20261223-r1';
import { createQuizController } from './quiz3d.js?v=20261223-r1';
import { createUI } from './ui.js?v=20261223-r1';
import { createRotationControl } from './rotationControl.js?v=20261223-r1';

async function bootstrap() {
  if (!window.THREE) {
    throw new Error('未检测到本地全局 THREE，请确认 vendor/three.min.js 已先加载。');
  }

  const [core, nativeData] = await Promise.all([
    import('../core/index.js?v=20261223-r1'),
    import('../core/native.js?v=20261223-r1')
  ]);
  const { LESSONS, createState, measure } = core;
  const { questions = [], lessonMath = {} } = nativeData;

  const canvas = document.getElementById('gl');
  const stageWrap = document.getElementById('stagewrap');
  const stageEl = document.getElementById('stage');
  const labelEl = document.getElementById('labels');
  const pickEl = document.getElementById('pickinfo');
  const netBox = document.getElementById('netbox');
  const quizBox = document.getElementById('quizbox');
  const animBar = document.getElementById('anim-bar');
  const animPlayBtn = document.getElementById('anim-play');
  const animRange = document.getElementById('anim-range');
  const animVal = document.getElementById('anim-val');
  const animReplayBtn = document.getElementById('anim-replay');
  const viewSwitcher = document.getElementById('view-switcher');

  const state = createState(0);
  let questionSubmitted = false;

  const shouldHideNumbers = () =>
    state.frame.lesson?.type === 'solution' && !questionSubmitted;

  // 精讲题页在提交/查看答案前屏蔽点面 S/V 数值读数，防止通过体积/面积读数泄题
  const stageCore = {
    ...core,
    measure: (geo) => (shouldHideNumbers() ? null : measure(geo))
  };

  const stage3d = createStageRenderer({ canvas, stageEl, labelEl, pickEl, core: stageCore });
  const quiz = createQuizController(quizBox, core);

  const btnSpin = document.getElementById('btn-spin');
  const rotCtrl = createRotationControl({
    stageWrap,
    stageEl,
    topSpinBtn: btnSpin,
    onChange({ enabled, speedDeg }) {
      stage3d.setAutoRotate(enabled);
      stage3d.setRotationSpeed(speedDeg);
      quiz.setRotationConfig({ enabled, speedDeg });
    }
  });

  stage3d.setPickFaceCallback((face3d) => {
    if (state.frame.net) highlightNetFace(netBox, face3d);
  });

  // 动画与自动讲解状态
  let cutAnim = null;
  const STEP_INTERVAL_MS = 3200;
  let stepPlay = { active: false, timerId: null };

  function clearStepTimer() {
    if (stepPlay.timerId != null) {
      clearTimeout(stepPlay.timerId);
      stepPlay.timerId = null;
    }
  }

  function syncAnimBar() {
    if (!cutAnim) {
      animBar.hidden = true;
      rotCtrl.setContext({
        allowSpin: stage3d.isSpinAllowed(),
        isQuiz: state.frame?.kind === 'quiz',
        hasAnimBar: false
      });
      return;
    }
    animBar.hidden = false;
    animPlayBtn.textContent = cutAnim.playing ? '暂停' : '播放';
    animRange.value = String(cutAnim.progress.toFixed(3));
    animVal.textContent = `${Math.round(cutAnim.progress * 100)}%`;
    rotCtrl.setContext({
      allowSpin: stage3d.isSpinAllowed(),
      isQuiz: state.frame?.kind === 'quiz',
      hasAnimBar: true
    });
  }

  function startFrustumCutAnim(resetPhase = true) {
    if (resetPhase) {
      cutAnim = { mode: 'frustumCut', playing: true, t: 0, dur: 1, progress: 0.5 };
    } else if (cutAnim) {
      cutAnim.playing = true;
    }
    syncAnimBar();
  }

  function startCutAwayAnim(dur = 1.9) {
    cutAnim = { mode: 'cutAway', playing: true, t: 0, dur, progress: 0 };
    const f = state.set({ progress: 0 });
    stage3d.renderFrame(f);
    ui.updateTelemetry(f, { hideNumbers: shouldHideNumbers() });
    syncAnimBar();
  }

  function clearAnims() {
    cutAnim = null;
    stepPlay.active = false;
    clearStepTimer();
    syncAnimBar();
  }

  function stopStepPlay(reveal = null, nextIdx = ui.getActiveStepIdx()) {
    stepPlay.active = false;
    clearStepTimer();
    ui.syncSteps(nextIdx, reveal, false);
  }

  function scheduleNextStep() {
    clearStepTimer();
    if (!stepPlay.active) return;
    if (cutAnim && cutAnim.mode === 'cutAway' && cutAnim.playing) return;
    stepPlay.timerId = setTimeout(() => {
      stepPlay.timerId = null;
      if (!stepPlay.active) return;
      const total = ui.getStepCount();
      const curK = ui.getActiveStepIdx();
      if (curK >= total - 1) {
        stopStepPlay(null, curK);
        return;
      }
      const nextK = curK + 1;
      const nextStage = ui.getStageForStep(nextK);
      ui.syncSteps(nextK, nextK, true);
      const ca = state.frame.lesson.model?.cutAnim;
      if (ca && nextStage === ca.to) {
        state.set({ stage: nextStage, progress: 0 });
        startCutAwayAnim(ca.dur || 1.9);
      } else {
        cutAnim = null;
        syncAnimBar();
        const f = state.set({ stage: nextStage });
        applyFrame(f, { refit: true });
        scheduleNextStep();
      }
    }, STEP_INTERVAL_MS);
  }

  function applyFrame(frame, opts = {}) {
    if (frame.kind === 'quiz') {
      stageEl.classList.add('nostage');
      stage3d.renderFrame(frame, opts);
      renderNetPanel(netBox, null);
      quiz.mount(frame, state);
    } else {
      quiz.dispose();
      stageEl.classList.remove('nostage');
      stage3d.renderFrame(frame, opts);
      renderNetPanel(netBox, frame.net, (face3d) => stage3d.highlightFace3D(face3d));
    }

    ui.syncSliders(frame);
    ui.updateFormulas(frame);
    ui.updateTelemetry(frame, { hideNumbers: shouldHideNumbers() });
    rotCtrl.setContext({
      allowSpin: stage3d.isSpinAllowed(),
      isQuiz: frame.kind === 'quiz',
      hasAnimBar: !animBar.hidden
    });

    if (window.__course) {
      window.__course.state = state;
      window.__course.ui = ui;
    }
  }

  function setViewActive(name) {
    viewSwitcher?.querySelectorAll('.vsw').forEach((b) => {
      b.classList.toggle('on', b.dataset.view === name);
    });
  }

  const ui = createUI({
    LESSONS,
    questions,
    lessonMath,
    measure,
    onNavigate(target) {
      goPage(target);
    },
    onParamChange(patch) {
      const f = state.set(patch);
      applyFrame(f, { refit: false });
    },
    onPropToggle(propIndex) {
      const f = state.set({ prop: propIndex });
      applyFrame(f, { refit: false });
    },
    onTabChange(tabIndex) {
      const f = state.set({ tab: tabIndex });
      applyFrame(f, { refit: true });
    },
    onStageSelect(stageIndex, stepIdx) {
      stopStepPlay(null, stepIdx);
      const ca = state.frame.lesson.model?.cutAnim;
      if (ca && stageIndex === ca.to) {
        state.set({ stage: stageIndex, progress: 0 });
        startCutAwayAnim(ca.dur || 1.9);
      } else {
        cutAnim = null;
        syncAnimBar();
        const f = state.set({ stage: stageIndex });
        applyFrame(f, { refit: true });
      }
    },
    onExpandAllToggle(expanded) {
      stopStepPlay(expanded ? 'all' : null, ui.getActiveStepIdx());
    },
    onStepPlayToggle() {
      const total = ui.getStepCount();
      if (!total) return;
      if (stepPlay.active) {
        stopStepPlay(null, ui.getActiveStepIdx());
        return;
      }
      stepPlay.active = true;
      clearStepTimer();
      const curK = ui.getActiveStepIdx();
      if (curK >= total - 1) {
        const firstStage = ui.getStageForStep(0);
        ui.syncSteps(0, 0, true);
        cutAnim = null;
        syncAnimBar();
        const f = state.set({ stage: firstStage });
        applyFrame(f, { refit: true });
        scheduleNextStep();
      } else {
        ui.syncSteps(curK, curK, true);
        if (cutAnim && cutAnim.mode === 'cutAway' && !cutAnim.playing && cutAnim.progress < 1) {
          cutAnim.playing = true;
          syncAnimBar();
        } else {
          scheduleNextStep();
        }
      }
    },
    onQuestionSubmitChange(isSub) {
      questionSubmitted = !!isSub;
      ui.updateTelemetry(state.frame, { hideNumbers: shouldHideNumbers() });
      if (!questionSubmitted && pickEl) {
        clearTimeout(pickEl._t);
        pickEl.classList.remove('show');
        pickEl.textContent = '';
      }
    },
    onQuestionRedo() {
      clearAnims();
      questionSubmitted = false;
      if (pickEl) {
        clearTimeout(pickEl._t);
        pickEl.classList.remove('show');
        pickEl.textContent = '';
      }
      const firstStage = ui.getStageForStep(0);
      const f = state.set({ stage: firstStage, progress: 0 });
      setViewActive('iso');
      applyFrame(f, { forceRefit: true });
      ui.syncSteps(0, null, false);
    },
    onResize() {
      stage3d.resize();
    }
  });

  function goPage(ref) {
    desk.leave();
    clearAnims();
    questionSubmitted = false;
    if (pickEl) {
      clearTimeout(pickEl._t);
      pickEl.classList.remove('show');
      pickEl.textContent = '';
    }
    setViewActive('iso');

    let f = state.go(ref);
    const { startStage } = ui.renderLesson(f);

    if (f.lesson.type === 'solution' && startStage != null && f.params.stage !== startStage) {
      f = state.set({ stage: startStage });
    }

    f=desk.enter(f);
    applyFrame(f, { forceRefit: true });
    desk.restore();

    if (f.kind === 'frustumCut') {
      startFrustumCutAnim(true);
    }

    requestAnimationFrame(() => stage3d.resize());
  }

  // 动画控制栏事件（手动操作取消自动讲解）
  animPlayBtn?.addEventListener('click', () => {
    if (!cutAnim) return;
    if (stepPlay.active) stopStepPlay(null, ui.getActiveStepIdx());
    if (cutAnim.mode === 'cutAway' && cutAnim.progress >= 1) {
      startCutAwayAnim(cutAnim.dur);
      return;
    }
    cutAnim.playing = !cutAnim.playing;
    syncAnimBar();
  });

  animRange?.addEventListener('input', () => {
    if (!cutAnim) return;
    if (stepPlay.active) stopStepPlay(null, ui.getActiveStepIdx());
    const p = parseFloat(animRange.value);
    cutAnim.playing = false;
    cutAnim.progress = p;
    if (cutAnim.mode === 'frustumCut') {
      cutAnim.t = Math.asin(Math.max(-1, Math.min(1, p * 2 - 1))) / 0.35;
    } else {
      cutAnim.t = p * cutAnim.dur;
    }
    const f = state.set({ progress: p });
    stage3d.renderFrame(f);
    ui.updateTelemetry(f, { hideNumbers: shouldHideNumbers() });
    syncAnimBar();
  });

  animReplayBtn?.addEventListener('click', () => {
    if (!cutAnim) return;
    if (stepPlay.active) stopStepPlay(null, ui.getActiveStepIdx());
    if (cutAnim.mode === 'frustumCut') {
      cutAnim.t = -Math.PI / (2 * 0.35);
      cutAnim.progress = 0;
      cutAnim.playing = true;
      const f = state.set({ progress: 0 });
      stage3d.renderFrame(f);
      ui.updateTelemetry(f, { hideNumbers: shouldHideNumbers() });
      syncAnimBar();
    } else {
      startCutAwayAnim(cutAnim.dur);
    }
  });

  // 顶栏按钮与视角预设
  const btnProjector = document.getElementById('btn-projector');
  btnProjector?.addEventListener('click', () => {
    const on = document.body.classList.toggle('projector');
    btnProjector.classList.toggle('on', on);
    ui.toast(on ? '已开启教室投影大字模式' : '已恢复标准桌面字号');
  });

  const btnLabels = document.getElementById('btn-labels');
  let labelsOn = true;
  btnLabels?.addEventListener('click', () => {
    labelsOn = !labelsOn;
    btnLabels.classList.toggle('on', labelsOn);
    stage3d.setLabelsVisible(labelsOn);
  });

  document.getElementById('btn-reset')?.addEventListener('click', () => {
    setViewActive('iso');
    stage3d.resetView();
  });

  document.getElementById('btn-full')?.addEventListener('click', () => {
    if (document.fullscreenElement) document.exitFullscreen?.();
    else document.documentElement.requestFullscreen?.();
  });

  viewSwitcher?.addEventListener('click', (e) => {
    const b = e.target.closest('.vsw');
    if (!b) return;
    const v = b.dataset.view;
    setViewActive(v);
    stage3d.setViewPreset(v);
  });

  // 键盘快捷键
  document.addEventListener('keydown', (e) => {
    if(document.querySelector('#pdfBox').open)return;
    if (e.key === 'Escape') ui.closeLightbox();
    if (e.target && ['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return;
    if (e.key === 'ArrowRight' || e.key === 'PageDown') { ui.stepPage(1); e.preventDefault(); }
    else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { ui.stepPage(-1); e.preventDefault(); }
    else if (e.key === 'Home') { goPage(ui.firstVisible()); e.preventDefault(); }
    else if (e.key === 'End') { goPage(ui.lastVisible()); e.preventDefault(); }
    else if (e.key === 'r' || e.key === 'R') { setViewActive('iso'); stage3d.resetView(); }
  });

  // 每帧驱动动画与 Quiz 小画布（rotDt 用于真实时间角速度积分，animDt 用于阻尼与局部过渡平滑）
  stage3d.setTickCallback((rotDt, animDt) => {
    const dtAnim = animDt != null ? animDt : Math.min(0.05, rotDt);
    if (state.frame.kind === 'quiz') {
      quiz.tick(desk.frozen()?0:rotDt);
    }

    if (cutAnim && cutAnim.playing && !desk.frozen()) {
      if (cutAnim.mode === 'frustumCut') {
        cutAnim.t += dtAnim;
        const p = (Math.sin(cutAnim.t * 0.35) + 1) / 2;
        cutAnim.progress = p;
        const f = state.set({ progress: p });
        stage3d.renderFrame(f);
        ui.updateTelemetry(f, { hideNumbers: shouldHideNumbers() });
        syncAnimBar();
      } else if (cutAnim.mode === 'cutAway') {
        cutAnim.t += dtAnim;
        const p = Math.min(1, cutAnim.t / cutAnim.dur);
        cutAnim.progress = p;
        const f = state.set({ progress: p });
        stage3d.renderFrame(f);
        ui.updateTelemetry(f, { hideNumbers: shouldHideNumbers() });
        if (p >= 1) {
          cutAnim.playing = false;
          if (stepPlay.active) scheduleNextStep();
        }
        syncAnimBar();
      }
    }
  });

  window.addEventListener('resize', () => stage3d.resize());

  window.__course = Object.assign(window.__course || {}, {
    go: goPage,
    state,
    ui,
    LESSONS,
    questions,
    lessonMath,
    rotationControl: rotCtrl,
    quiz,
    stepSimulation: (dt) => stage3d.stepSimulation(dt),
    getPlaybackState: () => ({
      stepPlay: { ...stepPlay },
      cutAnim: cutAnim ? { ...cutAnim } : null
    })
  });

  const desk=createDesk({stage3d,quiz,state,ui,LESSONS,pause(){
    if(stepPlay.active)stopStepPlay()
    if(cutAnim?.playing){cutAnim.playing=false;syncAnimBar()}
  }})
  window.__course.desk=desk
  stage3d.start();
  goPage(ui.firstVisible());
}

bootstrap().catch((err) => {
  console.error('[Polyhedra 3D Course]', err);
  const content = document.getElementById('content');
  if (content) {
    content.innerHTML = `<div class="warn">前端初始化失败：${String(err.message || err)}</div>`;
  }
});
