---
title: 快速入门
description: 几分钟内完成设置并收集遥测数据！
aliases: [getting-started]
weight: 1
default_lang_commit: 353d85648276700822d253b203ec799365dc44e6
drifted_from_default: true
cSpell:ignore: docker dokey gobin okey telemetrygen
---

<!-- markdownlint-disable ol-prefix blanks-around-fences -->

OpenTelemetry Collector 接收[链路追踪](/docs/concepts/signals/traces/)、
[指标](/docs/concepts/signals/metrics/)和[日志](/docs/concepts/signals/logs/)等遥测数据，
处理这些数据，并通过组件管道将其转发到一个或多个可观测性后端。

> [!NOTE]
>
> 本快速开始演示会创建一个基础的本地环境。目标是展示 Collector 的工作方式，而不是搭建生产就绪环境。

在本指南中，你将：

- 启动一个本地 OpenTelemetry Collector 实例
- 生成 trace 数据并发送给 Collector
- 检查 Collector 是否接收并处理了这些数据

完成后，你将在自己的机器上运行一个简单管道，并更清楚地理解 Collector 如何融入可观测性技术栈。
如果你想在开始前了解更多上下文，请参阅 [Collector](/docs/collector) 概览。

## 前提条件 {#prerequisites}

开始之前，请确保你的环境已安装以下工具：

- [Docker](https://www.docker.com/) 或任何兼容的容器运行时，用于运行 Collector
- [Go](https://go.dev/)，最近两个次要版本之一，用于安装遥测生成器
- 已设置 [`GOBIN` 环境变量][gobin]，确保已安装的 Go 二进制文件可在 PATH 中使用[^1]

如果未设置 `GOBIN`，请运行：

```sh
export GOBIN=${GOBIN:-$(go env GOPATH)/bin}
```

本指南使用 `bash` 命令。如果你使用其他 shell，可能需要调整命令语法。

[^1]: 更多信息请参见[你的第一个程序](https://go.dev/doc/code#Command)。

## 设置环境 {#set-up-the-environment}

1. 拉取 OpenTelemetry Collector 核心[发行版](/docs/collector/distributions/)的 Docker 镜像：

   ```sh
   docker pull otel/opentelemetry-collector:{{% param vers %}}
   ```

2. 安装 [telemetrygen][]，我们将用它模拟生成遥测数据的客户端：

   ```sh
   go install github.com/open-telemetry/opentelemetry-collector-contrib/cmd/telemetrygen@latest
   ```

## 生成并收集遥测数据 {#generate-and-collect-telemetry}

3. 启动 Collector：

   ```sh
   docker run \
     -p 127.0.0.1:4317:4317 \
     -p 127.0.0.1:4318:4318 \
     -p 127.0.0.1:55679:55679 \
     otel/opentelemetry-collector:{{% param vers %}} \
     2>&1 | tee collector-output.txt
   ```

   上面的命令会在本地运行 Collector，并开放三个端口：
   - `4317`：基于 gRPC 的 OTLP，大多数 SDK 的默认方式
   - `4318`：基于 HTTP 的 OTLP，用于不支持 gRPC 的客户端
   - `55679`：ZPages，一个可在浏览器中打开的内置调试 UI

4. 在另一个终端中生成一些 trace：

   ```sh
   $GOBIN/telemetrygen traces --otlp-insecure --traces 3
   ```

   你会看到输出确认 trace 已发送：

   ```text
   2024-01-16T14:33:15.692-0500  INFO  traces/worker.go:99  traces generated  {"worker": 0, "traces": 3}
   2024-01-16T14:33:15.692-0500  INFO  traces/traces.go:58  stop the batch span processor
   ```

5. 回到 Collector 终端，你应该能看到类似下面的 trace 摄取活动：

   ```console
   $ grep -E '^Span|(ID|Name|Kind|time|Status \w+)\s+:' ./collector-output.txt
   Span #0
       Trace ID       : f30faffbde5fcf71432f89da1bf7bc14
       Parent ID      : 6f1ff7f9cf4ec1c7
       ID             : 8d1e820c1ac57337
       Name           : okey-dokey
       Kind           : Server
       Start time     : 2024-01-16 14:13:54.585877 +0000 UTC
       End time       : 2024-01-16 14:13:54.586 +0000 UTC
       Status code    : Unset
       Status message :
   Span #1
       Trace ID       : f30faffbde5fcf71432f89da1bf7bc14
       Parent ID      :
       ID             : 6f1ff7f9cf4ec1c7
       Name           : lets-go
       Kind           : Client
       Start time     : 2024-01-16 14:13:54.585877 +0000 UTC
       End time       : 2024-01-16 14:13:54.586 +0000 UTC
       Status code    : Unset
       Status message :
   ...
   ```

6. 要以可视化方式查看 trace，请在浏览器中打开
   <http://localhost:55679/debug/tracez>，并从表格中选择一条 trace。

7. 按 <kbd>Control-C</kbd> 停止 Collector。

## 后续步骤 {#next-steps}

至此，你已经在本地运行了 Collector，并看到了它如何端到端处理遥测数据。接下来可以了解它在真实环境中的用法：

- [配置](/docs/collector/configuration)：了解 Collector 配置文件的工作方式，以及如何将它连接到 Jaeger 或
  Prometheus 等真实后端。
- [部署模式](/docs/collector/deploy/)：了解以 agent 和 gateway 方式运行 Collector 的区别。
- [安装 Collector](/docs/collector/install/)：探索 Docker 之外的安装选项，包括二进制文件和 Kubernetes。
- [组件注册表](/ecosystem/registry/?language=collector)：浏览可用的 receiver、processor 和 exporter 来扩展你的管道。

[gobin]: https://pkg.go.dev/cmd/go#hdr-Environment_variables
[telemetrygen]:
  https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/cmd/telemetrygen
