---
default_lang_commit: 353d85648276700822d253b203ec799365dc44e6
drifted_from_default: true
---

欢迎阅读 OpenTelemetry {{ $name }} 文档。本节介绍如何结合 {{ $name }} 使用
OpenTelemetry API 和 SDK 生成并收集指标、日志、链路等遥测数据。

这些页面旨在帮助你开始使用 OpenTelemetry {{ $name }}，并了解其当前能力和状态。

## 状态以及版本发布 {#status-and-releases}

OpenTelemetry {{ $name }} 的当前主要功能组件状态如下：

| 链路                | 指标                 | 日志              |
| ------------------- | -------------------- | ----------------- |
| {{ $tracesStatus }} | {{ $metricsStatus }} | {{ $logsStatus }} |

我们可以在 [Releases][] 中找到所有已发布的版本，包括[最新发布的版本][latest release]。 {{ $.Inner }}

[latest release]: <https://github.com/open-telemetry/opentelemetry-{{ $lang }}/releases/latest>
[Releases]: <https://github.com/open-telemetry/opentelemetry-{{ $lang }}/releases>
