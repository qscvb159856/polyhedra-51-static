/* ==========================================================================
   renderer3d.js — 深色科学实验室 3D 舞台渲染引擎
   统一消费 core/index.js 产出的 frame = { lesson, kind, params, controls, parts, values, net, stage }
   ========================================================================== */

const FACE_COLORS = {
  base: 0xd99b26,     // 下底面：暖琥珀金
  top: 0x26bfa0,      // 上底面：教书匠薄荷青
  side: 0x266bd6,     // 侧面：深海科技蓝
  section: 0xf26430,  // 截面：高饱和珊瑚橙
  apex: 0x8b5cf6      // 顶点/辅助：星云紫
};

const REV_COLORS = {
  cylinder: 0x266bd6,
  cone: 0x26bfa0,
  frustum: 0xd99b26,
  sphere: 0x8b5cf6
};

const HI_FACE_COLOR = 0xff9436;
const HI_FACE_EMISSIVE = 0x6e2c00;

const EDGE_SOLID_COLOR = 0xdff4ff;   // 可见棱：冰蓝白高亮轮廓
const EDGE_DASH_COLOR = 0x627d9c;    // 隐藏棱：冷静灰蓝虚线
const EDGE_HI_COLOR = 0x75f4c8;      // 高亮棱：荧光薄荷青
const AUX_COLOR = 0xf062ff;          // 辅助线 1（实线作图线）：高对比荧光洋红紫
const AUX2_COLOR = 0x22e6ff;         // 辅助线 2（虚线高/投影）：高对比电光青
const DOT_COLOR = 0xff785a;          // 顶点高亮珠

const EDGE_OF_TYPE = {
  base: 'baseEdge',
  top: 'topEdge',
  lateral: 'lateral',
  baseEdge: 'baseEdge',
  topEdge: 'topEdge'
};

const AUTO_LETTERS = 'ABCDEFGHIJKLMN';

const VIEW_PRESETS = {
  iso:   { theta: Math.PI * 0.125, phi: Math.PI * 0.32 },
  top:   { theta: 0.001,           phi: 0.06 },
  front: { theta: 0.001,           phi: Math.PI * 0.495 },
  side:  { theta: Math.PI * 0.5,   phi: Math.PI * 0.495 }
};

function disposeObject(obj) {
  if (!obj) return;
  obj.traverse?.((o) => {
    if (o.geometry && typeof o.geometry.dispose === 'function') o.geometry.dispose();
    if (o.material) {
      const mats = Array.isArray(o.material) ? o.material : [o.material];
      mats.forEach((m) => m && typeof m.dispose === 'function' && m.dispose());
    }
  });
  if (obj.parent) obj.parent.remove(obj);
}

function geoCenter(geo) {
  const c = new THREE.Vector3();
  if (!geo || !geo.vertices || !geo.vertices.length) return c;
  for (const v of geo.vertices) c.add(v);
  return c.multiplyScalar(1 / geo.vertices.length);
}

function autoLabelsForGeo(geo) {
  if (!geo || !geo.vertices || !geo.vertices.length) return [];
  const n = geo.vertices.length;
  const kind = geo.kind;
  const out = [];
  const put = (i, t) => { if (i < n) out.push({ i, t }); };

  if (
    ['prism', 'box', 'frustum', 'prismatoid', 'skewFrustum',
      'rhombusPrism', 'rhombusFrustum', 'wholeFrustum', 'cutI', 'cutII'].includes(kind)
  ) {
    const half = Math.floor(n / 2);
    for (let i = 0; i < half && i < AUTO_LETTERS.length; i++) put(i, AUTO_LETTERS[i]);
    for (let i = 0; i < half && i < AUTO_LETTERS.length; i++) put(half + i, AUTO_LETTERS[i] + '₁');
  } else if (kind === 'pyramid') {
    for (let i = 0; i < n - 1 && i < AUTO_LETTERS.length; i++) put(i, AUTO_LETTERS[i]);
    put(n - 1, 'P');
  } else if (kind === 'rest') {
    ['B', 'C', 'C₁', 'B₁', 'A₁'].forEach((t, i) => put(i, t));
  } else if (kind === 'flatHex') {
    put(0, 'O');
    ['A', 'B', 'C', 'D', 'E', 'F'].forEach((t, k) => put(1 + k * 2, t));
  } else {
    for (let i = 0; i < n && i < AUTO_LETTERS.length; i++) put(i, AUTO_LETTERS[i]);
  }
  return out;
}

function styleAuxRenderer(auxObj, colorHex) {
  if (!auxObj?.object) return;
  if (auxObj.object.material?.dispose) auxObj.object.material.dispose();
  // 使用透明阶段高 renderOrder 的 MeshBasicMaterial，确保穿透透明/实心面始终清晰不被冲淡
  auxObj.object.material = new THREE.MeshBasicMaterial({
    color: colorHex,
    transparent: true,
    opacity: 0.96,
    depthTest: false,
    depthWrite: false
  });
  auxObj.object.renderOrder = 22;
}

function buildDashedSegs(segs, dashLen, gapLen) {
  const out = [];
  for (const s of segs) {
    const a = s.a instanceof THREE.Vector3 ? s.a : new THREE.Vector3(s.a.x, s.a.y, s.a.z);
    const b = s.b instanceof THREE.Vector3 ? s.b : new THREE.Vector3(s.b.x, s.b.y, s.b.z);
    const len = a.distanceTo(b);
    if (len < 1e-5) continue;
    const step = dashLen + gapLen;
    const cnt = Math.max(2, Math.floor(len / step));
    const unit = len / cnt;
    const drawFrac = dashLen / step;
    for (let k = 0; k < cnt; k++) {
      const t0 = (k * unit) / len;
      const t1 = Math.min(1, (k * unit + unit * drawFrac) / len);
      out.push({ a: a.clone().lerp(b, t0), b: a.clone().lerp(b, t1) });
    }
  }
  return out;
}

function geoRadius(geo) {
  const c = geoCenter(geo);
  let r = 0;
  for (const v of geo.vertices) r = Math.max(r, v.distanceTo(c));
  return r || 1;
}
function styleEdgeRenderer(er) {
  if (er.object?.material) {
    er.object.material.color.setHex(EDGE_SOLID_COLOR);
    er.object.material.emissive.setHex(0x285675);
    er.object.material.emissiveIntensity = 0.38;
    er.object.material.roughness = 0.25;
    er.object.material.metalness = 0.1;
  }
  if (er.dashObject?.material) {
    er.dashObject.material.color.setHex(EDGE_DASH_COLOR);
    er.dashObject.material.emissive.setHex(0x162638);
    er.dashObject.material.emissiveIntensity = 0.25;
    er.dashObject.material.roughness = 0.55;
  }
  if (er.hiObject?.material) {
    er.hiObject.material.color.setHex(EDGE_HI_COLOR);
    er.hiObject.material.emissive.setHex(0x1d7a5e);
    er.hiObject.material.emissiveIntensity = 0.65;
    er.hiObject.material.roughness = 0.2;
  }
}

function styleRevolutionGroup(revGroup, kind) {
  if (revGroup.userData?.body?.material) {
    const m = revGroup.userData.body.material;
    m.color.setHex(REV_COLORS[kind] || 0x266bd6);
    m.roughness = 0.38;
    m.metalness = 0.12;
    m.opacity = 0.9;
  }
  if (revGroup.userData?.disks) {
    revGroup.userData.disks.forEach((d) => {
      if (d.userData.type === 'top') d.material.color.setHex(FACE_COLORS.top);
      else if (d.userData.type === 'base') d.material.color.setHex(FACE_COLORS.base);
      d.material.roughness = 0.42;
      d.material.opacity = 0.92;
    });
  }
  if (revGroup.userData?.edgeRenderer) {
    styleEdgeRenderer(revGroup.userData.edgeRenderer);
  }
}

export function createStageRenderer({ canvas, stageEl, labelEl, pickEl, core }) {
  const { Geo, Solids, Figs, measure } = core;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0);
  if ('outputEncoding' in renderer && THREE.sRGBEncoding) {
    renderer.outputEncoding = THREE.sRGBEncoding;
  }
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.localClippingEnabled = true;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x080f18, 0.018);

  const camera = new THREE.PerspectiveCamera(42, 1, 0.08, 220);
  const controls = Geo.OrbitControls(camera, canvas);
  controls.state.damping = 0.14;
  controls.state.tRadius = 7.2;
  controls.state.radius = 7.2;
  controls.state.tPhi = VIEW_PRESETS.iso.phi;
  controls.state.phi = VIEW_PRESETS.iso.phi;
  controls.state.tTheta = VIEW_PRESETS.iso.theta;
  controls.state.theta = VIEW_PRESETS.iso.theta;
  controls.state.tTarget.set(0, 0.85, 0);
  controls.state.target.set(0, 0.85, 0);

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();

  // 常驻深色科技展台环境
  const env = new THREE.Group();
  scene.add(env);

  env.add(new THREE.HemisphereLight(0xdff2ff, 0x0a1624, 0.58));

  const keyLight = new THREE.DirectionalLight(0xffffff, 0.82);
  keyLight.position.set(5.5, 10, 6.5);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  env.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x75f4c8, 0.42);
  rimLight.position.set(-7, 5, -6);
  env.add(rimLight);

  const fillLight = new THREE.DirectionalLight(0x38bdf8, 0.28);
  fillLight.position.set(-4.5, 2.5, 6);
  env.add(fillLight);

  // 展台地面网格与柔和光晕底盘
  const grid = new THREE.GridHelper(26, 26, 0x24405c, 0x132436);
  grid.material.transparent = true;
  grid.material.opacity = 0.55;
  grid.position.y = -0.012;
  env.add(grid);

  const floorDisc = new THREE.Mesh(
    new THREE.CircleGeometry(7.8, 72),
    new THREE.MeshStandardMaterial({
      color: 0x060e18,
      roughness: 1.0,
      metalness: 0.0,
      transparent: true,
      opacity: 0.45
    })
  );
  floorDisc.rotation.x = -Math.PI / 2;
  floorDisc.position.y = -0.018;
  floorDisc.receiveShadow = true;
  env.add(floorDisc);

  const ringGeo = new THREE.RingGeometry(7.72, 7.82, 72);
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0x75f4c8,
    transparent: true,
    opacity: 0.16,
    side: THREE.DoubleSide
  });
  const floorRing = new THREE.Mesh(ringGeo, ringMat);
  floorRing.rotation.x = -Math.PI / 2;
  floorRing.position.y = -0.015;
  env.add(floorRing);

  // 当前帧内容容器
  const contentGroup = new THREE.Group();
  scene.add(contentGroup);

  let builtParts = [];       // [{ spec, sub, geo, solid, er, aux, aux2, vis, vertBack, dotScales, center, isRev }]
  let labelItems = [];       // 顶点或名称标注定义
  let labelNodes = [];
  let activeFrame = null;
  let lastLessonId = null;
  let autoRotate = true;
  let viewLocked = false;
  function setViewLocked(on) {
    viewLocked = on;
    if (on) {
      const s = controls.state;
      s.tTheta = s.theta; s.tPhi = s.phi;
      s.tRadius = s.radius; s.tTarget.copy(s.target);
    }
  }
  let rotationSpeedDeg = 16; // 统一真实时间角速度（度/秒），与刷新率无关
  let labelsVisible = true;
  let allowSpin = true;
  let isUserDragging = false;
  let wheelPauseUntil = 0;
  let pickedFaceIndex = -1;
  let onTick = null;
  let onPickFaceCb = null;

  // 彻底关闭 Geo.OrbitControls 内置的逐帧 +=0.0055，改为本引擎统一按真实 dt 推进角速度
  controls.state.autoRotate = false;

  // 追踪手动拖动 / 触摸缩放 / 滚轮操作，交互期间暂停自动旋转且不抢视角
  const onPointerDownTrack = () => { isUserDragging = true; };
  const onPointerUpTrack = () => { isUserDragging = false; };
  const onTouchStartTrack = () => { isUserDragging = true; };
  const onTouchEndTrack = (e) => { if (!e.touches || e.touches.length === 0) isUserDragging = false; };
  const onWheelTrack = () => { wheelPauseUntil = performance.now() + 260; };
  canvas.addEventListener('pointerdown', onPointerDownTrack);
  window.addEventListener('pointerup', onPointerUpTrack);
  window.addEventListener('pointercancel', onPointerUpTrack);
  window.addEventListener('blur', onPointerUpTrack);
  canvas.addEventListener('touchstart', onTouchStartTrack, { passive: true });
  canvas.addEventListener('touchend', onTouchEndTrack, { passive: true });
  canvas.addEventListener('touchcancel', onTouchEndTrack, { passive: true });
  canvas.addEventListener('wheel', onWheelTrack, { passive: true });

  // 调试钩子（兼容自动化验证）
  window.__course = {
    get scene() { return scene; },
    get camera() { return camera; },
    get controls() { return controls; },
    get parts() { return builtParts; },
    get frame() { return activeFrame; },
    stepSimulation: (dt) => stepSimulation(dt)
  };

  function clearContent() {
    while (contentGroup.children.length) {
      disposeObject(contentGroup.children[contentGroup.children.length - 1]);
    }
    builtParts = [];
    labelItems = [];
    labelNodes = [];
    labelEl.innerHTML = '';
    pickedFaceIndex = -1;
  }

  function buildPolyPart(part, isMultiNamed) {
    const geo = part.geo;
    const sub = new THREE.Group();
    const pos = part.position || [0, 0, 0];
    sub.position.set(pos[0] || 0, pos[1] || 0, pos[2] || 0);

    const isCut = part.id === 'cut';
    const isTranslucent = isCut || (part.opacity != null && part.opacity < 0.999);
    const partOpacity = isTranslucent ? Math.max(0, Math.min(1, part.opacity == null ? 0.92 : part.opacity)) : 1;
    const colorMap = isCut
      ? { base: 0xffa63a, side: 0xff6b35, section: 0xffd166, top: 0xff9f43 }
      : FACE_COLORS;

    const showDots = !isMultiNamed && !isCut && part.dots !== false && geo.vertices.length <= 24;
    const solid = Geo.makeSolid(geo, {
      showDots,
      colorMap,
      dotSize: part.dotSize || 0.044,
      opaque: !isTranslucent,
      opacity: partOpacity
    });

    // 常规实体面严格走不透明 Z-buffer 通道并开 polygonOffset，杜绝旋转时透明面排序翻转与深度冲突
    solid.userData.faceMeshes.forEach((fm) => {
      fm.material.roughness = 0.44;
      fm.material.metalness = 0.08;
      fm.material.polygonOffset = true;
      fm.material.polygonOffsetFactor = 1.5;
      fm.material.polygonOffsetUnits = 1.5;
      if (isTranslucent) {
        fm.material.transparent = true;
        fm.material.opacity = partOpacity;
        fm.material.depthWrite = false;
        fm.renderOrder = 6;
      } else {
        fm.material.transparent = false;
        fm.material.opacity = 1;
        fm.material.depthWrite = true;
        fm.renderOrder = 1;
      }
      if(part.tint&&fm.userData.type==='top')fm.material.color.setHex(part.tint)
      fm.userData.baseColor = fm.material.color.clone();
    });
    if (solid.userData.dots) {
      const dots = solid.userData.dots;
      dots.frustumCulled = false;
      dots.renderOrder = 14;
      dots.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      if (dots.material) {
        dots.material.color.setHex(DOT_COLOR);
        dots.material.emissive.setHex(0x661e10);
        dots.material.emissiveIntensity = 0.45;
        dots.material.transparent = true;
        dots.material.opacity = partOpacity;
        dots.material.depthTest = false;
        dots.material.depthWrite = false;
      }
    }
    sub.add(solid);

    const maxEdges = Math.max(180, (geo.edges?.length || 24) * 3);
    const maxDashes = Math.max(900, (geo.edges?.length || 24) * 28);
    const er = new Geo.EdgeRenderer(maxEdges, maxDashes, 120);
    styleEdgeRenderer(er);
    if(part.tint){er.object.material.color.setHex(part.tint);er.dashObject.material.color.setHex(part.tint);er.hiObject.material.color.setHex(part.tint)}
    if (isCut) {
      er.object.material.color.setHex(0xffd6a5);
      er.object.material.emissive.setHex(0x9a3412);
      er.dashObject.material.color.setHex(0xfb923c);
    }
    // 棱线统一进入透明叠层通道，按严格递增 renderOrder (9 < 10 < 11 < 14 < 22) 绘制，彻底避免面/棱/顶点通道交错闪烁
    er.dashObject.renderOrder = 9;
    er.object.renderOrder = 10;
    er.hiObject.renderOrder = 11;
    er.dashObject.material.transparent = true;
    er.dashObject.material.opacity = 0.78 * partOpacity;
    er.dashObject.material.depthTest = false;
    er.dashObject.material.depthWrite = false;
    er.object.material.transparent = true;
    er.object.material.opacity = 0.98 * partOpacity;
    er.object.material.depthTest = false;
    er.object.material.depthWrite = false;
    er.hiObject.material.transparent = true;
    er.hiObject.material.opacity = partOpacity;
    er.hiObject.material.depthTest = false;
    er.hiObject.material.depthWrite = false;
    sub.add(er.object, er.dashObject, er.hiObject);

    const gRad = geoRadius(geo);
    const auxRadius = Math.max(0.022, Math.min(0.048, gRad * 0.0155));
    const auxSegs = (part.aux || []).map((s) => ({
      a: s.a instanceof THREE.Vector3 ? s.a : new THREE.Vector3(s.a.x, s.a.y, s.a.z),
      b: s.b instanceof THREE.Vector3 ? s.b : new THREE.Vector3(s.b.x, s.b.y, s.b.z)
    }));
    const aux2Dashed = buildDashedSegs(
      part.aux2 || [],
      Math.max(0.12, gRad * 0.085),
      Math.max(0.08, gRad * 0.055)
    );

    const aux = new Geo.AuxRenderer(Math.max(40, auxSegs.length * 2 + 12), AUX_COLOR);
    const aux2 = new Geo.AuxRenderer(Math.max(80, aux2Dashed.length * 2 + 24), AUX2_COLOR);
    styleAuxRenderer(aux, AUX_COLOR);
    styleAuxRenderer(aux2, AUX2_COLOR);
    sub.add(aux.object, aux2.object);

    if (auxSegs.length) aux.set(auxSegs, auxRadius);
    if (aux2Dashed.length) aux2.set(aux2Dashed, auxRadius * 0.92);

    contentGroup.add(sub);

    const entry = {
      spec: part,
      sub,
      geo,
      solid,
      er,
      aux,
      aux2,
      vis: null,
      vertBack: null,
      dotScales: null,
      hiEdges: part.hi?.edges ? part.hi.edges.slice() : null,
      center: geoCenter(geo),
      opacity: partOpacity,
      isRev: false
    };

    applyPartHighlight(entry, part.hi);
    return entry;
  }

  function buildRevPart(part) {
    const rev = part.revolution || { kind: 'cylinder', opts: {} };
    const revGroup = Solids.revolution(rev.kind, rev.opts || {});
    styleRevolutionGroup(revGroup, rev.kind);
    const pos = part.position || [0, 0, 0];
    revGroup.position.set(pos[0] || 0, pos[1] || 0, pos[2] || 0);
    contentGroup.add(revGroup);
    return {
      spec: part,
      sub: revGroup,
      geo: null,
      solid: revGroup,
      er: revGroup.userData?.edgeRenderer || null,
      aux: null,
      aux2: null,
      vis: null,
      hiEdges: null,
      center: new THREE.Vector3(0, (rev.opts?.h || 1.4) * 0.5, 0),
      isRev: true
    };
  }

  function applyPartHighlight(entry, partHi) {
    if (entry.isRev || !entry.solid?.userData?.faceMeshes) return;
    const meshes = entry.solid.userData.faceMeshes;
    const faceTypes = new Set(partHi?.faces || []);
    const faceIdx = new Set(partHi?.faceIdx || []);
    const hiEdgeSet = new Set();
    (partHi?.edges || []).forEach((t) => hiEdgeSet.add(EDGE_OF_TYPE[t] || t));
    (partHi?.faces || []).forEach((t) => {
      if (EDGE_OF_TYPE[t]) hiEdgeSet.add(EDGE_OF_TYPE[t]);
    });

    meshes.forEach((fm, idx) => {
      const on = faceTypes.has(fm.userData.type) || faceIdx.has(idx) || idx === pickedFaceIndex;
      fm.material.color.copy(on ? new THREE.Color(entry.spec.tint??HI_FACE_COLOR) : fm.userData.baseColor);
      fm.material.emissive.setHex(on ? HI_FACE_EMISSIVE : 0x000000);
      fm.material.emissiveIntensity = on ? 0.65 : 0;
    });

    entry.hiEdges = hiEdgeSet.size ? Array.from(hiEdgeSet) : null;
  }

  function rebuildLabels(frame) {
    labelItems = [];
    const kind = frame.kind;
    const isMultiNamed = ['cover', 'map', 'mixed', 'prismRevolution'].includes(kind);

    // 收集非 cut 主体已有的顶点字母，避免抽离动画部件（如 pyr-q2 的 cut）出现重复 A′/B/C 标注
    const primaryLabelTexts = new Set();
    builtParts.forEach((entry) => {
      if (entry.spec.id === 'cut' || entry.isRev) return;
      const defs = Array.isArray(entry.spec.labels) && entry.spec.labels.length
        ? entry.spec.labels
        : (kind === 'solution' && entry.geo ? autoLabelsForGeo(entry.geo) : []);
      defs.forEach((l) => { if (l && l.t) primaryLabelTexts.add(l.t); });
    });

    // 记录已添加的同文本世界坐标标签，避免多部件拼接面（如 prism-q3 的 D/D₁/E/E₁）出现重复标注
    const seenWorldLabels = [];
    const hasDuplicateWorldLabel = (text, worldPos) => (
      seenWorldLabels.some((s) => s.text === text && s.pos.distanceTo(worldPos) < 0.12)
    );

    builtParts.forEach((entry, pi) => {
      const part = entry.spec;
      if (isMultiNamed && part.name) {
        const box = new THREE.Box3().setFromObject(entry.sub);
        const topY = isFinite(box.max.y) ? box.max.y : 1.5;
        const cx = isFinite(box.min.x) ? (box.min.x + box.max.x) / 2 : entry.sub.position.x;
        const cz = isFinite(box.min.z) ? (box.min.z + box.max.z) / 2 : entry.sub.position.z;
        labelItems.push({
          kind: 'solidname',
          partIdx: pi,
          world: new THREE.Vector3(cx, topY + 0.46, cz),
          text: part.name
        });
        return;
      }

      if (entry.isRev || !entry.geo) return;
      let defs = Array.isArray(part.labels) && part.labels.length ? part.labels : [];
      if (!defs.length && frame.kind === 'solution') {
        defs = autoLabelsForGeo(entry.geo);
      }
      if (part.id === 'cut' && primaryLabelTexts.size) {
        defs = defs.filter((l) => l && l.t && !primaryLabelTexts.has(l.t));
      }

      // 顶点过多时（如 n > 6 的多边形柱）仅保留下底面一圈，避免标签堆叠
      const limit = (defs.length > 12 && ['prism', 'prismArea', 'prismVol', 'frustumArea', 'frustumVol'].includes(kind))
        ? Math.floor(defs.length / 2)
        : defs.length;

      for (let k = 0; k < limit; k++) {
        const l = defs[k];
        if (!l || !l.t) continue;
        if (l.p) {
          const lp = new THREE.Vector3(l.p[0], l.p[1], l.p[2]);
          const wp = lp.clone().add(entry.sub.position);
          if (hasDuplicateWorldLabel(l.t, wp)) continue;
          seenWorldLabels.push({ text: l.t, pos: wp });
          labelItems.push({
            kind: 'vlabel',
            partIdx: pi,
            i: l.i,
            localPoint: lp,
            text: l.t
          });
        } else if (l.i != null && entry.geo.vertices[l.i]) {
          const wp = entry.geo.vertices[l.i].clone().add(entry.sub.position);
          if (hasDuplicateWorldLabel(l.t, wp)) continue;
          seenWorldLabels.push({ text: l.t, pos: wp });
          labelItems.push({
            kind: 'vlabel',
            partIdx: pi,
            i: l.i,
            text: l.t
          });
        }
      }
    });

    paintLabelDOM();
  }

  function paintLabelDOM() {
    if (!labelsVisible || !labelItems.length) {
      labelEl.innerHTML = '';
      labelNodes = [];
      return;
    }
    labelEl.innerHTML = labelItems.map((item) => {
      const cls = item.kind === 'solidname' ? 'solidname' : 'vlabel';
      return `<span class="${cls}">${item.text}</span>`;
    }).join('');
    labelNodes = Array.from(labelEl.children);
  }

  function computeFitCamera(immediate = false) {
    if(viewLocked)return;
    const w = stageEl.clientWidth || 720;
    const h = stageEl.clientHeight || 520;
    if (!builtParts.length) return;

    const box = new THREE.Box3();
    builtParts.forEach((entry) => {
      if (entry.geo && entry.geo.vertices.length) {
        const p = entry.sub.position;
        entry.geo.vertices.forEach((v) => {
          box.expandByPoint(new THREE.Vector3(v.x + p.x, v.y + p.y, v.z + p.z));
        });
        if (entry.spec.aux) {
          entry.spec.aux.forEach((s) => {
            box.expandByPoint(new THREE.Vector3(s.a.x + p.x, s.a.y + p.y, s.a.z + p.z));
            box.expandByPoint(new THREE.Vector3(s.b.x + p.x, s.b.y + p.y, s.b.z + p.z));
          });
        }
      } else {
        box.expandByObject(entry.sub);
      }
    });

    if (box.isEmpty()) return;

    const center = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3());

    // 在当前视角基下计算屏幕包围框，保证横向多部件（如封面3立体、知识结构6立体）绝不裁边
    const b = Figs.basis(controls.state.tTheta, controls.state.tPhi);
    const corners = [
      new THREE.Vector3(box.min.x, box.min.y, box.min.z),
      new THREE.Vector3(box.max.x, box.min.y, box.min.z),
      new THREE.Vector3(box.min.x, box.max.y, box.min.z),
      new THREE.Vector3(box.max.x, box.max.y, box.min.z),
      new THREE.Vector3(box.min.x, box.min.y, box.max.z),
      new THREE.Vector3(box.max.x, box.min.y, box.max.z),
      new THREE.Vector3(box.min.x, box.max.y, box.max.z),
      new THREE.Vector3(box.max.x, box.max.y, box.max.z)
    ];

    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    corners.forEach((pt) => {
      const dx = pt.x - center.x, dy = pt.y - center.y, dz = pt.z - center.z;
      const sx = dx * b.right.x + dy * b.right.y + dz * b.right.z;
      const sy = dx * b.up.x + dy * b.up.y + dz * b.up.z;
      if (sx < minX) minX = sx;
      if (sx > maxX) maxX = sx;
      if (sy < minY) minY = sy;
      if (sy > maxY) maxY = sy;
    });

    const halfW = Math.max(0.4, (maxX - minX) * 0.5);
    const halfH = Math.max(0.4, (maxY - minY) * 0.5);
    const depth = Math.max(size.x, size.y, size.z) * 0.5;
    const fovRad = (camera.fov * Math.PI) / 180;
    const tanHalf = Math.tan(fovRad / 2);
    const aspect = Math.max(0.4, w / Math.max(1, h));

    // 窄屏或矮舞台（如手机展开页）为顶部视角切换与底部量测条预留清晰安全区，确保模型底棱与顶点不被遮挡
    const isCompact = w < 520 || h < 340;
    const hudReserve = isCompact ? Math.min(h * 0.34, 96) : 0;
    const usableRatio = isCompact ? Math.max(0.56, (h - hudReserve) / Math.max(1, h)) : 1;
    const padH = (builtParts.length >= 3 ? 1.44 : 1.54) / usableRatio;
    const padW = builtParts.length >= 3 ? 1.44 : 1.56;
    const distH = (halfH * padH) / tanHalf;
    const distW = (halfW * padW) / (tanHalf * aspect);
    const radius = Math.max(2.6, Math.min(26, Math.max(distH, distW) + depth * 0.35));

    controls.state.tTarget.copy(center);
    controls.state.tRadius = radius;
    if (immediate) {
      controls.state.target.copy(center);
      controls.state.radius = radius;
      controls.state.theta = controls.state.tTheta;
      controls.state.phi = controls.state.tPhi;
    }
  }

  function setDefaultAnglesForFrame(frame) {
    const kind = frame.kind;
    const id = frame.lesson?.id;
    // fru-q4：原视角 0.754rad 几乎沿对角面 AA₁ 方向导致高与侧棱近共线，单独改为 -0.12π 充分展开直角三角形
    if (id === 'fru-q4') {
      controls.state.tTheta = -Math.PI * 0.12;
      controls.state.tPhi = Math.PI * 0.34;
      return;
    }
    const view = frame.lesson?.model?.view;
    if (kind === 'solution' && Array.isArray(view) && view.length >= 5) {
      controls.state.tPhi = view[3];
      controls.state.tTheta = view[4];
      return;
    }
    if (kind === 'cover' || kind === 'map' || kind === 'mixed') {
      controls.state.tTheta = Math.PI * 0.08;
      controls.state.tPhi = Math.PI * 0.41;
      return;
    }
    if (kind === 'prismRevolution') {
      controls.state.tTheta = Math.PI * 0.14;
      controls.state.tPhi = Math.PI * 0.39;
      return;
    }
    controls.state.tTheta = VIEW_PRESETS.iso.theta;
    controls.state.tPhi = VIEW_PRESETS.iso.phi;
  }

  function renderFrame(frame, opts = {}) {
    activeFrame = frame;
    const lessonChanged = opts.forceRefit || frame.lesson.id !== lastLessonId;
    lastLessonId = frame.lesson.id;

    if (lessonChanged) {
      pickedFaceIndex = -1;
    }

    clearContent();

    const kind = frame.kind;
    allowSpin = !['solution', 'quiz', 'frustumCut'].includes(kind);
    const isMultiNamed = ['cover', 'map', 'mixed', 'prismRevolution'].includes(kind);

    if (kind !== 'quiz' && Array.isArray(frame.parts)) {
      frame.parts.forEach((part) => {
        if (part.geo) {
          builtParts.push(buildPolyPart(part, isMultiNamed));
        } else if (part.revolution) {
          builtParts.push(buildRevPart(part));
        }
      });
    }

    rebuildLabels(frame);

    if (lessonChanged) {
      setDefaultAnglesForFrame(frame);
      computeFitCamera(true);
    } else if (opts.refit) {
      computeFitCamera(false);
    }

    // 同步执行一次相机、棱线与标签排版渲染（绝不推进自动旋转角速度，也不重复叠加阻尼）
    controls.state.autoRotate = false;
    controls.state.damping = lessonChanged ? 1 : 0;
    controls.update();
    updateEdgesAndLabels(0);
    renderer.render(scene, camera);
  }

  function highlightFace3D(faceIndex) {
    pickedFaceIndex = faceIndex;
    builtParts.forEach((entry) => applyPartHighlight(entry, entry.spec.hi));
  }

  function setViewPreset(name) {
    const preset = VIEW_PRESETS[name] || VIEW_PRESETS.iso;
    controls.state.tTheta = preset.theta;
    controls.state.tPhi = preset.phi;
    computeFitCamera(false);
  }

  function resetView() {
    if (activeFrame) {
      setDefaultAnglesForFrame(activeFrame);
      computeFitCamera(false);
    } else {
      setViewPreset('iso');
    }
  }

  function setAutoRotate(on) { autoRotate = !!on; }
  function setRotationSpeed(degPerSec) {
    const v = Number(degPerSec);
    if (Number.isFinite(v)) rotationSpeedDeg = Math.max(0, Math.min(180, v));
  }
  function getRotationSpeed() { return rotationSpeedDeg; }
  function isSpinAllowed() { return allowSpin; }
  function setLabelsVisible(on) {
    labelsVisible = !!on;
    paintLabelDOM();
  }

  function resize() {
    const w = stageEl.clientWidth;
    const h = stageEl.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    if (activeFrame && builtParts.length) computeFitCamera(false);
  }

  // 点击拾取 3D 面
  controls.onTap = (e) => {
    if (!builtParts.length || e.target!==canvas || e.shiftKey || e.button===2) return;
    const rect = canvas.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);

    const meshes = [];
    builtParts.forEach((entry, pi) => {
      if (entry.solid?.userData?.faceMeshes) {
        entry.solid.userData.faceMeshes.forEach((fm) => {
          fm.userData._partIdx = pi;
          meshes.push(fm);
        });
      }
    });
    if (!meshes.length) return;

    const hits = raycaster.intersectObjects(meshes, false);
    if (!hits.length) {
      pickedFaceIndex = -1;
      builtParts.forEach((entry) => applyPartHighlight(entry, entry.spec.hi));
      if (pickEl) {
        clearTimeout(pickEl._t);
        pickEl.classList.remove('show');
        pickEl.textContent = '';
      }
      if (onPickFaceCb) onPickFaceCb(-1, null);
      return;
    }

    const hitMesh = hits[0].object;
    const pi = hitMesh.userData._partIdx;
    const entry = builtParts[pi];
    pickedFaceIndex = hitMesh.userData.faceId;
    builtParts.forEach((en, idx) => {
      if (idx === pi) applyPartHighlight(en, en.spec.hi);
    });

    const typeNames = { base: '下底面', top: '上底面', side: '侧面', section: '截面' };
    const faceTitle = hitMesh.userData.name || typeNames[hitMesh.userData.type] || '多边形面';
    let extra = '';
    if (entry.geo && typeof measure === 'function') {
      try {
        const m = measure(entry.geo);
        if (m && m.area != null) {
          extra = ` · S=${m.area.toFixed(2)}` + (m.volume != null ? ` · V=${m.volume.toFixed(2)}` : '');
        }
      } catch { /* ignore */ }
    }
    if (pickEl) {
      pickEl.textContent = `▸ ${faceTitle}${extra}`;
      pickEl.classList.add('show');
      clearTimeout(pickEl._t);
      pickEl._t = setTimeout(() => pickEl.classList.remove('show'), 2800);
    }
    if (onPickFaceCb) onPickFaceCb(pickedFaceIndex, hitMesh.userData);
  };

  const _dotMat = new THREE.Matrix4();
  const _dotZero = new THREE.Matrix4().makeScale(0, 0, 0);
  const _dotScaleVec = new THREE.Vector3();
  const _dotPosVec = new THREE.Vector3();
  const _dotQuat = new THREE.Quaternion();

  function updateEdgesAndLabels(dt = 0) {
    const w = stageEl.clientWidth;
    const h = stageEl.clientHeight;
    if (!w || !h) return;

    const partDepths = builtParts.map((entry) => {
      if (entry.isRev || !entry.geo || !entry.solid?.userData?.normals) return null;
      const normals = entry.solid.userData.normals;
      const centers = entry.solid.userData.centers;
      const vis = Geo.computeVisibility(entry.geo, camera, normals, centers, entry.sub.position, entry.vis);
      entry.vis = vis;
      const edgeR = builtParts.length >= 3 ? 0.02 : 0.024;
      entry.er.update(entry.geo.edges, entry.geo.vertices, vis, edgeR, entry.hiEdges);

      // 与滞回棱线严格同步的顶点前后判定（避免棱线仍为实线时端点小球提前频闪消失）
      const vCount = entry.geo.vertices.length;
      const hasVisibleEdge = new Uint8Array(vCount);
      entry.geo.edges.forEach((e, ei) => {
        if (vis[ei] && e.type !== 'ghost') {
          if (e.a < vCount) hasVisibleEdge[e.a] = 1;
          if (e.b < vCount) hasVisibleEdge[e.b] = 1;
        }
      });

      const cp = camera.position.clone().sub(entry.sub.position);
      const bestDot = new Float32Array(vCount);
      bestDot.fill(-Infinity);
      entry.geo.faces.forEach((f, fi) => {
        const n = normals[fi], c = centers[fi];
        const d = (n && c) ? Geo.frontFacing(n, c, cp) : 1;
        f.indices.forEach((vi) => {
          if (vi < vCount && d > bestDot[vi]) bestDot[vi] = d;
        });
      });

      const firstInit = !entry.vertBack || entry.vertBack.length !== vCount;
      if (firstInit) {
        entry.vertBack = new Uint8Array(vCount);
        entry.dotScales = new Float32Array(vCount);
      }

      const front = new Set();
      const back = new Set();
      const VERT_HYST = 0.08;
      for (let i = 0; i < vCount; i++) {
        let isBack;
        if (hasVisibleEdge[i]) {
          // 只要连着任意一条可见实棱，该顶点必属前景，杜绝实棱端点无球的错位频闪
          isBack = false;
        } else if (firstInit) {
          isBack = bestDot[i] <= 0;
        } else {
          const prevBack = entry.vertBack[i] === 1;
          isBack = prevBack ? (bestDot[i] <= VERT_HYST) : (bestDot[i] < -VERT_HYST);
        }
        entry.vertBack[i] = isBack ? 1 : 0;
        if (isBack) back.add(i);
        else front.add(i);
      }

      // 顶点小球平滑缩放过渡（零 0/1 突变闪烁）
      const dots = entry.solid.userData.dots;
      if (dots) {
        const ease = (firstInit || dt <= 0) ? 1 : (1 - Math.exp(-18 * dt));
        for (let i = 0; i < vCount; i++) {
          const targetS = entry.vertBack[i] ? 0 : 1;
          let curS = firstInit ? targetS : entry.dotScales[i];
          curS += (targetS - curS) * ease;
          if (curS < 0.02) curS = 0;
          else if (curS > 0.98) curS = 1;
          entry.dotScales[i] = curS;
          if (curS <= 0) {
            dots.setMatrixAt(i, _dotZero);
          } else {
            const v = entry.geo.vertices[i];
            _dotPosVec.set(v.x, v.y, v.z);
            _dotScaleVec.set(curS, curS, curS);
            _dotMat.compose(_dotPosVec, _dotQuat, _dotScaleVec);
            dots.setMatrixAt(i, _dotMat);
          }
        }
        dots.instanceMatrix.needsUpdate = true;
      }
      return { front, back };
    });

    if (!labelsVisible || !labelNodes.length) return;

    const isCompact = w < 520;
    const wpp = (2 * controls.state.radius * Math.tan((camera.fov * Math.PI / 180) / 2)) / Math.max(1, h);
    const outDist = Math.max(0.14, (isCompact ? 16 : 22) * wpp);
    const placedVLabels = [];

    // 预投影可见棱线段（用于背面标签平滑避让亮色轮廓棱）
    const frontSegs = [];
    builtParts.forEach((entry) => {
      if (entry.isRev || !entry.geo || !entry.vis) return;
      const pos = entry.sub.position;
      entry.geo.edges.forEach((e, ei) => {
        if (!entry.vis[ei] || e.type === 'ghost') return;
        const va = entry.geo.vertices[e.a];
        const vb = entry.geo.vertices[e.b];
        if (!va || !vb) return;
        const pa = Geo.project(va.clone().add(pos), camera, w, h);
        const pb = Geo.project(vb.clone().add(pos), camera, w, h);
        if (pa.visible && pb.visible) frontSegs.push({ ax: pa.x, ay: pa.y, bx: pb.x, by: pb.y });
      });
    });

    labelItems.forEach((item, idx) => {
      const el = labelNodes[idx];
      if (!el) return;
      if (item.kind === 'solidname') {
        const sp = Geo.project(item.world, camera, w, h);
        if (!sp.visible) { el.style.display = 'none'; return; }
        el.style.display = 'block';
        el.style.transform = `translate(-50%,-50%) translate(${sp.x.toFixed(1)}px,${sp.y.toFixed(1)}px)`;
        return;
      }

      const entry = builtParts[item.partIdx];
      if (!entry || !entry.geo) { el.style.display = 'none'; return; }

      const localV = item.localPoint || entry.geo.vertices[item.i];
      if (!localV) { el.style.display = 'none'; return; }

      const dir = new THREE.Vector3(
        localV.x - entry.center.x,
        (localV.y - entry.center.y) * 0.55,
        localV.z - entry.center.z
      );
      if (dir.lengthSq() < 1e-6) dir.set(0, 1, 0);
      dir.normalize();

      const worldPos = localV.clone().add(entry.sub.position).addScaledVector(dir, outDist);
      const sp = Geo.project(worldPos, camera, w, h);
      if (!sp.visible) { el.style.display = 'none'; return; }

      const pd = partDepths[item.partIdx];
      const isBack = !!(pd && item.i != null && pd.back.has(item.i));
      const anchor = Geo.project(localV.clone().add(entry.sub.position), camera, w, h);

      placedVLabels.push({
        item,
        el,
        entry,
        isBack,
        ax: anchor.x,
        ay: anchor.y,
        x: sp.x,
        y: sp.y
      });
    });

    // 背面标签平滑二次衰减避让前景棱线（无临界阶跃跳变）
    const edgeClear = isCompact ? 13 : 16;
    for (const lb of placedVLabels) {
      if (!lb.isBack) continue;
      for (const sg of frontSegs) {
        const vx = sg.bx - sg.ax, vy = sg.by - sg.ay;
        const len2 = vx * vx + vy * vy;
        if (len2 < 4) continue;
        const t = Math.max(0.08, Math.min(0.92, ((lb.x - sg.ax) * vx + (lb.y - sg.ay) * vy) / len2));
        const px = sg.ax + t * vx, py = sg.ay + t * vy;
        const dx = lb.x - px, dy = lb.y - py;
        const dist = Math.hypot(dx, dy);
        if (dist < edgeClear) {
          const ratio = 1 - dist / edgeClear;
          const push = edgeClear * ratio * ratio * 0.95;
          if (dist > 0.5) {
            lb.x += (dx / dist) * push;
            lb.y += (dy / dist) * push;
          } else {
            const len = Math.sqrt(len2);
            lb.x += (-vy / len) * push;
            lb.y += (vx / len) * push;
          }
        }
      }
    }

    // 2D 连续椭圆排斥避让（彻底替代原 ox < oy 正交轴切换造成的旋转跳变）
    const minW = isCompact ? 25 : 32;
    const minH = isCompact ? 19 : 24;
    const topSafe = isCompact ? 42 : 22;
    const botSafe = isCompact ? 44 : 26;
    const sideSafe = isCompact ? 16 : 22;
    const maxDrift = isCompact ? 30 : 38;

    for (let iter = 0; iter < 8; iter++) {
      let moved = false;
      for (let i = 0; i < placedVLabels.length; i++) {
        for (let j = i + 1; j < placedVLabels.length; j++) {
          const a = placedVLabels[i], b = placedVLabels[j];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const nx = dx / minW;
          const ny = dy / minH;
          const r = Math.hypot(nx, ny);
          if (r < 1) {
            moved = true;
            let ux, uy;
            if (r > 1e-4) {
              ux = nx / r;
              uy = ny / r;
            } else {
              const ang = ((i * 7 + j * 13) % 12) * (Math.PI / 6);
              ux = Math.cos(ang);
              uy = Math.sin(ang);
            }
            const overlap = (1 - r) * 0.46;
            const sx = ux * overlap * minW;
            const sy = uy * overlap * minH;
            a.x -= sx; a.y -= sy;
            b.x += sx; b.y += sy;
          }
        }
      }
      for (const lb of placedVLabels) {
        const ddx = lb.x - lb.ax, ddy = lb.y - lb.ay;
        const dd = Math.hypot(ddx, ddy);
        if (dd > maxDrift) {
          lb.x = lb.ax + (ddx / dd) * maxDrift;
          lb.y = lb.ay + (ddy / dd) * maxDrift;
        }
        lb.x = Math.max(sideSafe, Math.min(w - sideSafe, lb.x));
        lb.y = Math.max(topSafe, Math.min(h - botSafe, lb.y));
      }
      if (!moved) break;
    }

    // 对避让偏移量 (ox, oy) 做帧率无关时间平滑，锚点 (ax, ay) 零延迟紧跟 3D 顶点
    const smoothAlpha = dt > 0 ? (1 - Math.exp(-15 * dt)) : 1;
    for (const lb of placedVLabels) {
      const targetOx = lb.x - lb.ax;
      const targetOy = lb.y - lb.ay;
      if (lb.item._ox == null || dt <= 0) {
        lb.item._ox = targetOx;
        lb.item._oy = targetOy;
      } else {
        lb.item._ox += (targetOx - lb.item._ox) * smoothAlpha;
        lb.item._oy += (targetOy - lb.item._oy) * smoothAlpha;
      }
      const fx = Math.max(sideSafe, Math.min(w - sideSafe, lb.ax + lb.item._ox));
      const fy = Math.max(topSafe, Math.min(h - botSafe, lb.ay + lb.item._oy));

      lb.el.style.display = 'block';
      lb.el.style.opacity = lb.entry.opacity != null && lb.entry.opacity < 0.99 ? String(lb.entry.opacity.toFixed(2)) : '';
      lb.el.style.transform = `translate(-50%,-50%) translate(${fx.toFixed(1)}px,${fy.toFixed(1)}px)`;
      lb.el.classList.toggle('back', lb.isBack);
    }
  }

  let rafId = 0;
  let lastT = null;
  let skipNextDelta = false;
  // 前台低帧率（如 10/15fps）及短卡顿（<= 500ms）按真实时间完整积分；超过 500ms 视为后台切回或异常长暂停，直接丢弃避免跳角
  const MAX_VALID_FRAME_DT = 0.5;

  // 后台切回前台时复位时间戳并跳过切回首帧，防止切屏后角度突跳
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      isUserDragging = false;
      skipNextDelta = true;
    } else {
      lastT = performance.now();
      skipNextDelta = true;
    }
  });

  function stepSimulation(rawDt) {
    const numDt = Number(rawDt);
    // 角度积分使用未做 50ms 截断的真实有效 dt（仅丢弃 <=0 或 >0.5s 的异常长暂停/后台帧）
    const rotDt = (Number.isFinite(numDt) && numDt > 0 && numDt <= MAX_VALID_FRAME_DT && !document.hidden)
      ? numDt
      : 0;
    // 阻尼与局部过渡动画单独限幅至 50ms，避免低帧/短卡顿时阻尼过冲，同时不影响真实角速度积分
    const dampDt = Math.min(0.05, rotDt);

    if (onTick) onTick(rotDt, dampDt);

    // 永远关闭 Geo.OrbitControls 内置逐帧自转，仅由此处按真实时间角速度 (deg/s) 唯一驱动
    controls.state.autoRotate = false;

    const nowMs = performance.now();
    const canSpin = !stageEl.dataset.editing && !viewLocked && autoRotate && allowSpin && rotationSpeedDeg > 0
      && !isUserDragging && nowMs >= wheelPauseUntil && !document.hidden;

    if (canSpin && rotDt > 0) {
      const dTheta = (rotationSpeedDeg * Math.PI / 180) * rotDt;
      controls.state.tTheta += dTheta;
      controls.state.theta += dTheta;
    }

    // 帧率无关指数阻尼（等效 60Hz 下 0.14 => lambda = 9.05/s）
    controls.state.damping = dampDt > 0 ? (1 - Math.exp(-9.05 * dampDt)) : 0;
    controls.update();
    updateEdgesAndLabels(dampDt);
    renderer.render(scene, camera);
  }

  function start() {
    if (rafId) return; // 杜绝重复 start() 导致双循环累加角速度
    lastT = performance.now();
    function loop(now) {
      rafId = requestAnimationFrame(loop);
      if (document.hidden) {
        lastT = now;
        skipNextDelta = true;
        return;
      }
      let dt = lastT == null ? 0 : (now - lastT) / 1000;
      lastT = now;
      if (skipNextDelta) {
        skipNextDelta = false;
        dt = 0;
      }
      stepSimulation(dt);
    }
    rafId = requestAnimationFrame(loop);
  }

  function stop() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
    lastT = null;
  }

  function setTickCallback(fn) { onTick = fn; }
  function setPickFaceCallback(fn) { onPickFaceCb = fn; }

  return {
    start,
    stop,
    stepSimulation,
    capture(){camera.updateMatrixWorld();updateEdgesAndLabels(0);renderer.render(scene,camera)},
    resize,
    renderFrame,
    highlightFace3D,
    setViewPreset,
    resetView,
    setViewLocked,
    setAutoRotate,
    setRotationSpeed,
    getRotationSpeed,
    isSpinAllowed,
    setLabelsVisible,
    setTickCallback,
    setPickFaceCallback,
    get camera() { return camera; },
    get controls() { return controls; },
    get scene() { return scene; }
  };
}
