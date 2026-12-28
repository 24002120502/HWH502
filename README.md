# 高级网页设计 · 课程仓库

胡文豪 / 学号 24002120502。《高级网页设计 I》课程练习、小项目与三级项目的统一仓库。

## 目录结构

| 目录 | 内容 |
|---|---|
| `hepingyingdi-elements/` | 三级项目：和平营地移动端网站，14 个页面 + 统一 CSS + 原生 JS，接口与主题由后端提供 |
| `practices/` | 课堂练习：flex 布局复习、iconfont 专题、Tab 新闻、Swiper 轮播、排行榜、诗词列表、JSON 与移动端事件 |
| `projects/` | 课程小项目：AI 展示页、抓小球游戏、学生成绩面板、媒体演示、JSON Server 示例 |
| `docs/` | 课程文档：提示词记录 `HWH_prompt.md`、开发规则 `HWH_rules.md` |
| `学习笔记/` | 课堂练习留档（flex 布局实践项目） |

## 入口

| 页面 | 地址 |
|---|---|
| 练习导航 | [practices/index.html](practices/index.html) |
| 三级项目汇总 | [hepingyingdi-elements/index.html](hepingyingdi-elements/index.html) |
| 在线演示（GitHub Pages） | https://24002120502.github.io/HWH502/practices/ |
| 三级项目在线演示 | https://24002120502.github.io/HWH502/hepingyingdi-elements/ |

## 说明

- 全部页面使用原生 HTML / CSS / JavaScript，资源本地保存，无 CDN 运行时依赖。
- 三级项目的登录、资讯、视频、AI 与主题接口依赖本地后端（Express + MySQL，端口 8502），后端不在本仓库；接口不可用时前端回退本地 JSON。
- GitHub Pages 只托管静态文件，因此在线演示中的接口功能不可用。
