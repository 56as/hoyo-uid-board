# 米家 UID 待办看板（HoYo UID Board）

一个零依赖、可自托管的开源网页工具，支持 **《崩坏：星穹铁道》 / 《原神》 / 《绝区零》** 三款米哈游游戏：

- **只输 UID、免登录**：通过公开角色展柜接口（MiHoMo / Enka）拉取练度，不碰账号密码与 Cookie。
- **选你的推 + UID 专属星图**：顶部一键切换角色厨主题，每个 UID 按哈希种子实时生成独一无二的星云、光带与星座连线，支持一键保存 PNG 海报。
- **图表优先、少废话**：五维战力雷达图 + 角色练度与版本推荐度对比条 + 当期卡池优先级条 + 我的 UID 待办清单。
- **纯 JSON 版本知识库**：改完 JSON 刷新即生效，适合个人维护或开源社区协作更新。

---

## 目录结构

```text
hsr-return-advisor/
├── server.mjs               # 本地启动入口（零第三方依赖，Node 18+ 直接运行）
├── api/
│   └── uid.js               # Vercel Serverless 代理入口
├── lib/
│   └── upstream.mjs         # 三游戏公开接口抓取与统一数据标准化（本地与云端共用）
├── data/                    # ★ 版本知识库（每个游戏独立目录）
│   ├── hsr/                 # 崩坏：星穹铁道（version_meta / characters / advice_rules / demo_profile）
│   ├── genshin/             # 原神（kb.json）
│   └── zzz/                 # 绝区零（kb.json）
├── public/                  # 前端静态页面与模块
│   ├── index.html
│   ├── css/styles.css
│   └── js/
│       ├── app.js           # 三游戏状态与事件调度
│       ├── analyzer.js      # 规则引擎与五维打分
│       ├── artgen.js        # UID 专属生成式星图与 PNG 导出
│       ├── render.js        # SVG 雷达图、横条图与待办渲染
│       └── themes.js        # 三游戏角色厨主题配置
├── vercel.json              # Vercel 一键部署路由配置
├── CHANGELOG.md             # 版本更新与卡池同步记录
└── LICENSE                  # MIT 开源协议
```

---

## 快速启动

需要 **Node.js 18+**（无需 `npm install`）：

```bash
node server.mjs
```

启动后访问：`http://127.0.0.1:3847`

---

## 维护版本知识库（换版本时只需改 JSON）

- **崩坏：星穹铁道**：编辑 `data/hsr/version_meta.json`（版本号与当期卡池）和 `data/hsr/characters.json`（角色评级，支持只填中文 `name` 自动匹配）。
- **原神**：编辑 `data/genshin/kb.json`。
- **绝区零**：编辑 `data/zzz/kb.json`。
- 每次更新建议顺手在 [CHANGELOG.md](./CHANGELOG.md) 记一行版本记录。

---

## 免费部署给朋友用

### 方式一：腾讯云 EdgeOne Pages（推荐，国内直连快）
1. 打开 [EdgeOne Pages](https://pages.edgeone.ai/) 登录并关联 GitHub；
2. 导入 `hoyo-uid-board` 仓库，**输出目录（Output Directory）** 填 `public`，构建命令留空，直接部署；
3. 项目已内置 `edge-functions/api/uid.js`，会自动挂载 `/api/uid` 边缘函数。

### 方式二：Vercel
1. 在 [Vercel](https://vercel.com) 导入本仓库，Framework Preset 选 `Other`，直接 Deploy；
2. 如需国内不开代理访问，在 Vercel 项目里绑定一个自定义域名即可。
