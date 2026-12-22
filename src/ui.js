/* ==========================================================================
   src/ui.js — 51 页全量原生数学排版 UI（离线 KaTeX + 交互题卡 + 目录/高亮/分栏）
   ========================================================================== */
import { renderQuestionDiagram } from './diagrams.js?v=20261223-r1';

const HL_KEY = 'polyhl_v1';
const ORDER_KEY = 'polyorder_v1';
const HIDE_KEY = 'polyhide_v1';

const EYE_SVG =
  '<svg viewBox="0 0 24 24"><path d="M2 12s3.6-6.2 10-6.2S22 12 22 12s-3.6 6.2-10 6.2S2 12 2 12z"/>' +
  '<circle cx="12" cy="12" r="2.8"/><path class="slash" d="M3.5 20.5 20.5 3.5"/></svg>';

const DRAG_SVG =
  '<svg viewBox="0 0 16 16" aria-hidden="true">' +
  '<circle cx="5.5" cy="3" r="1.15"/><circle cx="10.5" cy="3" r="1.15"/>' +
  '<circle cx="5.5" cy="8" r="1.15"/><circle cx="10.5" cy="8" r="1.15"/>' +
  '<circle cx="5.5" cy="13" r="1.15"/><circle cx="10.5" cy="13" r="1.15"/></svg>';

export function escapeHTML(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function rich(s) {
  if (s == null) return '';
  return String(s)
    .replace(/==([^=]+)==/g, '<span class="hl">$1</span>')
    .replace(/\*\*([^*]+)\*\*/g, '<span class="kb">$1</span>')
    .replace(/!!([^!]+)!!/g, '<span class="warn">$1</span>')
    .replace(/★\s*/g, '<span class="star">★</span>');
}

export function fmtNum(v, digits = 2) {
  if (v == null || v === '') return '';
  const n = Number(v);
  if (!Number.isFinite(n)) return String(v);
  const rounded = Math.round(n * 10 ** digits) / 10 ** digits;
  return Number.isInteger(rounded) && digits <= 2 ? String(rounded) : rounded.toFixed(digits);
}

function fmtSlider(v) {
  const n = Number(v);
  if (!Number.isFinite(n)) return String(v ?? '');
  return String(Math.round(n * 100) / 100);
}

function renderMathIn(container) {
  if (!container || typeof window.renderMathInElement !== 'function') return;
  window.renderMathInElement(container, {
    delimiters: [
      { left: '$$', right: '$$', display: true },
      { left: '$', right: '$', display: false }
    ],
    throwOnError: false,
    strict: 'ignore'
  });
}

function formatParagraphs(text) {
  return String(text ?? '')
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => `<p>${rich(escapeHTML(line))}</p>`)
    .join('');
}

function stepKind(t) {
  const s = String(t || '');
  if (/✘|错误|不能|不选|错/.test(s)) return 'bad';
  if (/✓|正确|选\s*[A-D]|成立/.test(s)) return 'good';
  if (/结论|小结|方法|总结|回顾|汇总/.test(s)) return 'sum';
  return '';
}

function shortStepTitle(title) {
  const plain = String(title || '').replace(/[✓✘]/g, '').replace(/[　\s]{2,}/g, ' ').trim();
  const m = plain.match(/^([A-D]\s*项)/);
  return m ? m[1] : plain;
}

// 仅用于展示覆盖（绝不修改 core/lessons.js 原对象）
function mergeLessonMath(L, ov) {
  if (!ov || typeof ov !== 'object') return L;
  const out = { ...L };
  for (const key of Object.keys(ov)) {
    const val = ov[key];
    if (val == null) continue;
    if (Array.isArray(val) && Array.isArray(L[key])) {
      out[key] = L[key].map((orig, idx) => {
        const patch = val[idx];
        if (patch == null) return orig;
        if (typeof orig === 'object' && typeof patch === 'object') return { ...orig, ...patch };
        return patch;
      });
    } else if (typeof val === 'object' && !Array.isArray(val) && typeof L[key] === 'object' && L[key] !== null) {
      out[key] = { ...L[key], ...val };
    } else {
      out[key] = val;
    }
  }
  return out;
}

export function createUI({
  LESSONS,
  questions = [],
  lessonMath = {},
  measure,
  onNavigate,
  onParamChange,
  onPropToggle,
  onTabChange,
  onStageSelect,
  onStepPlayToggle,
  onExpandAllToggle,
  onQuestionSubmitChange,
  onQuestionRedo,
  onResize
}) {
  const questionById = new Map((questions || []).map((q) => [q.id, q]));

  const el = {
    main: document.getElementById('main'),
    panel: document.getElementById('panel'),
    panelhead: document.getElementById('panelhead'),
    chapterTag: document.getElementById('chaptertag'),
    title: document.getElementById('ltitle'),
    sub: document.getElementById('lsubtitle'),
    content: document.getElementById('content'),
    chapterTabs: document.getElementById('chaptertabs'),
    sidebar: document.getElementById('sidebar'),
    sideCount: document.getElementById('sidecount'),
    dirMask: document.getElementById('dirmask'),
    navList: document.getElementById('navlist'),
    btnDir: document.getElementById('btn-dir'),
    btnDirClose: document.getElementById('btn-dir-close'),
    btnOrderReset: document.getElementById('btn-order-reset'),
    btnHl: document.getElementById('btn-hl'),
    btnPrev: document.getElementById('btn-prev'),
    btnNext: document.getElementById('btn-next'),
    progressBar: document.getElementById('progressbar'),
    progressTrack: document.getElementById('progress-track'),
    pageNum: document.getElementById('pagenum'),
    splitter: document.getElementById('splitter'),
    toast: document.getElementById('toast'),
    hudTele: document.getElementById('hud-telemetry'),
    hudTeleTitle: document.getElementById('hud-tele-title'),
    hudTeleGrid: document.getElementById('hud-tele-grid'),
    stageKind: document.getElementById('stagekind')
  };

  let curLessonIdx = 0;
  let hlMode = false;
  let revealedSteps = new Set();
  let openStep = -1;
  let activeStepIdx = 0;
  let selectedKeys = new Set();
  let submitted = false;
  let selfEvalState = '';
  const panelWidths = {};

  // 本地持久化：手动高亮 / 目录顺序 / 隐藏页
  let HL = {};
  try { HL = JSON.parse(localStorage.getItem(HL_KEY) || '{}') || {}; } catch { HL = {}; }
  const saveHL = () => { try { localStorage.setItem(HL_KEY, JSON.stringify(HL)); } catch { /* ignore */ } };

  const defaultOrder = () => LESSONS.map((_, i) => i);
  const normOrder = (a) => {
    const seen = new Set();
    const out = [];
    (Array.isArray(a) ? a : []).forEach((x) => {
      const i = parseInt(x, 10);
      if (!isNaN(i) && i >= 0 && i < LESSONS.length && !seen.has(i)) { seen.add(i); out.push(i); }
    });
    for (let i = 0; i < LESSONS.length; i++) if (!seen.has(i)) out.push(i);
    return out;
  };
  let ORDER = defaultOrder();
  try {
    const raw = localStorage.getItem(ORDER_KEY);
    if (raw) ORDER = normOrder(JSON.parse(raw));
  } catch { ORDER = defaultOrder(); }
  const isCustomOrder = () => ORDER.some((v, i) => v !== i);
  const saveOrder = () => {
    try {
      if (isCustomOrder()) localStorage.setItem(ORDER_KEY, JSON.stringify(ORDER));
      else localStorage.removeItem(ORDER_KEY);
    } catch { /* ignore */ }
  };

  let HIDDEN = {};
  try { HIDDEN = JSON.parse(localStorage.getItem(HIDE_KEY) || '{}') || {}; } catch { HIDDEN = {}; }
  const saveHidden = () => { try { localStorage.setItem(HIDE_KEY, JSON.stringify(HIDDEN)); } catch { /* ignore */ } };

  const isHidden = (i) => !!(LESSONS[i] && HIDDEN[LESSONS[i].id]);
  const visibleList = () => ORDER.filter((i) => !isHidden(i));
  const firstVisible = () => { const v = visibleList(); return v.length ? v[0] : 0; };
  const lastVisible = () => { const v = visibleList(); return v.length ? v[v.length - 1] : 0; };
  const nextVisibleAfter = (i) => {
    const p = ORDER.indexOf(i);
    for (let k = p + 1; k < ORDER.length; k++) if (!isHidden(ORDER[k])) return ORDER[k];
    const v = visibleList();
    return v.length ? v[v.length - 1] : 0;
  };

  function toast(msg) {
    if (!el.toast) return;
    el.toast.textContent = msg;
    el.toast.classList.add('on');
    clearTimeout(el.toast._t);
    el.toast._t = setTimeout(() => el.toast.classList.remove('on'), 2200);
  }

  function markInHTML(html, list) {
    if (!list || !list.length) return html;
    return html.split(/(<[^>]*>)/).map((seg) => {
      if (!seg || seg.charAt(0) === '<') return seg;
      let out = seg;
      list.forEach((sn) => {
        if (!sn || !sn.text) return;
        const t = sn.text;
        let found = -1, start = 0, probe;
        while ((probe = out.indexOf(t, start)) >= 0) {
          const pre = out.slice(Math.max(0, probe - 12), probe);
          if (!sn.ctx || pre === sn.ctx) { found = probe; break; }
          start = probe + t.length;
        }
        if (found < 0) return;
        out = out.slice(0, found) +
          `<span class="hl man" data-hl="${encodeURIComponent(t)}">${t}</span>` +
          out.slice(found + t.length);
      });
      return out;
    }).join('');
  }

  function openLightbox(src, cap) {
    let lb = document.getElementById('lightbox');
    if (!lb) {
      lb = document.createElement('div');
      lb.id = 'lightbox';
      lb.className = 'lightbox';
      lb.innerHTML = '<div class="lbinner"><img alt="" /><div class="lbcap"></div><button type="button" class="lbclose" aria-label="关闭">✕</button></div>';
      document.body.appendChild(lb);
      lb.addEventListener('click', (e) => {
        if (e.target === lb || e.target.closest('.lbclose')) lb.classList.remove('on');
      });
    }
    lb.querySelector('img').src = src;
    lb.querySelector('.lbcap').textContent = cap || '';
    lb.classList.add('on');
  }

  function closeLightbox() {
    document.getElementById('lightbox')?.classList.remove('on');
  }

  function setDir(on) {
    el.sidebar?.classList.toggle('on', on);
    el.dirMask?.classList.toggle('on', on);
    el.btnDir?.classList.toggle('on', on);
  }

  function updateOrderBtn() {
    if (!el.btnOrderReset) return;
    const on = isCustomOrder();
    el.btnOrderReset.classList.toggle('on', on);
    el.btnOrderReset.title = on ? '目录已自定义顺序 · 点击恢复默认' : '当前已是默认顺序';
  }

  function updatePageMeta() {
    const v = visibleList();
    const p = v.indexOf(curLessonIdx);
    const pos = p < 0 ? 1 : p + 1;
    el.pageNum.textContent = `${pos} / ${v.length}`;
    el.progressBar.style.width = `${v.length ? (pos / v.length) * 100 : 0}%`;
    el.btnPrev.disabled = pos <= 1;
    el.btnNext.disabled = pos >= v.length;
    if (el.sideCount) el.sideCount.textContent = `${v.length} / ${LESSONS.length} 页`;
  }

  function buildNav() {
    const groups = [];
    ORDER.forEach((i) => {
      const l = LESSONS[i];
      let g = groups[groups.length - 1];
      if (!g || g.name !== l.chapter) { g = { name: l.chapter, items: [] }; groups.push(g); }
      g.items.push({ l, i });
    });
    const st = el.navList.scrollTop;
    el.navList.innerHTML = groups.map((c) => (
      `<div class="navgroup"><div class="navchap">${c.name}</div>` +
      c.items.map((it) => (
        `<div class="navitem${isHidden(it.i) ? ' hiddenpage' : ''}${it.i === curLessonIdx ? ' active' : ''}" data-i="${it.i}">` +
          `<span class="navtxt">${it.l.nav}</span>` +
          `<button type="button" class="drag" data-i="${it.i}" title="拖动调整顺序">${DRAG_SVG}</button>` +
          `<button type="button" class="eye${isHidden(it.i) ? ' off' : ''}" data-i="${it.i}" title="${isHidden(it.i) ? '显示本页' : '隐藏本页'}">${EYE_SVG}</button>` +
        `</div>`
      )).join('') +
      `</div>`
    )).join('');
    el.navList.scrollTop = st;
    updateOrderBtn();
  }

  function updateChapterTabs() {
    const names = [];
    ORDER.forEach((i) => {
      if (!names.includes(LESSONS[i].chapter)) names.push(LESSONS[i].chapter);
    });
    const cur = LESSONS[curLessonIdx]?.chapter;
    el.chapterTabs.innerHTML = names.map((n) => (
      `<button type="button" class="ctab${n === cur ? ' on' : ''}" data-c="${n}">${n}</button>`
    )).join('');
  }

  function stepPage(delta) {
    const v = visibleList();
    if (!v.length) return;
    let p = v.indexOf(curLessonIdx);
    if (p < 0) p = 0;
    const np = Math.max(0, Math.min(v.length - 1, p + delta));
    if (v[np] !== curLessonIdx) onNavigate(v[np]);
  }

  function toggleHidden(i) {
    const L = LESSONS[i];
    if (!L) return;
    const willHide = !HIDDEN[L.id];
    if (willHide && visibleList().length <= 1) { toast('至少保留一页可播放'); return; }
    if (willHide) HIDDEN[L.id] = true; else delete HIDDEN[L.id];
    saveHidden();
    buildNav();
    if (willHide && i === curLessonIdx) {
      onNavigate(nextVisibleAfter(i));
    } else {
      updatePageMeta();
    }
    toast(willHide ? '已隐藏该页 · 播放时自动跳过' : '已恢复该页');
  }

  function sliderHTML(s) {
    return (
      `<div class="slider" data-slider-key="${s.key}">` +
        `<label>${s.label}</label>` +
        `<input type="range" data-key="${s.key}" min="${s.min}" max="${s.max}" step="${s.step}" value="${s.value}" />` +
        `<output>${fmtSlider(s.value)}</output>` +
      `</div>`
    );
  }

  function updateFormulas(frame) {
    const L = mergeLessonMath(frame.lesson, lessonMath[frame.lesson.id]);
    const box = document.getElementById('formulas');
    if (!box || !L.formulas) return;
    const vals = frame.values || {};
    const mapFallback = {
      'S侧': vals.lateral,
      Stot: vals.area,
      V: vals.volume,
      _S: vals.base
    };
    box.innerHTML = L.formulas.map((f) => {
      const raw = vals[f.k] != null ? vals[f.k] : mapFallback[f.k];
      return (
        `<div class="fcard">` +
          `<span class="flabel">${f.label}</span>` +
          `<span class="fexpr">${rich(f.expr)}</span>` +
          `<span class="fvalue">${raw == null ? '' : '= ' + fmtNum(raw, 2)}</span>` +
        `</div>`
      );
    }).join('');
    renderMathIn(box);
  }

  function syncSliders(frame) {
    (frame.controls || []).forEach((c) => {
      const row = el.content.querySelector(`.slider[data-slider-key="${c.key}"]`);
      if (!row) return;
      const input = row.querySelector('input[type="range"]');
      const out = row.querySelector('output');
      if (input) {
        input.min = String(c.min);
        input.max = String(c.max);
        input.step = String(c.step);
        input.value = String(c.value);
      }
      if (out) out.textContent = fmtSlider(c.value);
    });
  }

  function updateTelemetry(frame, opts = {}) {
    if (!el.hudTele || !el.hudTeleGrid) return;
    if (opts.hideNumbers) {
      el.hudTele.hidden = true;
      el.hudTeleGrid.innerHTML = '';
      return;
    }

    const vals = frame.values || {};
    const items = [];
    let title = '实时几何读数';

    if (frame.kind === 'frustumCut' && vals.h != null) {
      title = '平行截面动态参数';
      items.push({ k: '截高 h', v: fmtNum(vals.h, 2), accent: true });
      items.push({ k: '相似比 k', v: fmtNum(vals.ratio, 2) });
    } else if (frame.lesson.formulas) {
      title = '实时精确计算';
      if (vals.n != null) items.push({ k: '边数 n', v: fmtNum(vals.n, 0) });
      if (vals.h != null) items.push({ k: '高 h', v: fmtNum(vals.h, 2) });
      if (vals.slant != null) items.push({ k: '斜高 h′', v: fmtNum(vals.slant, 2) });
      if (vals.lateral != null) items.push({ k: 'S侧', v: fmtNum(vals.lateral, 2), accent: true });
      if (vals.area != null) items.push({ k: 'S表', v: fmtNum(vals.area, 2), accent: true });
      if (vals.volume != null) items.push({ k: 'V', v: fmtNum(vals.volume, 2), accent: true });
    } else if (frame.parts?.length === 1 && frame.parts[0].geo && typeof measure === 'function') {
      try {
        const m = measure(frame.parts[0].geo);
        if (m && m.area > 0) {
          title = '模型量测';
          items.push({ k: '顶点数', v: String(frame.parts[0].geo.vertices.length) });
          items.push({ k: '面数', v: String(frame.parts[0].geo.faces.length) });
          items.push({ k: 'S', v: fmtNum(m.area, 2), accent: true });
          if (m.volume != null) items.push({ k: 'V', v: fmtNum(m.volume, 2), accent: true });
        }
      } catch { /* ignore */ }
    }

    if (!items.length || frame.kind === 'quiz') {
      el.hudTele.hidden = true;
      return;
    }
    el.hudTele.hidden = false;
    el.hudTeleTitle.textContent = title;
    el.hudTeleGrid.innerHTML = items.map((it) => (
      `<div class="hud-kv${it.accent ? ' accent' : ''}"><span>${it.k}</span><strong>${it.v}</strong></div>`
    )).join('');
  }

  function syncSteps(stepIdx, reveal, playing = false) {
    const list = el.content.querySelector('.sollist');
    if (!list) return;
    const lis = Array.from(list.querySelectorAll('.solstep'));
    activeStepIdx = Math.max(0, Math.min(lis.length - 1, stepIdx));

    if (reveal === 'all') {
      lis.forEach((_, i) => revealedSteps.add(i));
      openStep = -1;
    } else if (typeof reveal === 'number' && reveal >= 0) {
      revealedSteps.add(reveal);
      openStep = reveal;
    }

    lis.forEach((li, i) => {
      li.classList.toggle('on', i === activeStepIdx);
      li.classList.toggle('open', i === openStep);
      li.classList.toggle('done', i < activeStepIdx);
      const shown = revealedSteps.has(i);
      li.classList.toggle('revealed', shown);
      const kind = li.dataset.kind;
      if (kind) li.classList.toggle(kind, shown);
      const b = li.querySelector('.sstitle b');
      if (b) {
        const target = shown ? (b.dataset.full || b.textContent) : (b.dataset.short || b.textContent);
        if (b.dataset.rendered !== target) {
          b.textContent = target;
          renderMathIn(b);
          b.dataset.rendered = target;
        }
      }
    });

    const cnt = el.content.querySelector('.solcount');
    if (cnt) cnt.textContent = `第 ${activeStepIdx + 1} / ${lis.length} 步`;

    const pb = el.content.querySelector('.sbtn.play');
    if (pb) {
      pb.classList.toggle('on', playing);
      pb.textContent = playing ? '❚❚ 暂停讲解' : '▶ 播放讲解';
    }
  }

  function resetSolutionSteps() {
    revealedSteps = new Set();
    openStep = -1;
    activeStepIdx = 0;
    const list = el.content.querySelector('.sollist');
    if (list) list.classList.remove('all');
    const toggleBtn = el.content.querySelector('.sbtn.toggle');
    if (toggleBtn) {
      toggleBtn.classList.remove('on');
      toggleBtn.textContent = '展开全部';
    }
    syncSteps(0, null, false);
  }

  function updateChoiceUI(q) {
    const ansSet = new Set(q.answer || []);
    const btns = Array.from(el.content.querySelectorAll('.opt-btn'));
    btns.forEach((btn) => {
      const k = btn.dataset.key;
      const isSel = selectedKeys.has(k);
      const isAns = ansSet.has(k);
      btn.classList.remove('selected', 'correct', 'wrong', 'missed');
      const mark = btn.querySelector('.opt-mark');
      if (mark) mark.textContent = '';

      if (!submitted) {
        if (isSel) btn.classList.add('selected');
      } else {
        if (isSel && isAns) {
          btn.classList.add('correct');
          if (mark) mark.textContent = '✓';
        } else if (isSel && !isAns) {
          btn.classList.add('wrong');
          if (mark) mark.textContent = '✘';
        } else if (!isSel && isAns) {
          btn.classList.add('missed');
          if (mark) mark.textContent = '漏选';
        }
      }
    });

    const submitBtn = el.content.querySelector('#btn-q-submit');
    if (submitBtn) submitBtn.disabled = selectedKeys.size === 0 || submitted;

    const hintEl = el.content.querySelector('.q-hint');
    if (hintEl) hintEl.hidden = submitted;

    const fb = el.content.querySelector('#q-feedback');
    if (!fb) return;
    if (!submitted) {
      fb.className = 'q-feedback';
      fb.textContent = '';
      return;
    }
    const selSorted = Array.from(selectedKeys).sort().join('');
    const ansSorted = Array.from(ansSet).sort().join('');
    if (selSorted === ansSorted) {
      fb.className = 'q-feedback show ok';
      fb.textContent = `✓ 回答正确！所选 ${selSorted} 完全正确，可展开下方分步解析并旋转右侧 3D 模型巩固思路。`;
    } else {
      const hasWrong = Array.from(selectedKeys).some((k) => !ansSet.has(k));
      fb.className = 'q-feedback show err';
      fb.textContent = hasWrong
        ? `✘ 当前选择 ${selSorted} 有误，正确答案已标出（${ansSorted}），建议点击下方分步解析结合 3D 模型逐项核对。`
        : `△ 漏选了正确项：已选 ${selSorted}，完整答案为 ${ansSorted}，请结合下方分步解析确认遗漏项。`;
    }
  }

  function updateWrittenUI() {
    const ansBox = el.content.querySelector('#written-ans');
    const revealBtn = el.content.querySelector('#btn-written-reveal');
    const hintEl = el.content.querySelector('.q-hint');
    const fb = el.content.querySelector('#q-feedback');

    if (ansBox) ansBox.classList.toggle('show', submitted);
    if (revealBtn) revealBtn.disabled = submitted;
    if (hintEl) hintEl.hidden = submitted;

    el.content.querySelectorAll('.eval-btn').forEach((b) => {
      b.classList.toggle('on', b.dataset.eval === selfEvalState);
    });

    if (fb) {
      if (!submitted || !selfEvalState) {
        fb.className = 'q-feedback';
        fb.textContent = '';
      } else if (selfEvalState === 'ok') {
        fb.className = 'q-feedback show ok';
        fb.textContent = '✓ 已自评为「已掌握」，可对照下方分步解析复核书写规范。';
      } else {
        fb.className = 'q-feedback show err';
        fb.textContent = '↻ 已标记「需巩固」，建议点击下方分步解析结合右侧 3D 辅助线逐步推导。';
      }
    }
  }

  function buildNativeSolutionHTML(L, q) {
    const qType = q.type || (q.options?.length ? (q.multiple ? 'multiple' : 'single') : 'written');
    const typeLabel = qType === 'multiple'
      ? '<span class="q-badge multi">多选题</span>'
      : (qType === 'written'
        ? `<span class="q-badge written">${escapeHTML(L.qtype || '自主作答')}</span>`
        : '<span class="q-badge">单选题</span>');

    const imgSrc = q.img || L.img || '';
    const diagramHTML = renderQuestionDiagram(L.id);
    const shortOpts = (q.options || []).length > 0 && q.options.every((o) => String(o.text).length <= 28);

    let interactionHTML = '';
    if (qType === 'written') {
      interactionHTML =
        `<div class="written-wrap">` +
          `<textarea class="written-input" id="written-input" placeholder="可在此记录关键步骤或答案（亦可在草稿纸演算），完成后点击下方核对参考答案…"></textarea>` +
        `</div>` +
        `<div class="q-actions">` +
          `<button type="button" class="btn-submit" id="btn-written-reveal">查看参考答案</button>` +
          `<button type="button" class="btn-redo" id="btn-q-redo">重做</button>` +
          `<span class="q-hint">先自主思考作答，再展开参考答案自评</span>` +
        `</div>` +
        `<div class="written-ans" id="written-ans">` +
          `<div class="written-ans-label">参考答案</div>` +
          `<div class="written-ans-body">${formatParagraphs(q.solution || L.ans || '')}</div>` +
          `<div class="self-eval">` +
            `<span class="self-eval-label">自评结果：</span>` +
            `<button type="button" class="eval-btn ok" data-eval="ok">已掌握 ✓</button>` +
            `<button type="button" class="eval-btn review" data-eval="review">需再巩固 ↻</button>` +
          `</div>` +
        `</div>` +
        `<div class="q-feedback" id="q-feedback" role="status" aria-live="polite"></div>`;
    } else {
      interactionHTML =
        `<div class="opt-list${shortOpts ? ' compact-grid' : ''}" role="${qType === 'multiple' ? 'group' : 'radiogroup'}" aria-label="题目选项">` +
          (q.options || []).map((o) => (
            `<button type="button" class="opt-btn" data-key="${escapeHTML(o.key)}">` +
              `<span class="opt-key">${escapeHTML(o.key)}</span>` +
              `<span class="opt-text">${rich(escapeHTML(o.text))}</span>` +
              `<span class="opt-mark" aria-hidden="true"></span>` +
            `</button>`
          )).join('') +
        `</div>` +
        `<div class="q-actions">` +
          `<button type="button" class="btn-submit" id="btn-q-submit" disabled>提交答案</button>` +
          `<button type="button" class="btn-redo" id="btn-q-redo">重做</button>` +
          `<span class="q-hint">${qType === 'multiple' ? '本题为多选，请逐项判断后再提交' : '请选择一个选项后点击提交'}</span>` +
        `</div>` +
        `<div class="q-feedback" id="q-feedback" role="status" aria-live="polite"></div>`;
    }

    const steps = q.steps || (L.steps || []).map((s, idx) => ({ title: s.t, body: s.d, stage: s.s == null ? idx : s.s }));

    return (
      `<article class="q-card">` +
        `<div class="q-meta">` +
          typeLabel +
          `<span class="exblock">对应版块 · ${escapeHTML(L.block || '')}</span>` +
          `<span class="exlevel lv${escapeHTML(L.level || '基础')}">${escapeHTML(L.level || '')}</span>` +
          (L.choiceHint ? `<span class="exchoicehint">${escapeHTML(L.choiceHint)}</span>` : '') +
          `<span class="exsrc">${escapeHTML(q.source || L.src || '')}</span>` +
          (imgSrc ? `<button type="button" class="btn-origin" id="btn-origin" data-src="${escapeHTML(imgSrc)}">查看原题图</button>` : '') +
        `</div>` +
        `<div class="q-stem">${formatParagraphs(q.stem)}</div>` +
        diagramHTML +
        interactionHTML +
      `</article>` +
      `<section class="steps-card" aria-label="分步解析">` +
        `<div class="steps-head">` +
          `<span class="steps-title">分步解析 <span class="steps-sub">点击任意步骤展开详解并联动右侧 3D 视图（初始折叠防剧透）</span></span>` +
        `</div>` +
        `<div class="solstepbar">` +
          `<button type="button" class="sbtn" data-a="-1">‹ 上一步</button>` +
          `<button type="button" class="sbtn play" data-a="play">▶ 播放讲解</button>` +
          `<button type="button" class="sbtn" data-a="1">下一步 ›</button>` +
          `<button type="button" class="sbtn toggle" data-a="all">展开全部</button>` +
          `<span class="solcount">第 1 / ${steps.length} 步</span>` +
        `</div>` +
        `<ol class="sollist">` +
          steps.map((s, k) => {
            const st = L.model?.stages?.[s.stage] || {};
            const hasNativeBadge = Object.prototype.hasOwnProperty.call(s, 'badge');
            const rawBadge = hasNativeBadge ? String(s.badge ?? '') : String(st.badge || '');
            const badgeKind = Object.prototype.hasOwnProperty.call(s, 'badgeKind')
              ? String(s.badgeKind ?? '')
              : String(st.badgeKind || '');
            const badge = rawBadge ? `<span class="sstag ${escapeHTML(badgeKind)}">${escapeHTML(rawBadge)}</span>` : '';
            const shortT = shortStepTitle(s.title);
            const kind = stepKind(s.title);
            return (
              `<li class="solstep${k === 0 ? ' on' : ''}" data-k="${k}" data-s="${s.stage}" data-kind="${kind}">` +
                `<div class="sstitle">` +
                  `<b data-full="${escapeHTML(s.title)}" data-short="${escapeHTML(shortT)}">${escapeHTML(shortT)}</b>` +
                  badge +
                  `<span class="step-lock">点击展开</span>` +
                `</div>` +
                `<div class="ssbody"><div class="sstext">${formatParagraphs(s.body)}</div></div>` +
              `</li>`
            );
          }).join('') +
        `</ol>` +
      `</section>`
    );
  }

  function renderLesson(frame) {
    const rawL = frame.lesson;
    const L = mergeLessonMath(rawL, lessonMath[rawL.id]);
    curLessonIdx = LESSONS.findIndex((x) => x.id === rawL.id);
    if (curLessonIdx < 0) curLessonIdx = 0;

    revealedSteps = new Set();
    openStep = -1;
    activeStepIdx = 0;
    selectedKeys = new Set();
    submitted = false;
    selfEvalState = '';

    // 清除旧精讲通栏类，统一使用深色原生教材分栏
    document.body.classList.remove('layout-preview', 'qformat');

    el.chapterTag.textContent = L.chapter;
    el.title.textContent = L.title;
    el.sub.textContent = L.subtitle || '';
    el.sub.classList.remove('on');
    el.title.classList.toggle('clickable', !!L.subtitle);
    renderMathIn(el.panelhead);

    el.main.classList.toggle('wide', L.type === 'question');
    el.main.classList.toggle('solution', L.type === 'solution');
    el.main.classList.toggle('netpage', L.type === 'net');
    el.content.classList.toggle('photo', L.type === 'photo');

    const savedW = panelWidths[L.id];
    if (savedW && el.panel) {
      el.panel.style.flex = `0 0 ${savedW}px`;
      el.panel.style.width = `${savedW}px`;
      el.panel.style.maxWidth = 'none';
    } else if (el.panel) {
      el.panel.style.flex = '';
      el.panel.style.width = '';
      el.panel.style.maxWidth = '';
    }

    if (el.stageKind) {
      if (L.type === 'solution') {
        el.stageKind.textContent = '动态图 · 随讲解步骤联动';
        el.stageKind.classList.add('on');
      } else {
        el.stageKind.textContent = '';
        el.stageKind.classList.remove('on');
      }
    }

    const h = [];
    const nativeQ = L.type === 'solution' ? questionById.get(L.id) : null;

    if (L.type === 'solution' && nativeQ) {
      h.push(buildNativeSolutionHTML(L, nativeQ));
    } else {
      if (L.defbox) {
        h.push(`<div class="defbox"><p>${rich(L.defbox)}</p>${L.defsrc ? `<span class="defsrc">${L.defsrc}</span>` : ''}</div>`);
      }
      if (L.lead) h.push(`<p class="lead">${rich(L.lead)}</p>`);
      if (L.tags) {
        h.push(`<div class="tagrow">${L.tags.map((t) => `<span class="tag">${t}</span>`).join('')}</div>`);
      }
      if (L.points) {
        h.push(`<ul class="points">${L.points.map((p) => `<li><b>${rich(p.t)}</b><span>${rich(p.d)}</span></li>`).join('')}</ul>`);
      }
      if (L.props) {
        h.push(
          `<div class="props">` +
          L.props.map((p, k) => `<button type="button" class="prop${frame.params.prop === k ? ' on' : ''}" data-k="${k}"><b>${rich(p.t)}</b><span>${rich(p.d)}</span></button>`).join('') +
          `</div>`
        );
      }
      if (L.tabs) {
        h.push(
          `<div class="tabs">` +
          L.tabs.map((t, k) => `<button type="button" class="tab${(frame.params.tab || 0) === k ? ' on' : ''}" data-k="${k}">${rich(t.name)}<span>${rich(t.desc)}</span></button>`).join('') +
          `</div>`
        );
      }
      if (L.left && L.right) {
        h.push(
          `<div class="duo">` +
            `<div class="duocard"><h3>${L.left.name}</h3><p>${rich(L.left.def)}</p><p class="eg">例如：${rich(L.left.eg)}</p></div>` +
            `<div class="duocard"><h3>${L.right.name}</h3><p>${rich(L.right.def)}</p><p class="eg">例如：${rich(L.right.eg)}</p></div>` +
          `</div>`
        );
      }
      if (L.formulas) {
        h.push('<div class="formulas" id="formulas"></div>');
      }
      if (frame.controls && frame.controls.length) {
        h.push(`<div class="sliders">${frame.controls.map(sliderHTML).join('')}</div>`);
      }
      if (L.images) {
        h.push(`<div class="qgrid">${L.images.map((im) => `<figure class="qcard"><img src="${im.src}" alt="${im.cap}" /><figcaption>${im.cap}</figcaption></figure>`).join('')}</div>`);
      }
      if (L.exerciseIndex) {
        const efGroup = (label, f, vals) =>
          `<span class="eflabel">${label}</span>` +
          vals.map((v, k) => `<button type="button" data-f="${f}" data-v="${v}"${k === 0 ? ' class="on"' : ''}>${v}</button>`).join('');
        h.push(
          `<div class="exfilters" id="exfilters">` +
            efGroup('类别', 'kind', ['全部', '辨析', '计算']) +
            efGroup('题型', 'qtype', ['全部', '选择题', '多选题', '填空题', '解答题', '判断']) +
            efGroup('难度', 'level', ['全部', '基础', '中档', '较难']) +
            `<span class="efcount" id="efcount"></span>` +
          `</div>` +
          `<div class="exindex">` +
          L.exerciseIndex.map((row) => {
            const meta = row.meta || '';
            const qt = (meta.split('·')[0] || '').trim();
            const lv = (meta.split('·')[1] || '').trim();
            return (
              `<button type="button" class="exidxrow" data-jump="${row.target}" data-kind="${row.kind}" data-qtype="${qt}" data-level="${lv}">` +
                `<span class="eik">${row.kind}</span>` +
                `<span class="eib">${row.block}</span>` +
                `<span class="eiq">${row.q}</span>` +
                `<span class="eim">${row.meta}</span>` +
              `</button>`
            );
          }).join('') +
          `</div>`
        );
      }
      if (L.photos) {
        h.push(`<div class="qgrid">${L.photos.map((im) => `<figure class="qcard photo"><img src="${im.src}" alt="${im.cap}" /><figcaption>${im.cap}</figcaption></figure>`).join('')}</div>`);
      }
    }

    el.content.innerHTML = markInHTML(h.join(''), HL[L.id]);
    renderMathIn(el.content);
    bindContentEvents(L, nativeQ);
    updateFormulas(frame);
    updateTelemetry(frame, { hideNumbers: L.type === 'solution' && !submitted });
    updateChapterTabs();
    buildNav();
    updatePageMeta();

    if (L.type === 'solution') {
      const firstLi = el.content.querySelector('.solstep');
      const startStage = firstLi && firstLi.dataset.s != null ? parseInt(firstLi.dataset.s, 10) : 0;
      syncSteps(0, null, false);
      return { startStage };
    }
    return { startStage: null };
  }

  function bindContentEvents(L, nativeQ) {
    // 性质高亮（再次点击取消 prop: -1）
    el.content.querySelectorAll('.prop').forEach((btn) => {
      btn.addEventListener('click', () => {
        const k = parseInt(btn.dataset.k, 10);
        const alreadyOn = btn.classList.contains('on');
        el.content.querySelectorAll('.prop').forEach((x) => x.classList.remove('on'));
        if (alreadyOn) {
          onPropToggle(-1);
        } else {
          btn.classList.add('on');
          onPropToggle(k);
        }
      });
    });

    // 棱柱分类 Tab
    el.content.querySelectorAll('.tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        const k = parseInt(btn.dataset.k, 10);
        el.content.querySelectorAll('.tab').forEach((x) => x.classList.remove('on'));
        btn.classList.add('on');
        onTabChange(k);
      });
    });

    // 参数滑块
    el.content.querySelectorAll('input[type="range"][data-key]').forEach((input) => {
      input.addEventListener('input', () => {
        onParamChange({ [input.dataset.key]: parseFloat(input.value) });
      });
    });

    // 实物图 / 图片灯箱
    el.content.querySelectorAll('.qcard img').forEach((im) => {
      im.addEventListener('click', () => openLightbox(im.src, im.alt));
    });

    // 原题图对照灯箱
    const originBtn = el.content.querySelector('#btn-origin');
    if (originBtn) {
      originBtn.addEventListener('click', () => {
        openLightbox(originBtn.dataset.src, `原题图对照 · ${nativeQ?.title || L.title}`);
      });
    }

    // 原生题卡交互：选择/提交/重做/自主作答自评
    if (nativeQ) {
      const qType = nativeQ.type || (nativeQ.options?.length ? (nativeQ.multiple ? 'multiple' : 'single') : 'written');
      if (qType === 'written') {
        el.content.querySelector('#btn-written-reveal')?.addEventListener('click', () => {
          if (submitted) return;
          submitted = true;
          updateWrittenUI();
          if (onQuestionSubmitChange) onQuestionSubmitChange(true);
        });
        el.content.querySelectorAll('.eval-btn').forEach((btn) => {
          btn.addEventListener('click', () => {
            selfEvalState = btn.dataset.eval;
            updateWrittenUI();
          });
        });
        el.content.querySelector('#btn-q-redo')?.addEventListener('click', () => {
          submitted = false;
          selfEvalState = '';
          const ta = el.content.querySelector('#written-input');
          if (ta) ta.value = '';
          updateWrittenUI();
          resetSolutionSteps();
          if (onQuestionRedo) onQuestionRedo();
          else if (onQuestionSubmitChange) onQuestionSubmitChange(false);
        });
      } else {
        el.content.querySelectorAll('.opt-btn').forEach((btn) => {
          btn.addEventListener('click', () => {
            if (submitted) return;
            const k = btn.dataset.key;
            if (qType === 'multiple') {
              if (selectedKeys.has(k)) selectedKeys.delete(k);
              else selectedKeys.add(k);
            } else {
              selectedKeys = new Set([k]);
            }
            updateChoiceUI(nativeQ);
          });
        });
        el.content.querySelector('#btn-q-submit')?.addEventListener('click', () => {
          if (!selectedKeys.size || submitted) return;
          submitted = true;
          updateChoiceUI(nativeQ);
          if (onQuestionSubmitChange) onQuestionSubmitChange(true);
        });
        el.content.querySelector('#btn-q-redo')?.addEventListener('click', () => {
          selectedKeys = new Set();
          submitted = false;
          updateChoiceUI(nativeQ);
          resetSolutionSteps();
          if (onQuestionRedo) onQuestionRedo();
          else if (onQuestionSubmitChange) onQuestionSubmitChange(false);
        });
      }
    }

    // 练习索引筛选与跳转
    const fbox = el.content.querySelector('#exfilters');
    if (fbox) {
      const chosen = { kind: '全部', qtype: '全部', level: '全部' };
      const applyFilter = () => {
        let shown = 0;
        el.content.querySelectorAll('.exidxrow').forEach((r) => {
          const ok = Object.keys(chosen).every((f) => chosen[f] === '全部' || r.dataset[f] === chosen[f]);
          r.classList.toggle('hide', !ok);
          if (ok) shown++;
        });
        const cnt = el.content.querySelector('#efcount');
        if (cnt) cnt.textContent = `共 ${shown} / ${L.exerciseIndex?.length || 0} 项`;
      };
      fbox.addEventListener('click', (e) => {
        const b = e.target.closest('button[data-f]');
        if (!b) return;
        const f = b.dataset.f;
        chosen[f] = b.dataset.v;
        fbox.querySelectorAll(`button[data-f="${f}"]`).forEach((x) => x.classList.remove('on'));
        b.classList.add('on');
        applyFilter();
      });
      applyFilter();
    }

    el.content.querySelectorAll('.exidxrow').forEach((row) => {
      row.addEventListener('click', () => {
        const idx = LESSONS.findIndex((x) => x.id === row.dataset.jump);
        if (idx >= 0) {
          if (isHidden(idx)) { toast('该题所在页已隐藏 · 到目录点眼睛恢复'); return; }
          onNavigate(idx);
        }
      });
    });

    // 精讲步骤点击与控制栏
    el.content.querySelectorAll('.solstep').forEach((li) => {
      li.addEventListener('click', () => {
        const k = parseInt(li.dataset.k, 10);
        const si = parseInt(li.dataset.s, 10);
        syncSteps(k, k, false);
        onStageSelect(si, k);
      });
    });

    el.content.querySelectorAll('.sbtn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const a = btn.dataset.a;
        if (a === 'all') {
          const list = el.content.querySelector('.sollist');
          if (!list) return;
          const on = list.classList.toggle('all');
          btn.classList.toggle('on', on);
          btn.textContent = on ? '收起全部' : '展开全部';
          if (onExpandAllToggle) onExpandAllToggle(on);
          else syncSteps(activeStepIdx, on ? 'all' : null, false);
          return;
        }
        if (a === 'play') {
          onStepPlayToggle();
          return;
        }
        const delta = parseInt(a, 10);
        const lis = Array.from(el.content.querySelectorAll('.solstep'));
        if (!lis.length) return;
        const nextK = Math.max(0, Math.min(lis.length - 1, activeStepIdx + delta));
        const si = parseInt(lis[nextK].dataset.s, 10);
        syncSteps(nextK, nextK, false);
        onStageSelect(si, nextK);
      });
    });
  }

  function getStepCount() {
    return el.content.querySelectorAll('.solstep').length;
  }

  function getStageForStep(k) {
    const lis = el.content.querySelectorAll('.solstep');
    const li = lis[k];
    return li ? parseInt(li.dataset.s, 10) : 0;
  }

  function bindGlobalChrome() {
    const toggleSub = () => {
      if (!el.sub.textContent) return;
      const on = el.sub.classList.toggle('on');
      toast(on ? '副标题已显示' : '副标题已隐藏');
    };
    el.title.addEventListener('click', toggleSub);
    el.chapterTag.addEventListener('click', toggleSub);

    el.chapterTabs.addEventListener('click', (e) => {
      const btn = e.target.closest('.ctab');
      if (!btn) return;
      const chap = btn.dataset.c;
      const target = ORDER.find((i) => LESSONS[i].chapter === chap && !isHidden(i));
      if (target != null) onNavigate(target);
      else toast('该章节页面均已隐藏');
    });

    el.btnPrev.addEventListener('click', () => stepPage(-1));
    el.btnNext.addEventListener('click', () => stepPage(1));
    el.progressTrack?.addEventListener('click', (e) => {
      const v = visibleList();
      if (!v.length) return;
      const rect = el.progressTrack.getBoundingClientRect();
      const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      const targetIdx = v[Math.min(v.length - 1, Math.floor(ratio * v.length))];
      onNavigate(targetIdx);
    });

    el.btnDir?.addEventListener('click', () => setDir(!el.sidebar.classList.contains('on')));
    el.dirMask?.addEventListener('click', () => setDir(false));
    el.btnDirClose?.addEventListener('click', () => setDir(false));
    el.btnOrderReset?.addEventListener('click', () => {
      if (!isCustomOrder()) { toast('当前已是默认顺序'); return; }
      ORDER = defaultOrder();
      saveOrder();
      buildNav();
      updateChapterTabs();
      updatePageMeta();
      toast('目录顺序已恢复默认');
    });

    el.navList.addEventListener('click', (e) => {
      if (e.target.closest('.drag')) return;
      const eye = e.target.closest('.eye');
      if (eye) {
        e.stopPropagation();
        toggleHidden(parseInt(eye.dataset.i, 10));
        return;
      }
      const item = e.target.closest('.navitem');
      if (!item) return;
      const ti = parseInt(item.dataset.i, 10);
      if (isHidden(ti)) { toast('该页已隐藏 · 点眼睛恢复'); return; }
      onNavigate(ti);
      setDir(false);
    });

    // 目录拖动排序
    let drag = null;
    const clearMarks = () => {
      el.navList.querySelectorAll('.dragging,.dropbefore,.dropafter').forEach((n) => n.classList.remove('dragging', 'dropbefore', 'dropafter'));
      document.body.classList.remove('navdragging');
    };
    el.navList.addEventListener('mousedown', (e) => {
      const h = e.target.closest('.drag');
      if (!h) return;
      e.preventDefault();
      e.stopPropagation();
      drag = { from: parseInt(h.dataset.i, 10), over: null, before: false };
      h.closest('.navitem')?.classList.add('dragging');
      document.body.classList.add('navdragging');
    });
    document.addEventListener('mousemove', (e) => {
      if (!drag) return;
      el.navList.querySelectorAll('.dropbefore,.dropafter').forEach((n) => n.classList.remove('dropbefore', 'dropafter'));
      const node = document.elementFromPoint(e.clientX, e.clientY)?.closest?.('.navitem');
      if (node && el.navList.contains(node)) {
        const i = parseInt(node.dataset.i, 10);
        if (i !== drag.from) {
          const r = node.getBoundingClientRect();
          drag.over = i;
          drag.before = e.clientY < r.top + r.height / 2;
          node.classList.add(drag.before ? 'dropbefore' : 'dropafter');
          return;
        }
      }
      drag.over = null;
    });
    document.addEventListener('mouseup', () => {
      if (!drag) return;
      const { from, over, before } = drag;
      drag = null;
      clearMarks();
      if (over == null) return;
      let ins = ORDER.indexOf(over) + (before ? 0 : 1);
      const fp = ORDER.indexOf(from);
      ORDER.splice(fp, 1);
      if (fp < ins) ins--;
      ORDER.splice(ins, 0, from);
      saveOrder();
      buildNav();
      updateChapterTabs();
      updatePageMeta();
      toast('目录顺序已更新');
    });

    // 手动文字高亮（跳过 KaTeX 内部节点，防止破坏公式 DOM）
    el.btnHl?.addEventListener('click', () => {
      hlMode = !hlMode;
      el.btnHl.classList.toggle('on', hlMode);
      el.content.classList.toggle('hlmode', hlMode);
      toast(hlMode ? '标注模式：选中正文文字即可加高亮' : '已退出标注模式');
    });
    el.content.addEventListener('mouseup', (e) => {
      if (!hlMode) return;
      const sel = window.getSelection();
      if (sel && sel.isCollapsed) {
        const hit = e.target.closest?.('.hl.man');
        if (hit) {
          const key = decodeURIComponent(hit.dataset.hl || '');
          const L = LESSONS[curLessonIdx];
          if (L && HL[L.id]) {
            HL[L.id] = HL[L.id].filter((x) => x.text !== key);
            saveHL();
            hit.replaceWith(document.createTextNode(hit.textContent));
            toast('已取消该高亮');
          }
          return;
        }
      }
      if (!sel || sel.isCollapsed || !sel.rangeCount) return;
      const range = sel.getRangeAt(0);
      if (!el.content.contains(range.commonAncestorContainer)) return;
      const root = range.commonAncestorContainer;
      const nodes = [];
      if (root.nodeType === 3) {
        if (!root.parentElement?.closest('.katex')) nodes.push(root);
      } else {
        const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
        let n;
        while ((n = walker.nextNode())) {
          if (!range.intersectsNode(n)) continue;
          if (n.parentElement?.closest('.hl.man, .katex, textarea, button')) continue;
          nodes.push(n);
        }
      }
      const L = LESSONS[curLessonIdx];
      if (!L || !nodes.length) return;
      if (!HL[L.id]) HL[L.id] = [];
      let added = 0;
      nodes.forEach((node) => {
        const full = node.textContent || '';
        const s = node === range.startContainer ? range.startOffset : 0;
        const ePos = node === range.endContainer ? range.endOffset : full.length;
        const txt = full.slice(s, ePos);
        if (!txt.trim() || HL[L.id].some((x) => x.text === txt)) return;
        const ctx = full.slice(Math.max(0, s - 12), s);
        const span = document.createElement('span');
        span.className = 'hl man';
        span.dataset.hl = encodeURIComponent(txt);
        span.textContent = txt;
        const after = document.createTextNode(full.slice(ePos));
        const parent = node.parentNode;
        parent.replaceChild(after, node);
        parent.insertBefore(span, after);
        if (s > 0) parent.insertBefore(document.createTextNode(full.slice(0, s)), span);
        HL[L.id].push({ text: txt, ctx });
        added++;
      });
      saveHL();
      sel.removeAllRanges();
      if (added) toast(`已添加高亮（${added} 处）`);
    });

    // 分栏拖拽
    if (el.splitter) {
      let dragging = false, startX = 0, startW = 0, raf = 0;
      const applyW = (w) => {
        el.panel.style.flex = `0 0 ${w}px`;
        el.panel.style.width = `${w}px`;
        el.panel.style.maxWidth = 'none';
        if (!raf) raf = requestAnimationFrame(() => { raf = 0; onResize(); });
      };
      el.splitter.addEventListener('pointerdown', (e) => {
        dragging = true;
        startX = e.clientX;
        startW = el.panel.getBoundingClientRect().width;
        el.splitter.setPointerCapture?.(e.pointerId);
        el.splitter.classList.add('drag');
        document.body.style.userSelect = 'none';
        e.preventDefault();
      });
      el.splitter.addEventListener('pointermove', (e) => {
        if (!dragging) return;
        const mw = el.main.getBoundingClientRect().width;
        const w = Math.max(320, Math.min(mw - 340, startW + (e.clientX - startX)));
        applyW(w);
      });
      const endDrag = () => {
        if (!dragging) return;
        dragging = false;
        el.splitter.classList.remove('drag');
        document.body.style.userSelect = '';
        const L = LESSONS[curLessonIdx];
        if (L) panelWidths[L.id] = Math.round(el.panel.getBoundingClientRect().width);
        onResize();
      };
      el.splitter.addEventListener('pointerup', endDrag);
      el.splitter.addEventListener('pointercancel', endDrag);
      el.splitter.addEventListener('dblclick', () => {
        const L = LESSONS[curLessonIdx];
        if (L) delete panelWidths[L.id];
        el.panel.style.flex = '';
        el.panel.style.width = '';
        el.panel.style.maxWidth = '';
        onResize();
      });
    }
  }

  bindGlobalChrome();

  return {
    renderLesson,
    updateFormulas,
    syncSliders,
    updateTelemetry,
    syncSteps,
    stepPage,
    firstVisible,
    lastVisible,
    getStepCount,
    getStageForStep,
    getActiveStepIdx: () => activeStepIdx,
    isSubmitted: () => submitted,
    closeLightbox,
    toast
  };
}
