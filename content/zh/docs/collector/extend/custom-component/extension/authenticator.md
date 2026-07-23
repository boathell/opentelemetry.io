---
title: 构建认证器扩展
linkTitle: 认证器
weight: 100
aliases:
  - /docs/collector/custom-auth
  - /docs/collector/building/authenticator-extension
default_lang_commit: 353d85648276700822d253b203ec799365dc44e6
cSpell:ignore: configauth oidc
---

OpenTelemetry Collector 允许将接收器和导出器连接到认证器，
从而在接收端对传入连接进行身份验证，并在导出端为传出的请求添加认证数据。

认证器通过[扩展][extensions]实现。本文将指导你实现自己的认证器。
如果你正在寻找如何使用现有认证器的文档，请参考入门指南页面以及你的认证器文档。
你可以在本网站的[注册表](/ecosystem/registry/)中找到现有认证器的列表。

请使用本指南作为构建自定义认证器的常规指导，并参考最新的
[API 参考指南](https://pkg.go.dev/go.opentelemetry.io/collector/config/configauth)
以了解每种类型和函数的实际语义。

如果你需要帮助，可以随时加入
[CNCF Slack 工作区](https://slack.cncf.io)中的
[#opentelemetry-collector-dev](https://cloud-native.slack.com/archives/C07CCCMRXBK) 频道。

## 架构 {#architecture}

[认证器][authenticators]是普通的扩展，但同时满足与认证机制相关的一个或多个接口。
[服务器认证器][sa]与接收器一起使用，可以拦截 HTTP 和 gRPC 请求；
客户端认证器与导出器一起使用，可以向 HTTP 和 gRPC 请求添加认证数据。
一个认证器可以同时实现这两个接口，从而允许同一个扩展实例同时用于处理传入和传出的请求。

一旦认证器扩展可用于 Collector 发行版中，就可以像其他扩展一样在配置文件中引用它。
不过，只有当认证器被使用它的组件引用时，它才会生效。
下面的配置展示了名为 `otlp/auth` 的接收器如何使用 `oidc` 认证器扩展：

```yaml
extensions:
  oidc:

receivers:
  otlp/auth:
    protocols:
      grpc:
        endpoint: 0.0.0.0:4317
        auth:
          authenticator: oidc
processors:
exporters:

service:
  extensions:
    - oidc
  pipelines:
    traces:
      receivers:
        - otlp/auth
      processors: []
      exporters: []
```

当需要多个相同类型的认证器实例时，可以给它们不同的名称：

```yaml
extensions:
  oidc/some-provider:
  oidc/another-provider:

receivers:
  otlp/auth:
    protocols:
      grpc:
        endpoint: 0.0.0.0:4317
        auth:
          authenticator: oidc/some-provider

processors:
exporters:

service:
  extensions:
    - oidc/some-provider
    - oidc/another-provider
  pipelines:
    traces:
      receivers:
        - otlp/auth
      processors: []
      exporters: []
```

### 服务器认证器 {#server-authenticators}

[服务器认证器][sa]是带有 `Authenticate` 方法的扩展。每当请求到达时都会调用此函数，
它会检查请求头来认证请求。如果认证器判定请求有效，则返回 `nil` 错误；如果请求无效，则返回说明原因的错误。

由于它是扩展，认证器应在
[`Start`](https://pkg.go.dev/go.opentelemetry.io/collector/component#Component)
阶段初始化所需资源（例如密钥、客户端或缓存），并在 `Shutdown` 时清理所有资源。

`Authenticate` 函数会针对每个传入请求运行，且在该函数完成前管道无法继续。
因此，认证器必须避免缓慢或不必要的阻塞工作。
如果 `context` 设置了截止时间，请确保代码遵守它，以免管道被延迟或悬挂。

还应为认证器添加良好的可观测性，尤其是指标和链路。
这有助于用户在错误开始增加时设置告警，也让认证问题更容易排查。

### 客户端认证器 {#client-authenticators}

**客户端认证器**是实现了[客户端认证器][client authenticators]中定义的一个或多个接口的扩展。

与服务器认证器类似，它们本质上是带有额外函数的扩展，
每个函数都会接收一个对象，让认证器有机会向其中注入认证数据。
例如，HTTP 客户端认证器会提供一个
[`http.RoundTripper`](https://pkg.go.dev/net/http#RoundTripper)，
而 gRPC 客户端认证器则可以生成
[`credentials.PerRPCCredentials`](https://pkg.go.dev/google.golang.org/grpc/credentials#PerRPCCredentials)。

## 将自定义认证器添加到发行版 {#adding-your-custom-authenticator-to-a-distribution}

自定义认证器必须与主要 Collector 位于同一个可执行文件中。
构建自己的认证器时有两种选择：

- 使用 [OpenTelemetry Collector Builder][builder] 构建自定义 Collector 发行版。
- 提供一种方式（例如发布 Go 模块），让用户可以将你的扩展添加到他们自己的发行版中。

[authenticators]: https://pkg.go.dev/go.opentelemetry.io/collector/config/configauth
[builder]: https://github.com/open-telemetry/opentelemetry-collector/tree/main/cmd/builder
[client authenticators]: https://pkg.go.dev/go.opentelemetry.io/collector/config/configauth#client-authenticators
[extensions]: /docs/collector/configuration/#extensions
[sa]: https://pkg.go.dev/go.opentelemetry.io/collector/config/configauth#server-authenticators
