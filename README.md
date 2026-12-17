# Repo2Launch

## 在线试用 · Live demo

[repo2launch.dev](https://repo2launch.dev/)

从公开 GitHub 仓库生成可编辑的多渠道发布稿、1200 × 630 分享封面和交互式代码地图。浏览器端纯静态运行，无需构建或登录。

Turn a public GitHub repository into editable launch posts, a 1200 × 630 share cover, and an interactive code map. Buildless static HTML, CSS, and ES Modules.

## 公开版 0.17.0 · Public release

- 同步暖色海岸首页和移动端工作台。点击「文案」或「封面」切换视图，设置中可分别选择界面语言、文案语言和篇幅。语气选择器已移除，旧版保存的偏好仍会沿用。
- 识别带分类索引的 API 目录。至少两个分类需要有匹配的索引、五列表头和多条记录。草稿引用分类名，说明如何比较 Auth、HTTPS 和 CORS。工具不会访问表中服务或验证价格及可用性。
- 修复 README 行首三反引号包住的参数名被误认为代码块边界的问题。例如，参数名后接短横线和解释时，后续的功能及使用限制仍能进入文稿提取流程。
- 公开版通过浏览器内的规则生成草稿，默认匿名读取 GitHub，无需密钥。AI 增强仅限独立私测，公开版本不包含模型调用、后端代理或模型配置。发布前请对照原文核实草稿。

This release syncs the coastal home page and mobile Posts and Cover views. For indexed API catalogs, drafts use topic headings and explain how to compare Auth, HTTPS and CORS. The README parser now recognizes option definitions with triple-backtick inline names and keeps reading subsequent features and limitations. Drafts are generated locally using rules. The separate private AI experiment is outside this release.

## 快速运行 · Run locally

直接将 `dist/` 作为静态站点根目录托管即可（例如使用 Python 或任意静态服务器）：

~~~sh
python -m http.server 8080 --bind 127.0.0.1 --directory dist
~~~

浏览器打开 <http://127.0.0.1:8080/>。也支持通过 `?repo=owner/name` 参数直达指定仓库。

## 主要功能 · Features

- **多渠道草稿编辑**：中文支持掘金、微信公众号、即刻、X、Reddit、Product Hunt；英文支持 X、Reddit、Product Hunt。各语言、渠道、切入点与篇幅的手改草稿独立保存，并支持「恢复初稿」。
- **链接容错与深链**：支持粘贴完整仓库链接、省略 `https://` 的地址、`owner/repo` 简写，或带 `/tree/...`、`/blob/...` 的子路径链接；支持 `?repo=owner/repo` 参数直接打开。
- **X 串帖与快捷发布**：支持首帖 + 说明帖双帖估算、逐条复制、合并为 X 长帖，以及一键打开 X / Reddit 预填发帖页（不自动代发）。
- **仓库元数据与跨语种回退**：导入时结合仓库公开元数据（`description`、`topics`、`language`、`license`、`archived`）、README 概览段落与近 180 天正式 Release；英文仓库在中文模式下自动引用原文简介生成可编辑初稿，不再留空。
- **防丢稿保护**：当前草稿与编辑记录保存在本标签页 `sessionStorage` 中（刷新不丢失），存在未导出修改时关闭或刷新标签页会触发确认提示。
- **可选防限流令牌**：偏好设置中可填入仅保存在当前标签页的 GitHub 访问令牌，使用 GitHub 对已认证请求的配额。
- **1200 × 630 封面与 ZIP 打包**：内置折页、信号、演示、手绘四种风格与配色切换，支持单独导出 PNG 或连同各渠道文稿与「发布护照」一起打包为 ZIP。

## 回归测试 · Tests

使用 Node.js 22.7+ 或 24 运行离线测试套件（零外部依赖）：

~~~sh
npm test
~~~

安装 `jsdom@24` 与 `@napi-rs/canvas@1.2.1` 后可运行完整表单、双语编辑、封面渲染与 ZIP 集成测试：

~~~sh
npm install --no-save --package-lock=false jsdom@24 @napi-rs/canvas@1.2.1
npm run test:studio
~~~

## 范围与隐私 · Scope & Privacy

- 仅在导入公开仓库与按需展开目录时访问 `api.github.com`，不执行仓库代码，不代发社交帖子。
- 本机 `localStorage` 保存界面和文案语言、篇幅、动效及兼容旧版的语气偏好。当前草稿、最近读取的仓库和可选 GitHub 令牌存放在当前标签页的 `sessionStorage` 中。
- 字体许可证位于 `dist/fonts/`，`fflate` 许可证位于 `dist/vendor/`，项目代码采用 [MIT License](LICENSE)。
