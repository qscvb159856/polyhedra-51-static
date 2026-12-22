/* ==========================================================================
   quiz3d.js — 辨析页（多面体 vs 旋转体）多画布 3D 卡片交互
   所有几何部件严格来自 core/index.js 的 frame.parts，作答通过 state.answer()
   ========================================================================== */

const MINI_FACE_COLORS = {
  base: 0xd99b26,
  top: 0x26bfa0,
  side: 0x266bd6,
  section: 0xf26430
};

export function createQuizController(quizBox, core) {
  const { Geo, Solids } = core;
  let minis = [];
  let rotEnabled = true;
  let rotSpeedDeg = 16; // 与主舞台统一的真实时间角速度（度/秒）

  function setRotationConfig({ enabled, speedDeg } = {}) {
    if (enabled != null) rotEnabled = !!enabled;
    if (speedDeg != null && Number.isFinite(Number(speedDeg))) {
      rotSpeedDeg = Math.max(0, Math.min(180, Number(speedDeg)));
    }
  }

  function dispose() {
    minis.forEach((m) => {
      try {
        m.renderer.dispose();
        m.scene.traverse((o) => {
          if (o.geometry?.dispose) o.geometry.dispose();
          if (o.material) {
            (Array.isArray(o.material) ? o.material : [o.material]).forEach((mat) => mat?.dispose?.());
          }
        });
      } catch { /* ignore */ }
    });
    minis = [];
    quizBox.classList.remove('on');
    quizBox.innerHTML = '';
  }

  function mount(frame, state) {
    dispose();
    const items = frame.lesson.items || [];
    const parts = frame.parts || [];
    if (!items.length) return;

    quizBox.classList.add('on');
    const answers = state.answers || {};

    const countCorrect = () => items.filter((it) => answers[it.id] === it.answer).length;

    quizBox.innerHTML =
      `<div class="quizhead">` +
        `<span class="netlabel">3D 实体辨析 · 点击下方按钮判断类别</span>` +
        `<span class="quizscore" id="quizscore">已答对 <strong>${countCorrect()}</strong> / ${items.length}</span>` +
      `</div>` +
      `<div class="quizgrid">` +
      items.map((it) => {
        const chosen = answers[it.id];
        const ok = chosen ? chosen === it.answer : null;
        const cellCls = ok === true ? 'right' : (ok === false ? 'wrong' : '');
        const tipText = chosen ? `${ok ? '✓ ' : '✗ '}${it.tip}` : '';
        return (
          `<div class="qcell ${cellCls}" data-id="${it.id}">` +
            `<canvas class="mini" data-id="${it.id}"></canvas>` +
            `<div class="qbtns">` +
              `<button type="button" data-a="poly" class="${chosen === 'poly' ? cellCls : ''}">多面体</button>` +
              `<button type="button" data-a="sol" class="${chosen === 'sol' ? cellCls : ''}">旋转体</button>` +
            `</div>` +
            `<div class="qtip ${chosen ? 'show' : ''}">${tipText}</div>` +
          `</div>`
        );
      }).join('') +
      `</div>`;

    const grid = quizBox.querySelector('.quizgrid');
    const scoreEl = quizBox.querySelector('#quizscore');

    items.forEach((item, idx) => {
      const cv = grid.querySelector(`canvas.mini[data-id="${item.id}"]`);
      if (!cv) return;
      const part = parts[idx] || parts.find((p) => p.id === item.id) || {};
      minis.push(initMiniCanvas(cv, part, item));
    });

    grid.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-a]');
      if (!btn) return;
      const cell = btn.closest('.qcell');
      const id = cell.dataset.id;
      const choice = btn.dataset.a;
      const item = items.find((x) => x.id === id);
      if (!item) return;

      const ok = typeof state.answer === 'function'
        ? state.answer(id, choice)
        : choice === item.answer;

      cell.classList.remove('right', 'wrong');
      cell.classList.add(ok ? 'right' : 'wrong');
      cell.querySelectorAll('button').forEach((b) => b.classList.remove('right', 'wrong'));
      btn.classList.add(ok ? 'right' : 'wrong');

      const tip = cell.querySelector('.qtip');
      tip.textContent = `${ok ? '✓ ' : '✗ '}${item.tip}`;
      tip.classList.add('show');

      if (scoreEl) {
        const curAnswers = state.answers || {};
        const nOk = items.filter((it) => curAnswers[it.id] === it.answer).length;
        scoreEl.innerHTML = `已答对 <strong>${nOk}</strong> / ${items.length}`;
      }
    });
  }

  function initMiniCanvas(cv, part, item) {
    const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x08111c, 1);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 80);
    scene.add(new THREE.HemisphereLight(0xdff2ff, 0x0a1624, 0.65));
    const dl = new THREE.DirectionalLight(0xffffff, 0.85);
    dl.position.set(3.2, 5.5, 4.2);
    scene.add(dl);
    const rim = new THREE.DirectionalLight(0x75f4c8, 0.45);
    rim.position.set(-4, 3, -4);
    scene.add(rim);

    const holder = new THREE.Group();
    scene.add(holder);

    let geo = part.geo || null;
    let solid = null;
    let edges = null;

    if (geo) {
      solid = Geo.makeSolid(geo, { showDots: false, colorMap: MINI_FACE_COLORS, opaque: true });
      holder.add(solid);
      edges = new Geo.EdgeRenderer(140, 700, 20);
      edges.object.material.color.setHex(0xdff4ff);
      edges.object.material.transparent = true;
      edges.object.material.opacity = 0.96;
      edges.dashObject.material.color.setHex(0x627d9c);
      edges.dashObject.material.transparent = true;
      edges.dashObject.material.opacity = 0.78;
      holder.add(edges.object, edges.dashObject);
    } else if (part.revolution) {
      solid = Solids.revolution(part.revolution.kind, part.revolution.opts || {});
      if (solid.userData?.edgeRenderer?.object?.material) {
        solid.userData.edgeRenderer.object.material.color.setHex(0xdff4ff);
      }
      holder.add(solid);
    } else if (item.geo) {
      // 安全降级：兼容原始 spec
      const sp = item.geo;
      if (sp.type === 'revolution') {
        solid = Solids.revolution(sp.kind, {
          h: 1.5, rBottom: 0.9,
          rTop: sp.kind === 'cone' ? 0 : (sp.kind === 'frustum' ? 0.5 : 0.9)
        });
        holder.add(solid);
      } else {
        geo = sp.type === 'prism'
          ? Geo.prism({ n: sp.n, r: 0.9, h: 1.5 })
          : Geo.pyramid({ n: sp.n, r: 0.95, h: 1.7 });
        solid = Geo.makeSolid(geo, { showDots: false, colorMap: MINI_FACE_COLORS });
        holder.add(solid);
        edges = new Geo.EdgeRenderer(140, 700, 20);
        edges.object.material.color.setHex(0xdff4ff);
        edges.dashObject.material.color.setHex(0x627d9c);
        holder.add(edges.object, edges.dashObject);
      }
    }

    const box = new THREE.Box3().setFromObject(holder);
    const center = box.isEmpty() ? new THREE.Vector3(0, 0.75, 0) : box.getCenter(new THREE.Vector3());
    const size = box.isEmpty() ? new THREE.Vector3(1.8, 1.8, 1.8) : box.getSize(new THREE.Vector3());
    const r = Math.max(size.x, size.y, size.z) * 1.45;
    const MAX_VALID_DT = 0.5;
    let angle = 0.55;
    let prevVis = null;

    function tick(rawDt) {
      const numDt = Number(rawDt);
      // 前台低帧率（10/15fps 等 <=500ms）按实际时间完整积分，超过 500ms 异常暂停或后台帧丢弃
      const dt = (Number.isFinite(numDt) && numDt > 0 && numDt <= MAX_VALID_DT && !document.hidden) ? numDt : 0;
      const w = cv.clientWidth || 220;
      const h = cv.clientHeight || 150;
      if (cv.width !== Math.round(w * renderer.getPixelRatio()) || cv.height !== Math.round(h * renderer.getPixelRatio())) {
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      }
      if (rotEnabled && rotSpeedDeg > 0 && dt > 0) {
        angle += dt * (rotSpeedDeg * Math.PI / 180);
      }
      camera.position.set(
        center.x + Math.sin(angle) * r,
        center.y + r * 0.55,
        center.z + Math.cos(angle) * r
      );
      camera.lookAt(center);
      if (geo && solid?.userData?.normals && edges) {
        prevVis = Geo.computeVisibility(geo, camera, solid.userData.normals, solid.userData.centers, null, prevVis);
        edges.update(geo.edges, geo.vertices, prevVis, 0.02);
      }
      renderer.render(scene, camera);
    }

    return { renderer, scene, tick, getAngle: () => angle };
  }

  function tick(dt) {
    for (const m of minis) m.tick(dt);
  }

  return {
    mount,
    dispose,
    tick,
    setRotationConfig,
    getAngles: () => minis.map((m) => m.getAngle())
  };
}
