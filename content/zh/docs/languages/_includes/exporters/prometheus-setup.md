---
default_lang_commit: 353d85648276700822d253b203ec799365dc44e6
drifted_from_default: true
---

## Prometheus

要将你的指标数据发送到 [Prometheus](https://prometheus.io/)，
你可以选择：

- [启用 Prometheus 的 OTLP 接收器](https://prometheus.io/docs/guides/opentelemetry/#enable-the-otlp-receiver)并使用
  [OTLP 导出器](#otlp)（最佳实践），或者
- 使用 Prometheus 导出器。这是一种 `MetricReader`，会启动一个 HTTP 服务器，根据请求收集指标并将数据序列化为 Prometheus 文本格式。

### 后端设置 {#prometheus-setup}

若要运行 Prometheus server 后端并开始抓取指标，请参阅
[Prometheus 入门指南](https://prometheus.io/docs/prometheus/latest/getting_started/)。

若要启用 OTLP Receiver，请参阅
[Prometheus 启用 OTLP Receiver 指南](https://prometheus.io/docs/guides/opentelemetry/#enable-the-otlp-receiver)。
