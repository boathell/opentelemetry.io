---
title: 文档风格指南
description: 编写 OpenTelemetry 文档时的术语和风格指南。
linkTitle: 风格指南
weight: 20
params:
  alertExamples: |
    > [!TIP]
    >
    > 如果你在编写新内容，通常优先使用这种 blockquote alert 语法，
    > 而不是 Docsy 的
    > [alert shortcode](https://www.docsy.dev/docs/content/shortcodes/#alert)。

    > [!WARNING] :warning: 需要空行！
    >
    > 本站使用 [Prettier] 格式化工具，它要求 alert 标记/标题与 alert 正文之间有一个空行。
default_lang_commit: 353d85648276700822d253b203ec799365dc44e6
drifted_from_default: true
cSpell:ignore: postgre
---

OpenTelemetry 还没有官方的风格指南，当前版本的 OpenTelemetry 文档风格受到以下风格指南的启发：

- [Google 开发者文档风格指南](https://developers.google.com/style)
- [Kubernetes 风格指南](https://kubernetes.io/docs/contribute/style/style-guide/)

以下部分包含针对 OpenTelemetry 项目的特定指导。

> [!NOTE]
>
> 我们的风格指南中许多要求都可以通过自动化执行：在提交[拉取请求][]（PR）之前，
> 在本地机器上运行 `npm run fix:all` 并提交更改。
>
> 如果你遇到错误或 [PR 检查失败](../pr-checks)，请阅读我们的风格指南，
> 了解如何修复某些常见问题。

[拉取请求]:
  https://docs.github.com/en/get-started/learning-about-github/github-glossary#pull-request

## OpenTelemetry.io 单词列表 {#opentelemetryio-word-list}

请在整个网站上统一使用 OpenTelemetry 特定术语和词语：

- [OpenTelemetry](/docs/concepts/glossary/#opentelemetry) 和
  [OTel](/docs/concepts/glossary/#otel)
- [Collector](/docs/concepts/glossary/#collector)
- [OTEP](/docs/concepts/glossary/#otep)
- [OpAMP](/docs/concepts/glossary/#opamp)

完整的 OpenTelemetry 术语及其定义请参阅[术语表](/docs/concepts/glossary/)。

确保正确书写专有名词（例如其他 CNCF 项目或第三方工具）并使用原始大写字母。例如，
书写 `PostgreSQL` 而不是 `postgre`。完整列表请查看
[`.textlintrc.yml`](https://github.com/open-telemetry/opentelemetry.io/blob/main/.textlintrc.yml) 文件。

## Markdown

站点页面使用 [Goldmark][] Markdown 渲染器支持的 Markdown 语法编写。完整的 Markdown
扩展列表请参阅 [Goldmark][]。

你也可以使用以下 Markdown 扩展：

- [Alerts](#alerts)
- [Emojis][]：可用 emoji 的完整列表请参阅 Hugo 文档中的 [Emojis][]。

[Emojis]: https://gohugo.io/quick-reference/emojis/

### Alerts {#alerts}

你可以使用以下扩展语法编写 alert：

- [GitHub-flavored Markdown][GFM]（GFM）[alerts][gfm-alerts]
- 用于自定义 alert 标题的 [Obsidian callout][] 语法

以下是两个示例：

```markdown
{{% _param alertExamples %}}
```

渲染效果如下：

{{% _param alertExamples %}}

关于 blockquote alert 语法的详细信息，请参阅 Docsy 文档中的 [Alerts][docsy-alerts]。

[gfm-alerts]:
  https://docs.github.com/en/contributing/style-guide-and-content-model/style-guide#alerts
[GFM]: https://github.github.com/gfm/
[Goldmark]: https://gohugo.io/configuration/markup/#goldmark
[docsy-alerts]: https://www.docsy.dev/docs/content/adding-content/#alerts
[Obsidian callout]: https://help.obsidian.md/callouts

### 引用链接 {#link-references}

使用 Markdown [引用链接][]时，优先使用折叠形式 `[text][]`，而不是快捷形式 `[text]`。
虽然两者都是有效的 [CommonMark][]，但快捷形式并不总能被所有 Markdown 工具一致识别。
特别是，如果你写了 `[example]` 却忘记定义，[markdownlint][] linter 不会发出警告[^md052]，
文本会静默渲染为字面量 `[example]`，而不是链接。使用折叠形式 `[example][]` 时，
linter 会立即发现缺少定义。

[^md052]:
    具体来说，内置 [MD052][] 规则（`reference-links-images`）默认只检查折叠和完整引用形式。
    它的 `shortcut_syntax` 选项可以包含快捷引用，但实际效果不佳。

[MD052]: https://github.com/DavidAnson/markdownlint/blob/main/doc/md052.md

这由自定义规则 `no-shortcut-ref-link` 强制执行。运行 `npm run fix:markdown`
可自动转换快捷引用。

[CommonMark]: https://spec.commonmark.org/0.31.2/#reference-link
[引用链接]: https://spec.commonmark.org/0.31.2/#reference-link

### Markdown 检查 {#markdown-standards}

为了增强 Markdown 文件的标准性和一致性，所有文件都应遵循由 [markdownlint][]
强制执行的规则。完整列表请查看 [.markdownlint.yaml][] 和 [.markdownlint-cli2.yaml][] 文件。

当某条规则确有合理例外时，使用 `markdownlint-disable` 指令来抑制该规则警告。
详情请参阅 [markdownlint 文档](https://github.com/DavidAnson/markdownlint#configuration)。

我们还会强制执行 Markdown [文件格式](#file-format)，并去除文件末尾空格。
因此不能使用两个或更多空格的[换行语法][]；请改用 `<br>` 或重新格式化文本。

## 拼写检查 {#spell-checking}

使用 [CSpell](https://github.com/streetsidesoftware/cspell) 确保所有文本拼写正确。

如果 `cspell` 报告 “Unknown word”，请检查该单词是否拼写正确。如果正确，请将它添加到以下位置之一：

- 页面 front matter 中的页面本地 `cSpell:ignore` 列表。详情见下文。
- 你的语言环境专用词表文件。
- 通用 [all-words.txt][] 词表。

[all-words.txt]:
  https://github.com/open-telemetry/opentelemetry.io/blob/main/.cspell/all-words.txt

### 页面本地 `cSpell:ignore` 列表 {#page-local-cspellignore-list}

如果未知词只出现在一个或少数页面中，请将它添加到页面 front matter 中的页面本地
`cSpell:ignore` 列表：

```markdown
---
title: PageTitle
cSpell:ignore: <word>
---
```

对于非 Markdown 文件，请在适合文件上下文的注释行中添加 `cSpell:ignore <word>`。
例如，在 [registry](/ecosystem/registry/) 条目 YAML 文件中，它可能如下所示：

```yaml
# cSpell:ignore <word>
title: registryEntryTitle
```

### 词表文件 {#word-list-files}

如果未知词出现在多个页面中，或它是技术术语，请将它添加到你的语言环境专用词表文件。
词表文件位于 [.cspell/][] 目录。

如果该词在所有语言环境中的拼写都正确，例如 `opamp`，请将它添加到 [all-words.txt][] 文件。

[.cspell/]:
  https://github.com/open-telemetry/opentelemetry.io/blob/main/.cspell/

## 文件格式 {#file-format}

我们使用 [Prettier][] 强制执行文件格式。调用方式如下：

- `npm run fix:format` 格式化所有文件
- `npm run fix:format:diff` 只格式化自上次提交以来发生变化的文件
- `npm run fix:format:staged` 只格式化已暂存、将进入下一次提交的文件

## 文件名 {#file-names}

所有文件名都应采用[短横线命名](https://en.wikipedia.org/wiki/Letter_case#Kebab_case)。

## 修复验证问题 {#fixing-validation-issues}

要了解如何修复验证问题，请参阅 [PR 检查](../pr-checks)。

[.markdownlint.yaml]:
  https://github.com/open-telemetry/opentelemetry.io/blob/main/.markdownlint.yaml
[.markdownlint-cli2.yaml]:
  https://github.com/open-telemetry/opentelemetry.io/blob/main/.markdownlint-cli2.yaml
[换行语法]: https://www.markdownguide.org/basic-syntax/#line-breaks
[markdownlint]: https://github.com/DavidAnson/markdownlint
[Prettier]: https://prettier.io
