---
title: PR 检查与测试
linkTitle: PR 检查与测试
description: 了解如何使你的 PR 成功通过所有检查
weight: 40
default_lang_commit: 353d85648276700822d253b203ec799365dc44e6
drifted_from_default: true
---

当你向 [opentelemetry.io 仓库](https://github.com/open-telemetry/opentelemetry.io)提交
[PR](https://docs.github.com/en/get-started/learning-about-github/github-glossary#pull-request)
时，会执行一组检查。PR 检查用于验证以下内容：

- 你是否签署了 [CLA](#easy-cla)
- 你的 PR 是否成功通过了 [Netlify 部署](#netlify-deployment)
- 你的更改是否符合我们的[风格指南](#checks)

> [!NOTE]
>
> 如果有任一项 PR 检查失败，请首先尝试通过在本地运行 `npm run fix:all`
> 来[修复内容问题](../pull-requests/#fix-issues)。
>
> 你也可以在 PR 中添加评论 `/fix`。这会触发 OpenTelemetry Bot
> 代表你运行该命令并更新 PR。请确保你在本地拉取这些更改。
>
> 如果问题仍然存在，请继续阅读下文，了解各个检查的作用以及如何从失败状态中恢复。

## `Easy CLA` {.notranslate lang=en}

如果你尚未[签署 CLA](../prerequisites/#cla)，该检查会失败。

## Netlify 部署 {#netlify-deployment}

如果 [Netlify](https://www.netlify.com/) 构建失败，请点击 **Details** 查看更多内容。

## GitHub PR 检查 {#checks}

为确保贡献符合我们的[风格指南](../style-guide/)，我们实现了一组检查，用于验证风格规则，如果发现问题，则会导致失败。

以下章节说明了当前检查项以及你可以采取的修复措施。

> [!NOTE]
>
> 只检查最近的博客文章。详情请参阅[旧博客不会更新][old-blogs]。特别是，虽然旧文章仍会渲染到网站上，
> 但下列检查不适用于旧博客。

[old-blogs]: ../blog/#old-blogs-are-not-updated

### `TEXT linter` {.notranslate lang=en}

该检查用于验证 [OpenTelemetry 专用术语在整个站点中的使用是否一致](../style-guide/#opentelemetryio-word-list)。

如果发现问题，会在 PR 的 `files changed` 视图中为你的文件添加注释。
修复这些问题即可通过该检查。你也可以在本地运行 `npm run check:text -- --fix`
修复大部分问题。然后再次运行 `npm run check:text`，手动修复剩余问题。

### `MARKDOWN linter` {.notranslate lang=en}

该检查用于验证 [Markdown 文件的格式标准和一致性](../style-guide/#markdown-standards)。

如果发现问题，可运行 `npm run fix:markdown` 自动修复大部分问题。对于剩余问题，
运行 `npm run check:markdown` 并根据建议手动修改。

### `SPELLING check` {.notranslate lang=en}

该检查用于验证所有语言环境中[所有单词拼写是否正确][拼写检查]。

如果该检查失败，请在本地运行 `npm run check:spelling` 列出问题。要添加或更改允许的词，
请参阅风格指南中的[拼写检查][]。

[拼写检查]: ../style-guide/#spell-checking

### `CSPELL` check {.notranslate lang=en}

该检查会验证 front matter 中的 cSpell `cSpell:ignore` 列表已规范化，并且
`.cspell/*.txt` 词表已排序（参见 `npm run fix:dict`）。

如果该检查失败，请在本地运行 `npm run fix:dict` 并将更改通过新的提交推送。

### `FILE FORMAT` {.notranslate lang=en}

该检查用于验证所有文件都符合 [Prettier 格式规则](../style-guide/#file-format)。

如果该检查失败，请在本地运行 `npm run fix:format` 并将更改通过新的提交推送。

### `FILENAME check` {.notranslate lang=en}

该检查用于验证：

- 所有[文件名是否为 kebab-case 命名格式](../style-guide/#file-names)
- 仓库中不存在过时文件或文件夹（见下方列表）

如果该检查失败，请在本地运行 `npm run fix:filenames` 并将更改通过新的提交推送。

> [!NOTE]
>
> `fix:filenames` 可能会**删除**过时文件或文件夹。

#### 过时文件和文件夹 {#obsolete-files-and-folders}

以下路径会被标记为过时，并由 `fix:filenames` 移除。如有 issue 或 PR 编号，
它会提供该路径过时的上下文。

- `tools/` - [Migrate code-excerpts tooling to npm package version #9638][#9638]

[#9638]: https://github.com/open-telemetry/opentelemetry.io/pull/9638

### `BUILD` and `CHECK LINKS` {.notranslate lang=en}

这两项检查会构建网站并验证所有链接是否有效。

如果你添加或更改了外部链接，链接检查器会将其记录到链接缓存（`.lycheecache`）中，
该检查会在缓存更新前失败。

最简单的更新方式是在 PR 中评论 [`/fix:refcache`](../pull-requests/#fixing-prs-in-github)，
OpenTelemetry bot 会替你更新缓存。

或者，你也可以在本地运行 `npm run check:links` 来构建并检查链接。
该命令还会更新链接缓存。请将缓存更改作为新提交推送。

> [!NOTE]
>
> 关于站点本地链接警告的信息，请参阅[站点本地链接始终使用路径](#avoid-external-site-local-links)。

#### 修复 404 错误 {#fix-404s}

你需要修复链接检查器报告为 **无效**（HTTP 状态为 **404**）的 URL。

#### 处理有效的外部链接 {#dealing-with-valid-external-links}

有时链接检查器在检查某些服务器时不会收到 200（成功）状态。这些服务器可能会返回
400 范围内除 404 以外的状态码，例如 401、403 或 406，这些都是常见情况。
像 LinkedIn 这样的服务器会返回 999。

如果你已经手动验证某个外部链接是有效的，但检查器未能获得成功状态，可以在 URL
中添加查询参数 `?link-check=no`；如果已有其他查询参数，则使用 `&link-check=no`。
例如，以下 URL 会被链接检查器忽略：

- <https:/some-example.org?link-check=no>
- <https:/some-example.org?other-param=value&link-check=no>

### `WARNINGS in build log?` {.notranslate lang=en}

如果该检查失败，请查看 `BUILD` 日志中 `npm run log:build` 步骤下的内容，寻找其他潜在问题。
如果你不确定如何恢复，请向维护者寻求帮助。

#### 站点本地链接始终使用路径 {#avoid-external-site-local-links}

链接到 OpenTelemetry 网站内部页面时，请使用本地路径，而不是外部链接。否则构建会发出警告。

要解决该构建警告，只保留完整 URL 的路径部分：

| ❌ 不要使用                              | ✅ 改用           |
| ---------------------------------------- | ---------------- |
| `https://opentelemetry.io/docs/concepts/` | `/docs/concepts/` |
| `https://www.opentelemetry.io/blog/...`  | `/blog/...`      |

使用本地路径可以确保：

- 站点本地页面在同一浏览器标签中打开：外部链接会打开新标签，这不是站点本地导航的期望行为
- 本地化链接处理按预期工作：链接会自动加上对应语言代码前缀
- 本地路径更容易进行链接检查，也不会不必要地填充链接缓存

<details>
<summary>维护者说明</summary>

以下代码会强制执行本节描述的链接要求：

- 发出此警告的 render-link hook：
  [`layouts/_markup/render-link.html`](https://github.com/open-telemetry/opentelemetry.io/blob/main/layouts/_markup/render-link.html)
- 自动将完整 URL 转换为本地路径的脚本：
  [`scripts/content-modules/adjust-pages/`](https://github.com/open-telemetry/opentelemetry.io/tree/main/scripts/content-modules/adjust-pages)

</details>

### `LOCALIZATION` guidelines {.notranslate lang=en #localization}

该检查会强制执行可机械验证的[本地化指南](../localization/)，例如[不要在本地化之间复制图片和其他资产](../localization/#images)，
这些内容尚未被其他检查覆盖。

如果该检查失败，请在本地运行 `npm run fix:l10n` 并将更改通过新的提交推送。

### `TEST (excluding test:base)` {.notranslate lang=en}

运行 `npm run test:compound-tests`，该命令会执行复合型 `test:*-*` NPM 脚本
（例如 Netlify edge-function 测试）。它**不会**运行 `test:base`。
