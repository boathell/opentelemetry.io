---
title: 插桩范围
default_lang_commit: 353d85648276700822d253b203ec799365dc44e6
drifted_from_default: true
weight: 80
---

[插桩范围](/docs/specs/otel/common/instrumentation-scope/)是与所发出遥测数据关联的逻辑软件单元。
它可以表示模块、包、类、库或框架，也可以表示开发者选择用来区分不同遥测来源的任何有意义边界。

## 范围如何定义 {#how-a-scope-is-defined}

范围由 `(name, version, schema_url, attributes)` 元组标识，其中 `version`、`schema_url` 和 `attributes` 是可选项。
`name` 应唯一标识该逻辑软件单元，例如库、类或模块的完全限定名称。

当从提供程序获取 tracer、meter 或 logger 时，你会指定范围。
该实例生成的每个 Span、指标和日志记录都会带有这个范围：

- **对于库和框架**：使用库的完全限定名称和版本作为范围。如果你正在为一个没有内置 OpenTelemetry 支持的库编写插桩库，请使用插桩库自身的名称和版本。
- **对于应用代码**：常见选择是类名或模块名，例如 `CheckoutService`。

## 范围为什么重要 {#why-scopes-matter}

在你的可观测性后端中，可以按范围筛选、分组和比较遥测数据。
这让你能够识别哪个库版本导致延迟、隔离特定模块的信号，或比较同一组件不同版本之间的行为。

## 链路中的范围 {#scopes-in-a-trace}

下图展示了一条包含六个不同插桩范围 Span 的链路；这些范围用不同颜色标出，并在图例中标识：

- `http-framework` 范围生成根 `/api/placeOrder` Span。
- `CheckoutService` 范围生成 `CheckoutService::placeOrder`、`CheckoutService::prepareOrderItems` 和 `CheckoutService::checkout`。
  这三个 Span 共享同一个插桩范围，因为它们由同一个 tracer 实例创建，该实例以 `CheckoutService` 名称获取。
- `CartService` 和 `ProductService` 范围分别从各自的应用组件生成 Span。
- `Cache library` 和 `DB library` 范围从库代码生成 Span，并按库名称和版本分组。

![按插桩范围用颜色编码的链路瀑布图。底部图例将每种颜色映射到对应的范围名称。](spans-with-instrumentation-scope.svg)
