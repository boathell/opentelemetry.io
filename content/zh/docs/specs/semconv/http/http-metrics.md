---
title: HTTP 指标语义约定
linkTitle: 指标
external_source:
  profile: semconv-zh
  path: docs/http/http-metrics.md
  source_hash: sha256:d1699b5d2e50d45cd9f22fd7f52d98868cb723cf63609f59762bdf7215d08591

---

**状态**：[混合状态][DocumentStatus]

本节所述约定专用于 HTTP。发生 HTTP 操作时，
会生成并报告与这些操作相关的指标事件，以便深入了解
这些操作。为指标事件添加 HTTP 属性后，可以进行精细筛选。

**免责声明：** 这是首批 HTTP 指标仪器和属性，未来可能还会增加更多内容。

<!-- START doctoc -->

- [HTTP 服务器](#http-server)
  - [指标：`http.server.request.duration`](#metric-httpserverrequestduration)
  - [指标：`http.server.active_requests`](#metric-httpserveractive_requests)
  - [指标：`http.server.request.body.size`](#metric-httpserverrequestbodysize)
  - [指标：`http.server.response.body.size`](#metric-httpserverresponsebodysize)
- [HTTP 客户端](#http-client)
  - [指标：`http.client.request.duration`](#metric-httpclientrequestduration)
  - [指标：`http.client.request.body.size`](#metric-httpclientrequestbodysize)
  - [指标：`http.client.response.body.size`](#metric-httpclientresponsebodysize)
  - [指标：`http.client.open_connections`](#metric-httpclientopen_connections)
  - [指标：`http.client.connection.duration`](#metric-httpclientconnectionduration)
  - [指标：`http.client.active_requests`](#metric-httpclientactive_requests)

<!-- END doctoc -->

> [!IMPORTANT]
> 对于目前仍采用
> [本文档 v1.20.0 版本](https://github.com/open-telemetry/opentelemetry-specification/blob/v1.20.0/specification/metrics/semantic_conventions/http-metrics.md)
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

## HTTP 服务器 {#http-server}

### 指标：`http.server.request.duration` {#metric-httpserverrequestduration}

此指标为[推荐][MetricRecommended]。

当此指标与 HTTP 服务器 Span 一同报告时，指标值 SHOULD（应）与该 Span 的持续时间相同。

此指标 SHOULD（应）使用 [`ExplicitBucketBoundaries` 建议参数](https://github.com/open-telemetry/opentelemetry-specification/blob/v1.58.0/specification/metrics/api.md#instrument-advisory-parameters)指定，参数值为 `[ 0.005, 0.01, 0.025, 0.05, 0.075, 0.1, 0.25, 0.5, 0.75, 1, 2.5, 5, 7.5, 10 ]`。

<!-- semconv metric.http.server.request.duration -->
<!-- otel-l10n:generated-block -->
<!-- endsemconv -->

### 指标：`http.server.active_requests` {#metric-httpserveractive_requests}

此指标为[选择性启用][MetricOptIn]。

<!-- semconv metric.http.server.active_requests -->
<!-- otel-l10n:generated-block -->
<!-- endsemconv -->

### 指标：`http.server.request.body.size` {#metric-httpserverrequestbodysize}

此指标为[选择性启用][MetricOptIn]。

<!-- semconv metric.http.server.request.body.size -->
<!-- otel-l10n:generated-block -->
<!-- endsemconv -->

### 指标：`http.server.response.body.size` {#metric-httpserverresponsebodysize}

此指标为[选择性启用][MetricOptIn]。

<!-- semconv metric.http.server.response.body.size -->
<!-- otel-l10n:generated-block -->
<!-- endsemconv -->

## HTTP 客户端 {#http-client}

### 指标：`http.client.request.duration` {#metric-httpclientrequestduration}

此指标为[推荐][MetricRecommended]。

当此指标与 HTTP 客户端 Span 一同报告时，指标值 SHOULD（应）与该 Span 的持续时间相同。

此指标 SHOULD（应）使用 [`ExplicitBucketBoundaries` 建议参数](https://github.com/open-telemetry/opentelemetry-specification/blob/v1.58.0/specification/metrics/api.md#instrument-advisory-parameters)指定，参数值为 `[ 0.005, 0.01, 0.025, 0.05, 0.075, 0.1, 0.25, 0.5, 0.75, 1, 2.5, 5, 7.5, 10 ]`。

<!-- semconv metric.http.client.request.duration -->
<!-- otel-l10n:generated-block -->
<!-- endsemconv -->

### 指标：`http.client.request.body.size` {#metric-httpclientrequestbodysize}

此指标为[选择性启用][MetricOptIn]。

<!-- semconv metric.http.client.request.body.size -->
<!-- otel-l10n:generated-block -->
<!-- endsemconv -->

### 指标：`http.client.response.body.size` {#metric-httpclientresponsebodysize}

此指标为[选择性启用][MetricOptIn]。

<!-- semconv metric.http.client.response.body.size -->
<!-- otel-l10n:generated-block -->
<!-- endsemconv -->

### 指标：`http.client.open_connections` {#metric-httpclientopen_connections}

此指标为[选择性启用][MetricOptIn]。

<!-- semconv metric.http.client.open_connections -->
<!-- otel-l10n:generated-block -->
<!-- endsemconv -->

### 指标：`http.client.connection.duration` {#metric-httpclientconnectionduration}

此指标 SHOULD（应）使用 [`ExplicitBucketBoundaries` 建议参数](https://github.com/open-telemetry/opentelemetry-specification/blob/v1.58.0/specification/metrics/api.md#instrument-advisory-parameters)指定，参数值为 `[ 0.01, 0.02, 0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10, 30, 60, 120, 300 ]`。

此指标为[选择性启用][MetricOptIn]。

<!-- semconv metric.http.client.connection.duration -->
<!-- otel-l10n:generated-block -->
<!-- endsemconv -->

### 指标：`http.client.active_requests` {#metric-httpclientactive_requests}

**状态**：[开发中][DocumentStatus]

此指标为[选择性启用][MetricOptIn]。

<!-- semconv metric.http.client.active_requests -->
<!-- otel-l10n:generated-block -->
<!-- endsemconv -->

[DocumentStatus]: /docs/specs/otel/document-status
[MetricRecommended]: /docs/specs/semconv/general/metric-requirement-level.md#recommended
[MetricOptIn]: /docs/specs/semconv/general/metric-requirement-level.md#opt-in
