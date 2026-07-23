---
title: 什么是 OpenTelemetry？
description: 简要说明 OpenTelemetry 是什么，不是什么。
aliases: [/about, /docs/concepts/what-is-opentelemetry, /otel]
weight: 150
default_lang_commit: 353d85648276700822d253b203ec799365dc44e6
drifted_from_default: true
cSpell:ignore: youtube
---

OpenTelemetry 是：

- 一个**[可观测性][observability]框架和工具包**，旨在促进[遥测数据][telemetry data]的：
  - [生成][instr]
  - 导出
  - [采集](../concepts/components/#collector)

  这些遥测数据包括[链路][traces]、[指标][metrics]和[日志][logs]。

- **开源**，并且**不绑定供应商和工具**。这意味着它可以与各种可观测性后端一起使用，
  包括 [Jaeger][] 和 [Prometheus][] 这类开源工具以及商业产品。
  OpenTelemetry **本身不是**可观测性后端。

OpenTelemetry 的一个主要目标是让你能够轻松地为应用和系统添加插桩，
而不受所用编程语言、基础设施和运行时环境限制。

遥测数据的后端（存储）和前端（可视化）会有意留给其他工具处理。

<div class="td-max-width-on-larger-screens">
{{< youtube iEEIabOha8U >}}
</div>

如需观看本系列的更多视频和其他资源，请参见[接下来做什么？](#what-next)。

## 什么是可观测性？ {#what-is-observability}

[可观测性][observability]是通过检查系统输出来理解系统内部状态的能力。

在软件中，这通常通过分析链路、指标和日志等遥测数据来实现。

要使系统可观测，必须对其进行[插桩][instr]。也就是说，代码必须发出[链路][traces]、[指标][metrics]或[日志][logs]。
然后，插桩数据必须发送到可观测性后端。

## 为什么选择 OpenTelemetry？ {#why-opentelemetry}

随着云计算、微服务架构的兴起和日益复杂的业务需求，软件和基础设施的[可观测性][observability]需求比以往任何时候都要强烈。

OpenTelemetry 满足可观测性的需求，并遵循两个关键原则：

1. 你所生成的数据归属于你自己，不会被供应商锁定。
2. 你只需要学习一套 API 和约定。

这两个原则的结合赋予团队和组织在当今现代计算世界中所需的灵活性。

如果你想了解更多信息，请查阅 OpenTelemetry 的[使命、愿景和价值观](/community/mission/)。

## 主要的 OpenTelemetry 组件 {#main-opentelemetry-components}

OpenTelemetry 包括以下主要组件：

- 适用于所有组件的[规范](/docs/specs/otel)
- 定义遥测数据形状的标准[协议](/docs/specs/otlp/)
- 为常见遥测数据类型定义标准命名方案的[语义约定](/docs/specs/semconv/)
- 定义如何生成遥测数据的 API
- 实现规范、API 和遥测数据导出的[语言 SDK](../languages)
- 实现常见库和框架插桩的[库生态系统](/ecosystem/registry)
- 可自动生成遥测数据的自动插桩组件，无需更改代码
- [OpenTelemetry Collector](../collector)：接收、处理和导出遥测数据的代理
- 各种其他工具，
  如[用于 Kubernetes 的 OpenTelemetry Operator](../platforms/kubernetes/operator/)、
  [OpenTelemetry Helm Charts](../platforms/kubernetes/helm/) 和
  [FaaS 的社区资产](../platforms/faas/)

OpenTelemetry 广泛应用于许多已集成 OpenTelemetry 并提供默认可观测性的[库、服务和应用](/ecosystem/integrations/)。

OpenTelemetry 得到众多[供应商](/ecosystem/vendors/)的支持，其中许多为 OpenTelemetry 提供商业支持并直接为此项目做贡献。

## 可扩展性 {#extensibility}

OpenTelemetry 被设计为可扩展的。一些扩展 OpenTelemetry 的例子包括：

- 向 OpenTelemetry Collector 添加接收器以支持来自自定义源的遥测数据
- 将自定义插桩库加载到 SDK 中
- 创建适用于特定用例的 SDK 或 Collector [发行版](../concepts/distributions/)
- 为尚不支持 OpenTelemetry 协议（OTLP）的自定义后端创建新的导出器
- 为非标准上下文传播格式创建自定义传播器

尽管大多数用户可能不需要扩展 OpenTelemetry，但此项目几乎每个层面都可以实现扩展。

## 历史 {#history}

OpenTelemetry 是 [Cloud Native Computing Foundation][]（CNCF）的一个项目，是由
[OpenTracing](https://opentracing.io) 和 [OpenCensus](https://opencensus.io) 两个项目[合并][merger]而成的。
原来这两个项目都是为解决同样的问题而创建的：缺乏一种标准的方法来为代码进行插桩并将遥测数据发送到可观测性后端。
由于这两个项目都无法独立解决这个问题，所以将其合并成立了 OpenTelemetry，吸收了双方的优势，提供了统一的解决方案。

如果你目前正在使用 OpenTracing 或 OpenCensus，你可以在[迁移指南](../compatibility/migration/)中了解如何迁移到 OpenTelemetry。

[merger]:
  https://www.cncf.io/blog/2019/05/21/a-brief-history-of-opentelemetry-so-far/

## 接下来做什么？ {#what-next}

- 参阅[入门指南](../getting-started/) &mdash; 立即开始！
- 了解 [OpenTelemetry 的概念](../concepts/)。
- [观看视频][Watch videos]，包括 [OTel for beginners][] 或其他[播放列表][playlists]。
- 注册参加[培训](/training)，包括**免费课程** [Getting started with OpenTelemetry](/training/#courses)。

[Cloud Native Computing Foundation]: https://www.cncf.io
[instr]: ../concepts/instrumentation
[Jaeger]: https://www.jaegertracing.io/
[logs]: ../concepts/signals/logs/
[metrics]: ../concepts/signals/metrics/
[observability]: ../concepts/observability-primer/#what-is-observability
[OTel for beginners]:
  https://www.youtube.com/playlist?list=PLVYDBkQ1TdyyWjeWJSjXYUaJFVhplRtvN
[playlists]: https://www.youtube.com/@otel-official/playlists
[Prometheus]: https://prometheus.io/
[telemetry data]: ../concepts/signals/
[traces]: ../concepts/signals/traces/
[Watch videos]: https://www.youtube.com/@otel-official
