// Zero-based stage indexes correspond to lesson.model.stages. Written answers use solution only.
export const questions = [
  {
    "id": "prism-q1",
    "title": "棱柱的结构特征",
    "source": "【20·山西太原·太原五中10月月考】",
    "stem": "下列命题正确的是（　）",
    "options": [
      {
        "key": "A",
        "text": "棱柱的侧面都是长方形"
      },
      {
        "key": "B",
        "text": "棱柱的所有面都是四边形"
      },
      {
        "key": "C",
        "text": "棱柱的侧棱不一定相等"
      },
      {
        "key": "D",
        "text": "一个棱柱至少有五个面"
      }
    ],
    "answer": [
      "D"
    ],
    "multiple": false,
    "steps": [
      {
        "title": "审题",
        "body": "这是命题正误判断题，四个选项各说了一条棱柱的结构特征。逐项对照棱柱的定义检验即可，不必计算。",
        "stage": 0,
        "badge": "审题"
      },
      {
        "title": "A 项 · 举反例",
        "body": "斜棱柱的侧面都是平行四边形，但不一定都是长方形。图中侧棱与底边斜交，构成了非矩形的侧面，所以 A 错。",
        "stage": 1,
        "badge": "A ✘"
      },
      {
        "title": "B 项 · 举反例",
        "body": "\"棱柱的所有面都是四边形\"——五棱柱的两个底面是五边形，棱柱的面并不都是四边形，所以 B 错。",
        "stage": 2,
        "badge": "B ✘"
      },
      {
        "title": "C 项 · 对照性质",
        "body": "由定义可得：棱柱的侧棱互相平行且相等（平行四边形侧面的对边相等）。C 说\"不一定相等\"与定义直接矛盾，所以 C 错。",
        "stage": 3,
        "badge": "C ✘"
      },
      {
        "title": "D 项 · 数一数",
        "body": "若底面有 $n$ 条边，就有 $n$ 个侧面。加上两个底面，共有 $n+2$ 个面。由 $n\\ge 3$ 得 $n+2\\ge 5$，三棱柱恰有五个面。故 D 正确。",
        "stage": 4,
        "badge": "D ✓"
      },
      {
        "title": "结论",
        "body": "只有 D 正确。\n要否定关于所有棱柱的说法，只需举出一个不满足该说法的棱柱。",
        "stage": 5,
        "badge": "答案 D"
      }
    ],
    "img": "assets/img/q_prism1.png",
    "type": "single",
    "solution": "D"
  },
  {
    "id": "prism-q2",
    "title": "棱柱的定义",
    "source": "【26·山西太原·省实验3月月考】",
    "stem": "有下列命题，其中错误的命题为（　）\n课堂多选，请选出所有错误的命题。",
    "options": [
      {
        "key": "A",
        "text": "有两个面平行，其余各面都是四边形的几何体叫棱柱"
      },
      {
        "key": "B",
        "text": "有两个面平行，其余各面都是平行四边形的几何体叫棱柱"
      },
      {
        "key": "C",
        "text": "有两个面平行，其余各面都是四边形，并且每相邻两个四边形的公共边都互相平行的几何体叫棱柱"
      },
      {
        "key": "D",
        "text": "直四棱柱是直平行六面体"
      }
    ],
    "answer": [
      "A",
      "B",
      "D"
    ],
    "multiple": true,
    "steps": [
      {
        "stage": 0,
        "title": "明确判断目标",
        "body": "题目要选出错误的命题。先找出一对平行的面，再观察其余各面的形状和相邻侧面的公共边。只要找到一个反例，就能否定一个命题。",
        "badge": "审题"
      },
      {
        "stage": 1,
        "title": "A 项 · 观察四棱台",
        "body": "图中四棱台的两个底面平行，四个侧面都是四边形，满足 A 的条件。但延长侧棱，它们会交于同一点，不满足棱柱的侧棱互相平行这一条件。故 A 错误。",
        "badge": "A ✘"
      },
      {
        "stage": 2,
        "title": "B 项 · 数一数菱形十二面体的面",
        "body": "图中的菱形十二面体有一对相互平行的面，每个面都是菱形，满足 B 的条件。若它是棱柱，任选哪个面作底面都只能得到四边形底面，应有 $2+4=6$ 个面，与实际的 $12$ 个面矛盾。故 B 错误。",
        "badge": "B ✘"
      },
      {
        "stage": 3,
        "title": "C 项 · 核对定义",
        "body": "图中两个底面互相平行，其余各面都是四边形，且相邻侧面的公共边都互相平行。这正是 C 所述的三个条件，符合棱柱的定义。故 C 正确。",
        "badge": "C ✓"
      },
      {
        "stage": 4,
        "title": "D 项 · 检查底面形状",
        "body": "图中直四棱柱的四个侧面都是矩形，底面却是只有一组对边平行的梯形。直平行六面体的底面必须是平行四边形。故 D 错误。",
        "badge": "D ✘"
      },
      {
        "stage": 5,
        "title": "汇总判断",
        "body": "A、B 的条件都不足以判定棱柱，D 对底面形状的推断不成立。题目要求选出错误的命题，故选 A、B、D。",
        "badge": "答案 A、B、D"
      }
    ],
    "img": "assets/img/q_prism2.png",
    "type": "multiple",
    "solution": "A、B、D"
  },
  {
    "id": "prism-q3",
    "title": "平行截面与棱柱",
    "source": "【新东方好题精选】",
    "stem": "如图，三棱柱 $ABC-A_1B_1C_1$ 被平面 $DEE_1D_1$ 截成两个几何体 Ⅰ、Ⅱ，且平面 $DEE_1D_1$ $\\parallel$ 平面 $ABB_1A_1$，则（　）",
    "options": [
      {
        "key": "A",
        "text": "Ⅰ是棱柱，Ⅱ不是棱柱"
      },
      {
        "key": "B",
        "text": "Ⅰ不是棱柱，Ⅱ是棱柱"
      },
      {
        "key": "C",
        "text": "Ⅰ是棱柱，Ⅱ是棱柱"
      },
      {
        "key": "D",
        "text": "Ⅰ不是棱柱，Ⅱ不是棱柱"
      }
    ],
    "answer": [
      "C"
    ],
    "multiple": false,
    "steps": [
      {
        "title": "确定截面的方向",
        "body": "两平行平面与底面相交，得到 $DE\\parallel AB$。同理，分别用原棱柱的另两个侧面去截这两个平行平面，可得 $DD_1\\parallel AA_1$，$EE_1\\parallel BB_1$。",
        "stage": 0,
        "badge": "审题"
      },
      {
        "title": "观察几何体 Ⅰ",
        "body": "$DEC$ 和 $D_1E_1C_1$ 是平行且全等的三角形。三个侧面都是四边形，且 $DD_1\\parallel EE_1\\parallel CC_1$，故 Ⅰ 是三棱柱。",
        "stage": 1,
        "badge": "I 是棱柱"
      },
      {
        "title": "观察几何体 Ⅱ",
        "body": "$ABED$ 和 $A_1B_1E_1D_1$ 是平行且全等的四边形。四个侧面都是四边形，且 $AA_1\\parallel BB_1\\parallel EE_1\\parallel DD_1$，故 Ⅱ 是四棱柱。",
        "stage": 2,
        "badge": "II 是棱柱"
      },
      {
        "title": "核对选项",
        "body": "两部分的底面边数不同，但侧棱方向都与原棱柱相同，两部分都是棱柱。选 C。",
        "stage": 3,
        "badge": "答案 C"
      }
    ],
    "img": "assets/img/q_prism3.png",
    "type": "single",
    "solution": "C"
  },
  {
    "id": "prism-q4",
    "title": "菱形底面棱柱的侧面积",
    "source": "【新东方好题精选】",
    "stem": "若底面是菱形的棱柱其侧棱垂直于底面，且侧棱长为 $5$，它的对角线的长分别是 $9$ 和 $15$，则这个棱柱的侧面积是（　）",
    "options": [
      {
        "key": "A",
        "text": "$130$"
      },
      {
        "key": "B",
        "text": "$140$"
      },
      {
        "key": "C",
        "text": "$150$"
      },
      {
        "key": "D",
        "text": "$160$"
      }
    ],
    "answer": [
      "D"
    ],
    "multiple": false,
    "steps": [
      {
        "title": "辨认体对角线",
        "body": "记两条体对角线的长为 $AC_1=9$、$BD_1=15$。它们在底面上的正投影分别是 $AC$、$BD$。",
        "stage": 0,
        "badge": "已知"
      },
      {
        "title": "确定高",
        "body": "侧棱垂直于底面，所以 $h=AA_1=5$。设菱形的边长为 $a$，则四个矩形侧面的总面积为 $4ah$。",
        "stage": 1,
        "badge": "体对角线 9 与 15"
      },
      {
        "title": "求底面对角线",
        "body": "在直角三角形 $ACC_1$、$BDD_1$ 中，$CC_1=DD_1=5$。由勾股定理得$$AC^2=9^2-5^2=56,$$即 $AC=2\\sqrt{14}$。同理，$$BD^2=15^2-5^2=200,$$即 $BD=10\\sqrt{2}$。",
        "stage": 2,
        "badge": "$AC^2=56,\\;BD^2=200$"
      },
      {
        "title": "求菱形的边长",
        "body": "菱形的两条对角线互相垂直平分。取两条半对角线为直角边，可得$$a^2=\\frac{AC^2+BD^2}{4}=64$$故 $a=8$。",
        "stage": 3,
        "badge": "$a=8$"
      },
      {
        "title": "求侧面积",
        "body": "底面周长为 $4a=32$。$$S_{\\text{侧}}=4ah=32\\times5=160$$故选 D。",
        "stage": 4,
        "badge": "$S_{\\text{侧}}=160$"
      },
      {
        "title": "检查投影",
        "body": "用底面对角线和高还原体对角线。$\\sqrt{56+25}=9$，$\\sqrt{200+25}=15$，与题设一致。",
        "stage": 5,
        "badge": "$S_{\\text{侧}}=160$"
      }
    ],
    "img": "assets/img/q_prism6.png",
    "type": "single",
    "solution": "D（$160$）"
  },
  {
    "id": "prism-q5",
    "title": "正四棱柱的体积",
    "source": "【26·山西晋中·期中考试】",
    "stem": "如图，在正四棱柱 $ABCD-A_1B_1C_1D_1$ 中，$BD=4\\sqrt{2}$，$DB_1=9$，则该正四棱柱的体积为＿＿＿。",
    "options": [],
    "answer": [],
    "multiple": false,
    "steps": [
      {
        "title": "确定所需的量",
        "body": "由 $V=S_{\\text{底}}h$，先从底面对角线求正方形面积，再利用体对角线求高。",
        "stage": 0,
        "badge": "已知"
      },
      {
        "title": "求正方形面积",
        "body": "设正方形的边长为 $a$，由 $a\\sqrt{2}=BD=4\\sqrt{2}$ 得 $a=4$。故 $S_{\\text{底}}=4^2=16$。",
        "stage": 1,
        "badge": "$a=4$"
      },
      {
        "title": "求棱柱的高",
        "body": "因为 $BB_1\\perp BD$，在直角三角形 $DBB_1$ 中，$$h^2=DB_1^2-BD^2=81-32=49$$所以 $h=BB_1=7$。",
        "stage": 2,
        "badge": "$h=7$"
      },
      {
        "title": "求体积",
        "body": "$$V=S_{\\text{底}}h=16\\times7=112$$",
        "stage": 3,
        "badge": "$V=112$"
      },
      {
        "title": "检查所用的高",
        "body": "$DB_1$ 是斜边。垂直于底面的侧棱 $BB_1$ 才是正四棱柱的高，且 $7<9$。",
        "stage": 4,
        "badge": "$V=112$"
      }
    ],
    "img": "assets/img/q_prism4.png",
    "type": "written",
    "solution": "$112$"
  },
  {
    "id": "prism-q6",
    "title": "正三棱柱的体积与表面积",
    "source": "【23·山西太原·师苑中学3月月考】",
    "stem": "已知正三棱柱 $ABC-A_1B_1C_1$ 的底面边长为 $\\sqrt{3}$，侧棱长为 $2$，$D$ 在边 $BC$ 上，$BD=2DC$。求该三棱柱的体积与表面积。",
    "options": [],
    "answer": [],
    "multiple": false,
    "steps": [
      {
        "title": "整理已知",
        "body": "底面为边长 $a=\\sqrt{3}$ 的正三角形，侧棱垂直于底面，故高 $h=2$。",
        "stage": 0,
        "badge": "已知"
      },
      {
        "title": "求底面积",
        "body": "用正三角形面积公式得$$S_{\\text{底}}=\\frac{\\sqrt{3}}{4}a^2=\\frac{3\\sqrt{3}}{4}$$",
        "stage": 1,
        "badge": "$S_{\\text{底}}=\\frac{3\\sqrt{3}}{4}$"
      },
      {
        "title": "求体积",
        "body": "$$V=\\frac{3\\sqrt{3}}{4}\\times2=\\frac{3\\sqrt{3}}{2}$$",
        "stage": 2,
        "badge": "$V=\\frac{3\\sqrt{3}}{2}$"
      },
      {
        "title": "求侧面积",
        "body": "三个侧面都是全等的矩形。$$S_{\\text{侧}}=3ah=6\\sqrt{3}$$",
        "stage": 3,
        "badge": "$S_{\\text{侧}}=6\\sqrt{3}$"
      },
      {
        "title": "求表面积",
        "body": "加上两个全等的底面。$$S_{\\text{表}}=6\\sqrt{3}+2\\times\\frac{3\\sqrt{3}}{4}=\\frac{15\\sqrt{3}}{2}$$",
        "stage": 4,
        "badge": "$S_{\\text{表}}=\\frac{15\\sqrt{3}}{2}$"
      },
      {
        "title": "检查条件",
        "body": "点 $D$ 在 $BC$ 上的位置不影响底面积、底面周长和高，故本题无需使用 $BD=2DC$。",
        "stage": 5,
        "badge": "注意"
      }
    ],
    "img": "assets/img/q_prism5.png",
    "type": "written",
    "solution": "$V=\\dfrac{3\\sqrt{3}}{2}$，$S_{\\text{表}}=\\dfrac{15\\sqrt{3}}{2}$"
  },
  {
    "id": "pyr-q1",
    "title": "关于棱锥的说法（多选）",
    "source": "【新东方好题精选】",
    "stem": "（多选）下列说法中，正确的是（　）",
    "options": [
      {
        "key": "A",
        "text": "棱锥的各个侧面都是三角形"
      },
      {
        "key": "B",
        "text": "有一个面是多边形，其余各面都是三角形，由这些面围成的几何体是棱锥"
      },
      {
        "key": "C",
        "text": "四面体的任何一个面都可以作为棱锥的底面"
      },
      {
        "key": "D",
        "text": "棱锥的各侧棱长相等"
      }
    ],
    "answer": [
      "A",
      "C"
    ],
    "multiple": true,
    "steps": [
      {
        "title": "审题",
        "body": "先写出棱锥的定义：有一个面是多边形，其余各面都是有公共顶点的三角形，由这些面围成的多面体叫做棱锥。\n逐项检查：条件有没有说全？结论是不是从定义直接推出来的？",
        "stage": 0,
        "badge": "审题"
      },
      {
        "title": "A 项",
        "body": "棱锥的各个侧面都是三角形。图中的正四面体有四个三角形面，选定一个底面后，其余三个才是侧面。所以 A 正确。",
        "stage": 1,
        "badge": "A ✓"
      },
      {
        "title": "B 项 · 举反例",
        "body": "正八面体有 8 个三角形面，每个顶点只属于 4 个面。无论选哪个面作底面，其余 7 个三角形都没有共同顶点，所以它不是棱锥。B 错。",
        "stage": 2,
        "badge": "B ✘"
      },
      {
        "title": "C 项",
        "body": "任选四面体的一个面作底面，其余三个三角形都以不在该面内的第四个顶点为公共顶点，仍满足棱锥定义。故 C 正确。",
        "stage": 3,
        "badge": "C ✓"
      },
      {
        "title": "D 项 · 举反例",
        "body": "棱锥的侧棱可以不等长，正棱锥的侧棱一定相等。\n反例：图中是一个顶点偏离底面中心的棱锥，四条侧棱长度互不相等。D 错。",
        "stage": 4,
        "badge": "D ✘"
      },
      {
        "title": "结论",
        "body": "正确的说法是 A、C。\n方法小结：概念题先写定义，再逐项\"对号入座\"，遇到\"都是……的\"这类全称命题优先举反例。",
        "stage": 5,
        "badge": "答案 A、C"
      }
    ],
    "img": "assets/img/q_pyr2.png",
    "type": "multiple",
    "solution": "A、C"
  },
  {
    "id": "pyr-q2",
    "title": "三棱台的切割",
    "source": "【25·山西太原·山大附中期中考试】",
    "stem": "如图所示，在三棱台 $A'B'C'-ABC$ 中，截去三棱锥 $A'-ABC$，则剩余部分是（　）",
    "options": [
      {
        "key": "A",
        "text": "三棱锥"
      },
      {
        "key": "B",
        "text": "四棱锥"
      },
      {
        "key": "C",
        "text": "三棱柱"
      },
      {
        "key": "D",
        "text": "组合体"
      }
    ],
    "answer": [
      "B"
    ],
    "multiple": false,
    "steps": [
      {
        "stage": 0,
        "title": "辨认上下底面",
        "body": "找到上底面 $A'B'C'$ 和下底面 $ABC$。沿三条侧棱向上看，$A$、$B$、$C$ 分别与 $A'$、$B'$、$C'$ 对应。",
        "badge": "审题"
      },
      {
        "stage": 1,
        "title": "确定切面",
        "body": "截去的三棱锥以整个下底面 $ABC$ 为底，以 $A'$ 为顶点。连接 $A'B$、$A'C$，它们和 $BC$ 围成的三角形 $A'BC$ 就是切面。",
        "badge": "截去 A′−ABC"
      },
      {
        "stage": 2,
        "title": "找出保留的面",
        "body": "截去含点 $A$ 的部分后，原侧面 $BCC'B'$ 完整保留。把这个四边形看作底面，剩下的五个顶点中，只有 $A'$ 在底面之外。",
        "badge": "剩余部分是四棱锥"
      },
      {
        "stage": 3,
        "title": "检查各侧面的公共顶点",
        "body": "沿底面的四条边依次找到 $\\triangle A'BC$、$\\triangle A'CC'$、$\\triangle A'C'B'$ 和 $\\triangle A'B'B$。它们都以 $A'$ 为顶点，其中 $\\triangle A'C'B'$ 是原三棱台的上底面。",
        "badge": "答案 B（四棱锥）"
      },
      {
        "stage": 4,
        "title": "按底面边数判定",
        "body": "四个三角形共顶点 $A'$，底面 $BCC'B'$ 有四条边，所以剩余部分是四棱锥 $A'-BCC'B'$，选 B。",
        "badge": "答案 B（四棱锥）"
      }
    ],
    "img": "assets/img/q_pyr1.png",
    "type": "single",
    "solution": "B（四棱锥）"
  },
  {
    "id": "pyr-q3",
    "title": "正三棱锥的表面积",
    "source": "【25·山西阳泉·阳泉一中期中考试】",
    "stem": "若正三棱锥的所有棱长均为 $a$，则该三棱锥的表面积为（　）",
    "options": [
      {
        "key": "A",
        "text": "$3\\sqrt{3}a^2$"
      },
      {
        "key": "B",
        "text": "$2\\sqrt{3}a^2$"
      },
      {
        "key": "C",
        "text": "$\\sqrt{3}a^2$"
      },
      {
        "key": "D",
        "text": "$4a^2$"
      }
    ],
    "answer": [
      "C"
    ],
    "multiple": false,
    "steps": [
      {
        "title": "明确条件",
        "body": "三条底边和三条侧棱的长度都为 $a$。",
        "stage": 0,
        "badge": "已知"
      },
      {
        "title": "辨认各面",
        "body": "每个面的三条边都相等，所以四个面都是全等的正三角形，这个三棱锥是正四面体。",
        "stage": 1,
        "badge": "已知"
      },
      {
        "title": "求一个面的面积",
        "body": "正三角形的高为 $\\frac{\\sqrt{3}}{2}a$。$$S_1=\\frac12 a\\cdot\\frac{\\sqrt{3}}{2}a=\\frac{\\sqrt{3}}4 a^2$$",
        "stage": 2,
        "badge": "$S_1=\\frac{\\sqrt{3}}{4}a^2$"
      },
      {
        "title": "累加四个面",
        "body": "$$S_{\\text{表}}=4S_1=\\sqrt{3}a^2$$",
        "stage": 3,
        "badge": "$S_{\\text{表}}=\\sqrt{3}a^2$"
      },
      {
        "title": "核对选项",
        "body": "故选 C。这里能将一个面的面积乘以四，是因为题目给出所有棱等长。一般的正三棱锥只保证三个侧面全等。",
        "stage": 4,
        "badge": "$S_{\\text{表}}=\\sqrt{3}a^2$"
      }
    ],
    "img": "assets/img/q_pyr3.png",
    "type": "single",
    "solution": "C（$\\sqrt{3}a^2$）"
  },
  {
    "id": "pyr-q4",
    "title": "正三棱锥的表面积和体积",
    "source": "【新东方好题精选】",
    "stem": "如图，正三棱锥 $O-ABC$ 的底面边长为 $2$，高为 $1$，求该三棱锥的表面积和体积。",
    "options": [],
    "answer": [],
    "multiple": false,
    "steps": [
      {
        "title": "区分高和斜高",
        "body": "设底面中心为 $P$，则 $OP$ 垂直于底面 $ABC$，且 $OP=1$。求体积用 $OP$，求侧面积还需要侧面三角形底边上的高。",
        "stage": 0,
        "badge": "已知"
      },
      {
        "title": "求底面积",
        "body": "底面是边长为 $2$ 的正三角形。$$S_{\\text{底}}=\\frac{\\sqrt{3}}{4}\\times2^2=\\sqrt{3}$$",
        "stage": 1,
        "badge": "$S_{\\text{底}}=\\sqrt{3}$"
      },
      {
        "title": "求底面外接圆半径",
        "body": "底面正三角形的中线长为 $\\sqrt{3}$，中心到顶点的距离为中线长的三分之二。$$R=PA=\\frac23\\sqrt{3}=\\frac2{\\sqrt{3}}$$",
        "stage": 2,
        "badge": "$R=\\frac{2}{\\sqrt{3}}$"
      },
      {
        "title": "求侧棱长",
        "body": "在直角三角形 $OPA$ 中，$OP\\perp PA$，故$$OA=\\sqrt{1+\\frac43}=\\sqrt{\\frac73}$$",
        "stage": 3,
        "badge": "$\\ell=\\sqrt{\\frac{7}{3}}$"
      },
      {
        "title": "求斜高",
        "body": "取 $AB$ 的中点 $M$。由 $OA=OB$ 得 $OM\\perp AB$，且 $AM=1$。$$OM=\\sqrt{\\frac73-1}=\\frac2{\\sqrt{3}}$$",
        "stage": 4,
        "badge": "斜高为 $\\frac{2}{\\sqrt{3}}$"
      },
      {
        "title": "求侧面积",
        "body": "三个侧面全等。$$S_{\\text{侧}}=3\\times\\frac12\\times2\\times\\frac2{\\sqrt{3}}=2\\sqrt{3}$$",
        "stage": 5,
        "badge": "$S_{\\text{侧}}=2\\sqrt{3}$"
      },
      {
        "title": "求表面积",
        "body": "侧面积加上一个底面的面积。$$S_{\\text{表}}=2\\sqrt{3}+\\sqrt{3}=3\\sqrt{3}$$",
        "stage": 6,
        "badge": "$S_{\\text{表}}=3\\sqrt{3}$"
      },
      {
        "title": "求体积",
        "body": "取 $OP$ 为高。$$V=\\frac13 S_{\\text{底}}\\cdot OP=\\frac{\\sqrt{3}}3$$",
        "stage": 7,
        "badge": "$V=\\frac{\\sqrt{3}}{3}$"
      }
    ],
    "img": "assets/img/q_pyr4.png",
    "type": "written",
    "solution": "$S_{\\text{表}}=3\\sqrt{3}$，$V=\\dfrac{\\sqrt{3}}3$"
  },
  {
    "id": "pyr-q5",
    "title": "正方体中的三棱锥",
    "source": "【新东方好题精选】",
    "stem": "如图，正方体 $ABCD-A'B'C'D'$ 的棱长为 $a$，连接 $A'C'$，$A'D$，$A'B$，$BD$，$BC'$，$C'D$，得到一个三棱锥。求：\n（1）三棱锥 $A'-BC'D$ 的表面积与正方体表面积的比值；\n（2）三棱锥 $A'-BC'D$ 的体积。",
    "options": [],
    "answer": [],
    "multiple": false,
    "steps": [
      {
        "title": "辨认六条棱",
        "body": "找到 $A'$、$B$、$C'$、$D$ 四个顶点，逐条检查连接它们的六条线段分别位于正方体的哪个面上。",
        "stage": 0,
        "badge": "已知"
      },
      {
        "title": "求棱长",
        "body": "$A'C'$ 与 $BD$ 分别在上、下底面，其余四条线段分别在四个侧面。它们都是面对角线，长度均为 $\\sqrt{a^2+a^2}=a\\sqrt{2}$。",
        "stage": 1,
        "badge": "六条棱长均为 $a\\sqrt{2}$"
      },
      {
        "title": "确定形状",
        "body": "三棱锥 $A'-BC'D$ 的六条棱等长，是正四面体，四个面是全等的正三角形。",
        "stage": 2,
        "badge": "正四面体"
      },
      {
        "title": "（1）求表面积之比",
        "body": "每个三角形的面积为 $\\frac{\\sqrt{3}}4(a\\sqrt{2})^2=\\frac{\\sqrt{3}}2a^2$。正方体表面积为 $6a^2$，所求比值为$$\\frac{2\\sqrt{3}a^2}{6a^2}=\\frac{\\sqrt{3}}3$$",
        "stage": 3,
        "badge": "比值为 $\\frac{\\sqrt{3}}{3}$"
      },
      {
        "title": "（2）求体积",
        "body": "正方体在 $A$、$C$、$B'$、$D'$ 处各切去一个三棱锥，每个三棱锥的底面是面积为 $\\frac{a^2}2$ 的直角三角形，高为 $a$。余下部分的体积为$$V=a^3-4\\cdot\\frac{a^3}{6}=\\frac{a^3}{3}$$",
        "stage": 4,
        "badge": "$V=\\frac{a^3}{3}$"
      },
      {
        "title": "用底面积和高复核",
        "body": "以 $BC'D$ 为底，底面外接圆半径为 $a\\sqrt{2/3}$，故高为 $\\sqrt{2a^2-2a^2/3}=2a/\\sqrt{3}$。$$V=\\frac13\\cdot\\frac{\\sqrt{3}}2a^2\\cdot\\frac{2a}{\\sqrt{3}}=\\frac{a^3}3$$",
        "stage": 5,
        "badge": "$V=\\frac{a^3}{3}$"
      }
    ],
    "img": "assets/img/q_pyr5.png",
    "type": "written",
    "solution": "（1）$\\dfrac{\\sqrt{3}}3$　（2）$V=\\dfrac{a^3}3$"
  },
  {
    "id": "fru-q1",
    "title": "下面有关棱台说法中，正确的是",
    "source": "【新东方好题精选】",
    "stem": "下面有关棱台说法中，正确的是（　）",
    "options": [
      {
        "key": "A",
        "text": "上下两个底面平行且是相似四边形的几何体是四棱台"
      },
      {
        "key": "B",
        "text": "棱台的所有侧面都是梯形"
      },
      {
        "key": "C",
        "text": "棱台的侧棱长必相等"
      },
      {
        "key": "D",
        "text": "棱台的上下底面可能不是相似图形"
      }
    ],
    "answer": [
      "B"
    ],
    "multiple": false,
    "steps": [
      {
        "title": "审题",
        "body": "先写出棱台的三个条件：① 上、下底面平行且相似；② 其余各面都是梯形；③ 各侧棱的延长线交于一点。\n逐项检查。",
        "stage": 0,
        "badge": "审题"
      },
      {
        "title": "A 项 · 举反例",
        "body": "下底矩形为 $2.1\\times1.4$，上底矩形为 $0.7\\times1.05$，旋转 $90^\\circ$ 后相似。两底面平行，四个侧面都是梯形。但沿两组平行边的缩放比分别为 $\\frac13$ 和 $\\frac34$，无法由同一锥顶作位似得到，故 A 错误。",
        "stage": 1,
        "badge": "A ✘"
      },
      {
        "title": "B 项",
        "body": "棱台是\"用平行于棱锥底面的平面去截棱锥\"得到的：底面与截面之间的每个侧面都是梯形（两侧腰延长后交于棱锥顶点，底边平行且不等长）。B 正确。",
        "stage": 2,
        "badge": "B ✓"
      },
      {
        "title": "C 项 · 举反例",
        "body": "图示斜棱台的上底偏移，侧棱不全相等。正棱台的侧棱一定相等。",
        "stage": 3,
        "badge": "C ✘"
      },
      {
        "title": "D 项 · 举反例",
        "body": "截面平行于原棱锥的底面，以锥顶为中心作位似即可把下底面变为上底面，所以两底必相似。D 错。",
        "stage": 4,
        "badge": "D ✘"
      },
      {
        "title": "结论",
        "body": "正确的是 B。\n方法小结：判定棱台要\"三条件齐全\"，缺一不可；错选项往往就是漏掉某个条件的说法。",
        "stage": 5,
        "badge": "答案 B"
      }
    ],
    "img": "assets/img/q_fru1.png",
    "type": "single",
    "solution": "B"
  },
  {
    "id": "fru-q2",
    "title": "下列选项中，不正确的是",
    "source": "【25·山西大同·期中考试】",
    "stem": "下列选项中，不正确的是（　）\n课堂多选，请选出所有不正确的选项。",
    "options": [
      {
        "key": "A",
        "text": "用一个平面去截棱锥，棱锥底面和截面之间的部分是棱台"
      },
      {
        "key": "B",
        "text": "有两个面平行且相似，其余各面都是梯形的多面体是棱台"
      },
      {
        "key": "C",
        "text": "有两个面互相平行，其余四个面都是等腰梯形的六面体是棱台"
      },
      {
        "key": "D",
        "text": "棱台的侧棱延长后必交于一点"
      }
    ],
    "answer": [
      "A",
      "B",
      "C"
    ],
    "multiple": true,
    "steps": [
      {
        "title": "审题",
        "body": "逐项核对截面与底面是否平行、侧面是否为梯形、侧棱延长后是否共点。题目要求找出不正确的选项。",
        "stage": 0,
        "badge": "审题"
      },
      {
        "title": "A 项 · 缺少平行条件",
        "body": "题干没有要求截面平行于底面。斜截时两底不平行，不能形成棱台。",
        "stage": 1,
        "badge": "A ✘"
      },
      {
        "title": "B 项 · 举反例",
        "body": "下底矩形为 $2.1\\times1.4$，上底矩形为 $0.7\\times1.05$，旋转 $90^\\circ$ 后相似。两底面平行，四个侧面都是梯形。但沿两组平行边的缩放比分别为 $\\frac13$ 和 $\\frac34$，无法由同一锥顶作位似得到，故 B 错误。",
        "stage": 2,
        "badge": "B ✘"
      },
      {
        "title": "C 项 · 举反例",
        "body": "沿用 B 的反例。两矩形中心竖直对齐，四条侧棱等长，四个侧面都是等腰梯形，但侧棱延长不共点。",
        "stage": 3,
        "badge": "C ✘"
      },
      {
        "title": "D 项",
        "body": "棱台由棱锥截得，各侧棱都在棱锥的侧棱上，延长后必交于棱锥的顶点。D 正确。",
        "stage": 4,
        "badge": "D ✓"
      },
      {
        "title": "结论",
        "body": "按题面文字，不正确的是 A、B、C。",
        "stage": 5,
        "badge": "答案 A、B、C"
      }
    ],
    "img": "assets/img/q_fru2.png",
    "type": "multiple",
    "solution": "A、B、C"
  },
  {
    "id": "fru-q3",
    "title": "正四棱台的体积与表面积",
    "source": "【25·山西运城·运城中学高三期中考】",
    "stem": "已知正四棱台的高为 $4$，上下底面边长分别为 $2$ 和 $8$。\n（1）求正四棱台的体积。\n（2）求正四棱台的表面积。",
    "options": [],
    "answer": [],
    "multiple": false,
    "steps": [
      {
        "title": "整理已知",
        "body": "两底面都是正方形，棱台的高为 $h=4$。求体积需要两个底面的面积和高，求侧面积还需等腰梯形的高。",
        "stage": 0,
        "badge": "已知"
      },
      {
        "title": "求两底面积",
        "body": "$$S_{\\text{上}}=2^2=4,\\quad S_{\\text{下}}=8^2=64$$",
        "stage": 1,
        "badge": "$S_{\\text{上}}=4,\\;S_{\\text{下}}=64$"
      },
      {
        "title": "求斜高",
        "body": "连接上、下底面对应边的中点，得到侧面梯形的高。它在下底面上的投影长为 $(8-2)/2=3$，故斜高为$$\\sqrt{4^2+3^2}=5$$",
        "stage": 2,
        "badge": "斜高为 $5$"
      },
      {
        "title": "求侧面积",
        "body": "四个侧面都是全等的等腰梯形。$$S_{\\text{侧}}=4\\times\\frac{2+8}{2}\\times5=100$$",
        "stage": 3,
        "badge": "$S_{\\text{侧}}=100$"
      },
      {
        "title": "（1）求体积",
        "body": "两底面积的乘积开平方为 $\\sqrt{4\\times64}=16$。$$V=\\frac43(4+16+64)=112$$",
        "stage": 4,
        "badge": "$V=112$"
      },
      {
        "title": "（2）求表面积",
        "body": "将侧面积与两底面积相加。$$S_{\\text{表}}=100+4+64=168$$",
        "stage": 5,
        "badge": "$S_{\\text{表}}=168$"
      }
    ],
    "img": "assets/img/q_fru4.png",
    "type": "written",
    "solution": "（1）$V=112$　（2）$S_{\\text{表}}=168$"
  },
  {
    "id": "fru-q4",
    "title": "正四棱台的体积",
    "source": "【26·山西太原·部分学校7月期末考】",
    "stem": "正四棱台的上、下底面的边长分别为 $2$，$4$，侧棱长为 $2$，则其体积为（　）\n（棱台的体积公式：$$V=\\frac{1}{3}h\\left(S'+\\sqrt{S'S}+S\\right)$$其中 $S'$，$S$ 分别为棱台的上、下底面面积，$h$ 为棱台的高。）",
    "options": [
      {
        "key": "A",
        "text": "$\\dfrac{28\\sqrt{2}}{3}$"
      },
      {
        "key": "B",
        "text": "$28\\sqrt{2}$"
      },
      {
        "key": "C",
        "text": "$\\dfrac{56}{3}$"
      },
      {
        "key": "D",
        "text": "$20+12\\sqrt{3}$"
      }
    ],
    "answer": [
      "A"
    ],
    "multiple": false,
    "steps": [
      {
        "stage": 0,
        "title": "找出待求的量",
        "body": "两底面都是正方形，可由边长直接求面积。已知的 $AA_1=2$ 是侧棱长，体积公式中的 $h$ 是两底面间的垂直距离。",
        "badge": "已知"
      },
      {
        "stage": 1,
        "title": "求侧棱的水平投影",
        "body": "设上底顶点 $A_1$ 在下底面上的正投影为 $H$。两底面中心上下对齐，$A$ 和 $H$ 位于从下底中心出发的同一条射线上，故 $AH$ 等于两底面对角线长度之差的一半。$$AH=\\frac{4\\sqrt{2}-2\\sqrt{2}}{2}=\\sqrt{2}$$",
        "badge": "投影长为 $\\sqrt{2}$"
      },
      {
        "stage": 2,
        "title": "用勾股定理求高",
        "body": "由 $A_1H\\perp AH$，在直角三角形 $AHA_1$ 中，斜边是 $AA_1$。$h=A_1H=\\sqrt{AA_1^2-AH^2}$，代入得$$h=\\sqrt{2^2-(\\sqrt{2})^2}=\\sqrt{2}$$",
        "badge": "$h=\\sqrt{2}$"
      },
      {
        "stage": 3,
        "title": "求两底面的面积",
        "body": "分别将上、下底面的边长平方。$$S'=2^2=4,\\qquad S=4^2=16$$",
        "badge": "$S'=4,\\;S=16$"
      },
      {
        "stage": 4,
        "title": "计算根式",
        "body": "先将两个底面积相乘，再开平方。$$\\sqrt{S'S}=\\sqrt{4\\times16}=\\sqrt{64}=8$$",
        "badge": "$\\sqrt{S'S}=8$"
      },
      {
        "stage": 5,
        "title": "代入体积公式",
        "body": "将 $h$、$S'$、$\\sqrt{S'S}$ 和 $S$ 的值代入，得$$V=\\frac{\\sqrt{2}}{3}(4+8+16)=\\frac{28\\sqrt{2}}{3}$$故选 A。",
        "badge": "$V=\\frac{28\\sqrt{2}}{3}$"
      }
    ],
    "img": "assets/img/q_fru3.png",
    "type": "single",
    "solution": "A（$\\dfrac{28\\sqrt{2}}3$）"
  },
  {
    "id": "fru-q5",
    "title": "菱形底面棱台的体积",
    "source": "题图标注【26年全国新高考II卷】",
    "stem": "棱台上下底面均为有一个内角是 $60^\\circ$ 的菱形，且上下底面边长分别为 $2$ 和 $3$，该棱台的高为 $\\sqrt{3}$，该棱台体积为（　）。",
    "options": [
      {
        "key": "A",
        "text": "$\\dfrac{19}{12}$"
      },
      {
        "key": "B",
        "text": "$\\dfrac{19}{6}$"
      },
      {
        "key": "C",
        "text": "$\\dfrac{19}{4}$"
      },
      {
        "key": "D",
        "text": "$\\dfrac{19}{2}$"
      }
    ],
    "answer": [
      "D"
    ],
    "multiple": false,
    "steps": [
      {
        "title": "明确计算顺序",
        "body": "设上、下底面积分别为 $S_1$、$S_2$，高 $h=\\sqrt{3}$。$$V=\\frac h3(S_1+\\sqrt{S_1S_2}+S_2)$$",
        "stage": 0,
        "badge": "已知"
      },
      {
        "title": "求菱形面积",
        "body": "边长为 $a$ 的菱形，对应边上的高为 $a\\sin60^\\circ$。$$S_1=2^2\\sin60^\\circ=2\\sqrt{3}$$同理，$$S_2=3^2\\sin60^\\circ=\\frac{9\\sqrt{3}}2$$",
        "stage": 1,
        "badge": "$S_1=2\\sqrt{3},\\;S_2=\\frac{9\\sqrt{3}}{2}$"
      },
      {
        "title": "计算根式",
        "body": "先算出 $S_1S_2=2\\sqrt{3}\\times\\frac{9\\sqrt{3}}2=27$，则$$\\sqrt{S_1S_2}=\\sqrt{27}=3\\sqrt{3}$$",
        "stage": 2,
        "badge": "$\\sqrt{S_1S_2}=3\\sqrt{3}$"
      },
      {
        "title": "代入公式",
        "body": "括号中三项都含有因数 $\\sqrt{3}$，提取后得$$V=\\frac{\\sqrt{3}}3\\cdot\\sqrt{3}\\left(2+3+\\frac92\\right)=\\frac{19}2$$",
        "stage": 3,
        "badge": "$V=\\frac{19}{2}$"
      },
      {
        "title": "核对选项",
        "body": "故选 D。面积比为 $4:9$，与两底边长比 $2:3$ 的平方一致。",
        "stage": 4,
        "badge": "$V=\\frac{19}{2}$"
      }
    ],
    "img": "assets/img/q_fru5.png",
    "type": "single",
    "solution": "D（$\\dfrac{19}{2}$）"
  },
  {
    "id": "app-q1",
    "title": "下列说法正确的是",
    "source": "【24·山西太原·省实验10月月考】",
    "stem": "下列说法正确的是（　）",
    "options": [
      {
        "key": "A",
        "text": "有一个面是多边形，其余各面都是三角形，由这些面围成的几何体是棱锥"
      },
      {
        "key": "B",
        "text": "有两个面平行且相似，其余各面都是梯形的多面体是棱台"
      },
      {
        "key": "C",
        "text": "如果一个棱锥的各个侧面都是等边三角形，那么这个棱锥可能为六棱锥"
      },
      {
        "key": "D",
        "text": "有两个相邻侧面是矩形的棱柱是直棱柱"
      }
    ],
    "answer": [
      "D"
    ],
    "multiple": false,
    "steps": [
      {
        "title": "审题",
        "body": "这是一道跨章节的概念判断题：A 考棱锥定义、B 考棱台定义、C 考棱锥的顶角、D 考直棱柱的判定。\n四问四法：各写各的判据。",
        "stage": 0,
        "badge": "审题"
      },
      {
        "title": "A 项 · 举反例",
        "body": "正八面体有 8 个三角形面，每个顶点只属于 4 个面。无论选哪个面作底面，其余 7 个三角形都没有共同顶点，所以它不是棱锥。A 错。",
        "stage": 1,
        "badge": "A ✘"
      },
      {
        "title": "B 项 · 举反例",
        "body": "下底矩形为 $2.1\\times1.4$，上底矩形为 $0.7\\times1.05$，旋转 $90^\\circ$ 后相似。两底面平行，四个侧面都是梯形。但沿两组平行边的缩放比分别为 $\\frac13$ 和 $\\frac34$，无法由同一锥顶作位似得到，故 B 错误。",
        "stage": 2,
        "badge": "B ✘"
      },
      {
        "title": "C 项 · 算一算顶角",
        "body": "若六个侧面都是等边三角形，每个侧面在锥顶的角都是 $60^\\circ$。六个面角之和为 $6\\times60^\\circ=360^\\circ$，而凸棱锥顶点处的面角之和必须小于 $360^\\circ$。故 C 错误。",
        "stage": 3,
        "badge": "C ✘"
      },
      {
        "title": "D 项 · 推理",
        "body": "两个相邻的矩形侧面的公共侧棱同时垂直于底面上两条相交的底边，故该侧棱垂直于底面。其余侧棱都与它平行，所以这是直棱柱。D 正确。",
        "stage": 4,
        "badge": "D ✓"
      },
      {
        "title": "结论",
        "body": "正确的是 D。\n方法小结：跨章节综合判断题，要把每个选项还原到它所属的知识版块，再用该版块的判据处理，最后逐项打勾打叉。",
        "stage": 5,
        "badge": "答案 D"
      }
    ],
    "img": "assets/img/q_mix1.png",
    "type": "single",
    "solution": "D"
  },
  {
    "id": "app-q2",
    "title": "正四面体与正棱锥",
    "source": "【新东方好题精选】",
    "stem": "下列说法正确的是（　）\n课堂多选，请选出所有正确的说法。",
    "options": [
      {
        "key": "A",
        "text": "长方体不一定是正四棱柱"
      },
      {
        "key": "B",
        "text": "存在四个面都是直角三角形的三棱锥"
      },
      {
        "key": "C",
        "text": "底面是正多边形的棱锥，是正棱锥"
      },
      {
        "key": "D",
        "text": "正四面体一定是正三棱锥"
      }
    ],
    "answer": [
      "A",
      "B",
      "D"
    ],
    "multiple": true,
    "steps": [
      {
        "title": "审题",
        "body": "判断正棱柱时，要检查底面是否为正多边形、侧棱是否垂直于底面。判断正棱锥时，要检查底面是否为正多边形、顶点在底面上的正投影是否为底面中心。",
        "stage": 0,
        "badge": "审题"
      },
      {
        "title": "A 项",
        "body": "\"长方体不一定是正四棱柱\"——长方体的底面是矩形，只有当底面恰好是正方形时才成为正四棱柱。所以\"不一定\"成立，A 对。\n图中是一个长宽高不等的直四棱柱。",
        "stage": 1,
        "badge": "A ✓"
      },
      {
        "title": "B 项",
        "body": "沿正方体三条两两垂直的棱依次取点 $A,B,C,G$。在 $\\triangle ABC$、$\\triangle BCG$ 中，直角分别在 $B$、$C$。又因 $CG$ 垂直于底面，$AB$ 垂直于平面 $BCG$，故 $CG\\perp AC$、$AB\\perp BG$。这样三棱锥 $G-ABC$ 的四个面都是直角三角形。B 正确。",
        "stage": 2,
        "badge": "B ✓"
      },
      {
        "title": "C 项 · 举反例",
        "body": "\"底面是正多边形\"只是必要条件，还必须要求顶点在底面的射影落在底面中心。\n反例：图中的棱锥底面是正方形，但顶点偏离了中心，各侧面不全等、侧棱也不全相等 —— 不是正棱锥。C 错。",
        "stage": 3,
        "badge": "C ✘"
      },
      {
        "title": "D 项",
        "body": "正四面体是正三棱锥的特例（正四面体的六条棱全相等），所以它一定是正三棱锥。D 对。",
        "stage": 4,
        "badge": "D ✓"
      },
      {
        "title": "结论",
        "body": "正确的是 A、B、D。\n方法小结：遇到\"正\"字，先把定义里的两个条件都写出来，再看选项只讲了哪一个。",
        "stage": 5,
        "badge": "答案 A、B、D"
      }
    ],
    "img": "assets/img/q_mix2.png",
    "type": "multiple",
    "solution": "A、B、D"
  }
];

// Shallow display overrides only. Dynamic slider bounds and values come from scene().
export const lessonMath = {
  "cover": {},
  "syllabus": {},
  "map": {},
  "concept": {},
  "judge": {},
  "euler": {
    "points": [
      {
        "t": "正多面体五种",
        "d": "正四面体 · 正六面体（正方体）· 正八面体 · 正十二面体 · 正二十面体"
      },
      {
        "t": "欧拉公式",
        "d": "$V-E+F=2$（凸多面体）"
      },
      {
        "t": "正方体验证",
        "d": "$V=8$，$E=12$，$F=6$，故 $8-12+6=2$。"
      },
      {
        "t": "正四面体验证",
        "d": "$V=4$，$E=6$，$F=4$，故 $4-6+4=2$。"
      },
      {
        "t": "意义",
        "d": "顶点、棱、面之间存在固定约束，是立体几何计数与证明的基本工具（拓展内容）"
      }
    ],
    "subtitle": "正多面体只有五种，凸多面体满足 $V-E+F=2$",
    "lead": "各面都是全等的正多边形且每个顶点相交的面数相同的凸多面体叫做<b>正多面体</b>。对任意凸多面体，顶点数 $V$、棱数 $E$、面数 $F$ 满足欧拉公式。$$V-E+F=2$$"
  },
  "prism-cover": {
    "points": [
      {
        "t": "一、定义",
        "d": "底面、侧面、侧棱各指什么"
      },
      {
        "t": "二、分类",
        "d": "按底面边数分，按侧棱与底面的位置关系分"
      },
      {
        "t": "三、计算",
        "d": "$h$ 为高。<br>表面积$$S_{\\text{柱}}=S_{\\text{侧}}+2S_{\\text{底}}$$体积$$V_{\\text{柱}}=S_{\\text{底}}h$$"
      }
    ]
  },
  "prism-def": {
    "points": [
      {
        "t": "底面",
        "d": "位于平行平面内的两个全等多边形，简称“底”。"
      },
      {
        "t": "侧面",
        "d": "除两个底面以外的各面，都是平行四边形"
      },
      {
        "t": "侧棱",
        "d": "相邻两个侧面的公共边，互相平行且相等"
      },
      {
        "t": "顶点",
        "d": "侧面与底面的公共顶点"
      },
      {
        "t": "表示法",
        "d": "用两底面各顶点的字母表示，如棱柱 $ABCD-A_1B_1C_1D_1$。"
      },
      {
        "t": "按底面分类",
        "d": "底面是三角形、四边形、五边形……分别叫三棱柱、四棱柱、五棱柱……"
      }
    ],
    "props": [
      {
        "t": "① 两个面互相平行",
        "d": "这两个面叫做棱柱的<b>底面</b>，它们是位于平行平面内的全等多边形。",
        "hi": [
          "base",
          "top"
        ]
      },
      {
        "t": "② 其余各面都是四边形",
        "d": "这 $n$ 个四边形就是棱柱的<b>侧面</b>，它们都是平行四边形",
        "hi": [
          "side"
        ]
      },
      {
        "t": "③ 相邻两个四边形的公共边都互相平行",
        "d": "这些公共边就是棱柱的<b>侧棱</b>，互相平行且相等",
        "hi": [
          "lateral"
        ]
      }
    ]
  },
  "prism-elem": {},
  "prism-prop": {
    "props": [
      {
        "t": "底面平行且全等",
        "d": "两个底面是位于平行平面内的全等多边形。",
        "hi": [
          "base",
          "top"
        ]
      },
      {
        "t": "侧面为平行四边形",
        "d": "所有侧面都是平行四边形",
        "hi": [
          "side"
        ]
      },
      {
        "t": "侧棱相等且平行",
        "d": "所有侧棱长度相等且互相平行",
        "hi": [
          "lateral"
        ]
      }
    ]
  },
  "prism-class": {
    "slider": {
      "key": "n",
      "label": "底面边数 $n$",
      "min": 3,
      "max": 8,
      "step": 1,
      "value": 3
    }
  },
  "prism-class2": {
    "lead": "只有直棱柱的高 $h$ 等于侧棱长 $\\ell$。"
  },
  "prism-net": {
    "slider": {
      "key": "n",
      "label": "底面边数 $n$",
      "min": 3,
      "max": 6,
      "step": 1,
      "value": 4
    },
    "lead": "棱柱的侧面展开图由 $n$ 个平行四边形排列而成，上下各附一个全等的多边形底面。"
  },
  "prism-area": {
    "sliders": [
      {
        "key": "n",
        "label": "底面边数 $n$",
        "min": 3,
        "max": 6,
        "step": 1,
        "value": 4
      },
      {
        "key": "a",
        "label": "底面边长 $a$",
        "min": 0.5,
        "max": 2.5,
        "step": 0.1,
        "value": 1.2
      },
      {
        "key": "l",
        "label": "侧棱长 $\\ell$",
        "min": 0.6,
        "max": 3,
        "step": 0.1,
        "value": 1.6
      },
      {
        "key": "h",
        "label": "棱柱的高 $h$",
        "min": 0.6,
        "max": 3,
        "step": 0.1,
        "value": 1.6
      }
    ],
    "formulas": [
      {
        "k": "S侧",
        "label": "侧面积",
        "expr": "$$S_{\\text{侧}}=C\\ell$$"
      },
      {
        "k": "Stot",
        "label": "表面积",
        "expr": "$$S_{\\text{柱}}=S_{\\text{侧}}+2S_{\\text{底}}$$"
      }
    ],
    "subtitle": "$S_{\\text{柱}}=S_{\\text{侧}}+2S_{\\text{底}}$",
    "lead": "直棱柱的底面周长记为 $C$，侧棱长 $\\ell=h$。模型底面为正多边形，故 $C=na$。"
  },
  "prism-vol": {
    "sliders": [
      {
        "key": "n",
        "label": "底面边数 $n$",
        "min": 3,
        "max": 6,
        "step": 1,
        "value": 4
      },
      {
        "key": "a",
        "label": "底面边长 $a$",
        "min": 0.5,
        "max": 2.5,
        "step": 0.1,
        "value": 1.2
      },
      {
        "key": "h",
        "label": "棱柱的高 $h$",
        "min": 0.6,
        "max": 3,
        "step": 0.1,
        "value": 1.6
      }
    ],
    "formulas": [
      {
        "k": "V",
        "label": "体积",
        "expr": "$$V_{\\text{柱}}=S_{\\text{底}}h$$"
      }
    ],
    "subtitle": "$V_{\\text{柱}}=S_{\\text{底}}h$",
    "lead": "高 $h$ 为两底面之间的距离。底面积乘以高即为体积。"
  },
  "pyr-cover": {
    "points": [
      {
        "t": "一、定义",
        "d": "底面多边形 + 公共顶点，其余各面是三角形"
      },
      {
        "t": "二、分类",
        "d": "按底面边数分；正棱锥：底面是正多边形，顶点投影落在底面中心"
      },
      {
        "t": "三、计算",
        "d": "$h$ 为高。<br>表面积$$S_{\\text{锥}}=S_{\\text{侧}}+S_{\\text{底}}$$体积$$V_{\\text{锥}}=\\frac13 S_{\\text{底}}h$$"
      }
    ]
  },
  "pyr-def": {
    "points": [
      {
        "t": "底面",
        "d": "一个多边形面，简称\"底\""
      },
      {
        "t": "侧面",
        "d": "有公共顶点的各个三角形面"
      },
      {
        "t": "顶点",
        "d": "各侧面的公共顶点"
      },
      {
        "t": "侧棱",
        "d": "相邻两个侧面的公共边"
      },
      {
        "t": "表示法",
        "d": "用顶点和底面各顶点的字母表示，如棱锥 $S-ABCD$。"
      },
      {
        "t": "按底面分类",
        "d": "底面是三角形、四边形、五边形……分别叫三棱锥、四棱锥、五棱锥……"
      }
    ],
    "props": [
      {
        "t": "① 有一个面是多边形",
        "d": "这个面就是棱锥的<b>底面</b>（简称底）",
        "hi": [
          "base"
        ]
      },
      {
        "t": "② 其余各面都是三角形",
        "d": "这 $n$ 个三角形就是棱锥的<b>侧面</b>",
        "hi": [
          "side"
        ]
      },
      {
        "t": "③ 这些三角形有公共顶点",
        "d": "公共顶点就是棱锥的<b>顶点</b>；顶点与底面各顶点的连线是<b>侧棱</b>",
        "hi": [
          "lateral"
        ]
      }
    ]
  },
  "pyr-elem": {},
  "pyr-class": {
    "slider": {
      "key": "n",
      "label": "底面边数 $n$",
      "min": 3,
      "max": 6,
      "step": 1,
      "value": 3
    }
  },
  "pyr-reg": {
    "points": [
      {
        "t": "底面是正多边形",
        "d": "设底面中心为 $O$。"
      },
      {
        "t": "顶点的正投影落在底面中心",
        "d": "$PO$ 是棱锥的高。"
      },
      {
        "t": "侧棱等长",
        "d": "$PA=PB=PC=\\cdots$"
      }
    ],
    "lead": "若棱锥的底面是正多边形，且顶点 $P$ 在底面上的正投影恰好是底面中心 $O$，就称它为<b>正棱锥</b>。由此可得各侧棱等长。"
  },
  "pyr-tetra": {
    "lead": "正四面体有 $4$ 个全等的正三角形面、$6$ 条棱、$4$ 个顶点。代入欧拉公式得 $V-E+F=4-6+4=2$。"
  },
  "pyr-net": {
    "slider": {
      "key": "n",
      "label": "底面边数 $n$",
      "min": 3,
      "max": 6,
      "step": 1,
      "value": 4
    },
    "lead": "正棱锥的侧面可展开为 $n$ 个全等的等腰三角形，沿一条底边连接底面。"
  },
  "pyr-area": {
    "sliders": [
      {
        "key": "n",
        "label": "底面边数 $n$",
        "min": 3,
        "max": 6,
        "step": 1,
        "value": 4
      },
      {
        "key": "a",
        "label": "底面边长 $a$",
        "min": 0.5,
        "max": 2.5,
        "step": 0.1,
        "value": 1.2
      },
      {
        "key": "l",
        "label": "侧棱长 $\\ell$",
        "min": 0.8,
        "max": 3.2,
        "step": 0.1,
        "value": 2
      }
    ],
    "formulas": [
      {
        "k": "S侧",
        "label": "侧面积",
        "expr": "$$S_{\\text{侧}}=\\frac12 Cm$$"
      },
      {
        "k": "Stot",
        "label": "表面积",
        "expr": "$$S_{\\text{锥}}=S_{\\text{侧}}+S_{\\text{底}}$$"
      }
    ],
    "subtitle": "$S_{\\text{锥}}=S_{\\text{侧}}+S_{\\text{底}}$",
    "lead": "正棱锥的底面周长 $C=na$。侧面三角形底边上的高叫做斜高，由侧棱长 $\\ell$ 得 $m=\\sqrt{\\ell^2-(a/2)^2}$。"
  },
  "pyr-vol": {
    "sliders": [
      {
        "key": "n",
        "label": "底面边数 $n$",
        "min": 3,
        "max": 6,
        "step": 1,
        "value": 4
      },
      {
        "key": "a",
        "label": "底面边长 $a$",
        "min": 0.5,
        "max": 2.5,
        "step": 0.1,
        "value": 1.2
      },
      {
        "key": "h",
        "label": "棱锥的高 $h$",
        "min": 0.8,
        "max": 3,
        "step": 0.1,
        "value": 1.8
      }
    ],
    "formulas": [
      {
        "k": "V",
        "label": "体积",
        "expr": "$$V_{\\text{锥}}=\\frac13 S_{\\text{底}}h$$"
      }
    ],
    "subtitle": "$V_{\\text{锥}}=\\frac13 S_{\\text{底}}h$",
    "lead": "高 $h$ 为顶点到底面的距离。棱锥的体积是等底等高棱柱体积的 $\\frac13$。"
  },
  "fru-cover": {
    "points": [
      {
        "t": "一、定义",
        "d": "用平行于棱锥底面的平面去截棱锥，底面与截面之间的部分"
      },
      {
        "t": "二、性质",
        "d": "侧棱延长线交于一点；截面平行于底面；侧面都是梯形"
      },
      {
        "t": "三、计算",
        "d": "$S_1$、$S_2$ 分别为上、下底面积，$h$ 为高。<br>表面积$$S_{\\text{台}}=S_{\\text{侧}}+S_1+S_2$$体积$$V_{\\text{台}}=\\frac h3(S_1+\\sqrt{S_1S_2}+S_2)$$"
      }
    ]
  },
  "fru-def": {},
  "fru-prop": {},
  "fru-name": {
    "subtitle": "棱台 $ABCD-A_1B_1C_1D_1$"
  },
  "fru-net": {
    "slider": {
      "key": "n",
      "label": "底面边数 $n$",
      "min": 3,
      "max": 6,
      "step": 1,
      "value": 4
    },
    "lead": "正棱台的 $n$ 个等腰梯形侧面展开后呈扇形带，两底分别接在外侧和内侧。"
  },
  "fru-area": {
    "sliders": [
      {
        "key": "n",
        "label": "底面边数 $n$",
        "min": 3,
        "max": 6,
        "step": 1,
        "value": 4
      },
      {
        "key": "a",
        "label": "下底边长 $a$",
        "min": 0.8,
        "max": 2.6,
        "step": 0.1,
        "value": 1.8
      },
      {
        "key": "b",
        "label": "上底边长 $b$",
        "min": 0.3,
        "max": 1.6,
        "step": 0.1,
        "value": 0.8
      },
      {
        "key": "l",
        "label": "侧棱长 $\\ell$",
        "min": 0.8,
        "max": 3,
        "step": 0.1,
        "value": 1.8
      }
    ],
    "formulas": [
      {
        "k": "S侧",
        "label": "侧面积",
        "expr": "$$S_{\\text{侧}}=\\frac12(C_1+C_2)m$$"
      },
      {
        "k": "Stot",
        "label": "表面积",
        "expr": "$$S_{\\text{台}}=S_{\\text{侧}}+S_1+S_2$$"
      }
    ],
    "subtitle": "$S_{\\text{台}}=S_{\\text{侧}}+S_1+S_2$",
    "lead": "正棱台上、下底面积记为 $S_1,S_2$，周长分别为 $C_1=nb$、$C_2=na$。由侧棱长 $\\ell$ 得侧面梯形的高 $m=\\sqrt{\\ell^2-((a-b)/2)^2}$。"
  },
  "fru-vol": {
    "sliders": [
      {
        "key": "n",
        "label": "底面边数 $n$",
        "min": 3,
        "max": 6,
        "step": 1,
        "value": 4
      },
      {
        "key": "a",
        "label": "下底边长 $a$",
        "min": 0.8,
        "max": 2.6,
        "step": 0.1,
        "value": 1.8
      },
      {
        "key": "b",
        "label": "上底边长 $b$",
        "min": 0.3,
        "max": 1.6,
        "step": 0.1,
        "value": 0.8
      },
      {
        "key": "h",
        "label": "棱台的高 $h$",
        "min": 0.6,
        "max": 2.6,
        "step": 0.1,
        "value": 1.2
      }
    ],
    "formulas": [
      {
        "k": "V",
        "label": "体积",
        "expr": "$$V_{\\text{台}}=\\frac h3(S_1+\\sqrt{S_1S_2}+S_2)$$"
      }
    ],
    "subtitle": "$V_{\\text{台}}=\\frac h3(S_1+\\sqrt{S_1S_2}+S_2)$",
    "lead": "$S_1$、$S_2$ 分别为上、下底面积，高 $h$ 为两底面之间的距离。"
  },
  "app-arch": {},
  "ex-index": {
    "points": [
      {
        "t": "辨析题（9 道）",
        "d": "概念正误判断，题型为选择题 / 多选题，对应版块：定义、性质、分类、截面、锥与台的关系"
      },
      {
        "t": "计算题（9 道）",
        "d": "表面积与体积的实际应用，题型为填空题 / 解答题，对应版块：表面积、体积"
      },
      {
        "t": "解题通法",
        "d": "概念题扣定义、举反例；计算题先求底面积与高（斜高），再套公式"
      }
    ],
    "exerciseIndex": [
      {
        "kind": "辨析",
        "block": "多面体与旋转体",
        "q": "判断：多面体还是旋转体（6 个模型）",
        "meta": "判断 · 基础",
        "target": "judge"
      },
      {
        "kind": "辨析",
        "block": "棱柱的定义",
        "q": "下列命题正确的是",
        "meta": "选择题 · 基础",
        "target": "prism-q1"
      },
      {
        "kind": "辨析",
        "block": "棱柱的定义",
        "q": "有下列命题，其中错误的命题为（课堂多选）",
        "meta": "多选题 · 中档",
        "target": "prism-q2"
      },
      {
        "kind": "辨析",
        "block": "棱柱的分类与判定",
        "q": "三棱柱被平面截成 Ⅰ、Ⅱ，两部分是否都是棱柱",
        "meta": "选择题 · 中档",
        "target": "prism-q3"
      },
      {
        "kind": "计算",
        "block": "棱柱的表面积",
        "q": "菱形底面棱柱的侧面积",
        "meta": "选择题 · 中档",
        "target": "prism-q4"
      },
      {
        "kind": "计算",
        "block": "棱柱的体积",
        "q": "由 $BD$、$DB_1$ 求正四棱柱的体积",
        "meta": "填空题 · 中档",
        "target": "prism-q5"
      },
      {
        "kind": "计算",
        "block": "棱柱的体积",
        "q": "正三棱柱的体积与表面积",
        "meta": "解答题 · 中档",
        "target": "prism-q6"
      },
      {
        "kind": "辨析",
        "block": "棱锥的定义",
        "q": "关于棱锥的说法（多选）",
        "meta": "多选题 · 中档",
        "target": "pyr-q1"
      },
      {
        "kind": "辨析",
        "block": "棱锥与棱台的关系",
        "q": "三棱台截去三棱锥后剩余部分是什么",
        "meta": "选择题 · 较难",
        "target": "pyr-q2"
      },
      {
        "kind": "计算",
        "block": "棱锥的表面积",
        "q": "正三棱锥（各棱均为 $a$）的表面积",
        "meta": "选择题 · 基础",
        "target": "pyr-q3"
      },
      {
        "kind": "计算",
        "block": "棱锥的表面积",
        "q": "正三棱锥 $O-ABC$ 的表面积和体积",
        "meta": "解答题 · 中档",
        "target": "pyr-q4"
      },
      {
        "kind": "计算",
        "block": "棱锥的体积",
        "q": "正方体中的三棱锥：表面积比与体积",
        "meta": "解答题 · 较难",
        "target": "pyr-q5"
      },
      {
        "kind": "辨析",
        "block": "棱台的概念与判定",
        "q": "下面有关棱台说法中，正确的是",
        "meta": "选择题 · 基础",
        "target": "fru-q1"
      },
      {
        "kind": "辨析",
        "block": "棱台的概念与判定",
        "q": "下列选项中，不正确的是（课堂多选）",
        "meta": "多选题 · 中档",
        "target": "fru-q2"
      },
      {
        "kind": "计算",
        "block": "棱台的表面积",
        "q": "正四棱台的体积与表面积",
        "meta": "解答题 · 中档",
        "target": "fru-q3"
      },
      {
        "kind": "计算",
        "block": "棱台的体积",
        "q": "正四棱台的体积",
        "meta": "选择题 · 中档",
        "target": "fru-q4"
      },
      {
        "kind": "计算",
        "block": "棱台的体积",
        "q": "菱形底面棱台的体积",
        "meta": "选择题 · 较难",
        "target": "fru-q5"
      },
      {
        "kind": "辨析",
        "block": "多面体概念的综合辨析",
        "q": "下列说法正确的是",
        "meta": "选择题 · 较难",
        "target": "app-q1"
      },
      {
        "kind": "辨析",
        "block": "多面体概念的综合辨析",
        "q": "正四面体与正棱锥（课堂多选）",
        "meta": "多选题 · 较难",
        "target": "app-q2"
      }
    ]
  }
};
