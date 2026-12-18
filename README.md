# Repo2Launch

## 在线试用 · Live demo

[repo2launch.dev](https://repo2launch.dev/)

从公开 GitHub 仓库生成可编辑的多渠道发布稿、1200 × 630 分享封面和交互式代码地图。浏览器端纯静态运行，无需构建或登录。

Turn a public GitHub repository into editable launch posts, a 1200 × 630 share cover, and an interactive code map. Buildless static HTML, CSS, and ES Modules.

## 0.18.0 · 可选 AI 写稿 / Optional AI drafting

粘贴公开仓库链接，选择「AI 写稿」或「免密钥写稿」。基础版在浏览器内生成初稿，无需模型账户。AI 版可生成中英文稿并按渠道编辑、复制、下载 ZIP。出稿后可在「文案依据」里核对引用，随时切回基础版。

1. 从固定列表选择服务商和模型。面板只显示本次预估输入 token 数，包含指令、结构和选取的原文。实际用量以服务商记录为准，输出上限为 8192 tokens。
2. 仅在可信设备的 HTTPS 页面或本机回环地址使用自己的专用、限权密钥。确认地区、账户和用途符合所选服务商要求。浏览器扩展、调试工具或受损页面可能读取密钥。
3. 点击「授权一次并生成双语稿」才会发起一次模型请求。浏览器向所选服务商直接提交鉴权头、公开仓库名、README 及其引用的同仓库 SAFETY.md 摘录和固定指令。可能产生扣费，超时后请先核对用量。失败不重试、不换供应商，保留原稿。

The basic editor works without a model account. AI drafting is optional. A single click authorizes one direct browser request to the selected provider. Input tokens are estimated locally. Check the bilingual draft against the public sources before sharing it. The browser clears the model key on send, close, provider change or page exit. No model key is bundled, stored by the app or relayed through a site backend. Use a separate restricted key in a trusted browser. Browser extensions and developer tools may see it. Usage may be billed even if a request times out.

| Provider | Model | API |
| --- | --- | --- |
| DeepSeek | `deepseek-flash` | [Chat Completions](https://api-docs.deepseek.com/) |
| Gemini | `gemini-3.5-flash-lite` | [GenerateContent](https://ai.google.dev/api/generate-content) |
| OpenAI | `gpt-6-luna` | [Chat Completions](https://developers.openai.com/api/docs/models/gpt-6-luna) |

上述为内置适配器。测试使用模拟响应，不保证特定账户、地区、浏览器或模型可用。请遵守[Gemini 使用条件](https://ai.google.dev/gemini-api/terms)，参阅 [Google 密钥安全建议](https://ai.google.dev/gemini-api/docs/api-key) 和 [OpenAI 密钥安全建议](https://help.openai.com/en/articles/5112595-best-practices-for-api-key-safety)。不愿在浏览器输入密钥时可直接使用基础版。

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
- **可选防限流令牌**：偏好设置中可填入仅在页面内存暂存、刷新清除的 GitHub 访问令牌，使用 GitHub 对已认证请求的配额。
- **1200 × 630 封面与 ZIP 打包**：内置折页、信号、演示、手绘四种风格与配色切换，支持单独导出 PNG 或连同各渠道文稿与「发布护照」一起打包为 ZIP。

## 回归测试 · Tests

使用 Node.js 22.7+ 或 24 运行离线测试套件（零外部依赖）：

~~~sh
npm test
~~~

安装 `jsdom@24` 与 `@napi-rs/canvas@1.2.1` 后可运行完整表单、双语编辑、封面渲染、ZIP 与三家服务商的离线集成测试：

~~~sh
npm install --no-save --package-lock=false jsdom@24 @napi-rs/canvas@1.2.1
npm run test:studio
~~~

## 范围与隐私 · Scope & Privacy

- GitHub 请求仅访问 `api.github.com`。AI 取材固定到默认分支的一次提交，发送前重新核对仓库公开状态。不会运行仓库代码或自动发帖。
- 模型请求目标固定在 `dist/providers.js`，拒绝重定向。公开站无需 API 代理、服务端密钥、数据库或登录。部署时保留页面 CSP，并允许 GitHub 与表中三家服务商的 HTTPS 连接。
- `localStorage` 保存偏好。`sessionStorage` 保存最近读取的仓库、草稿及来源快照。模型密钥不写入这些存储，GitHub 令牌仅在本页内存中使用。页面在内存中用临时摘要防止同一模型密钥跨厂商误用。
- 字体许可证位于 `dist/fonts/`，fflate 和 twitter-text 的许可证位于 `dist/vendor/`。项目代码采用 [MIT License](LICENSE)。
