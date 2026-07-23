---
title: 采样
weight: 80
default_lang_commit: 353d85648276700822d253b203ec799365dc44e6
drifted_from_default: true
---

[采样（Sampling）](/docs/concepts/sampling/) 是一种限制系统生成的 span 数量的机制，你应根据自身的需求选择合适的采样器（Sampler），但是一般建议在一个链路（trace）开始时就做出采样决策，并将该决策传递到其他服务中。

你可以使用 [`WithSampler`](https://pkg.go.dev/go.opentelemetry.io/otel/sdk/trace#WithSampler)
选项在 Tracer Provider 上设置一个 [`Sampler`][]，如下所示：

```go
provider := trace.NewTracerProvider(
    trace.WithSampler(trace.AlwaysSample()),
)
```

[`AlwaysSample`](https://pkg.go.dev/go.opentelemetry.io/otel/sdk/trace#AlwaysSample)
和
[`NeverSample`](https://pkg.go.dev/go.opentelemetry.io/otel/sdk/trace#NeverSample)
顾名思义，`AlwaysSample` 表示对每个 span 都会进行采样，而 `NeverSample` 表示不对任何 span 进行采样。

其他采样器还包括：

- [`TraceIDRatioBased`](https://pkg.go.dev/go.opentelemetry.io/otel/sdk/trace#TraceIDRatioBased)：它按一定比例采样 span，这个比例根据提供给采样器的数值决定。例如设置为 0.5 表示采样 50% 的 span。
- [`ParentBased`](https://pkg.go.dev/go.opentelemetry.io/otel/sdk/trace#ParentBased)： 是一种采样器装饰器，它的行为会根据当前 span 是否有父 span，以及父 span 的采样状态来决定。如果 span 没有父级，那么就使用传入的默认采样器来决定是否采样；如果有父 span，默认情况下：若父 span 被采样了，则当前 span 也被采样；若父 span 没被采样，则当前 span 也不会被采样。

默认情况下，Tracer Provider 将 `ParentBased` 采样器和 `AlwaysSample` 采样器结合在一起使用。

在生产环境中，建议将 `ParentBased` 采样器与 `TraceIDRatioBased` 采样器搭配使用。

## 自定义采样器 {#custom-samplers}

如果内置采样器无法满足你的需求，可以通过实现 [`Sampler`][] 接口创建自定义采样器。
自定义采样器必须实现两个方法：

- `ShouldSample(parameters SamplingParameters) SamplingResult`：根据提供的参数做出采样决策。
- `Description() string`：返回采样器描述。

> [!IMPORTANT] 保留父级 tracestate
>
> 在 `ShouldSample` 中，_必须_在 `SamplingResult` 中保留父级 tracestate。
> 如果没有这样做，会破坏依赖 tracestate 传递厂商特定或应用特定链路数据的分布式系统中的上下文传播。
>
> 从父级 span context 中提取 tracestate：
>
> ```go
> psc := trace.SpanContextFromContext(parameters.ParentContext)
> ```
>
> 构建 `SamplingResult` 时传递 `psc.TraceState()`。

### 示例 {#example}

以下示例演示了一个根据属性值对 Span 采样、同时正确保留 tracestate 的自定义采样器：

```go
package main

import (
    "context"

    "go.opentelemetry.io/otel/attribute"
    sdktrace "go.opentelemetry.io/otel/sdk/trace"
    "go.opentelemetry.io/otel/trace"
)

// AttributeBasedSampler 根据属性值对 Span 采样。
// 它始终采样 "high.priority" 属性为 true 的 Span。
type AttributeBasedSampler struct {
    fallback sdktrace.Sampler
}

// NewAttributeBasedSampler 创建新的 AttributeBasedSampler。
func NewAttributeBasedSampler(fallback sdktrace.Sampler) *AttributeBasedSampler {
    return &AttributeBasedSampler{fallback: fallback}
}

func (s *AttributeBasedSampler) ShouldSample(p sdktrace.SamplingParameters) sdktrace.SamplingResult {
    // 始终提取父级 span context 以获取 tracestate。
    psc := trace.SpanContextFromContext(p.ParentContext)

    // 检查是否有属性表示高优先级。
    for _, attr := range p.Attributes {
        if attr.Key == "high.priority" && attr.Value.AsBool() {
            return sdktrace.SamplingResult{
                Decision:   sdktrace.RecordAndSample,
                Attributes: p.Attributes,
                // 关键：保留父级 tracestate
                Tracestate: psc.TraceState(),
            }
        }
    }

    // 对其他 Span 回退到默认采样器。
    result := s.fallback.ShouldSample(p)

    // 即使使用 fallback，也要确保 tracestate 被保留。
    // 内置采样器已经会处理这一点，但验证它是一个好习惯。
    return sdktrace.SamplingResult{
        Decision:   result.Decision,
        Attributes: result.Attributes,
        Tracestate: psc.TraceState(),
    }
}

func (s *AttributeBasedSampler) Description() string {
    return "AttributeBasedSampler"
}
```

### 使用你的自定义采样器 {#using-your-custom-sampler}

可以将自定义采样器与 tracer provider 一起使用：

```go
sampler := NewAttributeBasedSampler(sdktrace.TraceIDRatioBased(0.1))

provider := sdktrace.NewTracerProvider(
    sdktrace.WithSampler(sampler),
)
```

也可以将它与 `ParentBased` 采样器组合：

```go
provider := sdktrace.NewTracerProvider(
    sdktrace.WithSampler(
        sdktrace.ParentBased(
            NewAttributeBasedSampler(sdktrace.TraceIDRatioBased(0.1)),
        ),
    ),
)
```

### 其他注意事项 {#additional-considerations}

实现自定义采样器时，请注意以下几点：

1. **忽略父级采样决策**：如果你想尊重父级采样决策，请用 `ParentBased` 包装你的采样器，或手动检查 `psc.IsSampled()`。
2. **在 ShouldSample 中执行重计算**：`ShouldSample` 函数会在每次创建 Span 时同步调用。避免网络调用或复杂计算等昂贵操作，以免影响性能。

[`Sampler`]: https://pkg.go.dev/go.opentelemetry.io/otel/sdk/trace#Sampler
