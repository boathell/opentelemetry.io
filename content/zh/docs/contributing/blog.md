---
title: 博客
description: 了解如何提交博客文章。
weight: 30
default_lang_commit: 353d85648276700822d253b203ec799365dc44e6
drifted_from_default: true
---

[OpenTelemetry 博客](/blog/)用于发布新特性、社区报告以及对 OpenTelemetry
社区（包括终端用户和开发者）有意义的任何新闻。所有人都可以撰写博客文章，请阅读下文了解相关要求。

## 文档还是博客文章？ {#documentation-or-blog-post}

在撰写博客文章前，请先思考你的内容是否也适合作为文档的一部分。如果答案是“是”，请通过创建一个 Issue 或拉取请求（PR）来提交你的内容，以将其添加到官方文档中。

请注意，OpenTelemetry 网站的维护者和审批者的重点是改进项目文档，因此博客文章的审查优先级会相对较低。

## 社交媒体内容请求 {#social-media-content-request}

如果你希望在 OpenTelemetry 的社交媒体渠道发布内容，而不是发布博客文章，请[提交社交媒体请求][submit a social media request]。

[submit a social media request]:
  https://github.com/open-telemetry/community/issues/new?template=social-media-request.yml

## 提交博客文章前的准备工作 {#before-submitting-a-blog-post}

博客文章不应具有商业性质，且应为原创内容，适用于整个 OpenTelemetry 社区。
博客文章应遵循[社交媒体指南][Social Media Guide]中的政策。

[Social Media Guide]:
  https://github.com/open-telemetry/community/blob/main/social-media-guide.md

### 链接到 GitHub 仓库 {#linking-to-github-repositories}

博客文章会由 [markdownlint][checked by markdownlint]（`gh-url-hash`）检查，以避免不稳定的 GitHub `blob`/`tree` 链接。

如果检查报告问题：

- 将默认分支引用（例如 `main`/`master`）替换为标签、发布版本或提交哈希。
- 使用完整的 40 字符提交哈希（短哈希会被标记）。
- 运行 `npm run fix:markdown` 自动修复能够处理的问题，然后手动修复剩余报告的链接。

请确认你的内容在 OpenTelemetry 社区中具有广泛适用性。合适的内容包括：

- OpenTelemetry 新特性
- OpenTelemetry 项目更新
- 特别兴趣小组（SIG）的更新
- 教程和演示
- OpenTelemetry 集成介绍
- [招募贡献者](#call-for-contributors)

不合适的内容包括：

- 推销某个厂商的产品

如果你的博客文章属于上述合适内容，你**必须**先[创建一个 Issue](https://github.com/open-telemetry/opentelemetry.io/issues/new?template=BLOG_POST.yml)，并包含以下信息：

- 博客文章标题
- 简短描述和文章大纲
- 如适用，请列出文中使用的技术。请确保这些技术均为开源，并优先使用 CNCF 项目而非
  CNCF 之外的项目（例如使用 Jaeger 进行链路追踪可视化，使用 Prometheus 进行指标可视化）
- 愿意赞助你的博客文章的 [SIG](https://github.com/open-telemetry/community/) 名称。**必须有 SIG 赞助。**
- 来自该 SIG 的一位赞助人（维护者或审批者）姓名，由其在 Comms SIG 审查前先进行第一轮审查。
  该赞助人**必须**与作者来自不同公司。

**提交拉取请求之前必须先创建 Issue。** 未先创建并获得接受 Issue 的博客 PR 可能会被关闭且不再进一步审查。

SIG Communication 的维护者会验证你的博客文章是否满足所有接受条件。
SIG 赞助人必须先完成审查，Comms SIG 才会查看文章。博客作者负责寻找赞助人。

如果 Issue 中的信息完整，维护者将确认你可以提交博客文章。

### 招募贡献者 {#call-for-contributors}

如果你提议创建新项目或 SIG，或者希望向 OpenTelemetry 项目捐赠内容，
你将需要更多贡献者才能让提案成功。为帮助你做到这一点，可以提议发布一篇“招募贡献者”（Call for Contributors，CfC）博客文章。

这要求你遵循[新项目](https://github.com/open-telemetry/community/blob/main/project-management.md)和
[捐赠](https://github.com/open-telemetry/community/blob/main/guides/contributor/donations.md)流程。

## 提交博客文章 {#submit-a-blog-post}

你可以通过 fork 本仓库并在本地撰写文章，或使用 GitHub UI 提交文章。无论采用哪种方式，
都请遵循[博客文章模板](https://github.com/open-telemetry/opentelemetry.io/tree/main/archetypes/blog.md)中的说明。

### Fork 仓库并在本地撰写 {#fork-and-write-locally}

在完成本地 Fork 设置后，你可以使用模板创建博客文章。按以下步骤操作：

1. 在仓库根目录运行以下命令：

   ```sh
   npx hugo new content/en/blog/$(date +%Y)/short-name-for-post.md
   ```

   如果文章包含图片或其他资源，请运行以下命令：

   ```sh
   npx hugo new content/en/blog/$(date +%Y)/short-name-for-post/index.md
   ```

2. 编辑上一步所创建路径下的 Markdown 文件。该文件基于
   [archetypes](https://github.com/open-telemetry/opentelemetry.io/tree/main/archetypes/)
   中的博客文章模板初始化。

3. 将资源（如图片或其他文件）放入你创建的文件夹中。

4. 当文章准备就绪后，通过 PR 提交。

### 使用 GitHub UI {#use-the-github-ui}

如果你不想在本地 Fork 仓库，也可以通过 GitHub UI 添加文章。请按以下步骤操作：

1. 打开[博客文章模板](https://github.com/open-telemetry/opentelemetry.io/tree/main/archetypes/blog.md)，
   点击右上角的 **Copy raw content** 复制原始内容。

2. 选择[创建新文件](https://github.com/open-telemetry/opentelemetry.io/new/main)。

3. 将第一步中复制的内容粘贴到新文件中。

4. 为你的文件命名，例如（`YYYY` 是当前年份）：

   `content/en/blog/YYYY/short-name-for-your-blog-post/index.md`

5. 在 GitHub 上编辑 Markdown 文件。

6. 当文章准备就绪，点击 **Propose changes** 并按照指引提交。

## 发布时间安排 {#publication-timelines}

OpenTelemetry 博客没有固定的发布时间安排，这意味着：

- 你的文章将在获得要求的所有审批后发布。
- 如果有需要，发布可以延期，但维护者无法保证在某个特定时间前完成发布。
- 某些博客文章（如重大公告）将具有更高优先级，可能会在你的文章之前发布。

## 跨平台转载博客内容 {#cross-posting-blog-content}

如果你想在其他平台分享自己的 OpenTelemetry 博客文章，欢迎这样做。请注意以下几点：

- 决定哪个版本是规范版本（通常是原始 OpenTelemetry 博客文章）。
- 文章的其他版本应：
  - 清楚说明原文发布在 OpenTelemetry 博客。
  - 在页面顶部或底部包含指向原文的链接。
  - 如果平台支持，设置指向 OpenTelemetry 博客文章的 canonical URL 标签。

这有助于确保正确署名、支持 SEO 最佳实践，并避免内容重复。

## 旧博客不会更新 {#old-blogs-are-not-updated}

博客文章被视为历史内容，发布一年左右后不会再更新（除非是确保站点能构建的必要修改）。
旧博客文章顶部会有横幅提醒读者内容可能已经过时，且部分链接可能失效。

另请注意，旧文章既不会被 [lint，也不会被链接检查][pr-checks]。

[pr-checks]: ../pr-checks/#checks
[checked by markdownlint]: ../pr-checks/#markdown-linter
