/* ==========================================================================
   geo.js — 立体几何 3D 引擎
   面向《空间几何体中的多面体》课件：棱柱 / 棱锥 / 棱台 / 旋转体
   特点：可 360° 自由旋转、隐藏棱自动虚线化、顶点字母标注、面/棱可高亮
   ========================================================================== */
(function (global) {
  'use strict';

  const V3 = function (x, y, z) { return new THREE.Vector3(x, y, z); };

  /* ---------------------------------------------------------------- 基础工具 */

  // 正 n 边形顶点环（逆时针），可绕 X 轴倾斜 / 绕 Y 轴旋转
  function ring(n, r, y, phase, tiltAxis) {
    const pts = [];
    for (let i = 0; i < n; i++) {
      const a = phase + (i / n) * Math.PI * 2;
      let p = V3(Math.cos(a) * r, y, Math.sin(a) * r);
      if (tiltAxis) {
        // 绕 X 轴倾斜 tiltAxis.rad
        const c = Math.cos(tiltAxis.rad), s = Math.sin(tiltAxis.rad);
        const ny = p.y * c - p.z * s, nz = p.y * s + p.z * c;
        p = V3(p.x, ny, nz);
      }
      pts.push(p);
    }
    return pts;
  }

  function pushFace(faces, idx, type, name) {
    faces.push({ indices: idx.slice(), type: type || 'side', name: name || '' });
  }

  /* ---------------------------------------------------------------- 几何体 */

  // 棱柱：n 边形底面，h 为高，skew 为侧棱水平偏移（斜棱柱），topScale 顶底缩放
  function prism(o) {
    const n = o.n, r = o.r || 1, h = o.h || 1.5;
    const skew = o.skew || 0;
    const ts = o.topScale == null ? 1 : o.topScale;
    const phase = o.phase || 0;
    const y0 = o.baseY == null ? 0 : o.baseY;
    const vertices = [];
    const bottom = ring(n, r, y0, phase, o.tilt);
    const top = ring(n, r * ts, y0 + h, phase, o.tilt).map(function (p) { return V3(p.x + skew, p.y, p.z); });
    vertices.push.apply(vertices, bottom);
    vertices.push.apply(vertices, top);
    const faces = [];
    pushFace(faces, range(0, n), 'base', '底面');
    pushFace(faces, range(n, n), 'top', '上底面');
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      pushFace(faces, [i, j, n + j, n + i], 'side', '侧面');
    }
    const edges = [];
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      edges.push({ a: i, b: j, type: 'baseEdge' });
      edges.push({ a: n + i, b: n + j, type: 'topEdge' });
      edges.push({ a: i, b: n + i, type: 'lateral' });
    }
    return { vertices: vertices, faces: faces, edges: edges, kind: 'prism', params: o };
  }

  // 棱锥：n 边形底面 + 顶点。apexOffset 顶点水平偏移（非正棱锥时用）
  function pyramid(o) {
    const n = o.n, r = o.r || 1, h = o.h || 1.6;
    const phase = o.phase || 0;
    const y0 = o.baseY == null ? 0 : o.baseY;
    const off = o.apexOffset || { x: 0, z: 0 };
    const vertices = ring(n, r, y0, phase, o.tilt);
    vertices.push(V3(off.x, y0 + h, off.z));
    const apex = n;
    const faces = [];
    pushFace(faces, range(0, n), 'base', '底面');
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      pushFace(faces, [i, j, apex], 'side', '侧面');
    }
    const edges = [];
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      edges.push({ a: i, b: j, type: 'baseEdge' });
      edges.push({ a: i, b: apex, type: 'lateral' });
    }
    return { vertices: vertices, faces: faces, edges: edges, kind: 'pyramid', params: o };
  }

  // 棱台：上下底面平行相似，rTop/rBottom
  function frustum(o) {
    const n = o.n, r1 = o.rBottom ?? 1, r2 = o.rTop ?? 0.55, h = o.h ?? 1.3;
    if (r2 === 0) return pyramid({...o,r:r1,h});
    if (r2 === r1) return prism({...o,r:r1,h});
    const phase = o.phase || 0;
    const y0 = o.baseY == null ? 0 : o.baseY;
    const vertices = [];
    vertices.push.apply(vertices, ring(n, r1, y0, phase, o.tilt));
    vertices.push.apply(vertices, ring(n, r2, y0 + h, phase, o.tilt));
    const faces = [];
    pushFace(faces, range(0, n), 'base', '下底面');
    pushFace(faces, range(n, n), 'top', '上底面');
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      pushFace(faces, [i, j, n + j, n + i], 'side', '侧面');
    }
    const edges = [];
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      edges.push({ a: i, b: j, type: 'baseEdge' });
      edges.push({ a: n + i, b: n + j, type: 'topEdge' });
      edges.push({ a: i, b: n + i, type: 'lateral' });
    }
    return { vertices: vertices, faces: faces, edges: edges, kind: 'frustum', params: o };
  }

  // 正方体（含两条体对角线，用于“正四面体/正方体”例题）
  function cubeWithDiagonals(o) {
    const s = o.size || 1.3;
    const g = prism({ n: 4, r: s / Math.SQRT2, h: s, phase: Math.PI / 4, baseY: 0 });
    // 顶点顺序：A(0) B(1) C(2) D(3) 下；A1(4) B1(5) C1(6) D1(7) 上
    g.edges.push({ a: 0, b: 5, type: 'diag' });
    g.edges.push({ a: 3, b: 5, type: 'diag' });
    g.params = g.params || {};
    g.params.diagonal = true;
    return g;
  }

  // 正三棱锥 / 正四面体（所有棱相等）
  function regularTetra(o) {
    const a = o.edge || 1.3;                  // 棱长
    const R = a / Math.sqrt(3);                // 底面外接圆半径
    const h = a * Math.sqrt(2 / 3);            // 高
    const g = pyramid({ n: 3, r: R, h: h, phase: Math.PI / 6, baseY: 0 });
    g.params = g.params || {};
    g.params.regular = true;
    return g;
  }

  function range(start, count) {
    const a = [];
    for (let i = 0; i < count; i++) a.push(start + i);
    return a;
  }

  /* ---------------------------------------------------- 特殊模型（辨析反例用） */

  // 由显式顶点 / 面 / 边构造几何体
  function custom(def) {
    const vertices = def.v.map(function (p) { return V3(p[0], p[1], p[2]); });
    const faces = def.f.map(function (idx, i) {
      return {
        indices: idx.slice(),
        type: (def.ft && def.ft[i]) || 'side',
        name: (def.fn && def.fn[i]) || ''
      };
    });
    const edges = [];
    if (def.e && def.e.length) {
      def.e.forEach(function (pr) { edges.push({ a: pr[0], b: pr[1], type: pr[2] || 'lateral' }); });
    } else {
      const seen = {};
      faces.forEach(function (f) {
        const n = f.indices.length;
        for (let k = 0; k < n; k++) {
          const a = f.indices[k], b = f.indices[(k + 1) % n];
          const key = a < b ? a + '_' + b : b + '_' + a;
          if (!seen[key]) { seen[key] = 1; edges.push({ a: a, b: b, type: 'lateral' }); }
        }
      });
    }
    return { vertices: vertices, faces: faces, edges: edges, kind: def.kind || 'custom', params: def.opts || {} };
  }

  // 正八面体：8 个三角形面，但没有任何公共顶点 —— 用来反驳"其余各面都是三角形就是棱锥"
  function octahedron(o) {
    o = o || {};
    const r = o.r || 1;
    const v = [
      [r, 0, 0], [-r, 0, 0], [0, r, 0], [0, -r, 0], [0, 0, r], [0, 0, -r]
    ];
    const f = [], ft = [];
    const S = [1, -1];
    S.forEach(function (sx) {
      S.forEach(function (sy) {
        S.forEach(function (sz) {
          f.push([
            sx > 0 ? 0 : 1,
            sy > 0 ? 2 : 3,
            sz > 0 ? 4 : 5
          ]);
          ft.push('side');
        });
      });
    });
    return custom({ v: v, f: f, ft: ft, kind: 'octahedron' });
  }

  // 菱形十二面体：12 个全等菱形（都是平行四边形），有相对平行的面，但不是棱柱
  // —— 波利亚给出的"棱柱伪定义"经典反例
  function rhombicDodecahedron(o) {
    o = o || {};
    const s = o.s || 1;            // 立方体顶点坐标
    const a = 2 * s, b = s;         // 轴向顶点坐标（必须为 2 倍，否则面不成菱形）
    const v = [], f = [], ft = [];
    const S = [1, -1];
    // 轴向 6 顶点 + 立方体 8 顶点
    const ax = [[a, 0, 0], [-a, 0, 0], [0, a, 0], [0, -a, 0], [0, 0, a], [0, 0, -a]];
    const cb = [];
    S.forEach(function (sx) { S.forEach(function (sy) { S.forEach(function (sz) { cb.push([sx * b, sy * b, sz * b]); }); }); });
    const push = function (arr) { arr.forEach(function (p) { v.push(p); }); };
    push(ax); const axBase = 0;
    push(cb); const cbBase = 6;
    const axIdx = function (i) { return axBase + i; };
    const cbIdx = function (i) { return cbBase + i; };
    const cbidx = function (sx, sy, sz) {
      return cbIdx((sx > 0 ? 0 : 4) + (sy > 0 ? 0 : 2) + (sz > 0 ? 0 : 1));
    };
    // xy 型：轴向 (sx,0,0) 与 (0,sy,0)，立方体顶点 (sx,sy,±1)
    S.forEach(function (sx) {
      S.forEach(function (sy) {
        f.push([axIdx(sx > 0 ? 0 : 1), cbidx(sx, sy, 1), axIdx(sy > 0 ? 2 : 3), cbidx(sx, sy, -1)]);
        ft.push('side');
      });
    });
    // yz 型
    S.forEach(function (sy) {
      S.forEach(function (sz) {
        f.push([axIdx(sy > 0 ? 2 : 3), cbidx(1, sy, sz), axIdx(sz > 0 ? 4 : 5), cbidx(-1, sy, sz)]);
        ft.push('side');
      });
    });
    // zx 型
    S.forEach(function (sz) {
      S.forEach(function (sx) {
        f.push([axIdx(sz > 0 ? 4 : 5), cbidx(sx, 1, sz), axIdx(sx > 0 ? 0 : 1), cbidx(sx, -1, sz)]);
        ft.push('side');
      });
    });
    // 标出一对相对平行的面（xy 型 sx=1,sy=1 与 sx=-1,sy=-1）
    ft[0] = 'base'; ft[3] = 'top';
    return custom({ v: v, f: f, ft: ft, kind: 'rhombicDodecahedron' });
  }

  // 长方体
  function boxGeom(o) {
    o = o || {};
    const w = o.w || 1.6, d = o.d || 1.1, h = o.h || 1.3;
    const v = [
      [-w / 2, 0, -d / 2], [w / 2, 0, -d / 2], [w / 2, 0, d / 2], [-w / 2, 0, d / 2],
      [-w / 2, h, -d / 2], [w / 2, h, -d / 2], [w / 2, h, d / 2], [-w / 2, h, d / 2]
    ];
    const f = [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [2, 3, 7, 6], [1, 2, 6, 5], [3, 0, 4, 7]];
    const ft = ['base', 'top', 'side', 'side', 'side', 'side'];
    return custom({ v: v, f: f, ft: ft, kind: 'box' });
  }

  // 直角三棱锥：四个面都是直角三角形
  function rightTetra(o) {
    o = o || {};
    const a = o.a || 1.1, b = o.b || 0.9, c = o.c || 1.0;
    const v = [[0, 0, 0], [a, 0, 0], [0, b, 0], [0, 0, c]];
    const f = [[0, 2, 1], [0, 1, 3], [0, 3, 2], [1, 2, 3]];
    const ft = ['base', 'side', 'side', 'side'];
    return custom({ v: v, f: f, ft: ft, kind: 'rightTetra' });
  }

  /* 从正方体里截出「四个面都是直角三角形的三棱锥」。
     取正方体的 4 个顶点 A=0、B=1、C=2、G=6，依次沿 +x、+z、+y 三条两两垂直的棱
     "螺旋"前进；三棱锥 G−ABC 的四个面都是直角三角形：
       △ABC 直角在 B（下底面内）、△BCG 直角在 C（右侧面内）、
       △ACG 直角在 C（AC 为下底面对角线）、△ABG 直角在 B（AG 为体对角线）。
     面只画三棱锥的 4 个面；正方体其余 9 条棱用 ghost 细灰实线作框架，
     三棱锥的 3 条对角线 / 体对角线用 section 橙色高亮，直观呈现"截出来"。 */
  function cubeCutTetra(o) {
    o = o || {};
    const s = o.s || 1.5, t = s / 2;
    const v = [
      [-t, 0, -t], [t, 0, -t], [t, 0, t], [-t, 0, t],
      [-t, s, -t], [t, s, -t], [t, s, t], [-t, s, t]
    ];
    const f = [[0, 1, 2], [1, 2, 6], [0, 2, 6], [0, 1, 6]];
    const ft = ['base', 'side', 'section', 'section'];
    const cubeEdges = [[2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [3, 7]];
    const e = cubeEdges.map(function (p) { return [p[0], p[1], 'ghost']; });
    [[0, 1, 'lateral'], [1, 2, 'lateral'], [2, 6, 'lateral'],
      [0, 2, 'section'], [1, 6, 'section'], [0, 6, 'section']]
      .forEach(function (p) { e.push(p); });
    return custom({ v: v, f: f, ft: ft, e: e, kind: 'cubeCutTetra' });
  }

  // "棱台状"体：上下底面是矩形但【不相似】，四个侧面都是等腰梯形 —— 不是棱台
  function prismatoid(o) {
    o = o || {};
    const bw = o.bw || 2.0, bd = o.bd || 1.2, tw = o.tw || 1.5, td = o.td || 0.6, h = o.h || 1.1;
    const v = [
      [-bw / 2, 0, -bd / 2], [bw / 2, 0, -bd / 2], [bw / 2, 0, bd / 2], [-bw / 2, 0, bd / 2],
      [-tw / 2, h, -td / 2], [tw / 2, h, -td / 2], [tw / 2, h, td / 2], [-tw / 2, h, td / 2]
    ];
    const f = [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [2, 3, 7, 6], [1, 2, 6, 5], [3, 0, 4, 7]];
    const ft = ['base', 'top', 'side', 'side', 'side', 'side'];
    return custom({ v: v, f: f, ft: ft, kind: 'prismatoid' });
  }

  // 斜棱台：上下底面平行且【相似】但中心不重合 ⇒ 侧棱不等长 —— 不是正棱台
  function skewFrustum(o) {
    o = o || {};
    const bw = o.bw || 1.8, bd = o.bd || 1.2, tw = o.tw || 1.2, td = o.td || 0.8, h = o.h || 1.1;
    const dx = o.dx == null ? 0.55 : o.dx, dz = o.dz == null ? 0.3 : o.dz;
    const v = [
      [-bw / 2, 0, -bd / 2], [bw / 2, 0, -bd / 2], [bw / 2, 0, bd / 2], [-bw / 2, 0, bd / 2],
      [-tw / 2 + dx, h, -td / 2 + dz], [tw / 2 + dx, h, -td / 2 + dz],
      [tw / 2 + dx, h, td / 2 + dz], [-tw / 2 + dx, h, td / 2 + dz]
    ];
    const f = [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [2, 3, 7, 6], [1, 2, 6, 5], [3, 0, 4, 7]];
    const ft = ['base', 'top', 'side', 'side', 'side', 'side'];
    return custom({ v: v, f: f, ft: ft, kind: 'skewFrustum' });
  }

  // 菱形底面的直棱柱（对角线 p 沿 x、q 沿 z），侧棱长 h
  function rhombusPrism(o) {
    o = o || {};
    const p = o.p || 9, q = o.q || 12, h = o.h || 5;
    // 下底面 ABCD / 上底面 A₁B₁C₁D₁ 全在 y=h 上，四个侧棱都垂直于底面
    const v = [
      [p / 2, 0, 0], [0, 0, q / 2], [-p / 2, 0, 0], [0, 0, -q / 2],
      [p / 2, h, 0], [0, h, q / 2], [-p / 2, h, 0], [0, h, -q / 2]
    ];
    const f = [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]];
    const ft = ['base', 'top', 'side', 'side', 'side', 'side'];
    return custom({ v: v, f: f, ft: ft, kind: 'rhombusPrism' });
  }

  // 菱形底面的棱台（上下底面为同向相似菱形）
  function rhombusFrustum(o) {
    o = o || {};
    const pb = o.pBot || 3, qb = o.qBot || 3, pt = o.pTop || 2, qt = o.qTop || 2, h = o.h || 1.7;
    // 上下底面都要落在各自的水平面上，四条侧棱才构成真正的棱台
    const v = [
      [pb / 2, 0, 0], [0, 0, qb / 2], [-pb / 2, 0, 0], [0, 0, -qb / 2],
      [pt / 2, h, 0], [0, h, qt / 2], [-pt / 2, h, 0], [0, h, -qt / 2]
    ];
    const f = [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]];
    const ft = ['base', 'top', 'side', 'side', 'side', 'side'];
    return custom({ v: v, f: f, ft: ft, kind: 'rhombusFrustum' });
  }

  // 三棱柱被平行于侧面的平面截成两块（一块四棱柱、一块三棱柱）
  function cutPrismPieces(o) {
    o = o || {};
    const w = o.w || 1.7, d = o.d || 1.7, h = o.h || 1.2, t = o.t == null ? 0.62 : o.t;
    // 底面三角形 A(0,0) B(w,0) C(0,d)
    const A = [0, 0, 0], B = [w, 0, 0], C = [0, d, 0];
    const A1 = [0, 0, h], B1 = [w, 0, h], C1 = [0, d, h];
    const D = [0, t, 0], E = [w * (1-t/d), t, 0];
    const D1 = [0, t, h], E1 = [w * (1-t/d), t, h];
    const vI = [A, B, E, D, A1, B1, E1, D1];
    const fI = [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]];
    const ftI = ['base', 'top', 'side', 'side', 'side', 'side'];
    const vII = [D, E, C, D1, E1, C1];
    const fII = [[0, 1, 2], [3, 4, 5], [0, 1, 4, 3], [1, 2, 5, 4], [2, 0, 3, 5]];
    const ftII = ['base', 'top', 'side', 'side', 'side'];
    return {
      I: custom({ v: vI, f: fI, ft: ftI, kind: 'prismPiece' }),
      II: custom({ v: vII, f: fII, ft: ftII, kind: 'prismPiece' }),
      names: { I: 'A B E D - A₁ B₁ E₁ D₁（四棱柱）', II: 'D E C - D₁ E₁ C₁（三棱柱）' }
    };
  }

  // 正三棱台 ABC-A₁B₁C₁（上下底面中心对齐、同向相似）截去三棱锥 A₁-ABC 后
  // 剩下的四棱锥 A₁-BCC₁B₁。底面 AC 沿 x 轴水平、B 朝 +z（正对题图的直观图画法）。
  function frustumCutRemainder(o) {
    o = o || {};
    const R = o.R || 1.25, H = o.H || 1.35, k = o.k == null ? 0.58 : o.k;
    const t = R * Math.sqrt(3) / 6;      // 等边三角形中心到边的距离
    const A = [-R / 2, 0, -t], B = [0, 0, 2 * t], C = [R / 2, 0, -t];
    const A1 = [-k * R / 2, H, -k * t], B1 = [0, H, 2 * k * t], C1 = [k * R / 2, H, -k * t];
    // 剩余四棱锥：顶点 A₁，底面 B C C₁ B₁
    const v = [B, C, C1, B1, A1];
    const f = [[0, 1, 2, 3], [0, 1, 4], [1, 2, 4], [2, 3, 4], [3, 0, 4]];
    const ft = ['base', 'side', 'side', 'side', 'side'];
    const rest = custom({ v: v, f: f, ft: ft, kind: 'rest' });
    // 原三棱台（用于说明"截去"）
    const vt = [A, B, C, A1, B1, C1];
    const ft2 = [[0, 1, 2], [3, 4, 5], [0, 1, 4, 3], [1, 2, 5, 4], [2, 0, 3, 5]];
    const whole = custom({ v: vt, f: ft2, ft: ['base', 'top', 'side', 'side', 'side'], kind: 'frustumWhole' });
    return { rest: rest, whole: whole, idx: { A: 0, B: 1, C: 2, A1: 3, B1: 4, C1: 5 } };
  }

  // 六个等边三角形摊平在一个平面内 —— 六棱锥"各侧面都是等边三角形"时会出现的退化情形
  function flatEquilateralHex(o) {
    o = o || {};
    const s = o.s || 1.1;
    const h = s * Math.sqrt(3) / 2;
    const v = [[0, 0, 0]];
    const f = [];
    for (let i = 0; i < 6; i++) {
      const a0 = i * Math.PI / 3, a1 = (i + 1) * Math.PI / 3;
      const p0 = [Math.cos(a0) * s, 0, Math.sin(a0) * s];
      const p1 = [Math.cos(a1) * s, 0, Math.sin(a1) * s];
      v.push(p0);
      f.push([0, i+1, (i+1)%6+1]);
    }
    return custom({ v: v, f: f, ft: f.map(function () { return 'side'; }), kind: 'flatHex' });
  }

  /* ---------------------------------------------------------------- 材质配色 */

  // 舞台为浅色底，实体面色需高饱和以保证与地面拉开对比
  const PALETTE = {
    base: 0xffbe1a,     // 底面：明黄
    top: 0x0aa8bd,      // 顶面：青
    side: 0x2a6fd6,     // 侧面：蓝
    section: 0xff5f1f,  // 截面：橙
    apex: 0x7a4fd8      // 顶点/辅助：紫
  };
  const TYPE_COLOR = {
    base: PALETTE.base, top: PALETTE.top, side: PALETTE.side,
    section: PALETTE.section, apex: PALETTE.apex
  };

  /* ---------------------------------------------------------------- 实体渲染 */

  // Newell 法：多边形平面法向
  function newellNormal(pts) {
    const n = V3(0, 0, 0);
    const m = pts.length;
    for (let i = 0; i < m; i++) {
      const a = pts[i], b = pts[(i + 1) % m];
      n.x += (a.y - b.y) * (a.z + b.z);
      n.y += (a.z - b.z) * (a.x + b.x);
      n.z += (a.x - b.x) * (a.y + b.y);
    }
    n.normalize();
    return n;
  }

  // 把几何数据转成可渲染的 Group：面（可点选）+ 顶点小球
  function makeSolid(geo, opts) {
    opts = opts || {};
    const group = new THREE.Group();
    const faceMeshes = [];
    const normals = [], centers = [];

    // 整体重心，用于法向朝外校正
    const bodyCenter = V3(0, 0, 0);
    const boundary = new Set(geo.faces.flatMap(f=>f.indices));
    boundary.forEach(i=>bodyCenter.add(geo.vertices[i]));
    bodyCenter.multiplyScalar(1 / boundary.size);

    geo.faces.forEach(function (f, fi) {
      const pos = [];
      const n = f.indices.length;
      for (let k = 1; k < n - 1; k++) {
        const tri = [f.indices[0], f.indices[k], f.indices[k + 1]];
        tri.forEach(function (vi) {
          const v = geo.vertices[vi];
          pos.push(v.x, v.y, v.z);
        });
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.computeVertexNormals();
      const color = new THREE.Color(opts.colorMap && opts.colorMap[f.type] ? opts.colorMap[f.type] : (TYPE_COLOR[f.type] || PALETTE.side));
      const mat = new THREE.MeshStandardMaterial({
        color: color,
        roughness: 0.58,
        metalness: 0.05,
        side: THREE.DoubleSide,
        flatShading: true,
        // 面不透明：颜色不被明亮地面"冲淡"，图形轮廓才清晰
        transparent: opts.opaque === false ? true : false,
        opacity: opts.opacity == null ? 1 : opts.opacity,
        polygonOffset: true,
        polygonOffsetFactor: 1.2,
        polygonOffsetUnits: 1.2
      });
      const mesh = new THREE.Mesh(g, mat);
      mesh.renderOrder = 1;
      mesh.userData = { faceId: fi, type: f.type, name: f.name, baseColor: mat.color.clone() };
      group.add(mesh);
      faceMeshes.push(mesh);

      // 面法向与中心（用于隐藏棱判定）—— Newell 法 + 朝外校正
      const c = V3(0, 0, 0);
      f.indices.forEach(function (vi) { c.add(geo.vertices[vi]); });
      c.multiplyScalar(1 / f.indices.length);
      centers[fi] = c;
      const nrm = newellNormal(f.indices.map(function (vi) { return geo.vertices[vi]; }));
      // 保证法向朝外（远离整体重心）
      const outward = c.clone().sub(bodyCenter);
      if (nrm.dot(outward) < 0) nrm.negate();
      normals[fi] = nrm;
    });

    // 顶点小球
    let dots = null;
    if (opts.showDots !== false) {
      const dotGeo = new THREE.SphereGeometry(opts.dotSize || 0.045, 14, 12);
      const dotMat = new THREE.MeshStandardMaterial({
        color: 0xc0392b, roughness: 0.4, depthTest: false, depthWrite: false
      });
      dots = new THREE.InstancedMesh(dotGeo, dotMat, geo.vertices.length);
      dots.renderOrder = 12;
      const m = new THREE.Matrix4();
      geo.vertices.forEach(function (v, i) {
        m.makeTranslation(v.x, v.y, v.z);
        dots.setMatrixAt(i, m);
      });
      dots.instanceMatrix.needsUpdate = true;
      group.add(dots);
    }

    group.userData = {
      geo: geo, faceMeshes: faceMeshes, normals: normals, centers: centers, dots: dots
    };
    return group;
  }

  // 动态更新：拓扑不变、只改顶点位置时，直接写回已有的 position 属性。
  // 这样可以避免"每帧重建模型 + 销毁材质"造成的着色器重编译与一帧丢失（棱台侧棱闪烁的根因）。
  function updateSolid(solid, newGeo) {
    const meshes = solid.userData.faceMeshes;
    if (!meshes) return;
    for (let fi = 0; fi < newGeo.faces.length && fi < meshes.length; fi++) {
      const f = newGeo.faces[fi];
      const g = meshes[fi].geometry;
      const attr = g.attributes.position;
      if (!attr) continue;
      const arr = attr.array;
      const n = f.indices.length;
      let p = 0;
      for (let k = 1; k < n - 1; k++) {
        const tri = [f.indices[0], f.indices[k], f.indices[k + 1]];
        for (let t = 0; t < 3; t++) {
          const v = newGeo.vertices[tri[t]];
          arr[p++] = v.x; arr[p++] = v.y; arr[p++] = v.z;
        }
      }
      attr.needsUpdate = true;
      g.computeVertexNormals();
      if (g.boundingSphere) g.boundingSphere.radius *= 1.2;
      else g.computeBoundingSphere();
    }
    solid.userData.geo = newGeo;
  }

  /* ---------------------------------------------------------------- 棱线渲染 */

  // 用圆柱实例绘制“粗棱”：可见棱实线黑色，被遮挡棱灰色虚线
  function EdgeRenderer(maxSolid, maxDash, maxHi) {
    // 圆柱默认轴向 +Y，直接用四元数把 +Y 对齐到棱方向
    const cyl = new THREE.CylinderGeometry(1, 1, 1, 10, 1, true);
    // 棱线绘制在面之上（depthTest:false），与教材"透视线框"画法一致
    const solidMat = new THREE.MeshStandardMaterial({
      color: 0x14213d, roughness: 0.35, metalness: 0.12,
      depthTest: false, depthWrite: false
    });
    const dashMat = new THREE.MeshStandardMaterial({
      color: 0x5d6b7e, roughness: 0.6,
      depthTest: false, depthWrite: false
    });
    const hiMat = new THREE.MeshStandardMaterial({
      color: 0xe0651f, roughness: 0.35, emissive: 0x5a2400, emissiveIntensity: 0.4,
      depthTest: false, depthWrite: false
    });
    const solid = new THREE.InstancedMesh(cyl, solidMat, maxSolid);
    const dash = new THREE.InstancedMesh(cyl, dashMat, maxDash);
    const hi = new THREE.InstancedMesh(cyl, hiMat, maxHi || 60);
    solid.renderOrder = 10; dash.renderOrder = 9; hi.renderOrder = 11;
    solid.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    dash.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    hi.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    solid.count = 0; dash.count = 0; hi.count = 0;
    solid.frustumCulled = false; dash.frustumCulled = false; hi.frustumCulled = false;

    const Y = V3(0, 1, 0);
    const tmpM = new THREE.Matrix4();
    const tmpQ = new THREE.Quaternion();
    const tmpP = V3(0, 0, 0);
    const tmpS = V3(1, 1, 1);

    function segmentTo(mesh, count, a, b, radius) {
      if (count >= mesh.instanceMatrix.count) return count;
      const dir = new THREE.Vector3().subVectors(b, a);
      const len = dir.length();
      if (len < 1e-6) return count;
      dir.normalize();
      tmpQ.setFromUnitVectors(Y, dir);
      tmpP.addVectors(a, b).multiplyScalar(0.5);
      // 圆柱轴向为 +Y：缩放 (半径, 长度, 半径)
      tmpS.set(radius, len, radius);
      tmpM.compose(tmpP, tmpQ, tmpS);
      mesh.setMatrixAt(count, tmpM);
      return count + 1;
    }

    return {
      object: solid, dashObject: dash, hiObject: hi,
      // 手动添加一条棱（用于旋转体等非多面体结构）
      addSegment: function (a, b, radius) {
        const n = solid.count;
        const c = segmentTo(solid, n, a, b, radius || 0.022);
        solid.count = c;
        solid.instanceMatrix.needsUpdate = true;
      },
      // 一次性重建一组辅助线段（灰色细实线），用于棱台的延长线等
      setSegments: function (segs, radius) {
        let n = 0;
        const R = radius || 0.012;
        for (let i = 0; i < segs.length; i++) {
          n = segmentTo(dash, n, segs[i].a, segs[i].b, R);
        }
        dash.count = n;
        dash.instanceMatrix.needsUpdate = true;
      },
      // edges: [{a,b,type}]，verts: Vector3[]，vis: Boolean[]，hiTypes: 需高亮的棱类型
      // type 'ghost'：辅助线（如棱台侧棱的延长线），画成细的灰色实线
      update(edges, verts, vis, radius, hiTypes) {
        let ns = 0, nd = 0, nh = 0;
        const R = radius || 0.022;
        const dashLen = 0.16, gap = 0.11;
        const hiSet = hiTypes && hiTypes.length ? hiTypes : null;
        for (let i = 0; i < edges.length; i++) {
          const e = edges[i];
          const a = verts[e.a], b = verts[e.b];
          const isHi = hiSet && hiSet.indexOf(e.type) >= 0;
          if (isHi) {
            nh = segmentTo(hi, nh, a, b, R * 1.5);
            continue;
          }
          if (e.type === 'ghost') {
            nd = segmentTo(dash, nd, a, b, R * 0.55);
            continue;
          }
          if (e.type === 'section') {
            nh = segmentTo(hi, nh, a, b, R * 0.9);
            continue;
          }
          if (vis[i]) {
            ns = segmentTo(solid, ns, a, b, R);
          } else {
            const dir = new THREE.Vector3().subVectors(b, a);
            const len = dir.length();
            if (len < 1e-6) continue;
            const cnt = Math.max(1, Math.floor(len / (dashLen + gap)));
            const step = len / cnt;
            for (let k = 0; k < cnt; k++) {
              const t0 = (k * step) / len, t1 = Math.min(1, (k * step + dashLen * 0.78) / len);
              const p0 = a.clone().lerp(b, t0), p1 = a.clone().lerp(b, t1);
              nd = segmentTo(dash, nd, p0, p1, R * 0.62);
            }
          }
        }
        solid.count = ns; dash.count = nd; hi.count = nh;
        solid.instanceMatrix.needsUpdate = true;
        dash.instanceMatrix.needsUpdate = true;
        hi.instanceMatrix.needsUpdate = true;
      }
    };
  }

  /* ---------------------------------------------------------------- 辅助线段 */

  // 把一条线段写入 InstancedMesh（圆柱轴向 +Y），返回新的实例计数
  const _Y = V3(0, 1, 0), _m = new THREE.Matrix4(), _q = new THREE.Quaternion(),
    _p = V3(0, 0, 0), _sc = V3(1, 1, 1);
  function segToMesh(mesh, count, a, b, radius) {
    if (count >= mesh.instanceMatrix.count) return count;
    const dir = new THREE.Vector3().subVectors(b, a);
    const len = dir.length();
    if (len < 1e-6) return count;
    dir.normalize();
    _q.setFromUnitVectors(_Y, dir);
    _p.addVectors(a, b).multiplyScalar(0.5);
    _sc.set(radius, len, radius);
    _m.compose(_p, _q, _sc);
    mesh.setMatrixAt(count, _m);
    return count + 1;
  }

  // 辅助线渲染器：用于画对角线、高、投影等"过程线"
  function AuxRenderer(max, color) {
    const cyl = new THREE.CylinderGeometry(1, 1, 1, 8, 1, true);
    const mat = new THREE.MeshStandardMaterial({
      color: color == null ? 0x7a4fd8 : color, roughness: 0.4,
      depthTest: false, depthWrite: false
    });
    const mesh = new THREE.InstancedMesh(cyl, mat, max || 60);
    mesh.renderOrder = 13;
    mesh.count = 0;
    mesh.frustumCulled = false;
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    return {
      object: mesh,
      set: function (segs, radius) {
        let n = 0;
        const R = radius || 0.014;
        for (let i = 0; i < segs.length; i++) {
          n = segToMesh(mesh, n, segs[i].a, segs[i].b, R);
        }
        mesh.count = n;
        mesh.instanceMatrix.needsUpdate = true;
      }
    };
  }

  /* ---------------------------------------------------------------- 轨道控制 */

  // 自研 360° 轨道控制：左键旋转 / 滚轮缩放 / 右键或 Shift 平移 / 触摸双指缩放
  function OrbitControls(camera, dom) {
    const state = {
      radius: 6, theta: Math.PI * 0.28, phi: Math.PI * 0.36,
      target: V3(0, 0.9, 0),
      tRadius: 6, tTheta: Math.PI * 0.28, tPhi: Math.PI * 0.36,
      tTarget: V3(0, 0.9, 0),
      autoRotate: false, enabled: true, damping: 0.12
    };
    let dragging = false, panning = false, lastX = 0, lastY = 0, moved = 0;
    let onTap = null;
    const touches = {};

    function onDown(e) {
      if (!state.enabled) return;
      dom.setPointerCapture && e.pointerId != null && dom.setPointerCapture(e.pointerId);
      dragging = true;
      panning = (e.button === 2 || e.shiftKey);
      lastX = e.clientX; lastY = e.clientY; moved = 0;
    }
    function onMove(e) {
      if (!dragging) return;
      const dx = e.clientX - lastX, dy = e.clientY - lastY;
      lastX = e.clientX; lastY = e.clientY;
      moved += Math.abs(dx) + Math.abs(dy);
      if (panning) {
        const scale = state.tRadius * 0.0016;
        const right = V3(Math.cos(state.tTheta), 0, -Math.sin(state.tTheta));
        const up = V3(0, 1, 0);
        state.tTarget.addScaledVector(right, -dx * scale);
        state.tTarget.addScaledVector(up, dy * scale);
      } else {
        state.tTheta -= dx * 0.0075;
        state.tPhi = Math.max(0.06, Math.min(Math.PI - 0.06, state.tPhi - dy * 0.0062));
      }
    }
    function onUp(e) {
      dragging = false; panning = false;
      if (moved < 5 && onTap) onTap(e);
    }
    function onWheel(e) {
      if (!state.enabled) return;
      e.preventDefault();
      state.tRadius = Math.max(1.6, Math.min(18, state.tRadius * (1 + Math.sign(e.deltaY) * 0.12)));
    }
    function onContext(e) { e.preventDefault(); }

    dom.addEventListener('pointerdown', onDown);
    dom.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    dom.addEventListener('wheel', onWheel, { passive: false });
    dom.addEventListener('contextmenu', onContext);

    // 触摸
    dom.addEventListener('touchstart', function (e) {
      for (let i = 0; i < e.touches.length; i++) touches[e.touches[i].identifier] = e.touches[i];
      if (e.touches.length === 2) {
        const dx = e.touches[0].clientX - e.touches[1].clientX;
        const dy = e.touches[0].clientY - e.touches[1].clientY;
        state.pinch = Math.sqrt(dx * dx + dy * dy);
      }
    }, { passive: true });
    dom.addEventListener('touchmove', function (e) {
      if (e.touches.length === 2 && state.pinch) {
        const dx = e.touches[0].clientX - e.touches[1].clientX;
        const dy = e.touches[0].clientY - e.touches[1].clientY;
        const d = Math.sqrt(dx * dx + dy * dy);
        state.tRadius = Math.max(1.6, Math.min(18, state.tRadius * (state.pinch / d)));
        state.pinch = d;
        e.preventDefault();
      }
    }, { passive: false });
    dom.addEventListener('touchend', function (e) {
      for (let i = 0; i < e.touches.length; i++) delete touches[e.touches[i].identifier];
      if (e.touches.length < 2) state.pinch = null;
    });

    return {
      state: state,
      set onTap(fn) { onTap = fn; },
      get onTap() { return onTap; },
      setView: function (theta, phi, radius) {
        if (theta != null) state.tTheta = theta;
        if (phi != null) state.tPhi = phi;
        if (radius != null) state.tRadius = radius;
      },
      update: function () {
        if (state.autoRotate && !dragging) state.tTheta += 0.0055;
        const k = state.damping;
        state.theta += (state.tTheta - state.theta) * k;
        state.phi += (state.tPhi - state.phi) * k;
        state.radius += (state.tRadius - state.radius) * k;
        state.target.lerp(state.tTarget, k);
        const sp = Math.sin(state.phi), cp = Math.cos(state.phi);
        camera.position.set(
          state.target.x + state.radius * sp * Math.sin(state.theta),
          state.target.y + state.radius * cp,
          state.target.z + state.radius * sp * Math.cos(state.theta)
        );
        camera.lookAt(state.target);
      },
      dispose: function () {
        dom.removeEventListener('pointerdown', onDown);
        dom.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        dom.removeEventListener('wheel', onWheel);
        dom.removeEventListener('contextmenu', onContext);
      }
    };
  }

  /* ---------------------------------------------------------------- 隐藏棱判定 */

  // 凸多面体：一条棱可见 <=> 至少有一个相邻面朝向相机
  // offset: 该几何体所在子组的世界坐标偏移（用于把相机位置换算到局部空间）
  // prev:   上一帧的可见性结果，用于滞回，消除棱线在临界位置的闪烁
  // 判据用归一化的方向点积（与距离无关），阈值相当于约 6° 的角度余量
  var VIS_EPS = 0.1;
  function computeVisibility(geo, camera, faceNormals, faceCenters, offset, prev) {
    const camPos = camera.position.clone();
    if (offset) camPos.sub(offset);
    const d = [];
    for (let i = 0; i < faceNormals.length; i++) {
      const n = faceNormals[i], c = faceCenters[i];
      const vx = camPos.x - c.x, vy = camPos.y - c.y, vz = camPos.z - c.z;
      const len = Math.sqrt(vx * vx + vy * vy + vz * vz) || 1;
      d.push((n.x * vx + n.y * vy + n.z * vz) / len);
    }
    const edgeFaces = {};
    geo.faces.forEach(function (f, fi) {
      const n = f.indices.length;
      for (let k = 0; k < n; k++) {
        const a = f.indices[k], b = f.indices[(k + 1) % n];
        const key = a < b ? a + '_' + b : b + '_' + a;
        (edgeFaces[key] = edgeFaces[key] || []).push(fi);
      }
    });
    return geo.edges.map(function (e, ei) {
      const key = e.a < e.b ? e.a + '_' + e.b : e.b + '_' + e.a;
      const fs = edgeFaces[key] || [];
      let best = -Infinity;
      for (let i = 0; i < fs.length; i++) if (d[fs[i]] > best) best = d[fs[i]];
      if (best === -Infinity) return false;
      // 滞回：已经可见的棱，需明显转到背面才转为隐藏
      if (prev && prev[ei]) return best > -VIS_EPS;
      return best > VIS_EPS;
    });
  }

  // 单个面是否朝向相机（归一化点积）
  function frontFacing(n, c, camPos) {
    const vx = camPos.x - c.x, vy = camPos.y - c.y, vz = camPos.z - c.z;
    const len = Math.sqrt(vx * vx + vy * vy + vz * vz) || 1;
    return (n.x * vx + n.y * vy + n.z * vz) / len;
  }

  /* ---------------------------------------------------------------- 旋转体棱线 */

  // 生成圆环棱线段（用于圆柱/圆锥/圆台的上下底面轮廓）
  function ringSegments(n, r, y, cx, cz) {
    const segs = [];
    for (let i = 0; i < n; i++) {
      const a0 = (i / n) * Math.PI * 2, a1 = ((i + 1) / n) * Math.PI * 2;
      segs.push({
        a: V3(cx + Math.cos(a0) * r, y, cz + Math.sin(a0) * r),
        b: V3(cx + Math.cos(a1) * r, y, cz + Math.sin(a1) * r)
      });
    }
    return segs;
  }

  /* ---------------------------------------------------------------- 标注投影 */

  // 把三维点投影到屏幕坐标，供 HTML 字母标注使用
  function project(v, camera, w, h) {
    const p = v.clone().project(camera);
    return {
      x: (p.x * 0.5 + 0.5) * w,
      y: (-p.y * 0.5 + 0.5) * h,
      z: p.z,
      visible: p.z < 1 && Math.abs(p.x) < 1.3 && Math.abs(p.y) < 1.3
    };
  }

  // 由"模型规格"构造几何体（精讲页的 3D 场景与 2D 静态图共用同一份数据）
  function fromSpec(spec) {
    if (!spec) return null;
    const o = spec.opts || {};
    let geo = null;
    switch (spec.kind) {
      case 'oblique':
        geo = frustum({n:4,rBottom:1.3,rTop:.65,h:1,phase:Math.PI/4});
        // Intersect each generator toward (0,2,0) with y = 1 + x/2.
        for (let i=0; i<4; i++) {
          const b = geo.vertices[i];
          geo.vertices[i+4].copy(b).lerp(V3(0,2,0),(1+b.x/2)/(2+b.x/2));
        }
        geo.kind = 'oblique';
        break;
      case 'prism': geo = prism(o); break;
      case 'pyramid': geo = pyramid(o); break;
      case 'frustum': geo = frustum(o); break;
      case 'tetra': geo = regularTetra(o); break;
      case 'octahedron': geo = octahedron(o); break;
      case 'rhombic': geo = rhombicDodecahedron(o); break;
      case 'box': geo = boxGeom(o); break;
      case 'rightTetra': geo = rightTetra(o); break;
      case 'cubeCutTetra': geo = cubeCutTetra(o); break;
      case 'prismatoid': geo = prismatoid(o); break;
      case 'skewFrustum': geo = skewFrustum(o); break;
      case 'rhombusPrism': geo = rhombusPrism(o); break;
      case 'rhombusFrustum': geo = rhombusFrustum(o); break;
      case 'cutI': geo = cutPrismPieces(o).I; break;
      case 'cutII': geo = cutPrismPieces(o).II; break;
      case 'rest': geo = frustumCutRemainder(o).rest; break;
      case 'wholeFrustum': geo = frustumCutRemainder(o).whole; break;
      case 'flatHex': geo = flatEquilateralHex(o); break;
      default: geo = null;
    }
    // 等比缩放：数值题的数据较大时按比例缩小显示，比例关系保持不变
    if (geo && spec.scale && spec.scale !== 1) {
      geo.vertices.forEach(function (v) { v.multiplyScalar(spec.scale); });
    }
    return geo;
  }

  global.Geo = {
    V3: V3, ring: ring, prism: prism, pyramid: pyramid, frustum: frustum,
    cubeWithDiagonals: cubeWithDiagonals, regularTetra: regularTetra,
    custom: custom, octahedron: octahedron, rhombicDodecahedron: rhombicDodecahedron,
    boxGeom: boxGeom, rightTetra: rightTetra, cubeCutTetra: cubeCutTetra, prismatoid: prismatoid,
    skewFrustum: skewFrustum, cutPrismPieces: cutPrismPieces,
    rhombusPrism: rhombusPrism, rhombusFrustum: rhombusFrustum,
    frustumCutRemainder: frustumCutRemainder, flatEquilateralHex: flatEquilateralHex,
    makeSolid: makeSolid, updateSolid: updateSolid, EdgeRenderer: EdgeRenderer,
    AuxRenderer: AuxRenderer, segToMesh: segToMesh, OrbitControls: OrbitControls,
    computeVisibility: computeVisibility, frontFacing: frontFacing, project: project, ringSegments: ringSegments,
    fromSpec: fromSpec,
    PALETTE: PALETTE, TYPE_COLOR: TYPE_COLOR
  };
})(window);
