---
title: HTTP Span 语义约定
linkTitle: Span
external_source:
  profile: semconv-zh
  path: docs/http/http-spans.md
  source_hash: sha256:391ce4c0d7b147ef5214d8fd20db3109670db90fcaaa54d07302ad959b51a0f8

---

**状态**：[稳定][DocumentStatus]，除非另有说明。

本文档定义 HTTP 客户端和服务器 Span 的语义约定。
这些约定适用于 http 和 https 方案，
以及 1.1、2 和 SPDY 等不同 HTTP 版本。

<!-- START doctoc -->

- [名称](#name)
- [状态](#status)
- [HTTP 客户端 Span](#http-client-span)
  - [HTTP 客户端 Span 持续时间](#http-client-span-duration)
  - [HTTP 请求重试和重定向](#http-request-retries-and-redirects)
- [HTTP 服务器](#http-server)
  - [HTTP 服务器定义](#http-server-definitions)
    - [设置 `server.address` 和 `server.port` 属性](#setting-serveraddress-and-serverport-attributes)
    - [简单客户端/服务器示例](#simple-clientserver-example)
    - [使用反向代理的客户端/服务器示例](#clientserver-example-with-reverse-proxy)
  - [HTTP 服务器 Span](#http-server-span)
- [示例](#examples)
  - [HTTP 客户端与服务器示例](#http-client-server-example)
  - [HTTP 客户端重试示例](#http-client-retries-examples)
  - [HTTP 客户端授权重试示例](#http-client-authorization-retry-examples)
  - [HTTP 客户端重定向示例](#http-client-redirects-examples)
  - [HTTP 客户端调用：DNS 错误](#http-client-call-dns-error)
  - [HTTP 客户端调用：内部服务器错误](#http-client-call-internal-server-error)
  - [HTTP 服务器调用：响应正文发送前连接断开](#http-server-call-connection-dropped-before-response-body-was-sent)

<!-- END doctoc -->

> [!IMPORTANT]
> 对于目前仍采用
> [本文档 v1.20.0 版本](https://github.com/open-telemetry/opentelemetry-specification/blob/v1.20.0/specification/trace/semantic_conventions/http.md)
> （或更早版本）的现有 HTTP 插桩实现：
>
> * SHOULD NOT：在 HTTP 语义约定标记为稳定之前，
>   不应更改其默认生成的数据所采用的 HTTP 或网络约定版本。
>   HTTP 稳定化还将包括一组核心网络约定的稳定化，
>   这些约定同样用于 HTTP 插桩实现。
>   这些约定包括但不限于属性、指标和 Span 名称以及计量单位。
> * SHOULD：应在现有主版本中引入环境变量 `OTEL_SEMCONV_STABILITY_OPT_IN`，
>   其值为以逗号分隔的、特定于类别的值列表
>   （例如 http、databases、messaging）。该列表包括以下值：
>   * `http` - 按照新的稳定版 HTTP 和网络约定生成数据，
>     并停止按照该插桩实现此前使用的旧版实验性 HTTP 和网络约定生成数据。
>   * `http/dup` - 同时按照旧版和稳定版 HTTP 与网络约定生成数据，
>     从而实现平滑过渡。
>   * 默认行为（未提供上述任一值时）是继续按照
>     该插桩实现此前使用的旧版实验性 HTTP 和网络约定生成数据。
>   * 注意：如果两个值同时存在，
>     `http/dup` 的优先级高于 `http`。
> * SHOULD：自开始同时生成两套约定之日起，
>   应继续维护现有主版本
>   至少六个月（至少提供安全补丁）。
> * SHOULD：应在下一个主版本中移除该环境变量。

## 名称 {#name}

HTTP Span MUST（必须）遵循总体的 [Span 命名指南](https://github.com/open-telemetry/opentelemetry-specification/blob/v1.58.0/specification/trace/api.md#span)。

HTTP Span 名称 SHOULD（应）为 `{method} {target}`，前提是存在可用的低基数 `target`。如果没有可用的低基数 `{target}`，HTTP Span 名称 SHOULD（应）为 `{method}`。

（下文给出了 [`{method}`](#method-placeholder) 和 [`{target}`](#target-placeholder) 占位符的确切定义）。

如果该方法表示插桩已知的原始方法，则 <span id="method-placeholder">`{method}`</span> MUST（必须）为 `{http.request.method}`。
在其他情况下（当 `{http.request.method}` 设置为 `_OTHER` 时），`{method}` MUST（必须）为 `HTTP`。

<span id="target-placeholder">`{target}`</span> SHOULD（应）为以下值之一：

- 对于 HTTP 服务器 Span，使用 [`http.route`](/docs/specs/semconv/registry/attributes/http.md)
- 对于 HTTP 客户端 Span，如果已启用且可用，则使用 [`url.template`](/docs/specs/semconv/registry/attributes/url.md)（![开发中](https://img.shields.io/badge/-development-blue)）
- 其他值 MAY（可以）在 Span 启动时或之后通过自定义钩子提供。

插桩 MUST NOT（不得）默认使用 URI 路径作为 `{target}`。

## 状态 {#status}

如果 HTTP 状态码属于 1xx、2xx 或 3xx 范围，[Span 状态](https://github.com/open-telemetry/opentelemetry-specification/blob/v1.58.0/specification/trace/api.md#set-status) MUST（必须）保持未设置；
但如果发生了其他错误（例如接收响应正文时发生网络错误，或 3xx 状态码已超过最大重定向次数），
则状态 MUST（必须）设置为 `Error`。

> [!NOTE]
>
> 是否将 HTTP 状态码归类为错误取决于具体上下文。
> 例如，404“Not Found”状态码表示错误，
> 前提是应用程序预期该资源可用。
> 但如果应用程序只是在检查资源是否存在，它就不是错误。
>
> 对特定请求拥有更多上下文的插桩 MAY（可以）利用这些上下文
> 更准确地设置 Span 状态。
> 没有任何额外上下文的插桩 MUST（必须）遵循
> 本节的指南。

对于 4xx 范围内的 HTTP 状态码，Span 状态 MUST（必须）保持未设置（对于 `SpanKind.SERVER`），
而 Span 状态 SHOULD（应）设置为 `Error`（对于 `SpanKind.CLIENT`）。

对于 5xx 范围内的 HTTP 状态码，以及客户端无法解释的任何其他状态码，Span 状态 SHOULD（应）设置为 `Error`。

如果可从 `http.response.status_code` 推断原因，请勿设置 Span 状态描述。

如果发生错误，导致客户端或服务器无法完整发送或接收请求或响应，
HTTP 请求可能会失败。

插桩检测到此类错误时，SHOULD（应）将 Span 状态设置为 `Error`，
并且 SHOULD（应）设置 `error.type` 属性。

如果 HTTP 客户端插桩可以检测到请求是由调用方有意取消的
（例如通过取消上下文或中止信号），则 SHOULD NOT（不应）将此次取消视为错误：Span 状态 SHOULD（应）
保持未设置，并且 `error.type` SHOULD NOT（不应）设置。

**状态**：[开发中][DocumentStatus]——有关如何记录 Span 状态的一般注意事项，请参阅[记录错误](/docs/specs/semconv/general/recording-errors.md)文档。

## HTTP 客户端 Span {#http-client-span}

<!-- semconv span.http.client -->
<!-- otel-l10n:generated-block -->
<!-- endsemconv -->

### HTTP 客户端 Span 持续时间 {#http-client-span-duration}

SHOULD（应）遵循以下最低限度的约束：

* HTTP 客户端 Span SHOULD（应）在发送第一个请求字节之前启动。Span 持续时间可以包括，也可以不包括连接时间。
* HTTP 客户端 Span SHOULD（应）在完整读取 HTTP 响应标头之后（或标头读取失败之后）结束。Span 持续时间可以包括，也可以不包括读取响应正文所用的时间。

如果应用程序代码有可能未完整读取 HTTP 响应
（因而 HTTP 客户端库随后必须异步清理 HTTP 响应），
则 HTTP 客户端 Span SHOULD NOT（不应）在这一清理阶段结束，
而 SHOULD（应）在完整读取 HTTP 响应标头之后（或标头读取失败之后）结束。
这样可以避免之后在与发起 HTTP 请求的应用程序代码
不再直接相关的时刻异步结束 Span。

由于这一行为可能引起混淆，HTTP 客户端库插桩 SHOULD（应）说明其结束 HTTP 客户端 Span 的行为。

### HTTP 请求重试和重定向 {#http-request-retries-and-redirects}

重试和重定向会导致发送多个实际 HTTP 请求。
请求重发是指 HTTP 客户端库为了完成同一次 API 调用而发送多个 HTTP 请求。
触发原因可能包括跟随重定向、授权质询、503 Server Unavailable、网络问题或其他情况。

每次重发 HTTP 请求时，`http.request.resend_count` 属性 SHOULD（应）添加到每个由重发产生的 Span 中，并设置为本次请求重发尝试的序号。

有关以下情况的更多详细信息，请参阅相应示例：

* [重试服务器错误](#http-client-retries-examples)、
* [重定向](#http-client-redirects-examples)、
* [授权](#http-client-authorization-retry-examples)。

## HTTP 服务器 {#http-server}

请阅读下一节，了解关于 HTTP 服务器插桩如何采集服务器信息的建议。

### HTTP 服务器定义 {#http-server-definitions}

HTTP 请求可以通过反向代理等中间组件路由到特定 HTTP 应用程序。
发送到同一域名的 HTTP 请求可能会根据端口、路径、标头或其他参数由多个应用程序处理。

例如，同一 Web 应用程序的不同版本可以作为独立应用程序在反向代理后并行运行，反向代理根据请求路径将请求路由到其中某个版本。

不同 HTTP 服务器应用程序的实例可以在同一物理主机上运行并共享同一 IP 地址，但监听不同的 TCP/UDP 端口。
为了将请求路由到特定应用程序，反向代理通常会修改 [HTTP Host 标头][Host and authority]，将客户端提供的原始值替换为被代理服务器的实际名称。此行为取决于反向代理配置。在某些情况下，路由请求到特定应用程序时并不使用 `Host` 标头，因此其内容很可能不可靠。

HTTP 服务器框架及其插桩对请求所经过的 HTTP 基础设施和中间组件了解有限。一般情况下，它们只能使用请求目标或标头等 HTTP 请求属性来填充 `server.*` 属性。

#### 设置 `server.address` 和 `server.port` 属性 {#setting-serveraddress-and-serverport-attributes}

在 HTTP 服务器上下文中，`server.address` 和 `server.port` 属性用于捕获原始主机名和端口。只要可能，客户端和服务器侧的这些属性应保持相同。

HTTP 服务器插桩 SHOULD（应）尽最大努力填充 `server.address` 和 `server.port` 属性，并 SHOULD（应）按顺序使用以下第一个适用来源来确定它们：

* 原始主机，反向代理可能通过 [`Forwarded#host`][Forwarded#host]、[`X-Forwarded-Host`][X-Forwarded-Host] 或类似标头传递该信息。
* 对于 HTTP/2 或 HTTP/3，使用 [`:authority`][HTTP/2 authority] 伪标头
* [`Host`][Host header] 标头。

> [!NOTE]
> `Host` 和 `:authority` 标头包含服务器的主机名和端口号。`host` 标识符（位于 `Forwarded` 标头中）以及 `X-Forwarded-Host` 标头也是如此。插桩 SHOULD（应）解析相应标头的值，以同时填充 `server.address` 和 `server.port` 属性。

应用程序开发者 MAY（可以）覆盖 `server.*` 属性中可能不准确的值，具体可使用 [SpanProcessor][SpanProcessor]；并且 MAY（可以）使用适用的[资源属性](/docs/specs/semconv/resource/README.md)捕获私有主机信息。

#### 简单客户端/服务器示例 {#simple-clientserver-example}

![simple-http-server.png](../simple-http-server.png)

#### 使用反向代理的客户端/服务器示例 {#clientserver-example-with-reverse-proxy}

![reverse-proxy-http-server.png](../reverse-proxy-http-server.png)

[Host and authority]: https://tools.ietf.org/html/rfc9110#section-7.2
[Host header]: https://tools.ietf.org/html/rfc7230#section-5.4
[HTTP/2 authority]: https://tools.ietf.org/html/rfc9113#section-8.3.1
[Forwarded#host]: https://developer.mozilla.org/docs/Web/HTTP/Headers/Forwarded#host
[X-Forwarded-Host]: https://developer.mozilla.org/docs/Web/HTTP/Headers/X-Forwarded-Host

### HTTP 服务器 Span {#http-server-span}

<!-- semconv span.http.server -->
<!-- otel-l10n:generated-block -->
<!-- endsemconv -->

当且仅当 `http.route` 在创建 Span 时已经可用时，MUST（必须）在创建时提供该属性。如果它在 Span 启动后才可用，插桩 MUST（必须）在 Span 结束前填充它。

## 示例 {#examples}

### HTTP 客户端与服务器示例 {#http-client-server-example}

例如，如果从 IP 地址为 192.0.2.4 的主机发起对 `https://example.com:8080/webshop/articles/4?s=1&t=2` 的浏览器请求，则客户端可能产生以下 Span：

Span 名称：`GET`

| 属性名称                    | 值                                                      |
| :-------------------------- | :------------------------------------------------------ |
| `http.request.method`       | `"GET"`                                                 |
| `network.protocol.version`  | `"1.1"`                                                 |
| `url.full`                  | `"https://example.com:8080/webshop/articles/4?s=1&t=2"` |
| `server.address`            | `example.com`                                           |
| `server.port`               | `8080`                                                  |
| `network.peer.address`      | `"192.0.2.5"`                                           |
| `network.peer.port`         | `8080`                                                  |
| `http.response.status_code` | `200`                                                   |

对应的服务器 Span 可能如下：

Span 名称：`GET /webshop/articles/:article_id`。

| 属性名称                    | 值                                                                                 |
| :-------------------------- | :--------------------------------------------------------------------------------- |
| `http.request.method`       | `"GET"`                                                                            |
| `network.protocol.version`  | `"1.1"`                                                                            |
| `url.path`                  | `"/webshop/articles/4"`                                                            |
| `url.query`                 | `"s=1&t=2"`                                                                        |
| `server.address`            | `"example.com"`                                                                    |
| `server.port`               | `8080`                                                                             |
| `url.scheme`                | `"https"`                                                                          |
| `http.route`                | `"/webshop/articles/:article_id"`                                                  |
| `http.response.status_code` | `200`                                                                              |
| `client.address`            | `"192.0.2.4"`                                                                      |
| `network.peer.address`      | `"192.0.2.5"`（客户端经过代理）                                               |
| `user_agent.original`       | `"Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:72.0) Gecko/20100101 Firefox/72.0"` |

### HTTP 客户端重试示例 {#http-client-retries-examples}

存在由入站请求启动的链路追踪时的重试示例：

```
request (SERVER, trace=t1, span=s1)
  |
  -- GET / - 500 (CLIENT, trace=t1, span=s2)
  |   |
  |   --- server (SERVER, trace=t1, span=s3)
  |
  -- GET / - 500 (CLIENT, trace=t1, span=s4, http.request.resend_count=1)
  |   |
  |   --- server (SERVER, trace=t1, span=s5)
  |
  -- GET / - 200 (CLIENT, trace=t1, span=s6, http.request.resend_count=2)
      |
      --- server (SERVER, trace=t1, span=s7)
```

未预先启动链路追踪时的重试示例：

```
GET / - 500 (CLIENT, trace=t1, span=s1)
 |
 --- server (SERVER, trace=t1, span=s2)

GET / - 500 (CLIENT, trace=t2, span=s1, http.request.resend_count=1)
 |
 --- server (SERVER, trace=t2, span=s2)

GET / - 200 (CLIENT, trace=t3, span=s1, http.request.resend_count=2)
 |
 --- server (SERVER, trace=t3, span=s1)
```

### HTTP 客户端授权重试示例 {#http-client-authorization-retry-examples}

存在由入站请求启动的链路追踪时的重试示例：

```
request (SERVER, trace=t1, span=s1)
  |
  -- GET /hello - 401 (CLIENT, trace=t1, span=s2)
  |   |
  |   --- server (SERVER, trace=t1, span=s3)
  |
  -- GET /hello - 200 (CLIENT, trace=t1, span=s4, http.request.resend_count=1)
      |
      --- server (SERVER, trace=t1, span=s5)
```

未预先启动链路追踪时的重试示例：

```
GET /hello - 401 (CLIENT, trace=t1, span=s1)
 |
 --- server (SERVER, trace=t1, span=s2)

GET /hello - 200 (CLIENT, trace=t2, span=s1, http.request.resend_count=1)
 |
 --- server (SERVER, trace=t2, span=s2)
```

### HTTP 客户端重定向示例 {#http-client-redirects-examples}

存在由入站请求启动的链路追踪时的重定向示例：

```
request (SERVER, trace=t1, span=s1)
  |
  -- GET / - 302 (CLIENT, trace=t1, span=s2)
  |   |
  |   --- server (SERVER, trace=t1, span=s3)
  |
  -- GET /hello - 200 (CLIENT, trace=t1, span=s4, http.request.resend_count=1)
      |
      --- server (SERVER, trace=t1, span=s5)
```

未预先启动链路追踪时的重定向示例：

```
GET / - 302 (CLIENT, trace=t1, span=s1)
 |
 --- server (SERVER, trace=t1, span=s2)

GET /hello - 200 (CLIENT, trace=t2, span=s1, http.request.resend_count=1)
 |
 --- server (SERVER, trace=t2, span=s2)
```

### HTTP 客户端调用：DNS 错误 {#http-client-call-dns-error}

例如，如果用户请求 `https://does-not-exist-123.com`, 客户端可能产生以下 Span：

| 属性名称                    | 值                                |
| :------------------------- | :--------------------------------- |
| `http.request.method`      | `"GET"`                            |
| `network.protocol.version` | `"1.1"`                            |
| `url.full`                 | `"https://does-not-exist-123.com"` |
| `server.address`           | `"does-not-exist-123.com"`         |
| `error.type`               | `"java.net.UnknownHostException"`  |

### HTTP 客户端调用：内部服务器错误 {#http-client-call-internal-server-error}

例如，如果用户请求 `https://example.com`，而服务器返回 500，客户端可能产生以下 Span：

| 属性名称                    | 值                      |
| :-------------------------- | :---------------------- |
| `http.request.method`       | `"GET"`                 |
| `network.protocol.version`  | `"1.1"`                 |
| `url.full`                  | `"https://example.com"` |
| `server.address`            | `"example.com"`         |
| `http.response.status_code` | `500`                   |
| `error.type`                | `"500"`                 |

### HTTP 服务器调用：响应正文发送前连接断开 {#http-server-call-connection-dropped-before-response-body-was-sent}

例如，如果用户发送了一个带正文的 `POST` 请求，目标为 `https://example.com:8080/uploads/4`, 则服务器侧可能产生以下 Span：

Span 名称：`POST /uploads/:document_id`。

| 属性名称                    | 值                        |
| :-------------------------- | :------------------------ |
| `http.request.method`       | `"POST"`                  |
| `url.path`                  | `"/uploads/4"`            |
| `url.scheme`                | `"https"`                 |
| `http.route`                | `"/uploads/:document_id"` |
| `http.response.status_code` | `201`                     |
| `error.type`                | `WebSocketDisconnect`     |

[DocumentStatus]: /docs/specs/otel/document-status
[SpanProcessor]: https://github.com/open-telemetry/opentelemetry-specification/blob/v1.58.0/specification/trace/sdk.md#span-processor
