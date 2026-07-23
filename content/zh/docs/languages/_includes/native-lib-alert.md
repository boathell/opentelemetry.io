---
default_lang_commit: 353d85648276700822d253b203ec799365dc44e6
drifted_from_default: true
---

{{ if $noIntegrations }}

> [!IMPORTANT] 需要帮助
>
> 截至目前，我们还不知道有任何 {{ $name }} 库已原生集成 OpenTelemetry。
> 如果你知道这样的库，[请告诉我们][new-issue]。

{{ end }}

{{ if not $noIntegrations }}

> [!IMPORTANT] 需要帮助
>
> 如果你知道某个 {{ $name }} 库已原生集成了 OpenTelemetry，[请告诉我们][new-issue]。

{{ end }}

[new-issue]: https://github.com/open-telemetry/opentelemetry.io/issues/new/choose
