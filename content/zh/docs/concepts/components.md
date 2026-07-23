---
title: 组件
description: 构成 OpenTelemetry 的主要组件
aliases: [data-collection]
weight: 20
default_lang_commit: 99a39c5e4e51daba968bfbb3eb078be4a14ad363
---

OpenTelemetry 目前由以下几个主要组件构成：

- [规范](#specification)
- [Collector](#collector)
- [特定语言的 API 和 SDK 实现](#language-specific-api--sdk-implementations)
  - [插桩库](#instrumentation-libraries)
  - [导出器](#exporters)
  - [零代码插桩](#zero-code-instrumentation)
  - [资源检测器](#resource-detectors)
  - [跨服务传播器](#cross-service-propagators)
  - [采样器](#samplers)
- [Kubernetes Operator](#kubernetes-operator)
- [函数即服务（FaaS）资产](#function-as-a-service-assets)

OpenTelemetry 让你无需使用特定厂商的 SDK 和工具，就能生成和导出遥测数据。

## 规范 {#specification}

本节说明了所有实现都应遵循的跨语言要求和预期。除了术语定义之外，规范还定义了以下内容：

- **API:** 定义用于生成和关联链路、指标和日志数据的数据类型及操作。
- **SDK:** 定义 API 的特定语言实现所需满足的要求。配置、数据处理和导出概念也在这里定义。
- **数据:** 定义 OpenTelemetry 协议（OTLP），以及遥测后端可以支持的、与厂商无关的语义约定。

更多信息，请参见[规范](/docs/specs/)。

## Collector

OpenTelemetry Collector 是一个与厂商无关的代理，可以接收、处理和导出遥测数据。
它支持以多种格式接收遥测数据（例如 OTLP、Jaeger、Prometheus 以及许多商业/专有工具），并将数据发送到一个或多个后端。
它还支持在导出之前处理和过滤遥测数据。

更多信息，请参见 [Collector](/docs/collector/)。

## 特定语言的 API 和 SDK 实现 {#language-specific-api--sdk-implementations}

OpenTelemetry 还提供语言 SDK，让你可以使用所选语言的 OpenTelemetry API 生成遥测数据，并将这些数据导出到首选后端。
这些 SDK 还允许你集成常见库和框架的插桩库，以便在应用程序中进行手动插桩。

更多信息，请参见[插桩](/docs/concepts/instrumentation/)。

### 插桩库 {#instrumentation-libraries}

OpenTelemetry 支持大量组件，这些组件可以从受支持语言中的流行库和框架生成相关的遥测数据。
例如，HTTP 库的入站和出站 HTTP 请求会生成关于这些请求的数据。

OpenTelemetry 的一个愿景目标是让所有流行库默认具备可观测性，从而不再需要单独的依赖项。

更多信息，请参见[插桩库](/docs/concepts/instrumentation/libraries/)。

### 导出器 {#exporters}

{{% docs/languages/exporters/intro %}}

### 零代码插桩 {#zero-code-instrumentation}

如果适用，OpenTelemetry 的特定语言实现会提供一种无需修改源代码即可为应用程序添加插桩的方法。
虽然底层机制取决于具体语言，但零代码插桩会为你的应用程序添加 OpenTelemetry API 和 SDK 能力。
此外，它还可能添加一组插桩库和导出器依赖项。

更多信息，请参见[零代码插桩](/docs/concepts/instrumentation/zero-code/)。

### 资源检测器 {#resource-detectors}

[资源](/docs/concepts/resources/)以资源属性表示生成遥测数据的实体。
例如，在 Kubernetes 容器中运行并生成遥测数据的进程具有 Pod 名称、命名空间，以及可能的 Deployment 名称。
你可以将所有这些属性包含在资源中。

OpenTelemetry 的特定语言实现可以从 `OTEL_RESOURCE_ATTRIBUTES` 环境变量中检测资源，
也可以检测许多常见实体，例如进程运行时、服务、主机或操作系统。

更多信息，请参见[资源](/docs/concepts/resources/)。

### 跨服务传播器 {#cross-service-propagators}

传播是一种在服务和进程之间移动数据的机制。
虽然传播并不限于链路追踪，但它让链路能够跨越任意分布在进程和网络边界上的服务，建立关于系统的因果信息。

在绝大多数使用场景中，上下文传播会通过插桩库为你完成。
如果需要，你也可以自行使用传播器来序列化和反序列化跨领域关注点，
例如 span 的上下文和 [baggage](/docs/concepts/signals/baggage/)。

### 采样器 {#samplers}

采样是一种限制系统生成链路数量的过程。
OpenTelemetry 的每种特定语言实现都提供了几种[头部采样器](/docs/concepts/sampling/#head-sampling)。

更多信息，请参见[采样](/docs/concepts/sampling)。

## Kubernetes Operator {#kubernetes-operator}

OpenTelemetry Operator 是 Kubernetes Operator 的一种实现。
该 Operator 负责管理 OpenTelemetry Collector，以及使用 OpenTelemetry 对工作负载进行自动插桩。

更多信息，请参见 [K8s Operator](/docs/platforms/kubernetes/operator/)。

## 函数即服务资产 {#function-as-a-service-assets}

OpenTelemetry 支持多种方式来监控不同云厂商提供的函数即服务。
OpenTelemetry 社区目前提供了预构建的 Lambda 层，能够自动为你的应用程序添加插桩；
同时也提供独立的 Collector Lambda 层选项，可在手动或自动为应用程序添加插桩时使用。

更多信息，请参见[函数即服务](/docs/platforms/faas/)。
