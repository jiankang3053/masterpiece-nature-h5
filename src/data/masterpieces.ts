import type { HallId } from '../audio/museumAudio';

export type PaintingId = 'monet' | 'hokusai' | 'vangogh' | 'rousseau' | 'song';

export interface PaintingHotspot {
  id: string;
  index: string;
  label: string;
  latin: string;
  /** Position inside the painting stage container (%) */
  x: number;
  y: number;
  /** Real painting zoom focus center (%) */
  zoomX: number;
  zoomY: number;
  title: string;
  artNote: string;
  scienceBody: string;
}

export interface PigmentSwatch {
  name: string;
  hex: string;
  mineral: string;
  natureLink: string;
}

export interface TheaterChoice {
  sceneWhisper: string;
  question: string;
  options: {
    id: string;
    label: string;
    isOptimal: boolean;
    feedback: string;
  }[];
  stampName: string;
  stampSub: string;
}

export interface RainforestLayer {
  id: string;
  name: string;
  altitude: string;
  bandTop: number;
  bandBottom: number;
  desc: string;
}

export interface MasterpieceSpec {
  id: PaintingId;
  hallId: HallId;
  roman: string;
  shortNav: string;
  title: string;
  artist: string;
  english: string;
  year: string;
  museumCredit: string;
  ecoTheme: string;
  image: string;
  bgPos: string;
  accent: string;
  swatches: PigmentSwatch[];
  hotspots: PaintingHotspot[];
  theater: TheaterChoice;
  rainforestLayers?: RainforestLayer[];
}

export const PAINTING_ORDER: PaintingId[] = ['monet', 'hokusai', 'vangogh', 'rousseau', 'song'];

export const MASTERPIECES: Record<PaintingId, MasterpieceSpec> = {
  monet: {
    id: 'monet',
    hallId: 'monet',
    roman: '壹',
    shortNav: '壹·睡莲',
    title: '莫奈《睡莲》',
    artist: '克劳德·莫奈',
    english: 'CLAUDE MONET · WATER LILIES, 1906',
    year: '1906',
    museumCredit: '芝加哥艺术博物馆藏（CC0 公版）',
    ecoTheme: '湿地静水生态',
    image: './assets/monet.jpg',
    bgPos: 'center 68%',
    accent: '#2F5D62',
    swatches: [
      { name: '天光群青', hex: '#3D6282', mineral: '人造群青蓝', natureLink: '池面反射蓝天短波散射光' },
      { name: '浮叶苔绿', hex: '#527B63', mineral: '氧化铬绿', natureLink: '叶绿素吸收红蓝光行光合作用' },
      { name: '暮雾靛紫', hex: '#727BA0', mineral: '钴紫', natureLink: '黄昏大气瑞利散射色温偏转' },
      { name: '睡莲桃红', hex: '#D8837F', mineral: '茜素红', natureLink: '花青素吸引传粉甲虫与蜂类' },
      { name: '花蕊金黄', hex: '#D1BC74', mineral: '镉黄', natureLink: '富花粉雄蕊释放淡雅芳烃' }
    ],
    hotspots: [
      {
        id: 'm1',
        index: '01',
        label: '浮水睡莲',
        latin: 'Nymphaea tetragona',
        x: 60,
        y: 76,
        zoomX: 60,
        zoomY: 78,
        title: '01 · 睡莲的感温“昼开夜合”',
        artNote: '厚涂珊瑚粉点染花瓣，在冷调水面点亮视觉焦点',
        scienceBody:
          '莫奈在吉维尼守候三十年，捕捉睡莲随日光开合的色温流转。睡莲因花瓣内外侧细胞对温度与光照的生长速率差实现昼开夜合，夜晚闭合可避免低温与露水损伤花粉。'
      },
      {
        id: 'm2',
        index: '02',
        label: '水面天光',
        latin: 'Rayleigh Reflection',
        x: 44,
        y: 46,
        zoomX: 44,
        zoomY: 46,
        title: '02 · 没有地平线的“天空之镜”',
        artNote: '取消天空与岸线，仅凭水面倒影表现云影移动',
        scienceBody:
          '洁净静水池塘的倒影源于水体低浊度与平稳表面张力。莫奈池塘中大面积铺展的睡莲浮叶能遮蔽强光、降低水温并抑制蓝藻暴发，是天然的湿地水质净化师。'
      },
      {
        id: 'm3',
        index: '03',
        label: '浮叶群落',
        latin: 'Aquatic Micro-Habitat',
        x: 78,
        y: 44,
        zoomX: 80,
        zoomY: 46,
        title: '03 · 浮叶之下的微生态庇护所',
        artNote: '短促交错的水平绿笔触，营造漂浮在水面的层次感',
        scienceBody:
          '睡莲叶片背面密布通气组织，能将空气输送至淤泥中的根茎；叶片阴凉处则为青蛙、蜻蜓稚虫与小型鱼类提供躲避鸟类捕食的隐蔽家园。'
      }
    ],
    theater: {
      sceneWhisper: '吉维尼池塘正值盛夏正午，若池水因过量养分开始浑浊变绿，哪一项自然法则最能守护这片睡莲湿地？',
      question: '作为湿地生态观察者，你会如何维系睡莲池塘的清澈？',
      options: [
        {
          id: 'a',
          label: '保留适度睡莲浮叶覆盖，减少营养盐流入并让水生植物自然净水',
          isOptimal: true,
          feedback: '准确！浮叶遮光控藻与沉水植物吸收氮磷协同作用，才能守住莫奈笔下如镜般的清澈池水。'
        },
        {
          id: 'b',
          label: '把池塘里的睡莲与水草全部捞净，只留光秃秃的开放水面',
          isOptimal: false,
          feedback: '失去浮叶遮荫与植物净水，强光暴晒反而会加速藻类暴发，池水很快失去透亮倒影。'
        }
      ],
      stampName: '睡莲静水',
      stampSub: 'WETLAND · 01'
    }
  },

  hokusai: {
    id: 'hokusai',
    hallId: 'hokusai',
    roman: '贰',
    shortNav: '贰·巨浪',
    title: '北斋《神奈川冲浪里》',
    artist: '葛饰北斋',
    english: 'KATSUSHIKA HOKUSAI · THE GREAT WAVE, 1831',
    year: '1831',
    museumCredit: '芝加哥艺术博物馆藏（CC0 公版）',
    ecoTheme: '海洋涌浪流体力学',
    image: './assets/hokusai.jpg',
    bgPos: 'center center',
    accent: '#1E466E',
    swatches: [
      { name: '普鲁士蓝', hex: '#183C64', mineral: '亚铁氰化铁', natureLink: '深海吸收红光反射深蓝光谱' },
      { name: '浅海靛青', hex: '#4F7FA3', mineral: '蓝靛混合色', natureLink: '浅层含气泡海水的光散射' },
      { name: '浪沫宣白', hex: '#EFE7D4', mineral: '留白木刻纸底', natureLink: '破碎浪花裹挟微气泡全反射' },
      { name: '暖沙暮灰', hex: '#C7B89E', mineral: '植物黄赭', natureLink: '海天水汽弥漫的湿润空气' },
      { name: '押送舟赭', hex: '#B48D64', mineral: '木色赭石', natureLink: '抵御巨浪的传统流线木舟' }
    ],
    hotspots: [
      {
        id: 'h1',
        index: '01',
        label: '卷曲浪尖',
        latin: 'Plunging Breaker · Rogue Wave',
        x: 42,
        y: 34,
        zoomX: 43,
        zoomY: 32,
        title: '01 · 海洋里的“疯狗浪”与卷破波',
        artNote: '鹰爪般的浪沫弧线暗合黄金对数螺旋，定格千钧一发',
        scienceBody:
          '海洋学家分析发现，北斋精准描绘了一种罕见的“异常巨浪（Rogue Wave）”——当多股不同方向的涌浪叠加、浅海摩擦使浪底减速而浪顶前冲，便会卷起直立陡峭的破浪。'
      },
      {
        id: 'h2',
        index: '02',
        label: '普鲁士蓝',
        latin: 'Fe₄[Fe(CN)₆]₃ · Berlin Blue',
        x: 34,
        y: 52,
        zoomX: 33,
        zoomY: 50,
        title: '02 · 改变浮世绘史的化学蓝色',
        artNote: '层次分明的深浅蓝套印，让海水拥有排山倒海的体量感',
        scienceBody:
          '江户时代传统植物蓝极易褪色，北斋大胆采用当时刚传入日本的合成颜料“普鲁士蓝”，高饱和且耐光，成为艺术与近代化学工业交汇的经典里程碑。'
      },
      {
        id: 'h3',
        index: '03',
        label: '远景富士',
        latin: 'Stratovolcano · 3776m',
        x: 63,
        y: 64,
        zoomX: 62,
        zoomY: 64,
        title: '03 · 惊涛骇浪与静止雪峰的尺度对照',
        artNote: '近大远小的强烈透视，让巨浪仿佛吞没远方圣山',
        scienceBody:
          '富士山是一座由板块俯冲带岩浆反复喷发堆叠而成的层状火山；画面下方与巨浪相连的黑潮暖流，更是深刻影响东亚海洋气候与渔业生态的巨大洋流。'
      }
    ],
    theater: {
      sceneWhisper: '右滑下方透视拉帘可见巨浪的力学剖面。为什么远海平缓的涌浪，逼近浅海海岸时会突然陡峭卷曲并炸开白色浪沫？',
      question: '揭开《神奈川冲浪里》浪尖卷破的真实物理机制：',
      options: [
        {
          id: 'a',
          label: '海底变浅摩擦拖慢浪底，浪顶仍高速前冲导致失衡卷破',
          isOptimal: true,
          feedback: '完全正确！海底地形拖拽造成“浅水变形效应”，波高骤增而浪顶前倾卷曲，形成极具张力的卷破波。'
        },
        {
          id: 'b',
          label: '因为深海海水比浅海更轻，自动向上弹出水面',
          isOptimal: false,
          feedback: '其实深海海水往往更冷更重；巨浪陡然卷起的核心动力来自浅水海底摩擦与多向涌浪叠加。'
        }
      ],
      stampName: '沧海涌浪',
      stampSub: 'OCEAN · 02'
    }
  },

  vangogh: {
    id: 'vangogh',
    hallId: 'vangogh',
    roman: '叁',
    shortNav: '叁·白杨',
    title: '梵高《圣雷米双白杨》',
    artist: '文森特·梵高',
    english: 'VINCENT VAN GOGH · TWO POPLARS, 1889',
    year: '1889',
    museumCredit: '克利夫兰艺术博物馆藏（CC0 公版）',
    ecoTheme: '温带秋林与植物色素',
    image: './assets/vangogh.jpg',
    bgPos: 'center 42%',
    accent: '#B07B28',
    swatches: [
      { name: '秋叶铬黄', hex: '#C79221', mineral: '铬酸铅黄', natureLink: '叶绿素降解后显露的类胡萝卜素' },
      { name: '风动钴蓝', hex: '#2B6CB0', mineral: '铝酸钴蓝', natureLink: '普罗旺斯干冷密斯特拉风晴空' },
      { name: '林荫橄榄', hex: '#5D7B36', mineral: '翡翠绿调赭', natureLink: '常绿灌木抗旱蜡质叶片' },
      { name: '灰岩矿白', hex: '#D3D9CE', mineral: '锌白铅白', natureLink: '阿尔皮勒山脉石灰岩风化坡地' },
      { name: '树影靛青', hex: '#214570', mineral: '群青暗调', natureLink: '补色对比强化的强烈日照阴影' }
    ],
    hotspots: [
      {
        id: 'v1',
        index: '01',
        label: '金黄白杨',
        latin: 'Populus nigra · Carotenoids',
        x: 42,
        y: 44,
        zoomX: 43,
        zoomY: 44,
        title: '01 · 秋日白杨为何如火焰般金黄？',
        artNote: '向上翻腾的螺旋厚涂笔触，赋予乔木火焰般的生命力',
        scienceBody:
          '入秋日照变短、气温下降时，白杨主动回收叶片中的营养并分解叶绿素，原本一直藏在叶内的叶黄素与胡萝卜素随之显现，点亮整片金黄山谷。'
      },
      {
        id: 'v2',
        index: '02',
        label: '旋涡晴空',
        latin: 'Mistral Wind · Atmosphere',
        x: 54,
        y: 16,
        zoomX: 54,
        zoomY: 16,
        title: '02 · 画布上流动的普罗旺斯狂风',
        artNote: '水平奔涌的蓝白短笔触，将无形的风化作可见的纹理',
        scienceBody:
          '法国南部圣雷米常受“密斯特拉风”吹拂——冷空气穿过罗纳河谷加速俯冲，吹散云雾带来极高大气能见度，也塑就了白杨纤长柔韧的抗风树冠。'
      },
      {
        id: 'v3',
        index: '03',
        label: '石灰岩坡',
        latin: 'Karst Limestone Soil',
        x: 74,
        y: 74,
        zoomX: 74,
        zoomY: 74,
        title: '03 · 贫瘠岩坡上的耐旱植物智慧',
        artNote: '浅绿与冷白交叠的块面，还原南法裸露的钙质山岩',
        scienceBody:
          '阿尔皮勒山脉属喀斯特石灰岩地貌，土壤保水性差；地中海沿岸植被演化出深根系与细小革质叶，以极低水分消耗在干热坡地顽强生根。'
      }
    ],
    theater: {
      sceneWhisper: '点击下方 5 枚颜料色块可比对自然成因。你知道白杨树在深秋落叶前变黄，其实是植物的一项精密生存策略吗？',
      question: '温带落叶乔木在深秋变黄并落叶，最核心的生态意义是？',
      options: [
        {
          id: 'a',
          label: '回收叶绿素中的氮镁养分回树干，并减少冬季水分散失与积雪压断风险',
          isOptimal: true,
          feedback: '洞见精准！每一片金黄秋叶都是树木温柔的“断舍离”，将宝贵养分存入枝干静待来年春芽。'
        },
        {
          id: 'b',
          label: '树叶完全枯死腐烂后的偶然变色，对树木越冬没有帮助',
          isOptimal: false,
          feedback: '恰恰相反，落叶是植物受光周期精准调控的主动休眠程序，是高纬度植物越冬的智慧。'
        }
      ],
      stampName: '秋林风色',
      stampSub: 'FOREST · 03'
    }
  },

  rousseau: {
    id: 'rousseau',
    hallId: 'rousseau',
    roman: '肆',
    shortNav: '肆·丛林',
    title: '卢梭《热带丛林》',
    artist: '亨利·卢梭',
    english: 'HENRI ROUSSEAU · TROPICAL JUNGLE, 1908',
    year: '1908',
    museumCredit: '克利夫兰艺术博物馆藏（CC0 公版）',
    ecoTheme: '热带雨林生态分层',
    image: './assets/rousseau.jpg',
    bgPos: 'center center',
    accent: '#285238',
    swatches: [
      { name: '林冠翠绿', hex: '#2E5B3E', mineral: '维里迪安绿', natureLink: '多层叶片高效截获热带阳光' },
      { name: '深林黛墨', hex: '#182C22', mineral: '普蓝调深绿', natureLink: '林下层仅有不足2%阳光穿透' },
      { name: '蕉果嫩黄', hex: '#C9C67E', mineral: '那不勒斯黄', natureLink: '热带大型草本芭蕉硕大果穗' },
      { name: '野柑橘橙', hex: '#D6803A', mineral: '镉橙赭石', natureLink: '鲜艳果色吸引林间动物播散种子' },
      { name: '斑斓虎赭', hex: '#B85D2C', mineral: '熟赭朱红', natureLink: '条纹在明暗斑驳林影中完美伪装' }
    ],
    rainforestLayers: [
      {
        id: 'canopy',
        name: '林冠花果层',
        altitude: '25–40m',
        bandTop: 0,
        bandBottom: 28,
        desc: '占据最充沛的日照资源，高大乔木与攀援植物在此竞相绽放鲜红花朵吸引鸟类与蝶类传粉。'
      },
      {
        id: 'understory',
        name: '芭蕉树干层',
        altitude: '10–25m',
        bandTop: 28,
        bandBottom: 56,
        desc: '宽大阔叶如巨伞般展开以捕捉林隙散射光，成串果穗与野柑为灵长类、鸟类提供丰沛食源。'
      },
      {
        id: 'shrub',
        name: '灌木隐蔽层',
        altitude: '2–10m',
        bandTop: 56,
        bandBottom: 80,
        desc: '茂密剑叶交错成天然迷宫，大型猫科动物的斑纹在光影切割下隐身，维系雨林顶级捕食平衡。'
      },
      {
        id: 'floor',
        name: '湿润地表层',
        altitude: '0–2m',
        bandTop: 80,
        bandBottom: 100,
        desc: '掉落的野果与枯叶在高温高湿中被真菌与昆虫迅速分解，养分极速回流植物根系。'
      }
    ],
    hotspots: [
      {
        id: 'r1',
        index: '01',
        label: '巨幅蕉叶',
        latin: 'Musa · Broadleaf Adaptation',
        x: 34,
        y: 34,
        zoomX: 34,
        zoomY: 34,
        title: '01 · 雨林阔叶的“滴水叶尖”与集光术',
        artNote: '数十种明暗各异的绿叶层层叠加，构筑梦幻植物剧场',
        scienceBody:
          '卢梭虽从未远赴热带，却在巴黎植物园温室写生出惊人精准的植物形态：雨林宽大叶片可在阴暗林下最大化捕光，尖长叶尖能迅速排干暴雨积水防止霉菌滋生。'
      },
      {
        id: 'r2',
        index: '02',
        label: '彩果播散',
        latin: 'Zoochory · Seed Dispersal',
        x: 78,
        y: 50,
        zoomX: 78,
        zoomY: 50,
        title: '02 · 鲜艳野果与动物的互惠契约',
        artNote: '零星点缀的暖橙野果打破满屏浓绿，制造节奏韵律',
        scienceBody:
          '在浓郁绿海中，橙黄与绯红果实具有极高视觉对比度，能吸引雨林鸟兽采食并将种子带向远方，帮助植物突破母树阴影寻找新的林窗。'
      },
      {
        id: 'r3',
        index: '03',
        label: '斑纹伪装',
        latin: 'Disruptive Coloration',
        x: 42,
        y: 72,
        zoomX: 42,
        zoomY: 72,
        title: '03 · 顶级捕食者与食物链平衡',
        artNote: '极具戏剧张力的原始主义构图，彰显自然野性力量',
        scienceBody:
          '橙黑条纹在纵横交错的雨林草影中属于典型“分裂伪装色”；顶级捕食者调控食草动物种群数量，防止植被过度啃食，是雨林生物多样性稳定的关键齿轮。'
      }
    ],
    theater: {
      sceneWhisper: '切换下方“雨林四层生态切片”，可见每寸阳光都被精准瓜分。热带雨林虽只占地球陆地约 6%，却孕育了全球超过一半的陆生生物。',
      question: '为什么茂密热带雨林的植物演化出如此鲜明的“立体垂直分层”？',
      options: [
        {
          id: 'a',
          label: '不同喜光与耐阴植物错峰利用阳光与空间，形成高度立体的生态位分工',
          isOptimal: true,
          feedback: '洞察极佳！从 40 米林冠到阴湿林底，每一层物种各司其职，共同搭起地球最复杂的生命摩天楼。'
        },
        {
          id: 'b',
          label: '因为雨林土壤非常深厚肥沃，植物随意生长才叠成多层',
          isOptimal: false,
          feedback: '冷知识：雨林土壤其实很贫瘠，养分几乎全锁在活体植物中；垂直分层核心源于对阳光资源的极致竞争与分工！'
        }
      ],
      stampName: '雨林万象',
      stampSub: 'CANOPY · 04'
    }
  },

  song: {
    id: 'song',
    hallId: 'song',
    roman: '伍',
    shortNav: '伍·荷鸟',
    title: '清代工笔《荷花栖鸟图》',
    artist: '清代佚名画师',
    english: 'BIRD ON LOTUS · QING DYNASTY, 1700–1750',
    year: '1700–1750',
    museumCredit: '克利夫兰艺术博物馆藏（CC0 公版）',
    ecoTheme: '东方荷塘与仿生科学',
    image: './assets/lotus.jpg',
    bgPos: 'center center',
    accent: '#8D3B46',
    swatches: [
      { name: '荷瓣胭脂', hex: '#D85E6B', mineral: '植物胭脂红', natureLink: '荷花花瓣层染的天然类黄酮色素' },
      { name: '古叶石绿', hex: '#7A7952', mineral: '孔雀石调藤黄', natureLink: '荷叶表面微纳疏水蜡质层' },
      { name: '羽翼花青', hex: '#2C4D6E', mineral: '蓝靛石青', natureLink: '鸟羽纳米角蛋白产生的蓝结构色' },
      { name: '莲蓬嫩碧', hex: '#8FA368', mineral: '三绿矿色', natureLink: '多孔海绵状花托孕育耐存莲子' },
      { name: '古纸沉香', hex: '#DDD6C7', mineral: '岁月氧化宣纸', natureLink: '纤维素经数百年时光沉淀的温润底色' }
    ],
    hotspots: [
      {
        id: 's1',
        index: '01',
        label: '荷叶露珠',
        latin: 'Lotus Effect · Superhydrophobicity',
        x: 34,
        y: 68,
        zoomX: 35,
        zoomY: 70,
        title: '01 · 荷叶“出淤泥而不染”的纳米仿生秘密',
        artNote: '蛤粉轻点十余颗晶莹滚珠，以极细工笔勾出叶脉走向',
        scienceBody:
          '电子显微镜揭示，荷叶表面密布微米级乳突与纳米蜡晶，水滴接触角超过 150°，滚动时顺带卷走尘埃——这一“莲花效应”直接启发了现代超疏水自清洁材料。'
      },
      {
        id: 's2',
        index: '02',
        label: '红荷莲蓬',
        latin: 'Nelumbo nucifera · Thermogenesis',
        x: 41,
        y: 48,
        zoomX: 41,
        zoomY: 48,
        title: '02 · 会自己“发烧保暖”的神奇荷花',
        artNote: '淡墨勒瓣、胭脂晕染，花瓣透出如玉般的温润肌理',
        scienceBody:
          '鲜为人知的植物奇观：盛放期的荷花能自主调节花心温度，即使外界骤降至 10°C，花内仍可恒温保持约 32°C，既加速散发香气，也为停歇传粉的昆虫提供温暖港湾。'
      },
      {
        id: 's3',
        index: '03',
        label: '栖枝蓝鸟',
        latin: 'Structural Blue · Avian Ecology',
        x: 61,
        y: 38,
        zoomX: 61,
        zoomY: 38,
        title: '03 · 啄食莲蓬的林鸟与蓝色羽毛光学',
        artNote: '花青丝毛细致入微，振翅俯身啄蓬的一瞬栩栩如生',
        scienceBody:
          '自然界鸟类几乎无法合成蓝色素，画中青蓝羽色来自羽毛微观气孔对短波蓝光的物理散射；鸟类啄食莲子与水虫的同时，也维系着荷塘湿地食物网的动态循环。'
      }
    ],
    theater: {
      sceneWhisper: '向右滑动下方“岁月古纸 ↔ 矿物初色”滑尺，细赏古画微光。画中左下方荷叶边缘滚落的晶莹水珠，背后藏着哪项前沿仿生科学？',
      question: '荷叶为何能让水珠凝成圆球滚落且“出淤泥而不染”？',
      options: [
        {
          id: 'a',
          label: '叶片表面布满微米乳突与纳米蜡质绒毛，构成超疏水自洁微结构',
          isOptimal: true,
          feedback: '妙极！中国古人以工笔定格荷叶滚珠之美，现代科学在微纳尺度上破译了这份来自东方的仿生智慧。'
        },
        {
          id: 'b',
          label: '荷叶表面极其光滑平整像玻璃一样，所以水珠留不住',
          isOptimal: false,
          feedback: '反直觉的真相：玻璃反而容易沾水成膜！荷叶恰恰是靠微观“粗糙”的双重微纳凸起托起水珠实现超疏水。'
        }
      ],
      stampName: '荷塘清韵',
      stampSub: 'LOTUS · 05'
    }
  }
};

export const TICKET_EPIGRAPHS = [
  '美不是自然的装饰，而是万物演化留下的真实刻度。',
  '在大师的笔触深处，每一缕光影都藏着地球的科学诗篇。',
  '穿过数百年颜料与宣纸，听见湿地、海浪、森林与荷塘的呼吸。',
  '以画为窗，凝视自然微光，守护万物生生不息的栖息之境。'
];
