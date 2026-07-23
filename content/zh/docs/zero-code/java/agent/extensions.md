---
title: 扩展
default_lang_commit: 353d85648276700822d253b203ec799365dc44e6
drifted_from_default: true
aliases: [/docs/instrumentation/java/extensions]
description: 扩展功能可为代理增加能力，而无需创建单独的发行版本。
weight: 300
cSpell:ignore: Customizer Dotel myextension
---

<!-- markdownlint-disable blanks-around-fences -->
<?code-excerpt path-base="examples/java/extensions-minimal"?>

## 介绍 {#introduction}

扩展可以为 OpenTelemetry Java agent 添加新功能和能力，而无需创建单独的发行版（整个 agent
的自定义版本）。你可以把扩展理解为用于自定义 agent 行为的插件。

扩展允许你：

- 为当前尚不支持的库添加新的插桩
- 自定义现有插桩的行为
- 实现自定义 SDK 组件（sampler、exporter、propagator）
- 对环境变量或声明式配置无法覆盖的场景进行编程式配置
- 修改遥测数据的收集与处理方式

## 快速开始 {#quick-start}

下面是一个最小扩展示例，它会添加一个自定义 span processor，帮助你开始上手：

创建一个 Gradle 项目（`build.gradle.kts`）：

<!-- prettier-ignore-start -->
<?code-excerpt "build.gradle.kts"?>
```kotlin
plugins {
    id("java")
    id("com.gradleup.shadow")
}

java {
    toolchain {
        languageVersion.set(JavaLanguageVersion.of(8))
    }
}

dependencies {
    // Use BOM to manage OpenTelemetry dependency versions
    compileOnly(platform("io.opentelemetry:opentelemetry-bom:1.61.0"))

    // OpenTelemetry SDK autoconfiguration SPI (provided by agent)
    compileOnly("io.opentelemetry:opentelemetry-sdk-extension-autoconfigure-spi")

    // OpenTelemetry SDK (needed for SpanProcessor and trace classes)
    compileOnly("io.opentelemetry:opentelemetry-sdk")

    // Annotation processor for automatic SPI registration
    compileOnly("com.google.auto.service:auto-service:1.1.1")
    annotationProcessor("com.google.auto.service:auto-service:1.1.1")

    // Add any external dependencies with 'implementation' scope
    // implementation("org.apache.commons:commons-lang3:3.19.0")
}

tasks.assemble {
    dependsOn(tasks.shadowJar)
}
```
<!-- prettier-ignore-end -->

创建一个 `SpanProcessor` 实现：

<!-- prettier-ignore-start -->
<?code-excerpt "src/main/java/otel/MySpanProcessor.java" from="public"?>
```java
public class MySpanProcessor implements SpanProcessor {

  @Override
  public void onStart(Context parentContext, ReadWriteSpan span) {
    // Add custom attributes when span starts
    span.setAttribute("custom.processor", "active");
  }

  @Override
  public boolean isStartRequired() {
    return true;
  }

  @Override
  public void onEnd(ReadableSpan span) {
    // Process span when it ends (optional)
  }

  @Override
  public boolean isEndRequired() {
    return false;
  }

  @Override
  public CompletableResultCode shutdown() {
    return CompletableResultCode.ofSuccess();
  }
}
```
<!-- prettier-ignore-end -->

创建一个使用 `AutoConfigurationCustomizerProvider` SPI 的扩展类：

<!-- prettier-ignore-start -->
<?code-excerpt "src/main/java/otel/MyExtensionProvider.java" from="@AutoService"?>
```java
@AutoService(AutoConfigurationCustomizerProvider.class)
public class MyExtensionProvider implements AutoConfigurationCustomizerProvider {

  @Override
  public void customize(AutoConfigurationCustomizer config) {
    config.addTracerProviderCustomizer(this::configureTracer);
  }

  private SdkTracerProviderBuilder configureTracer(
      SdkTracerProviderBuilder tracerProvider, ConfigProperties config) {
    return tracerProvider
        .setSpanLimits(SpanLimits.builder().setMaxNumberOfAttributes(1024).build())
        .addSpanProcessor(new MySpanProcessor());
  }
}
```
<!-- prettier-ignore-end -->

构建扩展：

```bash
./gradlew shadowJar
```

使用扩展：

```bash
java -javaagent:opentelemetry-javaagent.jar \
     -Dotel.javaagent.extensions=build/libs/my-extension-all.jar \
     -jar myapp.jar
```

## 使用扩展 {#using-extensions}

Java agent 有两种使用扩展的方式：

- **作为单独的 JAR 文件加载**：适合开发和测试，灵活性更高
- **嵌入 agent**：适合生产环境，部署为单个 JAR

| 方式         | 优点                         | 缺点                   | 适合场景     |
| ------------ | ---------------------------- | ---------------------- | ------------ |
| **运行时加载** | 容易替换扩展，无需重新构建     | 需要额外命令行参数     | 开发、测试   |
| **嵌入**     | 单个 JAR，部署更简单，不易漏载 | 修改扩展需要重新构建   | 生产、发行版 |

### 运行时加载扩展 {#loading-extensions-at-runtime}

可以使用 `otel.javaagent.extensions` 系统属性或 `OTEL_JAVAAGENT_EXTENSIONS`
环境变量在运行时加载扩展。该配置项接受逗号分隔的扩展 JAR 文件路径，或包含扩展 JAR 的目录路径。

#### 单个扩展 {#single-extension}

```bash
java -javaagent:path/to/opentelemetry-javaagent.jar \
     -Dotel.javaagent.extensions=/path/to/my-extension.jar \
     -jar myapp.jar
```

#### 多个扩展 {#multiple-extensions}

```bash
java -javaagent:path/to/opentelemetry-javaagent.jar \
     -Dotel.javaagent.extensions=/path/to/extension1.jar,/path/to/extension2.jar \
     -jar myapp.jar
```

#### 扩展目录 {#extension-directory}

你可以指定一个包含多个扩展 JAR 的目录，该目录中的所有 JAR 都会被加载：

```bash
java -javaagent:path/to/opentelemetry-javaagent.jar \
     -Dotel.javaagent.extensions=/path/to/extensions-directory \
     -jar myapp.jar
```

#### 混合路径 {#mixed-paths}

你可以组合单个 JAR 文件和目录：

```bash
java -javaagent:path/to/opentelemetry-javaagent.jar \
     -Dotel.javaagent.extensions=/path/to/extension1.jar,/opt/extensions,/tmp/custom.jar \
     -jar myapp.jar
```

#### 扩展加载的工作方式 {#how-extension-loading-works}

当你在运行时加载扩展时，agent 会：

1. 向扩展提供 OpenTelemetry API，因此不需要把这些 API 打包进扩展 JAR
2. 使用 Java 的
   [ServiceLoader](https://docs.oracle.com/en/java/javase/11/docs/api/java.base/java/util/ServiceLoader.html)
   机制发现扩展组件（例如通过代码中的 `@AutoService` 注解）

### 将扩展嵌入 agent {#embedding-extensions-in-the-agent}

另一种部署方式是创建一个同时包含 OpenTelemetry Java agent 和你的扩展的单个 JAR 文件。
这种方式简化了部署（只需管理一个 JAR 文件），并且不需要
`-Dotel.javaagent.extensions` 命令行选项，因此更不容易忘记加载扩展。

#### 工作方式 {#how-it-works}

agent 会自动在 agent JAR 文件内部的特殊 `extensions/` 目录中查找扩展，因此可以使用
Gradle 构建任务来：

1. 下载 OpenTelemetry Java agent JAR
2. 解压其内容
3. 将你的扩展 JAR 添加到 `extensions/` 目录
4. 将所有内容重新打包成单个 JAR

#### `extendedAgent` Gradle 任务 {#the-extendedagent-gradle-task}

将以下内容添加到扩展项目的 `build.gradle.kts` 文件：

```kotlin
plugins {
    id("java")

    // Shadow plugin: Combines all your extension's code and dependencies into one JAR
    // This is required because extensions must be packaged as a single JAR file
    id("com.gradleup.shadow") version "9.2.2"
}

group = "com.example"
version = "1.0"

configurations {
    // Create a temporary configuration to download the agent JAR
    // Think of this as a "download slot" that's separate from your extension's dependencies
    create("otel")
}

dependencies {
    // Download the official OpenTelemetry Java agent into the 'otel' configuration
    "otel"("io.opentelemetry.javaagent:opentelemetry-javaagent:{{% param vers.instrumentation %}}")

    /*
      Interfaces and SPIs that we implement. We use `compileOnly` dependency because during
      runtime all necessary classes are provided by javaagent itself.
     */
    compileOnly("io.opentelemetry:opentelemetry-sdk-extension-autoconfigure-spi:{{% param vers.otel %}}")
    compileOnly("io.opentelemetry:opentelemetry-sdk:{{% param vers.otel %}}")
    compileOnly("io.opentelemetry:opentelemetry-api:{{% param vers.otel %}}")

    // Required for custom instrumentation
    compileOnly("io.opentelemetry.javaagent:opentelemetry-javaagent-extension-api:{{% param vers.instrumentation %}}-alpha")
    compileOnly("io.opentelemetry.instrumentation:opentelemetry-instrumentation-api-incubator:{{% param vers.instrumentation %}}-alpha")
    compileOnly("net.bytebuddy:byte-buddy:1.15.10")

    // Provides @AutoService annotation that makes registration of our SPI implementations much easier
    compileOnly("com.google.auto.service:auto-service:1.1.1")
    annotationProcessor("com.google.auto.service:auto-service:1.1.1")
}

// Task: Create an extended agent JAR (agent + your extension)
val extendedAgent by tasks.registering(Jar::class) {
    dependsOn(configurations["otel"])
    archiveFileName.set("opentelemetry-javaagent.jar")

    // Step 1: Unpack the official agent JAR
    from(zipTree(configurations["otel"].singleFile))

    // Step 2: Add your extension JAR to the "extensions/" directory
    from(tasks.shadowJar.get().archiveFile) {
        into("extensions")
    }

    // Step 3: Preserve the agent's startup configuration (MANIFEST.MF)
    doFirst {
        manifest.from(
            zipTree(configurations["otel"].singleFile).matching {
                include("META-INF/MANIFEST.MF")
            }.singleFile
        )
    }
}

tasks {
    // Make sure the shadow JAR is built during the normal build process
    assemble {
        dependsOn(shadowJar)
    }
}
```

完整示例请参考[扩展示例](https://github.com/open-telemetry/opentelemetry-java-instrumentation/blob/main/examples/extension/build.gradle.kts)中的 Gradle 文件。

#### 构建并使用扩展版 agent {#building-and-using-the-extended-agent}

将 `extendedAgent` 任务添加到 `build.gradle.kts` 后：

```bash
# 1. Build your extension and create the extended agent
./gradlew extendedAgent

# 2. Find the output in build/libs/
ls build/libs/opentelemetry-javaagent.jar

# 3. Use it with your application (no -Dotel.javaagent.extensions needed)
java -javaagent:build/libs/opentelemetry-javaagent.jar -jar myapp.jar
```

#### 嵌入多个扩展 {#embedding-multiple-extensions}

要嵌入多个扩展，请修改 `extendedAgent` 任务以包含多个扩展 JAR：

```kotlin
val extendedAgent by tasks.registering(Jar::class) {
  dependsOn(configurations["otel"])
  archiveFileName.set("opentelemetry-javaagent.jar")

  from(zipTree(configurations["otel"].singleFile))

  // Add multiple extensions
  from(tasks.shadowJar.get().archiveFile) {
    into("extensions")
  }
  from(file("../other-extension/build/libs/other-extension-all.jar")) {
    into("extensions")
  }

  doFirst {
    manifest.from(
      zipTree(configurations["otel"].singleFile).matching {
        include("META-INF/MANIFEST.MF")
      }.singleFile
    )
  }
}
```

## 编写扩展 {#writing-extensions}

创建扩展需要实现一个或多个服务提供者接口（SPI）类，将它们打包成 JAR 文件，并在运行应用时让
agent 指向该 JAR（参见[使用扩展](#using-extensions)）。

> [!TIP]
>
> 如需一个覆盖下文各类 SPI 的完整可运行参考，请参阅 Java instrumentation 仓库中的
> [扩展示例项目](https://github.com/open-telemetry/opentelemetry-java-instrumentation/tree/main/examples/extension)。

### 项目设置和依赖 {#project-setup-and-dependencies}

扩展必须谨慎管理依赖，以避免与 agent 和应用发生冲突。关于 agent 如何通过 class loader
隔离扩展的背景信息，请参阅
[Java agent structure](https://github.com/open-telemetry/opentelemetry-java-instrumentation/blob/main/docs/contributing/javaagent-structure.md)。

#### agent 提供的依赖（使用 `compileOnly`） {#dependencies-provided-by-agent-use-compileonly}

这些 API 在运行时由 agent 提供：

```kotlin
compileOnly("io.opentelemetry:opentelemetry-sdk-extension-autoconfigure-spi")
compileOnly("io.opentelemetry.instrumentation:opentelemetry-instrumentation-api")
compileOnly("io.opentelemetry.instrumentation:opentelemetry-instrumentation-api-incubator")
compileOnly("io.opentelemetry.javaagent:opentelemetry-javaagent-extension-api")
```

#### 应用 classpath 中的依赖（使用 `compileOnly`） {#dependencies-from-application-classpath-use-compileonly}

创建插桩时，你需要引用目标应用中的类。这些依赖也应使用 `compileOnly`：

```kotlin
// Only accessible in Advice classes during instrumentation
compileOnly("javax.servlet:javax.servlet-api:3.0.1")
```

#### 外部运行时依赖（使用 `implementation`） {#external-runtime-dependencies-use-implementation}

扩展在运行时需要的任何外部库都必须使用 `implementation` 作用域，并会被打包进 shadow JAR：

```kotlin
implementation("org.apache.commons:commons-lang3:3.19.0")
implementation("com.google.guava:guava:33.0.0-jre")
```

> [!IMPORTANT]
>
> 扩展无法从单独的 JAR 文件加载依赖。所有依赖都必须合并到一个 shadow JAR 中。

### 扩展点概览 {#extension-points-overview}

OpenTelemetry Java agent 通过 SPI 接口提供多个扩展点。以下是最常用的扩展点：

> [!NOTE]
>
> 下列配置相关 SPI（例如 `AutoConfigurationCustomizerProvider`）适用于 SDK
> 通过环境变量或系统属性配置的场景。当使用[声明式配置](../declarative-configuration)时，
> 它们的行为会有所不同，或者不适用。详情请参阅各扩展点的参考说明。

| 扩展点                                | 包名                                                          | 用途                    |
| ------------------------------------- | ------------------------------------------------------------- | ----------------------- |
| `AutoConfigurationCustomizerProvider` | `io.opentelemetry.sdk.autoconfigure.spi`                      | SDK 自定义主入口        |
| `ConfigurablePropagatorProvider`      | `io.opentelemetry.sdk.autoconfigure.spi`                      | 注册自定义 propagator   |
| `ConfigurableSamplerProvider`         | `io.opentelemetry.sdk.autoconfigure.spi.traces`               | 注册自定义 sampler      |
| `ResourceProvider`                    | `io.opentelemetry.sdk.autoconfigure.spi`                      | 添加自定义资源属性      |
| `InstrumenterCustomizerProvider`      | `io.opentelemetry.instrumentation.api.incubator.instrumenter` | 自定义现有插桩          |
| `InstrumentationModule`               | `io.opentelemetry.javaagent.extension.instrumentation`        | 创建新的插桩            |

关于自动配置 SPI 的完整参考，包括内置实现和社区实现，请参阅
[SPI（Service provider interface）](/docs/languages/java/configuration/#spi-service-provider-interface)。

### 扩展中的配置 {#configuration-in-extensions}

扩展可以读取和提供配置，以自定义自身行为。

#### 在扩展中访问配置 {#accessing-configuration-in-extensions}

许多 SPI 方法会接收 `ConfigProperties` 参数，你可以用它读取配置：

```java
@Override
public Sampler createSampler(ConfigProperties config) {
  // Read configuration with defaults
  String endpoint = config.getString("otel.exporter.otlp.endpoint", "http://localhost:4317");
  int threshold = config.getInt("otel.instrumentation.myext.threshold", 100);
  boolean enabled = config.getBoolean("otel.instrumentation.myext.enabled", true);
  return new MySampler(endpoint, threshold, enabled);
}
```

#### 提供默认配置 {#providing-default-configuration}

扩展可以提供默认配置值，在用户未覆盖时使用：

```java
@Override
public void customize(AutoConfigurationCustomizer config) {
  config.addPropertiesSupplier(() -> {
    Map<String, String> props = new HashMap<>();
    props.put("otel.exporter.otlp.endpoint", "http://my-backend:8080");
    props.put("otel.service.name", "my-service");
    props.put("otel.instrumentation.myext.enabled", "true");
    return props;
  });
}
```

#### 配置命名约定 {#configuration-naming-conventions}

配置参数名称请遵循以下约定：

标准 OpenTelemetry 属性使用 `otel.*` 前缀。

- `otel.service.name`
- `otel.traces.sampler`
- `otel.exporter.otlp.endpoint`

特定插桩属性使用 `otel.instrumentation.<name>.*`。

- `otel.instrumentation.cassandra.enabled`
- `otel.instrumentation.jdbc.statement-sanitizer.enabled`

扩展特有属性也遵循同一模式。

- `otel.instrumentation.myextension.enabled`
- `otel.instrumentation.myextension.threshold`
- `otel.instrumentation.myextension.custom-value`

### 使用 @AutoService {#using-autoservice}

`@AutoService` 注解会自动生成 SPI 注册所需的 `META-INF/services/` 文件。使用方法如下：

添加依赖：

```kotlin
compileOnly("com.google.auto.service:auto-service:1.1.1")
annotationProcessor("com.google.auto.service:auto-service:1.1.1")
```

然后像这样标注你的 SPI 实现：

```java
import com.google.auto.service.AutoService;

@AutoService(AutoConfigurationCustomizerProvider.class)
public class MyExtension implements AutoConfigurationCustomizerProvider {
  // Implementation
}
```

这等价于手动创建
`META-INF/services/io.opentelemetry.sdk.autoconfigure.spi.AutoConfigurationCustomizerProvider`
文件，并在其中写入你的类名。

## 扩展点参考 {#extension-point-reference}

### AutoConfigurationCustomizerProvider

> [!NOTE]
>
> 当使用[声明式配置](../declarative-configuration)时，此扩展点不适用。

这是自定义 SDK 配置的主入口。它允许你：

- 自定义 tracer provider
- 添加 span processor 和 exporter
- 提供默认配置属性
- 自定义其他 SDK 组件

**示例：**

<!-- prettier-ignore-start -->
<?code-excerpt path-base="examples/java-instrumentation/extension"?>
<?code-excerpt "src/main/java/com/example/javaagent/DemoAutoConfigurationCustomizerProvider.java" from="@AutoService"?>
```java
@AutoService(AutoConfigurationCustomizerProvider.class)
public class DemoAutoConfigurationCustomizerProvider
    implements AutoConfigurationCustomizerProvider {

  @Override
  public void customize(AutoConfigurationCustomizer autoConfiguration) {
    autoConfiguration
        .addTracerProviderCustomizer(this::configureSdkTracerProvider)
        .addPropertiesSupplier(this::getDefaultProperties);
  }

  private SdkTracerProviderBuilder configureSdkTracerProvider(
      SdkTracerProviderBuilder tracerProvider, ConfigProperties config) {

    return tracerProvider
        .setIdGenerator(new DemoIdGenerator())
        .setSpanLimits(SpanLimits.builder().setMaxNumberOfAttributes(1024).build())
        .addSpanProcessor(new DemoSpanProcessor())
        .addSpanProcessor(SimpleSpanProcessor.create(new DemoSpanExporter()));
  }

  private Map<String, String> getDefaultProperties() {
    Map<String, String> properties = new HashMap<>();
    properties.put("otel.exporter.otlp.endpoint", "http://backend:8080");
    properties.put("otel.exporter.otlp.insecure", "true");
    properties.put("otel.config.max.attrs", "16");
    properties.put("otel.traces.sampler", "demo");
    return properties;
  }
}
```
<!-- prettier-ignore-end -->

### InstrumenterCustomizerProvider

在不修改插桩代码的情况下自定义现有插桩。这是为内置插桩添加属性、指标或修改行为的推荐方式。

**示例：**

<!-- prettier-ignore-start -->
<?code-excerpt path-base="examples/java-instrumentation/extension"?>
<?code-excerpt "src/main/java/com/example/javaagent/DemoInstrumenterCustomizerProvider.java" from="/**"?>
```java
/**
 * This example demonstrates how to use the InstrumenterCustomizerProvider SPI to customize
 * instrumentation behavior without modifying the core instrumentation code.
 *
 * <p>This customizer adds:
 *
 * <ul>
 *   <li>Custom attributes to HTTP server spans (based on instrumentation name)
 *   <li>Custom attributes to HTTP client spans (based on instrumentation type)
 *   <li>Custom metrics for HTTP operations
 *   <li>Request correlation IDs via context customization
 *   <li>Custom span name transformation
 * </ul>
 *
 * <p>The customizer will be automatically applied to instrumenters that match the specified
 * instrumentation name or type.
 *
 * @see InstrumenterCustomizerProvider
 * @see InstrumenterCustomizer
 */
@AutoService(InstrumenterCustomizerProvider.class)
public class DemoInstrumenterCustomizerProvider implements InstrumenterCustomizerProvider {

  @Override
  public void customize(InstrumenterCustomizer customizer) {
    String instrumentationName = customizer.getInstrumentationName();
    if (isHttpServerInstrumentation(instrumentationName)) {
      customizeHttpServer(customizer);
    }

    if (customizer.hasType(InstrumenterCustomizer.InstrumentationType.HTTP_CLIENT)) {
      customizeHttpClient(customizer);
    }
  }

  private boolean isHttpServerInstrumentation(String instrumentationName) {
    return instrumentationName.contains("servlet")
        || instrumentationName.contains("jetty")
        || instrumentationName.contains("tomcat")
        || instrumentationName.contains("undertow")
        || instrumentationName.contains("spring-webmvc");
  }

  private void customizeHttpServer(InstrumenterCustomizer customizer) {
    customizer.addAttributesExtractor(new DemoAttributesExtractor());
    customizer.addOperationMetrics(new DemoMetrics());
    customizer.addContextCustomizer(new DemoContextCustomizer());
    customizer.setSpanNameExtractorCustomizer(
        unused -> (SpanNameExtractor<Object>) object -> "CustomHTTP/" + object.toString());
  }

  private void customizeHttpClient(InstrumenterCustomizer customizer) {
    // Simple customization for HTTP client instrumentations
    customizer.addAttributesExtractor(new DemoHttpClientAttributesExtractor());
  }

  /** Custom attributes extractor for HTTP client instrumentations. */
  private static class DemoHttpClientAttributesExtractor
      implements AttributesExtractor<Object, Object> {
    private static final AttributeKey<String> CLIENT_ATTR =
        AttributeKey.stringKey("demo.client.type");

    @Override
    public void onStart(AttributesBuilder attributes, Context context, Object request) {
      attributes.put(CLIENT_ATTR, "demo-http-client");
    }

    @Override
    public void onEnd(
        AttributesBuilder attributes,
        Context context,
        Object request,
        Object response,
        Throwable error) {}
  }

  /** Custom attributes extractor that adds demo-specific attributes. */
  private static class DemoAttributesExtractor implements AttributesExtractor<Object, Object> {
    private static final AttributeKey<String> CUSTOM_ATTR = AttributeKey.stringKey("demo.custom");
    private static final AttributeKey<String> ERROR_ATTR = AttributeKey.stringKey("demo.error");

    @Override
    public void onStart(AttributesBuilder attributes, Context context, Object request) {
      attributes.put(CUSTOM_ATTR, "demo-extension");
    }

    @Override
    public void onEnd(
        AttributesBuilder attributes,
        Context context,
        Object request,
        Object response,
        Throwable error) {
      if (error != null) {
        attributes.put(ERROR_ATTR, error.getClass().getSimpleName());
      }
    }
  }

  /** Custom metrics that track request counts. */
  private static class DemoMetrics implements OperationMetrics {
    @Override
    public OperationListener create(Meter meter) {
      LongCounter requestCounter =
          meter
              .counterBuilder("demo.requests")
              .setDescription("Number of requests")
              .setUnit("requests")
              .build();

      return new OperationListener() {
        @Override
        public Context onStart(Context context, Attributes attributes, long startNanos) {
          requestCounter.add(1, attributes);
          return context;
        }

        @Override
        public void onEnd(Context context, Attributes attributes, long endNanos) {
          // Could add duration metrics here if needed
        }
      };
    }
  }

  /** Context customizer that adds request correlation IDs and custom context data. */
  private static class DemoContextCustomizer implements ContextCustomizer<Object> {
    private static final AtomicLong requestIdCounter = new AtomicLong(1);
    private static final ContextKey<String> REQUEST_ID_KEY = ContextKey.named("demo.request.id");

    @Override
    public Context onStart(Context context, Object request, Attributes startAttributes) {
      // Generate a unique request ID for correlation
      String requestId = "req-" + requestIdCounter.getAndIncrement();

      // Add custom context data that can be accessed throughout the request lifecycle
      context = context.with(REQUEST_ID_KEY, requestId);
      return context;
    }
  }
}
```
<!-- prettier-ignore-end -->

### ConfigurablePropagatorProvider

注册可在 `otel.propagators` 配置中按名称引用的自定义 propagator。

**示例：**

<!-- prettier-ignore-start -->
<?code-excerpt path-base="examples/java-instrumentation/extension"?>
<?code-excerpt "src/main/java/com/example/javaagent/DemoPropagatorProvider.java" from="@AutoService"?>
```java
@AutoService(ConfigurablePropagatorProvider.class)
public class DemoPropagatorProvider implements ConfigurablePropagatorProvider {
  @Override
  public TextMapPropagator getPropagator(ConfigProperties config) {
    return new DemoPropagator();
  }

  @Override
  public String getName() {
    return "demo";
  }
}
```
<!-- prettier-ignore-end -->

### ConfigurableSamplerProvider

注册可在 `otel.traces.sampler` 配置中引用的自定义 sampler。

**示例（`otel.traces.sampler=demo`）：**

<!-- prettier-ignore-start -->
<?code-excerpt path-base="examples/java-instrumentation/extension"?>
<?code-excerpt "src/main/java/com/example/javaagent/DemoConfigurableSamplerProvider.java" from="@AutoService"?>
```java
@AutoService(ConfigurableSamplerProvider.class)
public class DemoConfigurableSamplerProvider implements ConfigurableSamplerProvider {

  @Override
  public Sampler createSampler(ConfigProperties config) {
    return new DemoSampler();
  }

  @Override
  public String getName() {
    return "demo";
  }
}
```
<!-- prettier-ignore-end -->

### ResourceProvider

添加会自动与其他 resource provider 合并的自定义资源属性。

**示例：**

<!-- prettier-ignore-start -->
<?code-excerpt path-base="examples/java-instrumentation/extension"?>
<?code-excerpt "src/main/java/com/example/javaagent/DemoResourceProvider.java" from="@AutoService"?>
```java
@AutoService(ResourceProvider.class)
public class DemoResourceProvider implements ResourceProvider {
  @Override
  public Resource createResource(ConfigProperties config) {
    Attributes attributes = Attributes.builder().put("custom.resource", "demo").build();
    return Resource.create(attributes);
  }
}
```
<!-- prettier-ignore-end -->

## 扩展示例 {#extension-examples}

更多扩展示例请参阅 Java instrumentation 仓库中的
[extension project](https://github.com/open-telemetry/opentelemetry-java-instrumentation/tree/main/examples/extension)。
