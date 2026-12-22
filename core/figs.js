/* ==========================================================================
   figs.js — 教材风格 2D 静态图引擎
   把 3D 几何体正投影成二维线框图（SVG），画法与人教A版教材插图一致：
     · 可见棱画实线，被遮挡的棱画虚线
     · 底面浅黄、侧面浅蓝，隐藏棱淡灰虚线
     · 高亮的面 / 棱用橙色，辅助线（作图线）用紫色
   用途：
     ① 精讲页每一道"讲解步骤"旁边配一张静态图（辨析题即反例图）
     ② 棱柱定义页直接使用教材式静态图，不使用扫过空间式的动态模型
   ========================================================================== */
(function (global) {
  'use strict';

  const C = {
    bg: '#ffffff',
    faceBase: '#fdf3c9',   // 底面：浅黄（同教材）
    faceTop: '#fdf3c9',    // 上底面
    faceSide: '#e3edfb',   // 侧面：浅蓝（同教材）
    faceOther: '#eef2f6',
    edge: '#16283d',       // 可见棱
    hidden: '#9aa7b5',     // 隐藏棱（虚线）
    hiFill: '#ffd0ae',     // 高亮面
    hiEdge: '#e0651f',     // 高亮棱
    aux: '#7a4fd8',        // 辅助线（作图线）
    aux2: '#2a6fd6',       // 第二组作图线（如"高"，教材常用蓝色虚线）
    dot: '#c0392b',
    label: '#10314a',
    cap: '#5b6b80'
  };

  /* ---------------------------------------------------------------- 几何工具 */

  // Newell 法求多边形法向量
  function newell(pts) {
    let nx = 0, ny = 0, nz = 0;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      nx += (a.y - b.y) * (a.z + b.z);
      ny += (a.z - b.z) * (a.x + b.x);
      nz += (a.x - b.x) * (a.y + b.y);
    }
    const l = Math.hypot(nx, ny, nz) || 1;
    return { x: nx / l, y: ny / l, z: nz / l };
  }

  function centroid(pts) {
    let x = 0, y = 0, z = 0;
    pts.forEach(function (p) { x += p.x; y += p.y; z += p.z; });
    const n = pts.length || 1;
    return { x: x / n, y: y / n, z: z / n };
  }

  // 每个面的外法线（用"面心相对整体中心"修正绕向）
  function faceNormals(geo) {
    const c = centroid([...new Set(geo.faces.flatMap(f=>f.indices))].map(i=>geo.vertices[i]));
    return geo.faces.map(function (f) {
      const pts = f.indices.map(function (i) { return geo.vertices[i]; });
      let n = newell(pts);
      const fc = centroid(pts);
      const dot = n.x * (fc.x - c.x) + n.y * (fc.y - c.y) + n.z * (fc.z - c.z);
      if (dot < 0) n = { x: -n.x, y: -n.y, z: -n.z };
      return { n: n, c: fc, type: f.type || 'side', idx: f.indices };
    });
  }

  // 正交投影基（与 3D 轨道控制的相机方位保持一致）
  function basis(theta, phi) {
    const sp = Math.sin(phi), cp = Math.cos(phi);
    const eye = { x: sp * Math.sin(theta), y: cp, z: sp * Math.cos(theta) };
    const f = { x: -eye.x, y: -eye.y, z: -eye.z };
    let rx = -f.z, rz = f.x;
    const rl = Math.hypot(rx, rz) || 1;
    const right = { x: rx / rl, y: 0, z: rz / rl };
    const up = {
      x: right.y * f.z - right.z * f.y,
      y: right.z * f.x - right.x * f.z,
      z: right.x * f.y - right.y * f.x
    };
    return { eye: eye, right: right, up: up };
  }

  function toScreen(p, b) {
    return {
      x: p.x * b.right.x + p.y * b.right.y + p.z * b.right.z,
      y: -(p.x * b.up.x + p.y * b.up.y + p.z * b.up.z)
    };
  }

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  /* ---------------------------------------------------------------- 单体绘制 */

  // geo: 几何体；opts:
  //   theta/phi 视角；hi:{faces:[type], edges:[type], faceIdx:[i]}；aux:[{p,q}]；
  //   labels:[{i,t}]；dots 是否画顶点；offset 三维平移
  function solidSVG(geo, opts) {
    opts = opts || {};
    const b = basis(opts.theta == null ? Math.PI * 0.26 : opts.theta,
                    opts.phi == null ? Math.PI * 0.36 : opts.phi);
    const off = opts.offset || { x: 0, y: 0, z: 0 };
    const pts = geo.vertices.map(function (v) {
      return { x: v.x + off.x, y: v.y + off.y, z: v.z + off.z };
    });
    const normals = faceNormals({ vertices: pts, faces: geo.faces });
    const hi = opts.hi || {};
    const hiFaces = hi.faces || [];
    const hiEdgeTypes = hi.edges || [];
    const hiFaceIdx = hi.faceIdx || [];

    // 投影
    const sp = pts.map(function (p) { return toScreen(p, b); });

    // 边界框（含辅助线端点）
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    function extend(p) {
      if (p.x < minX) minX = p.x; if (p.x > maxX) maxX = p.x;
      if (p.y < minY) minY = p.y; if (p.y > maxY) maxY = p.y;
    }
    sp.forEach(extend);
    // The two pieces of a cut prism share a projection and bounding box.
    for (const point of opts.sharedVertices || []) extend(toScreen(point,b));
    function projectSegments(segments) {
      return (segments || []).map(function (s) {
        const a = toScreen({ x: s.a.x + off.x, y: s.a.y + off.y, z: s.a.z + off.z }, b);
        const c = toScreen({ x: s.b.x + off.x, y: s.b.y + off.y, z: s.b.z + off.z }, b);
        extend(a); extend(c);
        return {a, b:c};
      });
    }
    const aux = projectSegments(opts.aux);
    const aux2 = projectSegments(opts.aux2);
    if (!isFinite(minX)) { minX = 0; maxX = 1; minY = 0; maxY = 1; }

    const pad = opts.pad == null ? 16 : opts.pad;
    const W = opts.width || 240, H = opts.height || 180;
    const sw = Math.max(1, maxX - minX), sh = Math.max(1, maxY - minY);
    const k = Math.min((W - pad * 2) / sw, (H - pad * 2) / sh);
    const ox = (W - sw * k) / 2 - minX * k;
    const oy = (H - sh * k) / 2 - minY * k;
    function P(p) { return { x: p.x * k + ox, y: p.y * k + oy }; }

    const s = [];
    s.push('<g class="fg">');

    // 1) 前面（可见面）填充
    normals.forEach(function (f, fi) {
      const facing = f.n.x * b.eye.x + f.n.y * b.eye.y + f.n.z * b.eye.z;
      if (facing <= 0) return;                      // 背面不画
      const d = f.idx.map(function (i) {
        const q = P(sp[i]); return q.x.toFixed(1) + ',' + q.y.toFixed(1);
      }).join(' ');
      const isHi = hiFaceIdx.indexOf(fi) >= 0 || hiFaces.indexOf(f.type) >= 0;
      let fill = C.faceOther;
      if (f.type === 'base' || f.type === 'top') fill = C.faceBase;
      else if (f.type === 'side') fill = C.faceSide;
      if (isHi) fill = C.hiFill;
      s.push('<polygon points="' + d + '" fill="' + fill + '" stroke="' + (isHi ? C.hiEdge : '#cfd9e3') +
        '" stroke-width="' + (isHi ? 1.1 : 0.7) + '" stroke-linejoin="round"/>');
    });

    // 2) 棱：可见画实线，隐藏画虚线
    const edgeFaces = {};
    geo.faces.forEach(function (f, fi) {
      const n = f.indices.length;
      for (let k2 = 0; k2 < n; k2++) {
        const a = f.indices[k2], b = f.indices[(k2 + 1) % n];
        const key = a < b ? a + '_' + b : b + '_' + a;
        (edgeFaces[key] = edgeFaces[key] || []).push(fi);
      }
    });
    const lineW = opts.lineWidth || 1.5;
    geo.edges.forEach(function (e) {
      const key = e.a < e.b ? e.a + '_' + e.b : e.b + '_' + e.a;
      const fs = edgeFaces[key] || [];
      let visible = false;
      for (let i = 0; i < fs.length; i++) {
        const f = normals[fs[i]];
        if (f.n.x * b.eye.x + f.n.y * b.eye.y + f.n.z * b.eye.z > 0) { visible = true; break; }
      }
      const p1 = P(sp[e.a]), p2 = P(sp[e.b]);
      const isHi = hiEdgeTypes.indexOf(e.type) >= 0;
      s.push('<line x1="' + p1.x.toFixed(1) + '" y1="' + p1.y.toFixed(1) + '" x2="' + p2.x.toFixed(1) +
        '" y2="' + p2.y.toFixed(1) + '" stroke="' + (isHi ? C.hiEdge : (visible ? C.edge : C.hidden)) +
        '" stroke-width="' + (isHi ? lineW + 1.1 : (visible ? lineW : lineW * 0.72)) + '"' +
        (visible ? '' : ' stroke-dasharray="4 3"') + ' stroke-linecap="round"/>');
    });

    // 3) 辅助线（第一组：紫；第二组：蓝，用于"高"这类作图线）
    aux.forEach(function (sg) {
      const p1 = P(sg.a), p2 = P(sg.b);
      s.push('<line x1="' + p1.x.toFixed(1) + '" y1="' + p1.y.toFixed(1) + '" x2="' + p2.x.toFixed(1) +
        '" y2="' + p2.y.toFixed(1) + '" stroke="' + C.aux + '" stroke-width="' + (lineW + 0.6) +
        '" stroke-linecap="round"/>');
    });
    aux2.forEach(function (sg) {
      const p1 = P(sg.a), p2 = P(sg.b);
      s.push('<line x1="' + p1.x.toFixed(1) + '" y1="' + p1.y.toFixed(1) + '" x2="' + p2.x.toFixed(1) +
        '" y2="' + p2.y.toFixed(1) + '" stroke="' + C.aux2 + '" stroke-width="' + (lineW + 0.4) +
        '" stroke-linecap="round" stroke-dasharray="7 4"/>');
    });

    // 4) 顶点与字母标注
    if (opts.dots !== false) {
      sp.forEach(function (q) {
        const p = P(q);
        s.push('<circle cx="' + p.x.toFixed(1) + '" cy="' + p.y.toFixed(1) + '" r="2.4" fill="' + C.dot + '"/>');
      });
    }
    if (opts.labels && opts.labels.length) {
      const gc = centroid(sp);
      opts.labels.forEach(function (l) {
        const anchor = l.p ? toScreen({x:l.p[0]+off.x,y:l.p[1]+off.y,z:l.p[2]+off.z},b) : sp[l.i];
        if (!anchor) return;
        const p = P(anchor);
        let dx = p.x - P(gc).x, dy = p.y - P(gc).y;
        const dl = Math.hypot(dx, dy) || 1;
        dx = dx / dl; dy = dy / dl;
        const d = 11;
        const lx = p.x + dx * d + (l.off ? l.off[0] : 0);
        const ly = p.y + dy * d + (l.off ? l.off[1] : 0);
        s.push('<text x="' + lx.toFixed(1) + '" y="' + ly.toFixed(1) + '" fill="' + C.label +
          '" font-size="12" font-weight="700" text-anchor="middle" dominant-baseline="middle" ' +
          'font-family="Cambria Math, Georgia, serif">' + esc(l.t) + '</text>');
      });
    }

    s.push('</g>');
    return { body: s.join(''), W: W, H: H };
  }

  /* ---------------------------------------------------------------- 精讲页：按讲解步骤出图 */

  const geoCache = {};
  function cachedGeo(id, spec) {
    if (!geoCache[id]) geoCache[id] = Geo.fromSpec(spec);
    return geoCache[id];
  }

  // 返回第 k 个讲解阶段对应的静态图（SVG 字符串）
  function stageSVG(L, k, opts) {
    opts = opts || {};
    const m = L.model || {};
    const parts = m.parts || [];
    const stages = m.stages || [];
    const st = stages[k] || {};
    const theta = (m.view && m.view[4] != null) ? m.view[4] : Math.PI * 0.26;
    const phi = (m.view && m.view[3] != null) ? m.view[3] : Math.PI * 0.36;

    const W = opts.width || 240, H = opts.height || 178;
    const pieces = [];
    const frame = typeof global.scene==='function' && stages[k] ? global.scene(L,{stage:k}) : null;
    const sharedVertices = frame?.parts.length>1 ? frame.parts.flatMap(item=>
      item.geo.vertices.map(v=>v.clone().add(new THREE.Vector3(...item.position)))) : [];
    parts.forEach(function (p) {
      if (st.visible && st.visible.indexOf(p.id) < 0) return;
      const geo = cachedGeo(L.id + '|' + p.id, p.geo);
      if (!geo) return;
      const h = (st.hi && st.hi[p.id]) || null;
      function toSegs(as) {
        if (!as) return null;
        const out = as.map(function (s) {
          if (s.p && s.q) {
            return {
              a: { x: s.p[0], y: s.p[1], z: s.p[2] },
              b: { x: s.q[0], y: s.q[1], z: s.q[2] }
            };
          }
          const va = geo.vertices[s.a], vb = geo.vertices[s.b];
          return va && vb ? { a: { x: va.x, y: va.y, z: va.z }, b: { x: vb.x, y: vb.y, z: vb.z } } : null;
        }).filter(Boolean);
        return out.length ? out : null;
      }
      const aux = toSegs(st.aux && st.aux[p.id]);
      const aux2 = toSegs(st.aux2 && st.aux2[p.id]);
      const pos = (st.pos && st.pos[p.id]) || p.pos || [0, 0, 0];
      const item = frame?.parts.find(item=>item.id===p.id);
      const r = solidSVG(geo, {
        sharedVertices,
        theta: theta, phi: phi,
        offset: { x: pos[0], y: pos[1] || 0, z: pos[2] || 0 },
        hi: h || {},
        aux: item?.aux ?? aux, aux2: item?.aux2 ?? aux2,
        labels: p.labels ? item?.labels ?? p.labels : undefined,
        dots: p.dots !== false,
        width: W, height: H, pad: 18
      });
      pieces.push(r.body);
    });

    if (!pieces.length) return '';
    return '<svg class="fgsvg" viewBox="0 0 ' + W + ' ' + H + '" width="100%" ' +
      'preserveAspectRatio="xMidYMid meet">' + pieces.join('') + '</svg>';
  }

  global.Figs = {
    C: C,
    solidSVG: solidSVG,
    stageSVG: stageSVG,
    faceNormals: faceNormals,
    basis: basis
  };
})(window);
