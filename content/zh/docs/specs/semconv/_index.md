---
title: OpenTelemetry 语义约定 1.43.0
cascade:
  body_class: otel-docs-spec
  github_repo: &repo https://github.com/open-telemetry/semantic-conventions
  github_subdir: docs
  path_base_for_github_subdir: tmp/semconv/docs/
  github_project_repo: *repo
redirects:
  - { from: 'attributes-registry/*', to: 'registry/attributes/:splat' }
  - { from: 'database/*', to: 'db/:splat' }
cSpell:ignore: semconv
auto_gen: below
linkTitle: 语义约定 1.43.0
external_source:
  profile: semconv-zh
  path: docs/README.md
  source_hash: sha256:b9d819d8d27ad5f3304fd979262643423e31cb9fc7fab62015ace2fd33137ba2
---

语义约定定义了一组通用的（语义）属性，用于在采集、生成和使用数据时为数据提供含义。语义约定还规定了 Span 名称和类型、指标仪器和单位，以及属性名称、类型、含义和有效值等内容。有关语义约定范围的详细定义，请参见[语义约定的稳定性](/docs/specs/otel/versioning-and-stability/#semantic-conventions-stability)。使用语义约定的好处是遵循一套通用的命名方案，可以在代码库、库和平台之间实现标准化，从而更容易关联和使用数据。

语义约定适用于以下领域：

- **[通用](/docs/specs/semconv/general/)：通用语义约定**。
- [CI/CD](/docs/specs/semconv/cicd/)：CI/CD 系统的语义约定。
- [云厂商](/docs/specs/semconv/cloud-providers/)：云厂商库的语义约定。
- [CloudEvents](/docs/specs/semconv/cloudevents/)：CloudEvents 规范的语义约定。
- [数据库](/docs/specs/semconv/db/)：数据库操作的语义约定。
- [异常](/docs/specs/semconv/exceptions/)：异常的语义约定。
- [FaaS](/docs/specs/semconv/faas/)：函数即服务（FaaS）操作的语义约定。
- [功能开关](/docs/specs/semconv/feature-flags/)：功能开关评估的语义约定。
- [生成式 AI](/docs/specs/semconv/gen-ai/)：已移至
  [OpenTelemetry GenAI 语义约定仓库](https://github.com/open-telemetry/semantic-conventions-genai)。
- [GraphQL](/docs/specs/semconv/graphql/)：GraphQL 实现的语义约定。
- [HTTP](/docs/specs/semconv/http/)：HTTP 客户端和服务器操作的语义约定。
- [消息传递](/docs/specs/semconv/messaging/)：消息传递操作和系统的语义约定。
- [对象存储](/docs/specs/semconv/object-stores/)：对象存储操作的语义约定。
- [RPC](/docs/specs/semconv/rpc/)：RPC 客户端和服务器操作的语义约定。
- [系统](/docs/specs/semconv/system/)：系统语义约定。

按信号划分的语义约定：

- [事件](/docs/specs/semconv/general/events/)：事件数据的语义约定。
- [日志](/docs/specs/semconv/general/logs/)：日志数据的语义约定。
- [指标](/docs/specs/semconv/general/metrics/)：指标的语义约定。
- [性能剖析](/docs/specs/semconv/general/profiles/)：性能剖析的语义约定。
- [资源](/docs/specs/semconv/resource/)：资源的语义约定。
- [链路](/docs/specs/semconv/general/trace/)：链路和 Span 的语义约定。

配置：

- [配置](/docs/specs/semconv/configuration/)：与语义约定相关的配置选项。

另请参阅：

- [如何编写语义约定](/docs/specs/semconv/how-to-write-conventions/)
- [非规范性补充信息](/docs/specs/semconv/non-normative/)
