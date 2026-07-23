---
title: 日志
description: 对事件的记录。
weight: 3
default_lang_commit: 353d85648276700822d253b203ec799365dc44e6
drifted_from_default: true
cSpell:ignore: filelogreceiver semistructured transformprocessor
---

**日志**是带有时间戳的文本记录，可以是结构化的（推荐）或非结构化的，且可附带元数据。
在所有遥测信号中，日志具有最悠久的历史。大多数编程语言都内置了日志记录功能，或有知名且广泛使用的日志库。

## OpenTelemetry 日志 {#opentelemetry-logs}

OpenTelemetry 提供 Logs API 和 SDK 来生成日志记录，也提供语言 SDK 和日志桥接器来集成现有日志框架。
日志是你通过 Logging Provider 发送的任何内容，事件是一种特殊类型的日志。
并非所有日志都是事件，但所有事件都是日志。
Logs API 是公开 API，应用代码可以直接使用它，也可以通过现有日志库和桥接器间接使用它。

OpenTelemetry 旨在与你已经生成的日志协作，提供工具将日志与其他信号关联、添加上下文属性，并将不同来源规范化为通用表示以便处理和导出。

### OpenTelemetry Collector 中的 OpenTelemetry 日志 {#opentelemetry-logs-in-the-opentelemetry-collector}

[OpenTelemetry Collector](/docs/collector/) 提供了多个处理日志的工具：

- 多种接收器，可从特定的、已知的数据源解析日志。
- `filelogreceiver`，可从任意文件读取日志，并支持多种日志格式解析或使用正则表达式。
- 类似 `transformprocessor` 的处理器，可解析嵌套数据、扁平化结构、添加/移除/更新值等。
- 多种导出器（exporters），可将日志数据导出为非 OpenTelemetry 格式。

采纳 OpenTelemetry 的第一步通常是部署 Collector 作为通用日志代理。

### 应用中的 OpenTelemetry 日志 {#opentelemetry-logs-for-applications}

在应用中，可以通过任意日志库或语言内置日志功能创建 OpenTelemetry 日志。
当你启用自动注入或激活 SDK 后，OpenTelemetry 会自动将现有日志与活动的链路与 Span 关联起来，
并将这些 ID 包裹到日志正文中。换句话说，OpenTelemetry 会自动关联你的日志与链路信息。

### 语言支持情况 {#language-support}

日志信号在 OpenTelemetry 规范中是[稳定的](/docs/specs/otel/versioning-and-stability/#stable)。
各语言对 Logs API 和 SDK 的支持情况如下：

{{% signal-support-table "logs" %}}

## 结构化、非结构化与半结构化日志 {#structured-unstructured-and-semistructured-logs}

OpenTelemetry 接受任何日志格式，但并非所有格式都同样适合分析。
以下部分将解释结构化、半结构化和非结构化日志的差异。
请注意：编码为 JSON 的日志并不自动等同于具有稳定 schema 的“结构化”日志，它也可能是半结构化日志。
结构化日志意味着具有一致的 schema 或定义良好的类型化字段，下游处理可以可靠依赖这些字段。

### 结构化日志 {#structured-logs}

结构化日志是指具有明确定义、一致 schema 或类型化字段的日志，下游系统可以可靠解析和解释这些字段。
文本编码可以是 JSON、protobuf 或其他格式；让日志成为结构化日志的是稳定 schema（字段名、类型和语义），而不仅仅是有效 JSON。
例如，结构化 JSON 日志可能如下所示：

```json
{
  "timestamp": "2024-08-04T12:34:56.789Z",
  "level": "INFO",
  "service": "user-authentication",
  "environment": "production",
  "message": "User login successful",
  "context": {
    "userId": "12345",
    "username": "johndoe",
    "ipAddress": "192.168.1.1",
    "userAgent": "Mozilla/5.0 ..."
  },
  "transactionId": "abcd-efgh-ijkl-mnop",
  "duration": 200,
  "request": {
    "method": "POST",
    "url": "/api/v1/login",
    "headers": {
      "Content-Type": "application/json",
      "Accept": "application/json"
    },
    "body": {
      "username": "johndoe",
      "password": "******"
    }
  },
  "response": {
    "statusCode": 200,
    "body": {
      "success": true,
      "token": "jwt-token-here"
    }
  }
}
```

对于基础设施组件，通常使用通用日志格式（CLF）：

```text
127.0.0.1 - johndoe [04/Aug/2024:12:34:56 -0400] "POST /api/v1/login HTTP/1.1" 200 1234
```

也常见混合或扩展格式，例如将 CLF 字段与尾部 JSON blob 组合：

```text
192.168.1.1 - johndoe [04/Aug/2024:12:34:56 -0400] "POST /api/v1/login HTTP/1.1" 200 1234 "http://example.com" "Mozilla/5.0 ..." {"transactionId": "abcd-efgh...", ...}
```

在这些情况下，请将所需部分解析或提取到规范化记录中，使下游工具能够一致分析。
OpenTelemetry Collector 中的 `filelogreceiver` 提供了解析混合格式的辅助能力。

生产环境中推荐使用结构化日志，因为其稳定 schema 使其易于验证、解析、与链路和指标关联，并进行大规模分析。

### 非结构化日志 {#unstructured-logs}

非结构化日志指没有一致结构的日志。它们可能更易读，因此在开发中常用。
但在生产可观测性中不推荐使用，因为很难大规模解析和分析。

非结构化日志示例：

```text
[ERROR] 2024-08-04 12:45:23 - Failed to connect to database. Exception: java.sql.SQLException: Timeout expired. ...

System reboot initiated at 2024-08-04 03:00:00 by user: admin. Reason: Scheduled maintenance. ...

DEBUG - 2024-08-04 09:30:15 - User johndoe performed action: file_upload. Filename: report_Q3_2024.pdf, Size: 2.3 MB ...
```

在生产环境中也可以存储和分析非结构化日志，尽管你可能需要进行大量解析或预处理工作，使其具备机器可读性。
例如，前面提到的三条日志就需要使用正则表达式解析时间戳，并编写自定义解析器来稳定地提取日志消息的正文。
这通常是日志后端根据时间戳对日志进行排序和组织所必需的。虽然解析非结构化日志以便分析是可行的，
但所需工作量往往比直接采用结构化日志要大，比如通过在应用中使用标准的日志记录框架来实现结构化日志。

### 半结构化日志 {#semistructured-logs}

半结构化日志包含机器可读的键值对或分隔字段，但不保证不同发出方之间具有稳定 schema。
示例包括如下所示的 `key=value` 日志，或字段名和类型会随消息变化的 JSON blob。
半结构化日志通常比非结构化日志更容易解析，但在分析前仍可能需要处理和规范化。

半结构化日志示例：

```text
2024-08-04T12:45:23Z level=ERROR service=user-authentication userId=12345 action=login message="Failed login attempt" error="Invalid password" ...
```

半结构化日志可能需要在摄取时进行映射和类型强制转换，才能对下游分析充分有用。

## OpenTelemetry 日志组件 {#opentelemetry-logging-components}

以下是构成 OpenTelemetry 日志支持的核心概念和组件。

### 日志附加器/桥接器 {#log-appender--bridge}

作为应用开发者，你无需直接调用 **Logs Bridge API**，该 API 是为日志库作者构建日志附加器或桥接器而设。
你只需使用喜欢的日志库，并配置其使用能将日志传递给 OpenTelemetry LogRecordExporter 的附加器。

OpenTelemetry 各语言 SDK 提供了此功能。

### Logger Provider

> 属于 **Logs Bridge API**，仅供日志库作者使用。

Logger Provider（有时叫 `LoggerProvider`）是 `Logger` 的工厂。
一般在应用启动时初始化一次，其生命周期与应用相同。初始化时也包括 Resource 和 Exporter 的初始化。

### Logger

> 属于 **Logs Bridge API**，仅供日志库作者使用。

Logger 用于创建日志记录，Logger 实例由 Logger Provider 生成。

### 日志记录导出器 {#log-record-exporter}

Log Record Exporter 将日志记录发送到某个消费者。
消费者可以是标准输出（用于调试或开发），也可以是 OpenTelemetry Collector，或你选择的任何开源或商业后端。

### 日志记录 {#log-record}

日志记录代表对事件的记录。在 OpenTelemetry 中，日志记录包含两类字段：

- 具备特定含义的命名顶级字段；
- 可任意定义的 Resource 和 Attributes 字段。

顶级字段如下：

| 字段名               | 描述                       |
| -------------------- | -------------------------- |
| Timestamp            | 事件发生的时间             |
| ObservedTimestamp    | 观察到事件的时间           |
| TraceId              | 请求的链路 ID              |
| SpanId               | 请求的 Span ID             |
| TraceFlags           | W3C 链路标志               |
| SeverityText         | 严重性文本（也称日志级别） |
| SeverityNumber       | 严重性的数值表示           |
| Body                 | 日志正文                   |
| Resource             | 日志来源                   |
| InstrumentationScope | 产生该日志的范围           |
| Attributes           | 事件的附加信息             |
| EventName            | 标识事件类别或类型的名称   |

更多有关日志记录与字段的细节，请参阅[日志数据模型](/docs/specs/otel/logs/data-model/)。

### 规范 {#specification}

如需进一步了解 OpenTelemetry 中的日志，请参阅[日志规范][logs specification]。

[logs specification]: /docs/specs/otel/overview/#log-signal
