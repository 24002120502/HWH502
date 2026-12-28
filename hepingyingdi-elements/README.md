# 和平营地 - 移动端网站（三级项目）

- **学号**：24002120502
- **姓名**：胡文豪
- **班级**：电商 24005
- **项目选题**：和平营地（模仿与制作）
- **所选端**：移动端
- **后端路径**：全栈（Express + MySQL，前后端分离，后端位于独立目录）

## 项目介绍

本项目为《高级网页设计 I》三级项目，选取手游《和平营地》App 的典型界面，使用原生 HTML / CSS / JavaScript 还原并扩展为完整的移动端网站，共 14 个页面。前端通过 `fetch` 调用独立后端（端口 `8502`）的接口；后端未启动时，资讯类功能自动回退本地 JSON，页面不会白屏。

前端实现包括：页面结构、统一样式、交互脚本、接口对接与文档记录。后台管理页面、统计仪表盘与项目报告已完成，分别位于独立后台与报告文件中。

## 在线地址

- 在线演示（GitHub Pages）：<https://24002120502.github.io/HWH502/hepingyingdi-elements/index.html>
- GitHub 仓库：<https://github.com/24002120502/HWH502>
- Gitee 仓库：<https://gitee.com/neusoft_wangyao_jsj/gaojiwangyehuwenhao>

> GitHub Pages 只托管静态文件，接口仍指向「当前主机:8502」。远程访问时资讯回退本地 JSON，登录、视频与 AI 对话需要本地启动后端。

## 技术架构

- **结构**：HTML5，语义化标签，每页设置 `viewport`
- **样式**：原生 CSS3（CSS 变量、Flexbox、Grid、动画），全部页面共用 `css/huwenhao.css`
- **交互**：原生 JavaScript（ES6+，IIFE 模块，无 jQuery / Vue / React）
- **数据**：资讯列表、详情、搜索优先走后端接口，失败回退 `data/hu_news.json`；帖子数据来自 `data/hu_posts.json`
- **接口**：统一响应 `{ code, message, data }`，共调用 8 个（见「接口清单」）
- **资源**：本地 iconfont、内联 SVG、本地图片，无任何 CDN
- **命名**：所有 `class` / `id` 以 `hu_` 开头；源文件头注释注明姓名、学号、时间

## 页面清单（14 个）

| 类型 | 页面 | 文件 | 主要功能 |
|---|---|---|---|
| 首页 | 资讯推荐页 | `elements/hu_news_page.html` | 频道/话题筛选、活动轮播、双列卡片、分页、下拉刷新 |
| 列表 | 社区广场 | `elements/hu_post_card.html` | 话题轮播、热榜、帖子卡视频内联播放、点赞/关注 |
| 列表 | 消息/联系人 | `elements/hu_msg_item.html` | 未读角标、点击已读、新消息滑入 |
| 列表 | 搜索结果 | `elements/hu_search_page.html` | 搜索历史、热搜榜单、结果列表 |
| 详情 | 内容详情（社区） | `elements/hu_post_detail.html` | 九宫格媒体、互动统计、底部评论栏 |
| 详情 | 内容详情（视频） | `elements/hu_detail_page.html` | `id` 参数加载、全屏竖屏视频、静音、右侧互动栏 |
| 个人中心 | 个人中心/游戏名片 | `elements/hu_profile_grid.html` | 资料头部、功能入口、战绩信息 |
| 个人中心 | 设置页 | `elements/hu_settings_page.html` | 账号信息、偏好本地存储、退出登录 |
| 个人中心 | 战绩与底部导航 | `elements/hu_bottom_nav.html` | 赛季段位、数据面板、五个导航入口 |
| 登录注册 | 登录页 | `elements/hu_login_page.html` | 手机号/用户名登录、QQ/微信演示、扫码示意、协议勾选 |
| 登录注册 | 注册页 | `elements/hu_register_page.html` | 用户名、密码强度、确认密码、协议校验 |
| 登录注册 | 启动页 | `elements/hu_splash_page.html` | 全屏启动图，已登录直达资讯页 |
| 扩展 | AI 助手 | `elements/hu_ai_assistant.html` | SSE 流式对话、连续提问、新建会话 |
| 扩展 | 汇总预览页 | `index.html` | 只保留居中手机框，内嵌页面预览 |

## 目录结构

```
hepingyingdi-elements/
├── index.html                       # 页面汇总预览页
├── README.md                        # 项目说明
├── agents.md                        # 项目开发规则
├── 24002120502-胡文豪-prompt.md      # 提示词记录（32 条）
├── 24002120502-胡文豪-interface.md   # 接口文档
├── 24002120502-胡文豪-database.md    # 数据库/数据结构文档
├── css/
│   └── huwenhao.css                 # 统一外部样式（变量、外壳、页面样式、动画）
├── elements/                        # 13 个页面
│   ├── hu_splash_page.html
│   ├── hu_login_page.html
│   ├── hu_register_page.html
│   ├── hu_news_page.html
│   ├── hu_detail_page.html
│   ├── hu_post_card.html
│   ├── hu_post_detail.html
│   ├── hu_msg_item.html
│   ├── hu_search_page.html
│   ├── hu_profile_grid.html
│   ├── hu_settings_page.html
│   ├── hu_bottom_nav.html
│   └── hu_ai_assistant.html
├── js/
│   ├── hu_app_chrome.js             # 页脚与底部导航等公共外壳
│   ├── hu_app_pages.js              # 启动、登录、搜索、导航交互
│   ├── hu_app_auth.js               # 登录态与登录/注册请求
│   ├── hu_news_data.js              # 资讯接口加载、校验与本地 JSON 回退
│   ├── hu_news_page.js              # 资讯首页轮播、筛选、分页
│   ├── hu_api_config.js             # 后端接口地址配置
│   ├── hu_theme.js                  # 主题变量加载（GET /api/theme）
│   ├── hu_app_interactions.js       # 提示反馈与剪贴板复制
│   ├── hu_demo_game_data.js         # 战绩演示数据
│   ├── hu_ai_config.js              # AI 接口地址配置
│   └── hu_ai_assistant.js           # AI 对话与 SSE 流式响应
├── data/
│   ├── hu_news.json                 # 资讯演示数据（列表/搜索/详情共用）
│   └── hu_posts.json                # 帖子演示数据
├── font/                            # 本地 iconfont（css + ttf/woff/woff2）
├── svg/                             # 图标源文件（检索自 iconfont.cn）
└── images/                          # splash/ 启动图、report/ 报告截图
```

## 运行方式

1. 直接双击 `index.html`，或进入 `elements/` 打开单个页面。
2. 建议用本地服务器预览，避免 `file://` 下的跨域限制：

```bash
# 在 hepingyingdi-elements 目录执行
python -m http.server 8080
```

浏览器访问 `http://localhost:8080`。

3. 需要登录、视频与 AI 功能时，另行启动后端（Express + MySQL，端口 `8502`）；接口地址见 `js/hu_api_config.js`、`js/hu_ai_config.js`。

接口基地址默认固定为 `http://localhost:8502`；如需在其他设备调试，可在页面里设置：

```html
<script>window.HU_API_BASE = 'http://电脑局域网IP:8502';</script>
```

注意：HTTPS 页面会被浏览器按混合内容拦截 http 接口，登录页会给出明确提示。

## 由后端托管的访问方式（推荐）

启动后端后，页面由后端统一提供，不再依赖本地静态服务器：

| 地址 | 内容 |
|---|---|
| `http://localhost:8502/hu/index.html` | 汇总预览页 |
| `http://localhost:8502/hu/elements/hu_news_page.html` | 资讯首页 |

后端 `app.js` 以 `/hu` 前缀托管本目录，目录可用环境变量 `HWH_CAMP_DIR` 覆盖；HTML/CSS/JS 不缓存，改完刷新即生效。

### 主题样式由数据库控制

页面配色、圆角、字号等来自后端 `GET /api/theme`，数据表为 `HWH_theme`：

```sql
UPDATE HWH_theme SET var_value = '#ff2d55' WHERE var_name = '--hu-accent';
UPDATE HWH_theme SET var_value = '#fff1c9' WHERE var_name = '--hu-bg';
UPDATE HWH_theme SET var_value = '18px'    WHERE var_name = '--hu-font-size';
```

刷新页面即生效，无需重启后端。字段与默认值见数据库文档「主题配置表 HWH_theme」。

## 前端调用接口（9 个）

| 方法 | 路径 | 用途 |
|---|---|---|
| GET | `/api/carousel` | 资讯首页活动轮播（图片/视频混排） |
| GET | `/api/videos` | 帖子卡视频与视频详情播放 |
| GET | `/api/news` | 资讯列表与分页 |
| GET | `/api/news/:id` | 资讯详情 |
| GET | `/api/news/search` | 资讯搜索 |
| POST | `/api/auth/login` | 手机号/用户名登录 |
| POST | `/api/auth/register` | 注册 |
| POST | `/api/ai/chat/stream` | AI 助手 SSE 流式对话 |
| GET | `/api/theme` | 主题 CSS 变量（13 个页面统一加载） |

## JavaScript 效果与动画核对

JavaScript 效果 8 项，覆盖轮播、Tab、滚动监听、本地存储、表单校验、搜索过滤等类型：

| 效果 | 交互与实现位置 |
|---|---|
| 话题轮播 | 社区话题卡自动轮播，支持指针滑动和键盘切换；`elements/hu_post_card.html` |
| 接口轮播与视频播放 | 首页轮播从 `/api/carousel` 渲染；帖子卡与视频详情从 `/api/videos` 取视频；`js/hu_news_page.js`、`elements/hu_post_card.html`、`elements/hu_detail_page.html` |
| 资讯接口 | 列表/详情/搜索调用 `/api/news`、`/api/news/:id`、`/api/news/search`，失败回退本地 JSON；`js/hu_news_data.js` |
| 活动轮播 | 4 张活动卡自动轮播，支持圆点、键盘、滑动、暂停；`js/hu_news_page.js` |
| Tab 与话题筛选 | 切换频道与话题后重新筛选卡片；`js/hu_news_page.js` |
| 滚动监听与分页 | 滚动更新频道栏样式，`IntersectionObserver` 按需加载；`js/hu_news_page.js` |
| 本地存储 | 搜索历史、设置偏好、登录态写入 `localStorage`；`js/hu_app_pages.js`、`js/hu_app_auth.js` |
| 表单校验 | 登录校验手机号/用户名与密码，注册校验密码强度与协议；`js/hu_app_pages.js` |
| 搜索过滤 | 按标题、分类、作者、摘要过滤资讯；`js/hu_app_pages.js` |

动画 5 处，覆盖 CSS `transition` 与 `@keyframes` 两种：

| 动画 | 类型 | 触发效果与实现位置 |
|---|---|---|
| 社区话题卡片切换 | `transition` | 卡片位移、缩放、淡出；`elements/hu_post_card.html` |
| 设置开关 | `transition` | 滑块移动、轨道变色；`elements/hu_settings_page.html` |
| 新消息滑入 | `@keyframes` | 模拟新消息进入列表；`elements/hu_msg_item.html` |
| 点赞反馈 | `@keyframes` | 点击点赞图标弹跳；`elements/hu_post_card.html` |
| 下拉刷新指示器 | `@keyframes` | 刷新时旋转加载图标；`css/huwenhao.css` |

另外，登录页按钮使用 `clip-path` 斜切角与 `radial-gradient` 点阵纹理，手机号登录面板使用 `@keyframes` 上滑动画。

## 图标与资源

- 底部导航 5 个图标检索自 [iconfont](https://www.iconfont.cn/)，id 与来源见 `font/README.md`，源文件存于 `svg/`。
- 图片全部本地：启动页背景 `images/splash/`、报告截图 `images/report/`；资讯封面由后端媒体库下发，不使用游戏官方素材。
- 无 CDN、无在线字体、无带文字截图充当页面图片。

## 已知限制

- QQ、微信登录为演示入口，未接第三方授权；评论、转发、收藏为页面内演示。
- 后端位于独立目录，前端单独运行时登录、视频、AI 依赖本地 `8502` 服务。
- 页面按 390px 移动端设计，桌面端居中展示，未做完整响应式适配。
