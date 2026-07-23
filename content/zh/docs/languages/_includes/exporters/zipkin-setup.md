---
default_lang_commit: 353d85648276700822d253b203ec799365dc44e6
drifted_from_default: true
---

## Zipkin

### 后端设置 {#zipkin-setup}

> [!NOTE]
>
> 如果你已经设置了 Zipkin 或兼容 Zipkin 的后端，可以跳过本节并直接为你的应用设置
> [Zipkin 导出器依赖](#zipkin-dependencies)。

你可以通过执行以下命令，在 Docker 容器中运行 [Zipkin](https://zipkin.io/)：

```shell
docker run --rm -d -p 9411:9411 --name zipkin openzipkin/zipkin
```
