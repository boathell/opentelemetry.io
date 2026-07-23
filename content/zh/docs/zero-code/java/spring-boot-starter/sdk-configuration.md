---
title: SDK 配置
default_lang_commit: 353d85648276700822d253b203ec799365dc44e6
drifted_from_default: true
weight: 30
cSpell:ignore: distro
---

<!-- markdownlint-disable blanks-around-fences -->
<?code-excerpt path-base="examples/java/spring-starter"?>

此 Spring starter 支持[配置元数据](https://docs.spring.io/spring-boot/docs/current/reference/html/configuration-metadata.html)，
这意味着你可以在 IDE 中查看和自动完成所有可用属性。

## 通用配置 {#general-configuration}

OpenTelemetry starter 支持所有的 [SDK 自动配置](/docs/zero-code/java/agent/configuration/#sdk-configuration)（自 2.2.0 版本起）。

你可以在 `application.properties` 或 `application.yaml` 文件中通过属性来更新配置，也可以通过环境变量进行配置。

{{< tabpane text=true >}} {{% tab "Properties" %}}

`application.yaml` 示例：

```yaml
otel:
  propagators:
    - tracecontext
    - b3
  resource:
    attributes:
      deployment.environment: dev
      service:
        name: cart
        namespace: shop
```

环境变量示例：

```shell
export OTEL_PROPAGATORS="tracecontext,b3"
export OTEL_RESOURCE_ATTRIBUTES="deployment.environment=dev,service.name=cart,service.namespace=shop"
```

{{% /tab %}} {{% tab "Declarative Configuration" %}}

SDK 级设置（资源、传播器、导出器）直接在 `application.yaml` 中使用标准的
[声明式配置 schema](/docs/languages/sdk-configuration/declarative-configuration/)。
系统属性和环境变量仍可用于覆盖值，参见[环境变量覆盖](../declarative-configuration/#environment-variable-overrides)。

```yaml
otel:
  file_format: '1.0'

  resource:
    attributes:
      - name: deployment.environment
        value: dev
      - name: service.name
        value: cart
      - name: service.namespace
        value: shop

  propagator:
    composite:
      - tracecontext:
      - b3:
```

{{% /tab %}} {{< /tabpane >}}

## 覆盖资源属性 {#overriding-resource-attributes}

如同在 Spring Boot 中一样，你可以使用环境变量覆盖 `application.properties` 和
`application.yaml` 文件中的属性。

例如，你可以通过设置标准的 `OTEL_RESOURCE_ATTRIBUTES` 环境变量来配置或覆盖
`deployment.environment` 资源属性。

```shell
export OTEL_RESOURCE_ATTRIBUTES="deployment.environment=prod"
```

或者，你可以使用 `OTEL_RESOURCE_ATTRIBUTES_DEPLOYMENT_ENVIRONMENT` 这个环境变量，
来设置或覆盖单个资源属性：

```shell
export OTEL_RESOURCE_ATTRIBUTES_DEPLOYMENT_ENVIRONMENT="prod"
```

第二个选项支持 [SpEL](https://docs.spring.io/spring-framework/docs/3.2.x/spring-framework-reference/html/expressions.html)
表达式。

请注意，`DEPLOYMENT_ENVIRONMENT` 会被 Spring Boot 的[宽松绑定](https://docs.spring.io/spring-boot/docs/current/reference/html/features.html#features.external-config.typesafe-configuration-properties.relaxed-binding.environment-variables)转换为
`deployment.environment`。

## 禁用 OpenTelemetry starter {#disable-the-opentelemetry-starter}

{{< tabpane text=true >}} {{% tab "Properties" %}}

将 `otel.sdk.disabled` 设置为 `true` 以禁用 starter，例如用于测试目的：

```yaml
otel:
  sdk:
    disabled: true
```

{{% /tab %}} {{% tab "Declarative Configuration" %}}

将 `otel.disabled` 设置为 `true` 以禁用 starter，例如用于测试目的。

注意：使用[声明式配置](../declarative-configuration/)时，属性名是 `otel.disabled`，
不是 `otel.sdk.disabled`。

```yaml
otel:
  file_format: '1.0'
  disabled: true
```

{{% /tab %}} {{< /tabpane >}}

## 编程式配置 {#programmatic-configuration}

参见[编程式配置](../programmatic-configuration/)。

## 资源提供器 {#resource-providers}

{{< tabpane text=true >}} {{% tab "Properties" %}}

OpenTelemetry starter 包含与 Java 代理相同的资源提供器：

- [通用资源提供器](https://github.com/open-telemetry/opentelemetry-java-instrumentation/tree/main/instrumentation/resources/library)
- [默认禁用的资源提供器](/docs/zero-code/java/agent/configuration/#enable-resource-providers-that-are-disabled-by-default)

此外，OpenTelemetry starter 还包括以下特定于 Spring Boot 的资源提供器：

### 分发资源提供器 {#distribution-resource-provider}

FQN：
`io.opentelemetry.instrumentation.spring.autoconfigure.resources.DistroVersionResourceProvider`

| 属性                       | 值                                  |
| -------------------------- | ----------------------------------- |
| `telemetry.distro.name`    | `opentelemetry-spring-boot-starter` |
| `telemetry.distro.version` | starter 版本                        |

### Spring 资源提供器 {#spring-resource-provider}

FQN：
`io.opentelemetry.instrumentation.spring.autoconfigure.resources.SpringResourceProvider`

| 属性              | 值                                                                                                       |
| ----------------- | -------------------------------------------------------------------------------------------------------- |
| `service.name`    | `spring.application.name` 或来自 `build-info.properties` 的 `build.name`（参见[服务名称](#service-name)） |
| `service.version` | 来自 `build-info.properties` 的 `build.version`                                                          |

{{% /tab %}} {{% tab "Declarative Configuration" %}}

使用[声明式配置](../declarative-configuration/)时，资源提供器需要在
`resource.detection/development.detectors` 下显式配置为 detector。只有列出的 detector 会启用，
不会通过 SPI 自动发现任何内容。

```yaml
otel:
  resource:
    detection/development:
      detectors:
        - container: # container.id
        - host: # host.name, host.arch
        - host_id: # host.id
        - os: # os.type, os.description
        - process: # process.pid, process.executable.path, process.command_line
        - process_runtime: # process.runtime.name/version/description
        - service: # service.name, service.instance.id
        - spring: # service.name (from spring.application.name), service.version (from build-info)
```

`telemetry.distro.name` 和 `telemetry.distro.version` 属性始终由 starter 自动添加，
用于故障排查。

{{% /tab %}} {{< /tabpane >}}

## 服务名称 {#service-name}

使用这些资源提供器，服务名称由以下优先级规则确定，
符合 OpenTelemetry 的[规范](/docs/languages/sdk-configuration/general/#otel_service_name)：

{{< tabpane text=true >}} {{% tab "Properties" %}}

1. `otel.service.name` Spring 属性或 `OTEL_SERVICE_NAME` 环境变量（优先级最高）
2. `service.name` 可配置于 `otel.resource.attributes` 系统属性、Spring 属性或
   `OTEL_RESOURCE_ATTRIBUTES` 环境变量
3. `spring.application.name` Spring 属性
4. `build-info.properties`
5. 来自 META-INF、MANIFEST.MF 的 `Implementation-Title`
6. 默认值为 `unknown_service:java`（优先级最低）

{{% /tab %}} {{% tab "Declarative Configuration" %}}

服务名称取决于你包含的资源 detector（参见[资源提供器](#resource-providers)）：

1. `otel.resource.attributes` 中的 `service.name`（优先级最高）：

   ```yaml
   otel:
     resource:
       attributes:
         - name: service.name
           value: my-spring-app
   ```

2. `service` detector：如果包含，会从 `OTEL_SERVICE_NAME` 自动检测：

   ```yaml
   otel:
     resource:
       detection/development:
         detectors:
           - service:
   ```

3. `spring` detector：如果包含，会从 `spring.application.name` 和
   `build-info.properties` 检测：

   ```yaml
   otel:
     resource:
       detection/development:
         detectors:
           - spring:
   ```

4. 默认值为 `unknown_service:java`（优先级最低）

{{% /tab %}} {{< /tabpane >}}

在你的 pom.xml 文件中使用以下代码段来生成 `build-info.properties` 文件：

{{< tabpane text=true >}} {{% tab header="Maven (`pom.xml`)" lang=Maven %}}

```xml
<build>
    <finalName>${project.artifactId}</finalName>
    <plugins>
        <plugin>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-maven-plugin</artifactId>
            <executions>
                <execution>
                    <goals>
                        <goal>build-info</goal>
                        <goal>repackage</goal>
                    </goals>
                </execution>
            </executions>
        </plugin>
    </plugins>
</build>
```

{{% /tab %}} {{% tab header="Gradle (`build.gradle`)" lang=Gradle %}}

```kotlin
springBoot {
  buildInfo {
  }
}
```

{{% /tab %}} {{< /tabpane>}}
