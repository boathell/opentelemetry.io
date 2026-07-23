---
title: OpenTelemetry
description: 遥测数据的开放标准
developer_note:
  下文所用的 blocks/cover 短代码将使用文件名中包含 "background" 的图像文件作为背景图。
params:
  btn-lg: class="btn btn-lg btn-{1}" role="button"
  show_banner: true
default_lang_commit: 353d85648276700822d253b203ec799365dc44e6
drifted_from_default: true
---

{{% blocks/cover image_anchor="top" height="max td-below-navbar" %}}

<!-- prettier-ignore -->
![OpenTelemetry](/img/logos/opentelemetry-horizontal-color.svg)
{.otel-logo}

<!-- prettier-ignore -->
{{% param description %}}
{.display-6}

<!-- prettier-ignore -->
<div class="td-cta-buttons my-5">
  <a {{% _param btn-lg primary %}} href="docs/what-is-opentelemetry/">
    了解更多
  </a>
  <a {{% _param btn-lg secondary %}} href="docs/demo/">
    尝试 Demo
  </a>
</div>

{{% /blocks/cover %}}

{{< homepage/hero-search placeholder="搜索 OpenTelemetry 文档..." >}}

{{% homepage/intro-section image="/img/homepage/collector-pipeline.svg" imageAlt="OpenTelemetry 概览" %}}

**OpenTelemetry** 是面向云原生软件的开源可观测性框架。它提供一组统一的 API、库、agent 和
collector 服务，用于从应用程序中捕获分布式 trace 和指标。

OpenTelemetry 建立在 OpenTracing 和 OpenCensus 项目的多年经验之上，并结合了社区中优秀的理念和实践。

{{% /homepage/intro-section %}}

{{< homepage/main-features >}}

{{% homepage/main-feature
      title="厂商中立的插桩"
      image="/img/homepage/data-sources.svg"
      imagePosition="left" %}}

使用 OpenTelemetry API 和 SDK 对代码插桩一次。将遥测数据导出到任何可观测性后端：Jaeger、
Prometheus、商业厂商，或你自己的方案。切换后端时无需修改应用代码。

{{% /homepage/main-feature %}}

{{% homepage/main-feature
      title="统一的可观测性信号"
      image="/img/homepage/unified-signals.svg"
      imagePosition="right" %}}

通过贯穿整个请求路径的共享上下文关联 trace、指标和日志。获得应用在所有组件与服务中的完整行为图景。

{{% /homepage/main-feature %}}

{{% homepage/main-feature
      title="随处运行"
      image="/img/homepage/global-deployment.svg"
      imagePosition="left" %}}

OpenTelemetry 100% 开源且厂商中立。可部署在本地、混合环境或多云环境中，具备完整灵活性且无锁定。
把工作负载放到对你最重要的位置。

{{% /homepage/main-feature %}}

{{< /homepage/main-features >}}

{{< homepage/signals-showcase title="可观测性信号" >}}
{{< homepage/signal name="Traces" image="/img/homepage/signal-traces.svg" url="/docs/concepts/signals/traces/" >}}
分布式 trace {{< /homepage/signal >}}
{{< homepage/signal name="Metrics" image="/img/homepage/signal-metrics.svg" url="/docs/concepts/signals/metrics/" >}}
随时间变化的测量值 {{< /homepage/signal >}}
{{< homepage/signal name="Logs" image="/img/homepage/signal-logs.svg" url="/docs/concepts/signals/logs/" >}}
带时间戳的记录 {{< /homepage/signal >}}
{{< homepage/signal name="Baggage" image="/img/homepage/signal-baggage.svg" url="/docs/concepts/signals/baggage/" >}}
上下文元数据 {{< /homepage/signal >}} {{< /homepage/signals-showcase >}}

{{< homepage/otel-features title="OpenTelemetry 功能" columns="2" >}}

{{< homepage/otel-feature image="/img/homepage/feature-auto-instrumentation.svg" title="自动插桩" url="/docs/concepts/instrumentation/zero-code/" >}}
通过面向流行框架和库的零代码插桩，在几分钟内开始使用。自动插桩 agent 可捕获 trace、指标和日志，
且无需修改源代码。 {{< /homepage/otel-feature >}}

{{< homepage/otel-feature image="/img/homepage/feature-pipeline.svg" title="Collector 管道" url="/docs/collector/" >}}
使用 OpenTelemetry Collector 处理、过滤和路由遥测数据。可作为 agent 或 gateway 部署，
以 200+ 个组件大规模接收、处理和导出遥测数据。 {{< /homepage/otel-feature >}}

{{< homepage/otel-feature image="/img/homepage/feature-observability.svg" title="上下文传播" url="/docs/concepts/context-propagation/" >}}
自动关联跨服务边界的 trace。分布式上下文贯穿整个请求路径，将日志、指标和 trace 连接成统一视图。
{{< /homepage/otel-feature >}}

{{< homepage/otel-feature image="/img/homepage/feature-multi-language.svg" title="多语言支持" url="/docs/languages/" >}}
为 Java、Kotlin、Python、Go、JavaScript、.NET、Ruby、PHP、Rust、C++、Swift 和 Erlang
等 12+ 语言提供原生 SDK。使用你偏好的语言，并获得一流的 OpenTelemetry 支持。
{{< /homepage/otel-feature >}}

{{< homepage/otel-feature image="/img/homepage/feature-production-ready.svg" title="稳定且生产就绪" url="/status/" >}}
所有主要语言的 tracing 和 metrics API 都已稳定。数千家组织在生产环境中运行 OpenTelemetry。
由 CNCF 和主要云提供商支持。 {{< /homepage/otel-feature >}}

{{< homepage/otel-feature image="/img/homepage/feature-openness.svg" title="开放规范" url="/docs/specs/status/" >}}
基于开放、厂商中立的 API、SDK 和传输协议（OTLP）规范构建。CNCF 下的透明治理确保长期稳定性和社区驱动的演进。
{{< /homepage/otel-feature >}}

{{< /homepage/otel-features >}}

{{< homepage/ecosystem-stats title="OpenTelemetry 生态系统" >}}
{{< homepage/stat type="languages" label="语言" url="/docs/languages/" >}}
{{< homepage/stat type="collector" label="Collector 组件" url="/docs/collector/" >}}
{{< homepage/stat type="registry" label="集成" url="/ecosystem/registry/" >}}
{{< homepage/stat type="vendors" label="厂商" url="/ecosystem/vendors/" >}}
{{< /homepage/ecosystem-stats >}}

{{< homepage/adopters-showcase
    title="受到行业领导者信赖"
    limit="10"
    ctaText="查看所有采用者"
    ctaUrl="/ecosystem/adopters/" >}}

{{% blocks/section color="secondary" type="cncf" %}}

**OpenTelemetry 是一个 [CNCF][] [毕业][graduated]项目**。<br> 这个项目是由
OpenTracing 和 OpenCensus 项目合并而诞生的。

[![CNCF logo][]][cncf]

[cncf]: https://cncf.io
[cncf logo]: /img/logos/cncf-white.svg
[graduated]: https://www.cncf.io/projects/

{{% /blocks/section %}}
