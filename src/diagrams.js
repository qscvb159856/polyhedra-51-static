/* ==========================================================================
   src/diagrams.js — 全课 6 道带图精讲题的透明矢量题图重绘引擎
   严格按原题扫描图重绘虚实线、顶点字母与方位，背景完全透明以融入深蓝薄荷青教材卡片：
     1. prism-q3 (q_prism3.png): 水平三棱柱 ABC-A₁B₁C₁ 被平面 DEE₁D₁ 截成 I、II
     2. prism-q5 (q_prism4.png): 正四棱柱 ABCD-A₁B₁C₁D₁ 与底面对角线 BD
     3. prism-q6 (q_prism5.png): 正三棱柱 ABC-A₁B₁C₁ 与边 BC 上分点 D 及连线
     4. pyr-q2   (q_pyr1.png):   三棱台 A'B'C'-ABC 截去三棱锥 A'-ABC
     5. pyr-q4   (q_pyr4.png):   正三棱锥 O-ABC
     6. pyr-q5   (q_pyr5.png):   正方体 ABCD-A'B'C'D' 与内接三棱锥 A'-BC'D
   ========================================================================== */

const FONT = "'KaTeX_Math', 'Cambria Math', 'Times New Roman', serif";

const DIAGRAMS = {
  'prism-q3': `
<figure class="stem-diagram" aria-label="三棱柱 ABC-A₁B₁C₁ 被平面 DEE₁D₁ 截成 I、II 示意图">
  <svg class="geo-svg" viewBox="0 0 360 218" width="360" height="218" fill="none" xmlns="http://www.w3.org/2000/svg">
    <!--
      严格平行投影坐标（平移向量 u = (168, -8)，截点同比 t = 0.5）：
      C(94,30)  A(28,184)  B(122,146)
      C₁(262,22) A₁(196,176) B₁(290,138)
      D(61,107) E(108,88)  D₁(229,99) E₁(276,80)
    -->
    <!-- 截面 DEE₁D₁ 极轻薄荷青透色 -->
    <polygon points="61,107 108,88 276,80 229,99" fill="rgba(117, 244, 200, 0.11)" />

    <!-- 虚线：背面棱 CB、AB、BB₁ 及截面隐线 DE、EE₁ -->
    <line x1="94" y1="30" x2="122" y2="146" stroke="#7e9bb8" stroke-width="1.65" stroke-dasharray="6 4.5" stroke-linecap="round" />
    <line x1="28" y1="184" x2="122" y2="146" stroke="#7e9bb8" stroke-width="1.65" stroke-dasharray="6 4.5" stroke-linecap="round" />
    <line x1="122" y1="146" x2="290" y2="138" stroke="#7e9bb8" stroke-width="1.65" stroke-dasharray="6 4.5" stroke-linecap="round" />
    <line x1="61" y1="107" x2="108" y2="88" stroke="#75f4c8" stroke-opacity="0.78" stroke-width="1.7" stroke-dasharray="6 4.5" stroke-linecap="round" />
    <line x1="108" y1="88" x2="276" y2="80" stroke="#75f4c8" stroke-opacity="0.78" stroke-width="1.7" stroke-dasharray="6 4.5" stroke-linecap="round" />

    <!-- 实线：外轮廓与可见棱 -->
    <polyline points="28,184 94,30 262,22 290,138 196,176 28,184" stroke="#edf4f2" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" />
    <line x1="262" y1="22" x2="196" y2="176" stroke="#edf4f2" stroke-width="2" stroke-linecap="round" />

    <!-- 实线：截面可见边界 DD₁ 与 D₁E₁ -->
    <polyline points="61,107 229,99 276,80" stroke="#75f4c8" stroke-width="2.1" stroke-linejoin="round" stroke-linecap="round" />

    <!-- 区域标注 I / II -->
    <g fill="#75f4c8" font-family="'Times New Roman', serif" font-size="20" font-weight="700" text-anchor="middle">
      <text x="166" y="72">I</text>
      <text x="150" y="158">II</text>
    </g>

    <!-- 顶点斜体字母 -->
    <g fill="#edf4f2" font-family="${FONT}" font-style="italic" font-size="17">
      <text x="78" y="28">C</text>
      <text x="266" y="22">C<tspan dy="4" font-size="12" font-style="normal">1</tspan></text>
      <text x="41" y="112">D</text>
      <text x="112" y="80">E</text>
      <text x="202" y="120">D<tspan dy="4" font-size="12" font-style="normal">1</tspan></text>
      <text x="282" y="84">E<tspan dy="4" font-size="12" font-style="normal">1</tspan></text>
      <text x="102" y="149">B</text>
      <text x="298" y="143">B<tspan dy="4" font-size="12" font-style="normal">1</tspan></text>
      <text x="10" y="190">A</text>
      <text x="193" y="198">A<tspan dy="4" font-size="12" font-style="normal">1</tspan></text>
    </g>
  </svg>
  <figcaption class="stem-diagram-cap">矢量重绘题图 · 实线可见 / 虚线遮挡（薄荷青示截面 DEE₁D₁）</figcaption>
</figure>`,

  'prism-q5': `
<figure class="stem-diagram" aria-label="正四棱柱 ABCD-A₁B₁C₁D₁ 与底面对角线 BD 示意图">
  <svg class="geo-svg" viewBox="0 0 250 246" width="250" height="246" fill="none" xmlns="http://www.w3.org/2000/svg">
    <!-- 顶面极轻透色 -->
    <polygon points="48,68 90,34 202,34 160,68" fill="rgba(117, 244, 200, 0.08)" />

    <!-- 虚线：背面侧棱 BB₁、背面底棱 AB/BC 与底面对角线 BD -->
    <line x1="90" y1="34" x2="90" y2="180" stroke="#7e9bb8" stroke-width="1.65" stroke-dasharray="6 4.5" stroke-linecap="round" />
    <line x1="48" y1="214" x2="90" y2="180" stroke="#7e9bb8" stroke-width="1.65" stroke-dasharray="6 4.5" stroke-linecap="round" />
    <line x1="90" y1="180" x2="202" y2="180" stroke="#7e9bb8" stroke-width="1.65" stroke-dasharray="6 4.5" stroke-linecap="round" />
    <line x1="90" y1="180" x2="160" y2="214" stroke="#75f4c8" stroke-opacity="0.86" stroke-width="1.8" stroke-dasharray="6 4.5" stroke-linecap="round" />

    <!-- 实线：可见顶面、前侧棱与前底棱 -->
    <polygon points="48,68 90,34 202,34 160,68" stroke="#edf4f2" stroke-width="2" stroke-linejoin="round" />
    <polyline points="48,68 48,214 160,214 202,180 202,34" stroke="#edf4f2" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" />
    <line x1="160" y1="68" x2="160" y2="214" stroke="#edf4f2" stroke-width="2" stroke-linecap="round" />

    <!-- 顶点斜体字母 -->
    <g fill="#edf4f2" font-family="${FONT}" font-style="italic" font-size="18">
      <text x="80" y="24">B<tspan dy="4" font-size="12.5" font-style="normal">1</tspan></text>
      <text x="196" y="24">C<tspan dy="4" font-size="12.5" font-style="normal">1</tspan></text>
      <text x="22" y="72">A<tspan dy="4" font-size="12.5" font-style="normal">1</tspan></text>
      <text x="166" y="84">D<tspan dy="4" font-size="12.5" font-style="normal">1</tspan></text>
      <text x="72" y="176">B</text>
      <text x="210" y="186">C</text>
      <text x="26" y="224">A</text>
      <text x="164" y="232">D</text>
    </g>
  </svg>
  <figcaption class="stem-diagram-cap">矢量重绘题图 · 实线可见 / 虚线遮挡（薄荷青虚线示底面对角线 BD）</figcaption>
</figure>`,

  'prism-q6': `
<figure class="stem-diagram" aria-label="正三棱柱 ABC-A₁B₁C₁ 与边 BC 上点 D 示意图">
  <svg class="geo-svg" viewBox="0 0 264 252" width="264" height="252" fill="none" xmlns="http://www.w3.org/2000/svg">
    <polygon points="48,58 144,32 212,58" fill="rgba(117, 244, 200, 0.08)" />

    <!-- 虚线：背面侧棱 CC₁、背面底棱 AC/CB 及内部连线 AD、B₁C、B₁D -->
    <line x1="144" y1="32" x2="144" y2="196" stroke="#7e9bb8" stroke-width="1.65" stroke-dasharray="6 4.5" stroke-linecap="round" />
    <line x1="48" y1="224" x2="144" y2="196" stroke="#7e9bb8" stroke-width="1.65" stroke-dasharray="6 4.5" stroke-linecap="round" />
    <line x1="144" y1="196" x2="212" y2="224" stroke="#7e9bb8" stroke-width="1.65" stroke-dasharray="6 4.5" stroke-linecap="round" />
    <line x1="48" y1="224" x2="167" y2="205" stroke="#75f4c8" stroke-opacity="0.78" stroke-width="1.6" stroke-dasharray="6 4.5" stroke-linecap="round" />
    <line x1="212" y1="58" x2="144" y2="196" stroke="#75f4c8" stroke-opacity="0.78" stroke-width="1.6" stroke-dasharray="6 4.5" stroke-linecap="round" />
    <line x1="212" y1="58" x2="167" y2="205" stroke="#75f4c8" stroke-opacity="0.88" stroke-width="1.65" stroke-dasharray="6 4.5" stroke-linecap="round" />

    <!-- 实线：三棱柱可见框架与前面连线 AB₁ -->
    <polygon points="48,58 144,32 212,58" stroke="#edf4f2" stroke-width="2" stroke-linejoin="round" />
    <polyline points="48,58 48,224 212,224 212,58" stroke="#edf4f2" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" />
    <line x1="48" y1="224" x2="212" y2="58" stroke="#75f4c8" stroke-width="1.9" stroke-linecap="round" />

    <!-- 分点 D 标记 -->
    <circle cx="167" cy="205" r="2.8" fill="#75f4c8" />

    <!-- 顶点斜体字母 -->
    <g fill="#edf4f2" font-family="${FONT}" font-style="italic" font-size="18">
      <text x="138" y="22">C<tspan dy="4" font-size="12.5" font-style="normal">1</tspan></text>
      <text x="20" y="62">A<tspan dy="4" font-size="12.5" font-style="normal">1</tspan></text>
      <text x="220" y="62">B<tspan dy="4" font-size="12.5" font-style="normal">1</tspan></text>
      <text x="125" y="193">C</text>
      <text x="174" y="200">D</text>
      <text x="28" y="232">A</text>
      <text x="220" y="232">B</text>
    </g>
  </svg>
  <figcaption class="stem-diagram-cap">矢量重绘题图 · 实线可见 / 虚线遮挡（D 为 BC 三等分点）</figcaption>
</figure>`,

  'pyr-q2': `
<figure class="stem-diagram" aria-label="三棱台 A′B′C′-ABC 截去三棱锥 A′-ABC 示意图">
  <svg class="geo-svg" viewBox="0 0 296 232" width="296" height="232" fill="none" xmlns="http://www.w3.org/2000/svg">
    <!--
      严格位似构造（位似中心 P(124,-40)，位似比 k = 0.5）：
      下底 A(32,140) B(104,204) C(252,140)
      上底 A′(78,50) B′(114,82) C′(188,50)
      满足 A′B′∥AB、B′C′∥BC、A′C′∥AC 且三侧棱共点 P
    -->
    <polygon points="78,50 188,50 114,82" fill="rgba(117, 244, 200, 0.09)" />
    <polygon points="78,50 104,204 252,140" fill="rgba(56, 189, 248, 0.06)" />

    <!-- 虚线：隐藏底棱 AC 与背面内部截线 A'C -->
    <line x1="32" y1="140" x2="252" y2="140" stroke="#7e9bb8" stroke-width="1.65" stroke-dasharray="6 4.5" stroke-linecap="round" />
    <line x1="78" y1="50" x2="252" y2="140" stroke="#75f4c8" stroke-opacity="0.76" stroke-width="1.75" stroke-dasharray="6 4.5" stroke-linecap="round" />

    <!-- 实线：三棱台可见框架与前截线 A'B -->
    <polyline points="32,140 78,50 188,50 252,140 104,204 32,140" stroke="#edf4f2" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" />
    <polyline points="78,50 114,82 188,50" stroke="#edf4f2" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" />
    <line x1="114" y1="82" x2="104" y2="204" stroke="#edf4f2" stroke-width="2" stroke-linecap="round" />
    <line x1="78" y1="50" x2="104" y2="204" stroke="#75f4c8" stroke-width="2.1" stroke-linecap="round" />

    <g fill="#75f4c8">
      <circle cx="78" cy="50" r="2.5" /><circle cx="188" cy="50" r="2.3" />
      <circle cx="114" cy="82" r="2.3" /><circle cx="32" cy="140" r="2.3" />
      <circle cx="252" cy="140" r="2.3" /><circle cx="104" cy="204" r="2.5" />
    </g>

    <g fill="#edf4f2" font-family="${FONT}" font-style="italic" font-size="18">
      <text x="58" y="48" text-anchor="middle">A&#x2032;</text>
      <text x="206" y="48" text-anchor="middle">C&#x2032;</text>
      <text x="126" y="102" text-anchor="middle">B&#x2032;</text>
      <text x="17" y="145" text-anchor="middle">A</text>
      <text x="268" y="145" text-anchor="middle">C</text>
      <text x="104" y="224" text-anchor="middle">B</text>
    </g>
  </svg>
  <figcaption class="stem-diagram-cap">矢量重绘题图 · 实线可见 / 虚线遮挡（薄荷青示截面 A&#x2032;BC）</figcaption>
</figure>`,

  'pyr-q4': `
<figure class="stem-diagram" aria-label="正三棱锥 O-ABC 示意图">
  <svg class="geo-svg" viewBox="0 0 264 218" width="264" height="218" fill="none" xmlns="http://www.w3.org/2000/svg">
    <polygon points="34,154 226,154 146,196" fill="rgba(117, 244, 200, 0.08)" />

    <!-- 虚线：背面底棱 BA -->
    <line x1="34" y1="154" x2="226" y2="154" stroke="#7e9bb8" stroke-width="1.7" stroke-dasharray="6 4.5" stroke-linecap="round" />

    <!-- 实线：三条侧棱与两条前底棱 -->
    <polygon points="128,30 34,154 146,196 226,154" stroke="#edf4f2" stroke-width="2" stroke-linejoin="round" />
    <line x1="128" y1="30" x2="146" y2="196" stroke="#edf4f2" stroke-width="2" stroke-linecap="round" />

    <g fill="#75f4c8">
      <circle cx="128" cy="30" r="2.6" />
      <circle cx="34" cy="154" r="2.4" />
      <circle cx="146" cy="196" r="2.5" />
      <circle cx="226" cy="154" r="2.4" />
    </g>

    <g fill="#edf4f2" font-family="${FONT}" font-style="italic" font-size="18">
      <text x="128" y="21" text-anchor="middle">O</text>
      <text x="18" y="159" text-anchor="middle">B</text>
      <text x="146" y="214" text-anchor="middle">C</text>
      <text x="242" y="159" text-anchor="middle">A</text>
    </g>
  </svg>
  <figcaption class="stem-diagram-cap">矢量重绘题图 · 实线可见 / 虚线遮挡</figcaption>
</figure>`,

  'pyr-q5': `
<figure class="stem-diagram" aria-label="正方体 ABCD-A′B′C′D′ 与内接三棱锥 A′-BC′D 示意图">
  <svg class="geo-svg" viewBox="0 0 284 240" width="284" height="240" fill="none" xmlns="http://www.w3.org/2000/svg">
    <polygon points="36,78 164,202 222,38" fill="rgba(117, 244, 200, 0.08)" />

    <!-- 虚线：正方体背面三棱 DD'、AD、DC -->
    <line x1="94" y1="38" x2="94" y2="162" stroke="#7e9bb8" stroke-width="1.6" stroke-dasharray="6 4.5" stroke-linecap="round" />
    <line x1="36" y1="202" x2="94" y2="162" stroke="#7e9bb8" stroke-width="1.6" stroke-dasharray="6 4.5" stroke-linecap="round" />
    <line x1="94" y1="162" x2="222" y2="162" stroke="#7e9bb8" stroke-width="1.6" stroke-dasharray="6 4.5" stroke-linecap="round" />

    <!-- 虚线：内接三棱锥背面三条面对角线 A'D、BD、C'D -->
    <line x1="36" y1="78" x2="94" y2="162" stroke="#75f4c8" stroke-opacity="0.78" stroke-width="1.75" stroke-dasharray="6 4.5" stroke-linecap="round" />
    <line x1="164" y1="202" x2="94" y2="162" stroke="#75f4c8" stroke-opacity="0.78" stroke-width="1.75" stroke-dasharray="6 4.5" stroke-linecap="round" />
    <line x1="222" y1="38" x2="94" y2="162" stroke="#75f4c8" stroke-opacity="0.78" stroke-width="1.75" stroke-dasharray="6 4.5" stroke-linecap="round" />

    <!-- 实线：正方体可见棱 -->
    <polygon points="36,78 94,38 222,38 164,78" stroke="#edf4f2" stroke-width="1.9" stroke-linejoin="round" />
    <polyline points="36,78 36,202 164,202 222,162 222,38" stroke="#edf4f2" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" />
    <line x1="164" y1="78" x2="164" y2="202" stroke="#edf4f2" stroke-width="1.9" stroke-linecap="round" />

    <!-- 实线：内接三棱锥可见三条面对角线 A'C'、A'B、BC' -->
    <polygon points="36,78 222,38 164,202" stroke="#75f4c8" stroke-width="2.15" stroke-linejoin="round" />

    <g fill="#75f4c8">
      <circle cx="36" cy="78" r="2.6" /><circle cx="222" cy="38" r="2.6" />
      <circle cx="164" cy="202" r="2.6" /><circle cx="94" cy="162" r="2.4" />
    </g>

    <g fill="#edf4f2" font-family="${FONT}" font-style="italic" font-size="18">
      <text x="84" y="28">D&#x2032;</text>
      <text x="224" y="28">C&#x2032;</text>
      <text x="14" y="83">A&#x2032;</text>
      <text x="150" y="72">B&#x2032;</text>
      <text x="72" y="164">D</text>
      <text x="232" y="167">C</text>
      <text x="20" y="220">A</text>
      <text x="160" y="222">B</text>
    </g>
  </svg>
  <figcaption class="stem-diagram-cap">矢量重绘题图 · 实线可见 / 虚线遮挡（薄荷青示内接三棱锥 A&#x2032;-BC&#x2032;D）</figcaption>
</figure>`
};

export function renderQuestionDiagram(questionId) {
  return DIAGRAMS[questionId] || '';
}
