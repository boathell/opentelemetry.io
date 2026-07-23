---
title: 广告服务
linkTitle: 广告
aliases: [adservice]
default_lang_commit: 353d85648276700822d253b203ec799365dc44e6
drifted_from_default: true
---

此服务根据上下文关键词为用户提供合适的广告。广告内容为商店中可用的商品。

[广告服务源码](https://github.com/open-telemetry/opentelemetry-demo/blob/main/src/ad/)

## 自动插桩 {#auto-instrumentation}

此服务依赖 OpenTelemetry Java 代理来自动插桩对 gRPC 等库的观测，并配置 OpenTelemetry SDK。
此代理通过 `-javaagent` 命令行参数传递到进程中。在 `Dockerfile` 中通过 `JAVA_TOOL_OPTIONS`
添加命令行参数，并在自动生成的 Gradle 启动脚本中使用。

```dockerfile
ENV JAVA_TOOL_OPTIONS=-javaagent:/app/opentelemetry-javaagent.jar
```

## 链路 {#traces}

### 向自动插桩的 Span 添加属性 {#add-attributes-to-auto-instrumented-spans}

在自动插桩的代码执行过程中，可以通过上下文获取当前的 Span：

```java
Span span = Span.current();
```

通过 `setAttribute` 方法可以向 Span 添加属性。在 `getAds` 函数中添加多个属性：

```java
span.setAttribute("app.ads.contextKeys", req.getContextKeysList().toString());
span.setAttribute("app.ads.contextKeys.count", req.getContextKeysCount());
```

### 添加 Span 事件 {#add-span-events}

可以使用 `addEvent` 方法向 Span 添加事件。在 `getAds` 函数中，当捕获异常时添加带属性的事件：

```java
span.addEvent("Error", Attributes.of(AttributeKey.stringKey("exception.message"), e.getMessage()));
```

### 设置 Span 状态 {#setting-span-status}

当操作结果为错误时，应使用 `setStatus` 方法相应地设置 Span 的状态。
在 `getAds` 函数中，当捕获异常时设置 Span 状态：

```java
span.setStatus(StatusCode.ERROR);
```

### 新建 Span {#create-new-spans}

可以通过 `Tracer.spanBuilder("spanName").startSpan()` 创建并启动新的 Span。
新建的 Span 应通过 `Span.makeCurrent()` 设置到上下文中。在 `getRandomAds` 函数中，
将创建一个新的 Span，设置到上下文中，执行操作，最后结束此 Span：

```java
// 手动创建并启动一个新的 Span
Tracer tracer = GlobalOpenTelemetry.getTracer("ad");
Span span = tracer.spanBuilder("getRandomAds").startSpan();

// 将 Span 设置到上下文中，这样子 Span 启动时父 Span 会被正确设置
try (Scope ignored = span.makeCurrent()) {

  Collection<Ad> allAds = adsMap.values();
  for (int i = 0; i < MAX_ADS_TO_SERVE; i++) {
    ads.add(Iterables.get(allAds, random.nextInt(allAds.size())));
  }
  span.setAttribute("app.ads.count", ads.size());

} finally {
  span.end();
}
```

## 指标 {#metrics}

### 初始化指标 {#initializing-metrics}

创建指标的第一步类似于创建 Span，需要初始化一个 `Meter` 实例，例如 `GlobalOpenTelemetry.getMeter("ad")`。
然后可以使用此 `Meter` 实例提供的构建方法来创建所需的指标工具，例如：

```java
meter
  .counterBuilder("app.ads.ad_requests")
  .setDescription("Counts ad requests by request and response type")
  .build();
```

### 桥接非 OTel 自定义指标（Prometheus 客户端库） {#bridging-non-otel-custom-metrics-prometheus-client-library}

广告服务还使用 [Prometheus Java 客户端库](https://github.com/prometheus/client_java)公开了一小组自定义指标，而不是使用 OpenTelemetry SDK。
这些指标会暴露在单独的 HTTP 端点上（`AD_PROMETHEUS_PORT` 上的 `/metrics`，默认端口为 `9465`），并由 OpenTelemetry Collector 的
[`prometheus` 接收器](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/receiver/prometheusreceiver)抓取，再转发到与 OTel SDK 指标相同的管道中：

```java
private static final Counter adsServedCounter =
    Counter.builder()
        .name("demo_ad_served_total")
        .help("Total number of ads served, labeled by category")
        .labelNames("category")
        .register();

HTTPServer prometheusServer =
    HTTPServer.builder().port(prometheusPort).buildAndStart();
```

> [!NOTE]
>
> 这里特意包含这个示例，是为了说明 OTel 采用过程中一种**常见模式**：组织往往已经拥有大量 Prometheus 插桩，例如库、第三方导出器或旧服务中的插桩，并希望在不一开始就重写所有内容的情况下，将这些指标接入 OpenTelemetry 原生管道。Collector 的 `prometheus` 接收器就是实现这种桥接的组件。

对应的 Collector 配置如下：

```yaml
receivers:
  prometheus/ad:
    config:
      scrape_configs:
        - job_name: ad
          scrape_interval: 10s
          static_configs:
            - targets: ['ad:${env:AD_PROMETHEUS_PORT}']
```

> [!TIP]
>
> **建议**：把这种做法视为一种_过渡_模式。对于新的自定义指标，直接使用 OpenTelemetry SDK。对于已有的 Prometheus-client 指标，可以在修改相关代码时逐步迁移，或通过一次聚焦重构迁移。
>
> 混用 OpenTelemetry 和 Prometheus 遥测时常见的挑战包括：
>
> - **身份不一致**：`service.name` 和 `service.instance.id` 可能无法在两条管道之间对齐。
> - **双重心智模型**：Prometheus 和 OTel 使用不同概念（标签与属性、不同的语义约定），并配套不同 API、接入管道以及可能不同的富化规则。
> - **代码不一致**：旧指标使用 Prometheus client 调用，新指标使用 OTel API 调用，会让代码库缺少单一惯用风格。

### 当前生成的指标 {#current-metrics-produced}

注意：以下所有指标名称在 Prometheus/Grafana 中将 `.` 字符转换为 `_`。

#### 自定义指标 {#custom-metrics}

当前可用的自定义指标包括：

- `app.ads.ad_requests`（OpenTelemetry SDK）：广告请求计数器，包含维度以描述请求是否使用上下文关键词、响应是否为定向广告或随机广告。
- `demo_ad_served_total`（Prometheus 客户端库，由 Collector 抓取）：广告服务计数器，按 `category` 标记（例如 `telescopes`、`binoculars`、`random`）。
  参见上方的[桥接非 OTel 自定义指标](#bridging-non-otel-custom-metrics-prometheus-client-library)。

#### 自动插桩指标 {#auto-instrumented-metrics}

应用中还提供以下自动插桩的指标：

- [JVM 运行时指标](/docs/specs/semconv/runtime/jvm-metrics/)
- [RPC 延迟指标](/docs/specs/semconv/rpc/rpc-metrics/#rpc-server)

## 日志 {#logs}

广告服务使用 Log4J 进行日志记录，此日志系统由 OpenTelemetry Java 代理自动配置。

它会在日志记录中包含链路上下文，从而支持日志与链路的关联。
