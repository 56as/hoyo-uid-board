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

## 免费部署到 Vercel（分享给朋友）

1. 将本项目推送到你的 GitHub 仓库；
2. 在 [Vercel](https://vercel.com) 导入该仓库，Framework Preset 选 `Other`，直接 Deploy；
3. 打开页面选好角色主题，点「分享给朋友」即可生成带 `?game=...&oshi=...&uid=...` 参数的专属链接。
