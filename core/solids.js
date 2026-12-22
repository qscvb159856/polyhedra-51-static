/* ==========================================================================
   solids.js — 旋转体（圆柱/圆锥/圆台/球）与展开图引擎
   ========================================================================== */
(function (global) {
  'use strict';
  const V3 = Geo.V3;

  /* ------------------------------------------------------------ 旋转体 */

  // 旋转体：'cylinder' | 'cone' | 'frustum' | 'sphere'
  function revolution(kind, o) {
    o = o || {};
    const h = o.h || 1.6, r1 = o.rBottom || 1, r2 = o.rTop || 1;
    const group = new THREE.Group();
    const seg = o.segments || 56;
    const y0 = o.baseY == null ? 0 : o.baseY;

    const P = { cylinder: 0x6fa8e0, cone: 0x63bf7c, frustum: 0xf3c94e, sphere: 0xb08ae0 };

    function cylMesh(rt, rb, hh, y, color, open) {
      const g = new THREE.CylinderGeometry(rt, rb, hh, seg, 1, open === true);
      const m = new THREE.MeshStandardMaterial({
        color: color, roughness: 0.5, metalness: 0.05,
        transparent: true, opacity: 0.86, side: THREE.DoubleSide,
        flatShading: false, polygonOffset: true, polygonOffsetFactor: 1.2, polygonOffsetUnits: 1.2
      });
      const mesh = new THREE.Mesh(g, m);
      mesh.position.y = y + hh / 2;
      return mesh;
    }

    let body, topR = 0, botR = 0;
    if (kind === 'cylinder') { body = cylMesh(r1, r1, h, y0, P.cylinder); topR = r1; botR = r1; }
    else if (kind === 'cone') { body = cylMesh(0, r1, h, y0, P.cone); topR = 0; botR = r1; }
    else if (kind === 'frustum') { body = cylMesh(r2, r1, h, y0, P.frustum); topR = r2; botR = r1; }
    else {
      const g = new THREE.SphereGeometry(r1, 56, 40);
      body = new THREE.Mesh(g, new THREE.MeshStandardMaterial({
        color: P.sphere, roughness: 0.45, metalness: 0.05, transparent: true, opacity: 0.86,
        side: THREE.DoubleSide, flatShading: false
      }));
      body.position.y = y0 + r1;
      topR = 0; botR = 0;
    }
    group.add(body);
    group.userData.kind = kind;

    // 轮廓棱线：上下底面圆环 + 侧棱（母线）
    const outlineSegs = [];
    if (kind === 'sphere') {
      // 球的轮廓用一条大圆
      const n2 = 48;
      for (let i = 0; i < n2; i++) {
        const a0 = (i / n2) * Math.PI * 2, a1 = ((i + 1) / n2) * Math.PI * 2;
        outlineSegs.push({
          a: V3(Math.cos(a0) * r1, y0 + r1, Math.sin(a0) * r1),
          b: V3(Math.cos(a1) * r1, y0 + r1, Math.sin(a1) * r1)
        });
      }
    } else {
      if (topR > 0.001) {
        outlineSegs.push.apply(outlineSegs, Geo.ringSegments(seg, topR, y0 + h, 0, 0));
      }
      outlineSegs.push.apply(outlineSegs, Geo.ringSegments(seg, botR, y0, 0, 0));
      // 侧棱母线（正对观察方向的两条）
      if (kind === 'cone') {
        outlineSegs.push({ a: V3(botR, y0, 0), b: V3(0, y0 + h, 0) });
        outlineSegs.push({ a: V3(-botR, y0, 0), b: V3(0, y0 + h, 0) });
      } else {
        outlineSegs.push({ a: V3(botR, y0, 0), b: V3(topR, y0 + h, 0) });
        outlineSegs.push({ a: V3(-botR, y0, 0), b: V3(-topR, y0 + h, 0) });
      }
    }
    const er = new Geo.EdgeRenderer(outlineSegs.length * 2, 64, 20);
    outlineSegs.forEach(function (sg) { er.addSegment(sg.a, sg.b, 0.024); });
    group.add(er.object);
    group.add(er.dashObject);
    group.add(er.hiObject);
    group.userData.outlineSegments = outlineSegs;
    group.userData.edgeRenderer = er;

    // 顶/底圆盘（可点击识别）
    const disks = [];
    if (kind !== 'sphere') {
      if (topR > 0.001) {
        const dt = new THREE.CircleGeometry(topR, seg);
        dt.rotateX(-Math.PI / 2);
        const tm = new THREE.Mesh(dt, new THREE.MeshStandardMaterial({
          color: 0x4fc7d6, roughness: 0.6, side: THREE.DoubleSide, transparent: true, opacity: 0.9
        }));
        tm.position.y = y0 + h;
        tm.renderOrder = 1;
        tm.userData = { type: 'top', name: '上底面' };
        group.add(tm); disks.push(tm);
      }
      const db = new THREE.CircleGeometry(botR, seg);
      db.rotateX(Math.PI / 2);
      const bm = new THREE.Mesh(db, new THREE.MeshStandardMaterial({
        color: 0xf3c94e, roughness: 0.6, side: THREE.DoubleSide, transparent: true, opacity: 0.9
      }));
      bm.position.y = y0;
      bm.userData = { type: 'base', name: '下底面' };
      group.add(bm); disks.push(bm);
    }
    group.userData.disks = disks;
    group.userData.body = body;

    // 母线（锥体的两条母线、棱台侧棱），用于轮廓强调
    const outline = [];
    if (kind === 'cone') {
      outline.push([V3(r1, y0, 0), V3(0, y0 + h, 0)]);
    } else if (kind === 'cylinder' || kind === 'frustum') {
      outline.push([V3(r1, y0, 0), V3(topR, y0 + h, 0)]);
    }
    group.userData.outline = outline;
    return group;
  }

  /* ------------------------------------------------------------ 展开图 (2D) */

  // 以边 (A→B) 为底边作正 n 边形；dir=+1 表示多边形在边左侧，-1 表示在右侧
  function regularPolyOnEdge(ax, ay, bx, by, n, dir) {
    const L = Math.hypot(bx - ax, by - ay);
    const baseAng = Math.atan2(by - ay, bx - ax);
    const step = dir * 2 * Math.PI / n;
    const pts = [[ax, ay]];
    let ang = baseAng, px = ax, py = ay;
    for (let k = 1; k < n; k++) {
      px += L * Math.cos(ang);
      py += L * Math.sin(ang);
      pts.push([px, py]);
      ang += step;
    }
    return pts;
  }

  // 以边 (A→B) 为底边作正 n 边形，放在远离参考点 ref 的一侧
  // near=true 时改为放在靠近 ref 的一侧
  function polyAwayFrom(ax, ay, bx, by, n, refX, refY, near) {
    const cands = [regularPolyOnEdge(ax, ay, bx, by, n, +1), regularPolyOnEdge(ax, ay, bx, by, n, -1)];
    function centroid(pts) {
      let x = 0, y = 0;
      pts.forEach(function (p) { x += p[0]; y += p[1]; });
      return [x / pts.length, y / pts.length];
    }
    function dist(pts) {
      const c = centroid(pts);
      return Math.hypot(c[0] - refX, c[1] - refY);
    }
    const d0 = dist(cands[0]), d1 = dist(cands[1]);
    return (near ? d0 <= d1 : d0 >= d1) ? cands[0] : cands[1];
  }

  // 生成展开图的 2D 轮廓（面多边形 + 与 3D 面索引的对应关系）
  // kind: 'prism' | 'pyramid' | 'frustum'
  function net(kind, o) {
    o = o || {};
    const n = o.n || 4;
    const R = o.r || 1, h = o.h || 1.5;
    const rTop = o.rTop ?? R * 0.55;
    if (kind === 'frustum' && rTop === 0) kind = 'pyramid';
    if (kind === 'frustum' && rTop === R) kind = 'prism';
    const shapes = [];   // { pts:[[x,y],...], type, face3d, label }
    const L = 2 * R * Math.sin(Math.PI / n);          // 底面边长
    const apothem = R * Math.cos(Math.PI / n);        // 底面多边形内切圆半径

    if (kind === 'prism') {
      // n 个矩形排成一行（侧棱长度为高）
      for (let i = 0; i < n; i++) {
        const x = i * L;
        shapes.push({
          pts: [[x, 0], [x + L, 0], [x + L, h], [x, h]],
          type: 'side', face3d: 2 + i, label: '侧面' + (i + 1)
        });
      }
      // 下底面挂在第 1 个矩形的下边，上底面挂在最后 1 个矩形的上边
      shapes.push({
        pts: regularPolyOnEdge(0, 0, L, 0, n, -1),
        type: 'base', face3d: 0, label: '下底面'
      });
      shapes.push({
        pts: regularPolyOnEdge((n - 1) * L, h, n * L, h, n, +1),
        type: 'top', face3d: 1, label: '上底面'
      });
      // （棱柱的矩形带是直条，两底面自然分居上下，互不重叠）
    } else if (kind === 'pyramid') {
      // 侧面展开为以公共顶点为中心的扇形。
      // 每个侧面的底边长为 L，两腰为斜高 slant，故顶角 theta 满足 sin(theta/2)=L/(2·slant)
      const slant = o.slant || Math.sqrt(R * R + h * h);
      const theta = 2 * Math.asin(Math.min(1, L / (2 * slant)));
      const cx = 0, cy = 0;                     // 顶点（扇形圆心）
      const a0 = -Math.PI / 2 - theta / 2;       // 第一条弦居中于正下方
      const verts = [];
      for (let i = 0; i <= n; i++) {             // n+1 条射线，扇形不闭合
        const a = a0 + i * theta;
        verts.push([cx + Math.cos(a) * slant, cy + Math.sin(a) * slant]);
      }
      for (let i = 0; i < n; i++) {
        const v1 = verts[i], v2 = verts[i + 1];
        shapes.push({
          pts: [[cx, cy], v1, v2],
          type: 'side', face3d: 1 + i, label: '侧面' + (i + 1)
        });
      }
      // 底面多边形接在第 1 条弦的外侧（与顶点相反的一侧）
      const v0 = verts[0], v1 = verts[1];
      shapes.push({
        pts: polyAwayFrom(v0[0], v0[1], v1[0], v1[1], n, cx, cy),
        type: 'base', face3d: 0, label: '底面'
      });
    } else {
      // 棱台：把各侧棱延长交于一点（锥顶），侧面展开为围绕该点的扇形带
      // 延长后形成棱锥：下底外接圆半径 R，上底外接圆半径 rTop，高 h
      const apexY = h * R / (R - rTop);                     // 锥顶到底面的距离
      const D1 = Math.sqrt(apexY * apexY + R * R);          // 锥顶 → 下底顶点
      const D2 = Math.sqrt((apexY - h) * (apexY - h) + rTop * rTop); // 锥顶 → 上底顶点
      // 每个侧面对应锥顶角 θ：由下底弦长 L 与半径 D1 决定
      const theta = 2 * Math.asin(Math.min(1, L / (2 * D1)));
      const a0 = -Math.PI / 2 - theta / 2;                  // 使第 1 条弦位于正下方
      const lower = [], upper = [];
      for (let i = 0; i <= n; i++) {                         // n+1 条射线，扇形不闭合
        const a = a0 + i * theta;
        lower.push([Math.cos(a) * D1, Math.sin(a) * D1]);
        upper.push([Math.cos(a) * D2, Math.sin(a) * D2]);
      }
      for (let i = 0; i < n; i++) {
        shapes.push({
          pts: [lower[i], lower[i + 1], upper[i + 1], upper[i]],
          type: 'side', face3d: 2 + i, label: '侧面' + (i + 1)
        });
      }
      // 下底面：接在第 1 个梯形的下底边外侧（背离锥顶）
      shapes.push({
        pts: polyAwayFrom(lower[0][0], lower[0][1], lower[1][0], lower[1][1], n, 0, 0),
        type: 'base', face3d: 0, label: '下底面'
      });
      // 上底面：接在最后 1 个梯形的上底边，落在扇形环带内侧（靠近锥顶）
      shapes.push({
        pts: polyAwayFrom(upper[n - 1][0], upper[n - 1][1], upper[n][0], upper[n][1], n, 0, 0, true),
        type: 'top', face3d: 1, label: '上底面'
      });
    }

    // 归一化到原点附近
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    shapes.forEach(function (s) {
      s.pts.forEach(function (p) {
        minX = Math.min(minX, p[0]); maxX = Math.max(maxX, p[0]);
        minY = Math.min(minY, p[1]); maxY = Math.max(maxY, p[1]);
      });
    });
    const dx = (minX + maxX) / 2, dy = (minY + maxY) / 2;
    shapes.forEach(function (s) {
      s.pts = s.pts.map(function (p) { return [p[0] - dx, p[1] - dy]; });
    });
    return { shapes: shapes, width: maxX - minX, height: maxY - minY };
  }

  function polyPoints(n, R) {
    const p = [];
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (i / n) * Math.PI * 2;
      p.push([Math.cos(a) * R, Math.sin(a) * R]);
    }
    return p;
  }

  global.Solids = { revolution: revolution, net: net, polyPoints: polyPoints };
})(window);
