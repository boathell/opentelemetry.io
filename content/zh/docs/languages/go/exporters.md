---
title: 导出器
aliases: [exporting_data]
weight: 50
default_lang_commit: 353d85648276700822d253b203ec799365dc44e6
drifted_from_default: true
# prettier-ignore
cSpell:ignore: autoexport otlplog otlploggrpc otlploghttp otlpmetric otlpmetricgrpc otlpmetrichttp otlptrace otlptracegrpc otlptracehttp sdkmetric sdktrace stdoutlog stdouttrace
---

{{% docs/languages/exporters/intro %}}

## 使用环境变量自动配置导出器 {#automatic-exporter-configuration-with-environment-variables}

你可以使用
[`go.opentelemetry.io/contrib/exporters/autoexport`](https://pkg.go.dev/go.opentelemetry.io/contrib/exporters/autoexport)
包，通过[标准 OpenTelemetry 环境变量](/docs/specs/otel/configuration/sdk-environment-variables/)自动配置导出器。

该包提供的工厂函数会读取**导出器选择器**环境变量，并在运行时选择和初始化相应的导出器：

| 函数                                                                                                     | 环境变量                | 说明             |
| -------------------------------------------------------------------------------------------------------- | ----------------------- | ---------------- |
| [`NewSpanExporter`](https://pkg.go.dev/go.opentelemetry.io/contrib/exporters/autoexport#NewSpanExporter) | `OTEL_TRACES_EXPORTER`  | 创建链路导出器   |
| [`NewMetricReader`](https://pkg.go.dev/go.opentelemetry.io/contrib/exporters/autoexport#NewMetricReader) | `OTEL_METRICS_EXPORTER` | 创建指标读取器   |
| [`NewLogExporter`](https://pkg.go.dev/go.opentelemetry.io/contrib/exporters/autoexport#NewLogExporter)   | `OTEL_LOGS_EXPORTER`    | 创建日志导出器   |

选择器变量支持的值包括 `otlp`（默认值）和 `none`。对于 `OTEL_METRICS_EXPORTER`，还支持 `prometheus`。
选定导出器后，其配置（端点、标头、超时、协议等）会由底层 OTLP 导出器包从标准
[OTLP 导出器环境变量](/docs/languages/sdk-configuration/otlp-exporter/)中读取。

示例用法：

```go
import (
	"context"

	"go.opentelemetry.io/contrib/exporters/autoexport"
	sdkmetric "go.opentelemetry.io/otel/sdk/metric"
	sdktrace "go.opentelemetry.io/otel/sdk/trace"
)

func main() {
	ctx := context.Background()

	// 使用环境变量创建 trace exporter
	spanExporter, err := autoexport.NewSpanExporter(ctx)
	if err != nil {
		// 处理错误
	}

	// 使用 exporter 创建 trace provider
	tracerProvider := sdktrace.NewTracerProvider(
		sdktrace.WithBatcher(spanExporter),
	)

	// 使用环境变量创建 metric reader
	metricReader, err := autoexport.NewMetricReader(ctx)
	if err != nil {
		// 处理错误
	}

	// 使用 reader 创建 meter provider
	meterProvider := sdkmetric.NewMeterProvider(
		sdkmetric.WithReader(metricReader),
	)
}
```

> [!NOTE]
>
> 标准 OTLP 导出器包（`otlptracegrpc`、`otlptracehttp` 等）已经会读取大多数 OTLP 环境变量，
> 例如 `OTEL_EXPORTER_OTLP_ENDPOINT`、`OTEL_EXPORTER_OTLP_HEADERS`、`OTEL_EXPORTER_OTLP_TIMEOUT`
> 和 `OTEL_EXPORTER_OTLP_COMPRESSION`。
>
> `autoexport` 包增加了对**导出器选择器变量**（`OTEL_TRACES_EXPORTER`、`OTEL_METRICS_EXPORTER`、`OTEL_LOGS_EXPORTER`）的支持，
> 用于选择要使用的导出器实现。这种分离方式避免在未显式导入时打包导出器依赖（例如 gRPC），从而让二进制体积更小。
>
> 另请注意，Go SDK 目前不支持 `OTEL_SDK_DISABLED`。

有关 Go SDK 和 contrib 包支持哪些环境变量的完整概览，请参阅
[OpenTelemetry 规范兼容性矩阵](https://github.com/open-telemetry/opentelemetry-specification/blob/main/spec-compliance-matrix.md)。

## 控制台{#console}

控制台导出器适用于开发和调试任务，是最简单的设置方式。

### 控制台链路追踪{#console-traces}

[`go.opentelemetry.io/otel/exporters/stdout/stdouttrace`](https://pkg.go.dev/go.opentelemetry.io/otel/exporters/stdout/stdouttrace)
该包实现了将链路（traces）数据输出到控制台的导出器（exporter）。

### 控制台指标{#console-metrics}

[`go.opentelemetry.io/otel/exporters/stdout/stdoutmetric`](https://pkg.go.dev/go.opentelemetry.io/otel/exporters/stdout/stdoutmetric)
该包实现了将指标（metrics）数据输出到控制台的导出器。

### 控制台日志 (Experimental) {#console-logs}

[`go.opentelemetry.io/otel/exporters/stdout/stdoutlog`](https://pkg.go.dev/go.opentelemetry.io/otel/exporters/stdout/stdoutlog)
该包实现了将日志（logs）输出到控制台的导出器。

## OTLP{#otlp}

若你希望将 Trace 数据发送到 OTLP 端点（例如 [collector](/docs/collector) 或者
Jaeger >= v1.35.0），你需要配置一个 OTLP 导出器，将数据发送到对应地址。

### 基于 HTTP 的 OTLP 链路追踪{#otlp-traces-over-http}

[`go.opentelemetry.io/otel/exporters/otlp/otlptrace/otlptracehttp`](https://pkg.go.dev/go.opentelemetry.io/otel/exporters/otlp/otlptrace/otlptracehttp)
提供了使用 HTTP 协议，并以 protobuf 二进制格式作为载荷的 OTLP 链路导出器。

### 基于 gRPC 的 OTLP 链路追踪{#otlp-traces-over-grpc}

[`go.opentelemetry.io/otel/exporters/otlp/otlptrace/otlptracegrpc`](https://pkg.go.dev/go.opentelemetry.io/otel/exporters/otlp/otlptrace/otlptracegrpc)
提供了使用 gRPC 实现的 OTLP 链路导出器（exporter）。

### Jaeger{#jaeger}

从 v1.35.0 开始，Jaeger 支持以 OTLP 端点形式运行。你可以通过以下方式在 Docker 容器中试用：
[Jaeger](https://www.jaegertracing.io/)，并能够实现链路追踪可视化。

```shell
docker run -d --name jaeger \
  -e COLLECTOR_OTLP_ENABLED=true \
  -p 16686:16686 \
  -p 4317:4317 \
  -p 4318:4318 \
  jaegertracing/all-in-one:latest
```

### 基于 HTTP 的 OTLP 指标{#otlp-metrics-over-http}

[`go.opentelemetry.io/otel/exporters/otlp/otlpmetric/otlpmetrichttp`](https://pkg.go.dev/go.opentelemetry.io/otel/exporters/otlp/otlpmetric/otlpmetrichttp)
提供了使用 HTTP 协议，并以 protobuf 二进制格式作为载荷实现的 OTLP 指标导出器。

### 基于 gRPC 的 OTLP 指标{#otlp-metrics-over-grpc}

[`go.opentelemetry.io/otel/exporters/otlp/otlpmetric/otlpmetricgrpc`](https://pkg.go.dev/go.opentelemetry.io/otel/exporters/otlp/otlpmetric/otlpmetricgrpc)
提供了使用 gRPC 实现的 OTLP metrica 指标导出器。

### 通过 HTTP 的 OTLP 日志（Experimental）{#otlp-logs-over-http-experimental}

[`go.opentelemetry.io/otel/exporters/otlp/otlplog/otlploghttp`](https://pkg.go.dev/go.opentelemetry.io/otel/exporters/otlp/otlplog/otlploghttp)
提供了使用 HTTP 协议，并以 protobuf 二进制格式作为载荷实现的 OTLP 日志导出器。

### 通过 gRPC 的 OTLP 日志（Experimental）{#otlp-logs-over-grpc-experimental}

[`go.opentelemetry.io/otel/exporters/otlp/otlplog/otlploggrpc`](https://pkg.go.dev/go.opentelemetry.io/otel/exporters/otlp/otlplog/otlploggrpc)
提供了使用 gRPC 实现的 OTLP 日志导出器。

## Prometheus (Experimental){#prometheus-experimental}

Prometheus 导出器通过 Prometheus 抓取 HTTP 端点来报告指标。

[`go.opentelemetry.io/otel/exporters/prometheus`](https://pkg.go.dev/go.opentelemetry.io/otel/exporters/prometheus)
提供了 Prometheus 指标导出器的实现。

有关如何使用 Prometheus 导出器的更多信息，请参考
[prometheus example](https://github.com/open-telemetry/opentelemetry-go-contrib/tree/main/examples/prometheus)
