// English text serves as the stable lookup key. Never translate dataset IDs.
const pairs = `
A WORLD WORTH GETTING LOST IN.|一座值得慢慢探索的海岛
CINEMATIC EXPERIENCE|电影之旅
GUIDED CINEMATIC JOURNEYS|跟随镜头，走进海岛
FREE EXPLORATION|自由探索
DRIVE · DISCOVER · EXPLORE|驾驶 · 发现 · 探索
LOADING COAST…|正在加载海岸…
Loading coast…|正在加载海岸…
THE ISLAND IN A DAY|海岛一日
OFFICIAL FILM · 1:55 · 16:9|官方先导片 · 1:55 · 16:9
HEAR. SEE. FEEL.|聆听，凝望，感受。
Official film|官方先导片
Subtitles|字幕
Bilingual|中英双语
No subtitles|关闭字幕
English audio · 1:55|英语原声 · 1:55
An island beyond the senses.|一座超越感官的海岛。
Film unavailable. Please reload.|影片暂时无法播放，请刷新页面。
Press play to begin.|请按播放键开始观看。
THE SHUAMONE EXPERIENCE|SHUAMONE 岛屿之旅
IN-GAME TOUR · 10 MIN|实景巡游 · 10 分钟
Back|返回
Exit tour|退出巡游
Film time in seconds|影片进度（秒）
Playback speed|播放速度
Play|播放
Replay|重播
Pause|暂停
Resume|继续
Skip|下一段
Restart|重新开始
▶ Resume flight|▶ 继续探索
Island handbook|海岛自然图鉴
Close|关闭
Drive|驾驶
Discover|发现
Explore|探索
Your Island|我的海岛
WASD / Arrows · Move Drag · Rotate Camera Two-finger Scroll · Zoom|WASD / 方向键 移动　拖动 旋转视角　双指滚动 缩放
Shift · Move Faster Q / E · Down / Up O · Offshore 1–8 · Views Esc · Pause H · Hide I · Interiors V · Estate Y · Yacht B · Highlights M · Lift J · Field Guide E · Enter nearby X-01|Shift 加速　Q / E 下降 / 上升　O 外海　1–8 景点　Esc 暂停　H 隐藏界面　I 室内　V 庄园　Y 游艇　B 精选景点　M 升降台　J 图鉴　E 进入身旁的 X-01
Island · J|海岛图鉴 · J
Guide on · G|向导已开启 · G
Guide off · G|向导已关闭 · G
Reef · R|珊瑚礁 · R
Swing · F|秋千 · F
Preview · N|预览昼夜 · N
Live · N|恢复时间 · N
Menu|主菜单
☷ Controls|☷ 操作设置
Camera sensitivity|视角灵敏度
Invert vertical camera|反转垂直视角
Virtual camera pad|虚拟摇杆
Offshore fireworks|海上烟花
Island notices|海岛提示
Island sound|海岛声音
Master|总音量
Music · off for Pure Nature|背景音乐（关闭后只听环境和现场声）
Music|音乐
Ambience|环境声
Effects|音效
Voiceover|旁白
Vinyl|黑胶唱机
Mute|静音
Reset controls|重置操作设置
Drag to rotate camera|拖动旋转视角
Zoom out|拉远
Zoom in|拉近
Reset camera distance|恢复镜头距离
Language|语言
Thunderstorm|雷雨
Yacht cruise|游艇巡航
Under way|航行中
Start cruise|开始巡航
Storm building|雷雨将至
Storm easing|雨势渐弱
Clear skies|晴朗
Rainfall|降雨强度
Morning|清晨
Afternoon|午后
Blue hour|蓝调时刻
Night|夜晚
Blue hour begins|蓝调时刻开始了
Fireworks soon · Estate beach|烟花即将开始 · 庄园海滩
A new day begins|新的一天开始了
Fireworks · Estate beach|海上烟花 · 庄园海滩
AERO · The island awakens|AERO · 海岛初醒
Ridge Park · Lost Rainforest|山脊乐园 · 失落雨林
SHUAMONE Private Estate|SHUAMONE 私人庄园
SHUAMONE PRIVATE ESTATE|SHUAMONE 私人庄园
The art of island living|海岛生活
Rivage · Private marina|Rivage · 私人码头
Beyond the reef|珊瑚礁之外
Hanabi · Fireworks at sea|海上花火
Paradise Beach|天堂海滩
Coastal City|滨海小城
Coastal Highway|海岸公路
Emerald Jungle|翡翠丛林
Waterfall and Lagoon|瀑布与泻湖
Marina|游艇码头
Mountain Viewpoint|山顶观景台
Island Overview|海岛全景
The island|海岛全景
Coral Street|珊瑚街
White Sands|白沙滩
Coast Road|滨海公路
Rainforest|热带雨林
Cascade Lagoon|瀑布泻湖
South Harbour|南港
West Ridge|西山脊
Waterline|海面
Coral Garden · 2 m|珊瑚花园 · 2 米
Reef Wall · 5 m|礁壁 · 5 米
Blue Channel · 10 m|蓝色水道 · 10 米
Outer Reef · 20 m|外礁 · 20 米
Frangipani Swing|鸡蛋花秋千
Offshore · 14 m|外海 · 14 米
House|住宅
Market|超市
Cora Café|Cora 咖啡馆
Hotel|酒店
Dive Centre|潜水中心
Palm Dining|棕榈餐厅
Garden court|庭院
Grand salon|大客厅
Helix|旋转楼梯
Arcade|游戏室
Master suite|主卧套房
Infinity pool|无边泳池
Frangipani court|鸡蛋花庭院
Landing terrace|停机坪露台
Travertine bath|洞石浴室
Beach club|海滩俱乐部
Côte · 50 m|Côte · 50 米
Panoramic salon|全景客厅
Private quay|私人泊位
Foredeck|前甲板
Helm|驾驶台
Guest cabin|客舱
Motor Gallery|地下车库
Motor Gallery · M to operate lift|地下车库 · M 操作升降台
Private jetty|私人栈桥
Private reef|私人珊瑚礁
Sunset Coaster|落日过山车
Estate swing|庄园秋千
Birds|鸟类
Marine Life|海洋生物
Coral|珊瑚
Wildlife|野生动物
Sea turtle|海龟
Clownfish|小丑鱼
Blue reef fish|蓝色礁鱼
Blue tang|蓝倒吊
Silver school|银色沙丁鱼群
Manta ray|蝠鲼
Branching coral|枝状珊瑚
Brain coral|脑珊瑚
Frangipani|鸡蛋花
Sand crab|沙蟹
Coast · flight path|海岸 · 飞行路线
Reef channel|礁间水道
Anemone garden|海葵群落
Shallow reef|浅水礁
Private bay|私人海湾
Reef edge|礁缘
Outer reef|外礁
Private bay · shallows|私人海湾 · 浅滩
Coastal grove · swings|海岸林 · 秋千旁
Beach · tide line|沙滩 · 潮线
Look for the pale wings above the shore.|留意海岸上空掠过的浅色双翼。
Watch the front flippers between glides.|留意海龟在滑行间隙如何划动前鳍。
Look between the tentacles for orange and white bands.|在海葵触手间找找橙白相间的条纹。
Look for small flashes of blue over coral.|珊瑚上方时常闪过一抹蓝色。
Watch for a yellow tail and dark flank pattern.|留意黄色尾鳍和体侧的深色斑纹。
Follow the changing direction of the sardine school.|观察沙丁鱼群如何一起转向。
Observe the broad fins from above.|从上方观察宽大的胸鳍。
Trace one branch from the base to its tips.|从基部沿着一支珊瑚看到末梢。
Look for winding ridges on the rounded colony.|留意圆形群体表面蜿蜒的脊纹。
Look up into the flowering crown above the swing.|抬头看看秋千上方开花的树冠。
Pause near the sand and watch for sideways movement.|在沙地旁停一会儿，留意横向移动的小身影。
From your observations|来自你的观察记录
Not yet observed|尚未观察
Not observed|尚未观察
Observed|已观察
Unseen|未发现
Island notes|海岛札记
Habitat|栖息地
Observation notes|观察笔记
Observation|观察照片
Return to index|返回目录
The Island|海岛
Field Guide|自然图鉴
Island Field Guide|海岛自然图鉴
A NATURALIST’S JOURNAL|自然观察手记
Open the journal →|翻开手记 →
Volume 01 / Indian Ocean|第一卷 / 印度洋
White frangipani botanical illustration|白色鸡蛋花植物插图
Follow the ramp west from the villa to the coastal loop. Turn inland at Coral Street or continue up the western ridge.|从别墅沿西侧坡道驶上环岛公路。在珊瑚街转向内陆，或继续沿西山脊行驶。
E Enter nearby / Exit at rest|E 靠近上车，停稳下车
W / S Accelerate / Brake, reverse|W / S 加速 / 刹车、倒车
A / D Steer · Space Handbrake|A / D 转向 · 空格 手刹
C Chase / Sport / Cockpit|C 跟车视角 / 运动视角 / 座舱
T Hardtop below 11 km/h|T 时速低于 11 公里时开合车顶
R Recover at rest|R 停稳后恢复车位
K Store on the circular lift. Align with the driveway and stop near its centre.|K 入库。沿车道方向在圆形升降台中央停稳。
M Raise a stored X-01 from the gallery.|M 将 X-01 升至地面
Locate X-01|定位 X-01
Island viewpoints|海岛观景点
Park and exit first.|请先停车并下车。
Villa|别墅
Motor Gallery · M for lift|地下车库 · M 升降台
Coastal road|滨海公路
Waterfall|瀑布
Superyacht|超级游艇
Frangipani swing|鸡蛋花秋千
Recent observations|最近观察
Look at nearby wildlife for a moment to record it.|注视附近的生物片刻，即可记录发现。
Camera & audio settings|镜头与声音设置
Field index|图鉴目录
Cover|封面
Observe wildlife to add your first field note.|观察附近的生物，写下第一篇自然笔记。
E · Retry record|E · 重新加载唱片
E · Pause record|E · 暂停唱片
E · Play Golden Estate|E · 播放 Golden Estate
Chase|跟车
Sport|运动
Cockpit|座舱
Roof closed|车顶已合上
Roof open|车顶已打开
Roof moving|车顶开合中
Stop to exit|停稳后下车
E Exit X-01|E 下车
E Enter X-01|E 上车
Hold still|保持静止
K Return to gallery|K 返回地下车库
Raise platform first|请先升起平台
Align with the driveway|请沿车道方向对齐
Stop before exiting|请停车后再下车
X-01 stored · M Raise platform|X-01 已入库 · M 升起平台
K-01 · Raising X-01|K-01 · 正在升起 X-01
`;
const zh = new Map(
  pairs
    .trim()
    .split("\n")
    .map((s) => s.split("|") as [string, string]),
);
let chinese = false;
try {
  chinese = localStorage.getItem("island.language") === "zh-CN";
} catch {}
export function translate(english: string): string {
  if (!chinese) return english;
  const k = english.trim().replace(/\s+/g, " ");
  if (zh.has(k)) return zh.get(k)!;
  if (k.startsWith("Reference ·"))
    return "物种档案 · " + translate(k.slice(12));
  if (k.startsWith("Rainfall ")) return "降雨强度 " + k.slice(9);
  if (k.startsWith("← ")) return "← " + translate(k.slice(2));
  if (k.endsWith(" ↗")) return translate(k.slice(0, -2)) + " ↗";
  if (k.includes(" · Day "))
    return translate(k.split(" · ")[0]) + " · 第 " + k.split("Day ")[1] + " 天";
  if (/^(Chase|Sport|Cockpit) /.test(k) && k.includes("km/h · "))
    return k
      .split(" / ")
      .map((s) =>
        s
          .replace(/^(Chase|Sport|Cockpit) /, (m) => translate(m) + " ")
          .replace(/km\/h · (.*)/, (_, r) => "公里/时 · " + translate(r)),
      )
      .map((s) => (s.includes("公里") ? s : translate(s)))
      .join("　/　");
  if (k.includes(" / ") && !/^\d/.test(k))
    return k.split(" / ").map(translate).join(" / ");
  return k
    .replace(/Observed · (\d+) of (\d+)/, "已观察 · $1 / $2")
    .replace(/(\d+) of (\d+)/, "$1 / $2")
    .replace(/(\d+ \/ \d+) observed/, "已观察 $1")
    .replace(" m to centre", " 米至圆心");
}
export type Subtitle = {
  start: number;
  end: number;
  en: string;
  "zh-CN": string;
};
export function subtitle(c: Subtitle, t: number) {
  return t >= c.start && t < c.end ? c[chinese ? "zh-CN" : "en"] : "";
}
// Retain the English key even for frequently refreshed HUD labels.
export function writeText(el: HTMLElement, en: string) {
  const text = translate(en);
  if (el.textContent !== text) el.textContent = text;
  if (el.firstChild instanceof Text) originals.set(el.firstChild, en);
}
export function original(el: Element) {
  return el.firstChild instanceof Text
    ? (originals.get(el.firstChild) ?? el.firstChild.data)
    : "";
}
const originals = new WeakMap<Text, string>();
function apply(n: Node) {
  if (n instanceof Text) {
    const en = originals.get(n) ?? n.data;
    if (!en.trim()) return;
    originals.set(n, en);
    const text = translate(en);
    if (n.data !== text) n.data = text;
  } else if (n instanceof Element && !n.matches("script,style,option")) {
    for (const id of ["title", "aria-label", "alt"]) {
      if (!n.hasAttribute(id)) continue;
      const key = "data-en-" + id;
      if (!n.hasAttribute(key)) n.setAttribute(key, n.getAttribute(id)!);
      n.setAttribute(id, translate(n.getAttribute(key)!));
    }
    n.childNodes.forEach(apply);
  }
}
export function languages() {
  const selectors =
    document.querySelectorAll<HTMLSelectElement>("[data-language]");
  function refresh() {
    document.documentElement.lang = chinese ? "zh-CN" : "en";
    selectors.forEach((s) => (s.value = document.documentElement.lang));
    apply(document.body);
    window.dispatchEvent(new Event("languagechange"));
  }
  selectors.forEach(
    (s) =>
      (s.onchange = () => {
        chinese = s.value === "zh-CN";
        try {
          localStorage.setItem("island.language", s.value);
        } catch {}
        refresh();
        s.blur();
        if (document.body.dataset.mode === "free")
          document.querySelector("canvas")?.focus();
      }),
  );
  refresh();
  new MutationObserver((rows) => {
    for (const row of rows) row.addedNodes.forEach(apply);
  }).observe(document.body, { childList: true, subtree: true });
}
