# ghcontrib

一个部署在 Cloudflare Pages 上的轻量服务，用来生成 GitHub 仓库贡献者头像 SVG 图。

`contrib.rocks` 最好的替代方案，适合直接嵌入 README、项目主页或文档中。本项目解决了 `contrib.rocks` 的缓存问题，并提供了一个简单的 API 来动态生成贡献者图片。

## 功能

- 根据仓库名生成贡献者头像 SVG
- 自动过滤 `Bot` 类型账号
- 最多展示 45 位贡献者（9 列 x 5 行）
- 提供网页预览页，可一键复制图片 URL 和 Markdown
- 可选使用 `GITHUB_TOKEN` 提升 GitHub API 额度

## 在线效果

- 预览页、首页： https://ghcontrib.pages.dev
- API 接口：`https://ghcontrib.pages.dev/image?repo=zly2006/ghcontrib`

## README 中的嵌入方式

打开 https://ghcontrib.pages.dev，然后点击 "Copy Markdown" 按钮，即可获取 Markdown 代码片段，用于在 README 或项目页面中嵌入贡献者 SVG。
