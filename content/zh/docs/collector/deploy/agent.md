---
title: Agent 部署模式
linkTitle: Agent 模式
description: 将信号发送到 Collector，再导出到后端
aliases: [/docs/collector/deployment/agent]
weight: 200
default_lang_commit: 353d85648276700822d253b203ec799365dc44e6
drifted_from_default: true
cSpell:ignore: prometheusremotewrite
---

在 agent 部署模式中，遥测信号可以来自：

- 使用 OpenTelemetry SDK [插桩][instrumentation]并采用 [OpenTelemetry 协议（OTLP）][otlp]的应用。
- 使用 OTLP 导出器的 Collector。

这些信号会发送到与应用并行运行或位于同一主机上的 [Collector][collector] 实例，例如 sidecar 或 DaemonSet。

每个客户端 SDK 或下游 Collector 都会配置一个 Collector 实例地址：

![去中心化 Collector 部署概念](../../img/otel-agent-sdk.svg)

1. 在应用中，SDK 被配置为将 OTLP 数据发送到 Collector。
2. Collector 被配置为将遥测数据发送到一个或多个后端。

## 示例 {#example}

在这个 agent 部署模式示例中，先使用 OpenTelemetry Java SDK 手动为一个 [Java 应用导出指标][instrument-java-metrics]进行插桩，
其中包含默认的 `OTEL_METRICS_EXPORTER` 值 `otlp`。
然后，使用你的 Collector 地址配置 [OTLP 导出器][otlp-exporter]。例如：

```shell
export OTEL_EXPORTER_OTLP_ENDPOINT=http://collector.example.com:4318
```

在 `collector.example.com:4318` 提供服务的 Collector 将被配置为：

{{< tabpane text=true >}} {{% tab Traces %}}

```yaml
receivers:
  otlp: # 应用发送链路数据的 OTLP 接收器
    protocols:
      http:
        endpoint: 0.0.0.0:4318

exporters:
  otlp/jaeger: # Jaeger 直接支持 OTLP
    endpoint: https://jaeger.example.com:4317
    sending_queue:
      batch:

service:
  pipelines:
    traces/dev:
      receivers: [otlp]
      exporters: [otlp/jaeger]
```

{{% /tab %}} {{% tab Metrics %}}

```yaml
receivers:
  otlp: # 应用发送指标的 OTLP 接收器
    protocols:
      http:
        endpoint: 0.0.0.0:4318

exporters:
  prometheusremotewrite: # PRW 导出器，用于将指标导入到后端
    endpoint: https://prw.example.com/v1/api/remote_write
    sending_queue:
      batch:

service:
  pipelines:
    metrics/prod:
      receivers: [otlp]
      exporters: [prometheusremotewrite]
```

{{% /tab %}} {{% tab Logs %}}

```yaml
receivers:
  otlp: # 应用发送日志的 OTLP 接收器
    protocols:
      http:
        endpoint: 0.0.0.0:4318

exporters:
  file: # 文件导出器，用于将日志写入本地文件
    path: ./app42_example.log
    rotation:

service:
  pipelines:
    logs/dev:
      receivers: [otlp]
      exporters: [file]
```

{{% /tab %}} {{< /tabpane >}}

若要端到端探索这种模式，请参阅 [Java][java-otlp-example] 或 [Python][py-otlp-example] 示例。

## 权衡 {#tradeoffs}

下面是使用 agent collector 的主要优缺点：

优点：

- 简单易上手
- 应用与 Collector 之间是一对一映射，清晰明了

缺点：

- 团队和基础设施资源的可扩展性有限
- 对复杂或持续演进的部署不够灵活

[instrumentation]: /docs/languages/
[otlp]: /docs/specs/otel/protocol/
[collector]: /docs/collector/
[instrument-java-metrics]: /docs/languages/java/api/#meterprovider
[otlp-exporter]: /docs/specs/otel/protocol/exporter/
[java-otlp-example]: https://github.com/open-telemetry/opentelemetry-java-docs/tree/main/otlp
[py-otlp-example]: https://opentelemetry-python.readthedocs.io/en/stable/examples/metrics/instruments/README.html
