---
title: 上下文传播
weight: 10
description: 了解实现分布式追踪的概念。
default_lang_commit: 353d85648276700822d253b203ec799365dc44e6
drifted_from_default: true
---

通过上下文传播，无论[信号](../signals/)（[链路追踪](../signals/traces/)、
[指标](../signals/metrics/)和[日志](../signals/logs/)）在何处生成，都可以相互关联。
虽然上下文传播并不限于链路追踪，但它能让[链路追踪](../signals/traces/)跨越任意分布的进程和网络边界，
构建关于系统的因果信息。

要理解上下文传播，你需要理解两个独立的概念：上下文和传播。

## 上下文 {#context}

上下文是一个对象，包含发送服务和接收服务，或[执行单元](/docs/specs/otel/glossary/#execution-unit)的信息，
用于将一个信号与另一个信号关联起来。

当 Service A 调用 Service B 时，Service A 会在上下文中包含 trace ID 和 span ID。
Service B 使用这些值创建属于同一条 trace 的新 span，并将来自 Service A 的 span 设置为其父级。
这样就可以跨服务边界追踪一个请求的完整流转过程。

## 传播 {#propagation}

传播是在服务和进程之间移动上下文的机制。它会序列化或反序列化上下文对象，并提供需要从一个服务传播到另一个服务的相关信息。

传播通常由插桩库处理，对用户是透明的。如果你需要手动传播上下文，可以使用
[Propagators API](/docs/specs/otel/context/api-propagators/)。

OpenTelemetry 维护了多个官方传播器。默认传播器使用
[W3C TraceContext](https://www.w3.org/TR/trace-context/) 规范定义的标头。

## 示例 {#example}

一个名为 `Frontend` 的服务提供了多个 HTTP 端点，例如 `POST /cart/add` 和
`GET /checkout/`。它会通过 HTTP 端点 `GET /product` 调用下游服务
`Product Catalog`，获取用户想加入购物车或结账商品的详情。

为了在来自 `Frontend` 的请求上下文中理解 `Product Catalog` 服务中的活动，上下文（这里是
Trace ID 和作为“Parent ID”的 Span ID）会通过 W3C TraceContext 规范定义的
`traceparent` 标头进行传播。这意味着这些 ID 会嵌入到该标头的字段中：

```text
<version>-<trace-id>-<parent-id>-<trace-flags>
```

例如：

```text
00-a0892f3577b34da6a3ce929d0e0e4736-f03067aa0ba902b7-01
```

### 链路追踪 {#traces}

如前所述，上下文传播让链路追踪能够跨服务构建因果信息。在这个例子中，`Product Catalog`
服务的 HTTP 端点 `GET /product` 的两次调用，可以通过从 `traceparent` 标头中提取远程上下文并注入到本地上下文，
设置 Trace ID 和 Parent ID，从而与 `Frontend` 服务中的上游调用关联起来。
这样，在 [Jaeger](https://jaegertracing.io) 这样的[后端](/ecosystem/vendors)中，
就可以把这两个请求看作同一条 trace 中的 span。

![展示服务间 trace 关联的上下文传播示例](context-propagation-example.svg)

### 日志 {#logs}

OpenTelemetry SDK 能够自动将日志与链路追踪关联起来。这意味着它们可以把上下文（Trace ID、Span ID）注入到日志记录中。
这不仅让你能在日志所属 trace 和 span 的上下文中查看日志，也能跨服务或执行单元边界查看彼此相关的日志。

### 指标 {#metrics}

对于指标，上下文传播可以让你在该上下文中聚合测量值。例如，不只是查看所有 `GET /product`
请求的响应时间，你还可以获取 `POST /cart/add > GET /product` 和
`GET /checkout < GET /product` 组合的指标。

| 名称                            | 每秒调用数 | 平均响应时间 |
| ------------------------------- | ---------- | ------------ |
| `* > GET /product`              | 370        | 300ms        |
| `POST /card/add > GET /product` | 330        | 130ms        |
| `GET /checkout > GET /product`  | 40         | 1703ms       |

## 自定义上下文传播 {#custom-context-propagation}

对于大多数使用场景，你都可以找到能替你处理上下文传播的[插桩库或原生库插桩](/docs/concepts/instrumentation/libraries/)。
在某些情况下可能没有这样的支持，而你希望自己创建这种支持。为此，你需要使用前面提到的 Propagators API：

- 在发送方，上下文会被[注入](/docs/specs/otel/context/api-propagators/#inject)到载体中，
  例如 HTTP 请求的标头中。在其他情况下，你需要找到一个可以为请求存储元数据的位置。
- 在接收方，上下文会从载体中[提取](/docs/specs/otel/context/api-propagators/#extract)出来。
  对于 HTTP，这同样是从标头中取回。在其他情况下，你要选择发送方用来存储上下文的位置。

请注意，即使协议没有专门的元数据字段，也可以传播上下文；但你必须确保接收方在处理数据前提取并移除这些上下文，
否则可能产生未定义行为。

以下语言提供了自定义上下文传播的分步教程：

- [Erlang](/docs/languages/erlang/propagation/#manual-context-propagation)
- [JavaScript](/docs/languages/js/propagation/#manual-context-propagation)
- [PHP](/docs/languages/php/propagation/#manual-context-propagation)
- [Python](/docs/languages/python/propagation/#manual-context-propagation)

## 安全最佳实践 {#security-best-practices}

传播涉及跨服务边界发送和接收数据，因此可能带来安全影响。

### 外部服务 {#external-services}

当你的服务与外部服务（你不拥有或不信任的服务）交互时，请考虑以下事项：

- **传入上下文**：接受来自外部来源的上下文时要谨慎。恶意行为者可能发送伪造的 trace
  标头来操纵你的追踪数据，或利用上下文解析中的潜在漏洞。你可能需要忽略或清理来自不受信任来源的传入上下文。
- **传出上下文**：注意你传播给外部服务的内容。内部 trace ID、span ID 或 baggage
  项可能泄露关于内部架构或业务逻辑的敏感信息。你可能需要配置传播器，避免向外部或面向公众的端点发送上下文。

### Baggage {#baggage}

[Baggage](../signals/baggage/) 允许你传播任意键值对。由于这些数据会跨服务边界传播，
请避免在 baggage 中放入敏感信息（例如用户凭据、API 密钥或 PII），因为它们可能被记录到日志中或发送给不受信任的下游服务。

## 语言 SDK 中的支持 {#support-in-language-sdks}

对于各语言特定的 OpenTelemetry API 和 SDK 实现，你可以在相应文档页面中找到上下文传播支持的详细信息：

- [C++](/docs/languages/cpp/instrumentation/#context-propagation)
- .NET
- [Erlang](/docs/languages/erlang/propagation/)
- [Go](/docs/languages/go/instrumentation/#propagators-and-context)
- [Java](/docs/languages/java/api/#context-api)
- [JavaScript](/docs/languages/js/propagation/)
- [PHP](/docs/languages/php/propagation/)
- [Python](/docs/languages/python/propagation/)
- [Ruby](/docs/languages/ruby/instrumentation/#context-propagation)
- Rust
- Swift

> [!IMPORTANT] Help wanted
>
> .NET、Rust 和 Swift 的上下文传播语言文档仍然缺失。如果你了解其中任一语言并有兴趣帮忙，
> 请[了解如何贡献](/docs/contributing/)！

## 规范 {#specification}

要了解有关上下文传播的更多信息，请参阅[上下文规范](/docs/specs/otel/context/)。
