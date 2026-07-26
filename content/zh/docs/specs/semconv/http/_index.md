---
title: HTTP 语义约定
linkTitle: HTTP
external_source:
  profile: semconv-zh
  path: docs/http/README.md
  source_hash: sha256:915011ac32351cc9ffbe1d64ae8a6d9e40e244379db50a33ab9efe01ea2331a1

---

**状态**：[混合状态][DocumentStatus]

本文档定义 HTTP Span、指标和日志的语义约定。
这些约定适用于 http 和 https 方案，
以及 1.1、2 和 SPDY 等各种 HTTP 版本。

> [!IMPORTANT]
> 对于目前仍采用
> [本文档 v1.20.0 版本](https://github.com/open-telemetry/opentelemetry-specification/blob/v1.20.0/specification/trace/semantic_conventions/http.md)
> （或更早版本）的现有 HTTP 插桩实现：
>
> * SHOULD NOT：在 HTTP 语义约定标记为稳定之前，
>   不应更改其默认生成的数据所采用的 HTTP 或网络约定版本。
>   HTTP 稳定化还将包括一组核心网络约定的稳定化，
>   这些约定同样用于 HTTP 插桩实现。
>   这些约定包括但不限于属性、指标和 Span 名称以及计量单位。
> * SHOULD：应在现有主版本中引入环境变量 `OTEL_SEMCONV_STABILITY_OPT_IN`，
>   其值为以逗号分隔的、特定于类别的值列表
>   （例如 http、databases、messaging）。该列表包括以下值：
>   * `http` - 按照新的稳定版 HTTP 和网络约定生成数据，
>     并停止按照该插桩实现此前使用的旧版实验性 HTTP 和网络约定生成数据。
>   * `http/dup` - 同时按照旧版和稳定版 HTTP 与网络约定生成数据，
>     从而实现平滑过渡。
>   * 默认行为（未提供上述任一值时）是继续按照
>     该插桩实现此前使用的旧版实验性 HTTP 和网络约定生成数据。
>   * 注意：如果两个值同时存在，
>     `http/dup` 的优先级高于 `http`。
> * SHOULD：自开始同时生成两套约定之日起，
>   应继续维护现有主版本
>   至少六个月（至少提供安全补丁）。
> * SHOULD：应在下一个主版本中移除该环境变量。

针对以下信号定义了 HTTP 语义约定：

* [HTTP Span](/docs/specs/semconv/http/http-spans/)：HTTP 客户端和服务器 *Span* 的语义约定。
* [HTTP 指标](/docs/specs/semconv/http/http-metrics/)：HTTP 客户端和服务器 *指标* 的语义约定。
* [HTTP 异常](/docs/specs/semconv/http/http-exceptions/)：HTTP 客户端和服务器 *异常* 的语义约定。

有关从非稳定版约定迁移到稳定版约定的帮助，请参阅[迁移指南](/docs/specs/semconv/non-normative/http-migration/)。

[DocumentStatus]: /docs/specs/otel/document-status
