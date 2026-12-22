/* ==========================================================================
   net2d.js — 2D 交互展开图渲染器（支持点击/悬浮与 3D 面联动高亮）
   ========================================================================== */

const NET_FILL = {
  base: 'rgba(217, 155, 38, 0.34)',
  top: 'rgba(38, 191, 160, 0.34)',
  side: 'rgba(38, 107, 214, 0.30)'
};

const NET_STROKE = {
  base: '#f5b942',
  top: '#75f4c8',
  side: '#60a5fa'
};

export function renderNetPanel(netBox, netData, onSelectFace) {
  if (!netBox) return;
  if (!netData || !Array.isArray(netData.shapes) || !netData.shapes.length) {
    netBox.classList.remove('on');
    netBox.innerHTML = '';
    return;
  }

  netBox.classList.add('on');
  netBox.innerHTML =
    '<div class="nethead">' +
      '<span class="netlabel">2D 平面展开图</span>' +
      '<span class="nethint">悬停或点击任意面，可同步高亮 3D 立体对应面</span>' +
    '</div>' +
    '<div class="netsvg-wrap"><svg id="netsvg" xmlns="http://www.w3.org/2000/svg"></svg></div>' +
    '<div class="netlegend" id="netlegend"></div>';

  const svg = netBox.querySelector('#netsvg');
  const legendEl = netBox.querySelector('#netlegend');

  const pad = 18;
  const maxW = Math.max(320, netBox.clientWidth - 40);
  const maxH = 166;
  const width = Math.max(0.1, netData.width || 1);
  const height = Math.max(0.1, netData.height || 1);
  const unit = Math.min(maxW / (width + 0.5), maxH / (height + 0.5), 90);
  const svgW = width * unit + pad * 2;
  const svgH = height * unit + pad * 2;

  svg.setAttribute('width', svgW.toFixed(0));
  svg.setAttribute('height', svgH.toFixed(0));
  svg.setAttribute('viewBox', `0 0 ${svgW.toFixed(1)} ${svgH.toFixed(1)}`);

  const ox = pad + (width / 2) * unit;
  const oy = pad + (height / 2) * unit;

  const polygons = [];
  const badges = [];
  const legendItems = [];

  netData.shapes.forEach((shape, idx) => {
    const pts = shape.pts
      .map((p) => `${(ox + p[0] * unit).toFixed(1)},${(oy + p[1] * unit).toFixed(1)}`)
      .join(' ');
    const cx = ox + (shape.pts.reduce((acc, p) => acc + p[0], 0) / shape.pts.length) * unit;
    const cy = oy + (shape.pts.reduce((acc, p) => acc + p[1], 0) / shape.pts.length) * unit;

    const fill = NET_FILL[shape.type] || NET_FILL.side;
    const stroke = NET_STROKE[shape.type] || '#dff4ff';

    polygons.push(
      `<polygon class="net-face" data-idx="${idx}" data-face3d="${shape.face3d}" points="${pts}" ` +
      `fill="${fill}" stroke="${stroke}" stroke-width="1.6" stroke-linejoin="round" />`
    );
    badges.push(
      `<g class="net-badge" pointer-events="none">` +
        `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="10.5" fill="#080f18" stroke="#75f4c8" stroke-width="1.4" opacity="0.92" />` +
        `<text x="${cx.toFixed(1)}" y="${cy.toFixed(1)}" text-anchor="middle" dominant-baseline="central" ` +
        `font-size="11" font-weight="700" fill="#75f4c8" font-family="Consolas, monospace">${idx + 1}</text>` +
      `</g>`
    );
    legendItems.push(
      `<span class="lg" data-idx="${idx}" data-face3d="${shape.face3d}"><i>${idx + 1}</i>${shape.label}</span>`
    );
  });

  svg.innerHTML = polygons.join('') + badges.join('');
  legendEl.innerHTML = legendItems.join('');

  function activate(idx, face3d) {
    svg.querySelectorAll('.net-face').forEach((el) => {
      el.classList.toggle('active', Number(el.dataset.idx) === idx);
    });
    if (onSelectFace) onSelectFace(face3d);
  }

  function clear() {
    svg.querySelectorAll('.net-face').forEach((el) => el.classList.remove('active'));
    if (onSelectFace) onSelectFace(-1);
  }

  svg.addEventListener('pointerover', (e) => {
    const poly = e.target.closest('.net-face');
    if (!poly) return;
    activate(Number(poly.dataset.idx), Number(poly.dataset.face3d));
  });
  svg.addEventListener('pointerleave', clear);
  svg.addEventListener('click', (e) => {
    const poly = e.target.closest('.net-face');
    if (!poly) return;
    activate(Number(poly.dataset.idx), Number(poly.dataset.face3d));
  });

  legendEl.addEventListener('pointerover', (e) => {
    const lg = e.target.closest('.lg');
    if (!lg) return;
    activate(Number(lg.dataset.idx), Number(lg.dataset.face3d));
  });
  legendEl.addEventListener('pointerleave', clear);
}

export function highlightNetFace(netBox, face3d) {
  if (!netBox) return;
  const svg = netBox.querySelector('#netsvg');
  if (!svg) return;
  svg.querySelectorAll('.net-face').forEach((el) => {
    el.classList.toggle('active', Number(el.dataset.face3d) === face3d);
  });
}
