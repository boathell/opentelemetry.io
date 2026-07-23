---
title: SIG 审批者与维护者的实践指南
linkTitle: SIG 实践
description: 了解审批者和维护者如何管理 Issue 和贡献内容。
weight: 999
default_lang_commit: 353d85648276700822d253b203ec799365dc44e6
drifted_from_default: true
# prettier-ignore
cSpell:ignore: Comms contribfest hotfixes inactivitiy onboarded triager triagers
---

本页包含审批者与维护者使用的指南和一些通用实践。

## 加入流程 {#onboarding}

当贡献者希望承担更大责任的角色（如成为文档的审批者或维护者）时，
现有的审批者与维护者会负责引导他们完成入职流程：

- 他们将被添加到 `docs-approvers`（或 `docs-maintainers`）组中。
- 他们将被加入 Slack 的 `#otel-comms`、`#otel-maintainers` 以及其他团队的私有频道。
- 他们会被邀请订阅以下日历会议：
  - [SIG Comms 会议](https://groups.google.com/a/opentelemetry.io/g/calendar-comms)
  - [维护者会议](https://groups.google.com/a/opentelemetry.io/g/calendar-maintainer-meeting)
- 他们需要确认当前 SIG Comms 的会议时间是否适合自己；
  如果不适合，应与现有的审批者和维护者协商，找出对大家都合适的时间。
- 他们需要查看并熟悉为贡献者提供的各类资源：
  - [社区资源](https://github.com/open-telemetry/community/)，
    特别是关于[社区成员制度](https://github.com/open-telemetry/community/blob/main/community-membership.md)的文档以及
    [社交媒体指南](https://github.com/open-telemetry/community/blob/main/social-media-guide.md)。
  - [贡献指南](/docs/contributing)：他们需要审阅这些文档，并通过创建 Issue 或提交 PR 的方式提出改进建议。

其他值得阅读的重要资源包括：

- [Hugo 文档](https://gohugo.io/documentation/)
- [Docsy 文档](https://www.docsy.dev/docs/)
- [市场推广指南](/community/marketing-guidelines/)，其中包括
  Linux 基金的品牌指南与[商标使用指南](https://www.linuxfoundation.org/legal/trademark-usage)。
  这些指南在审查镜像仓库、集成内容、厂商、采用者或发行版时尤其重要。

## 协作原则 {#collaboration}

- 审批者和维护者的工作时间和环境各不相同，因此所有交流应默认为“异步”沟通。
  他们不应感到必须在非工作时间内做出回复。
- 如果审批者或维护者将在较长时间内（几天或一周以上）无法参与贡献，应在
  [#otel-comms](https://cloud-native.slack.com/archives/C02UN96HZH6)
  频道中说明，并更新 GitHub 的状态。
- 审批者和维护者应遵守
  [OTel 行为准则](https://github.com/open-telemetry/community/?tab=coc-ov-file#opentelemetry-community-code-of-conduct)
  和[社区价值观](/community/mission/#community-values)。
  他们应对贡献者保持友好与支持。若出现冲突、误解或任何使审批者/维护者感到不适的情况，
  他们可以选择退出相关讨论、Issue 或 PR，并请求其他人接手。

## 分诊 {#triage}

### Issue {#issues}

- 新进 issue 由 `@open-telemetry/docs-triagers` 团队分诊。
- 第一步，分诊人员会阅读 issue 标题和描述，并应用以下标签：
  - 必填：一个 `sig:*`、`lang:*` 或 `docs:*` 标签，用于确定 issue 的（共同）所有权：
    - 如果 issue 与由某个 SIG 共同拥有的内容或问题相关，则添加 `sig:*` 标签
      （例如，与 Collector 有关的问题会标记为 `sig:collector`）。
    - 如果 issue 与特定本地化内容或问题相关，则添加 `lang:*` 标签。
    - 如果 issue 与仅由文档团队（SIG Comms）拥有的内容或问题相关，则添加 `docs:*` 标签：
      - `docs`
      - `docs:admin`
      - `docs:accessibility`
      - `docs:analytics-and-seo`
      - `docs:IA`
      - `docs:blog`
      - `docs:cleanup/refactoring`
      - `docs:upstream`、`docs:upstream/docsy`
      - `docs:javascript`
      - `docs:mobile`
      - `docs:registry`
      - `docs:ux`
  - 必填：一个 `triage:*` 标签：
    - `triage:accepted`、`triage:accepted:needs-pr`
    - `triage:deciding`、`triage:deciding:blocked`、`triage:deciding:needs-info`
    - `triage:rejected`、`triage:rejected:duplicate`、`triage:rejected:invalid`、
      `triage:rejected:wontfix`
  - 必填：按如下方式设置 issue 的“类型”：
    - bug 使用 issue type `bug`
    - 功能请求使用 issue type `enhancement`
    - 问题使用标签 `type:question`
    - 文案修改使用标签 `type:copyedit`
    - 如果看起来是无法直接推进的开放式讨论，则将 issue 移到“discussions”
  - 可选：适用时添加估算标签：
    - `e0-minutes`
    - ...
    - `e4-months`
  - 可选（且仅由维护者设置）：优先级标签：
    - `p0-critical`
    - `p1-high`
    - `p2-medium`
    - `p3-low`
  - 可选：以下特殊标签之一：
    - `good first issue`
    - `help wanted`
    - `contribfest`
    - `maintainers only`
    - `forever`
    - `stale`
- 自动化会在 `triage:deciding` 的 issue 处于 14 天不活跃状态后，添加 `triage:followup`
  以便重新分诊。`triage:followup` 标签应在 7 天内移除。提醒参与者并移除该标签即可视为足够的活动。

### PR {#prs}

- PR 必须关联一个带有 `triage:accepted` 标签的 issue，以下情况除外：
  - 自动化 PR
  - 维护者/审批者提交的 hotfix
- 自动化会确保 PR 被打上合适的[标签](https://github.com/open-telemetry/opentelemetry.io/blob/main/.github/component-label-map.yml)，
  并[分配](https://github.com/open-telemetry/opentelemetry.io/blob/main/.github/component-owners.yml)
  给相应的共同所有 SIG 或本地化团队。
- PR 应具有与 issue 相同的共同所有权标签。
- 如果 PR 由某个 SIG 共同拥有，该组负责进行初审，确保内容在技术上正确。
- 如果 PR 由某个语言团队共同拥有，该组负责确保内容翻译正确。
- 文档团队的主要职责是确保 PR 符合项目整体目标、放在结构中的正确位置，并遵循项目的风格和内容指南。
- 缺少合并所需内容的 PR，应按情况添加相应标签：
  - `missing:cla`
  - `missing:docs-approval`
  - `missing:sig-approval`
  - `blocked`
- 自动化会在 PR 处于 21 天不活跃状态后添加 `stale` 标签，请求重新审查。`stale`
  标签应在 14 天内移除。提醒参与者并移除该标签即可视为足够的活动。
- PR 永远不会被自动关闭。

## 代码审查 {#code-reviews}

### 通用原则 {#general}

- 如果 PR 分支 `落后于主分支（out-of-date with the base branch）`，不需要频繁更新，
  因为每次更新都会触发所有 CI 检查。通常只需在合并前更新即可。
- 非维护者提交的 PR 不应更新 git 子模块。虽然这种错误偶尔会发生，但应提醒作者不要担心，
  我们会在合并前处理好。不过今后请确保使用更新过的 fork 仓库进行开发。
- 如果贡献者在签署 CLA 或提交中误用了错误的邮箱地址，应请他们修复该问题或重新 rebase PR。
  最坏情况是关闭并重新打开 PR 来触发 CLA 检查。
- cSpell 无法识别的词可以添加到以下三个位置之一：
  - **页面 front matter**：通常适合只出现一次、不太可能在其他地方出现的词。参见[拼写检查][]。
  - **语言字典**：适合可能在同一语言的多个页面中使用的词，例如 `.cspell/en-words.txt`。
  - **共享（所有语言）词表**：`.cspell/all-words.txt`。适合所有语言中拼写都有效的术语，例如产品名称或人名。参见[拼写检查][]。

  审查者和审批者可以在审查过程中判断放置位置是否合适。

[拼写检查]: ../style-guide/#spell-checking

### 联合拥有的 PR {#co-owned-prs}

对于由 SIG 与文档组共同拥有的 PR（例如 collector、demo、某语言相关文档），
建议获得两个审批：一位文档审批者和一位 SIG 审批者。

- 文档审批者应为此类 PR 添加 `sig:<name>` 标签，并在 PR 中 @ 提及该 SIG 的 `-approvers` 组。
- 在文档审批者完成审查并同意合并后，可添加标签
  [`sig-approval-missing`](https://github.com/open-telemetry/opentelemetry.io/labels/sig-approval-missing)，
  表示该 PR 需要由对应 SIG 进一步审查。
- 如果在一定宽限期内（通常为两周，紧急情况除外）未获得 SIG 审批，文档维护者可自行判断是否合并该 PR。

### 来自机器人的 PR {#prs-from-bots}

针对机器人创建的 PR，可以采用以下处理流程：

- 自动更新注册表中版本号的 PR 可直接修复、审批并合并。
- 自动更新 SDK、零代码接入方式或 collector 的 PR
  可审批合并，除非相关 SIG 明确表示应延迟合并。
- 自动更新规范（spec）的 PR 往往需要修改脚本才能通过 CI
  检查。此类 PR 通常由 [@chalin](https://github.com/chalin/) 处理。
  若无需脚本更改，仍可审批合并，除非对应 SIG 要求延迟。

### 翻译类 PR {#translation-prs}

涉及翻译更新的 PR 应获得两位审批者的批准：
一位文档审批者和一位翻译审批者。其处理流程与联合拥有的 PR 类似。

## 合并 PR {#merging-prs}

维护者可使用如下流程合并 PR：

- 确保 PR 获得所有必要的审批，且所有 CI 检查均通过。
- 如果分支落后，可通过 GitHub UI 执行 rebase 更新。
- 更新后 CI 会重新运行，等待其通过，或者使用如下脚本在后台完成合并：

  ```shell
  export PR=<PR 的 ID>; gh pr checks ${PR} --watch && gh pr merge ${PR} --squash
  ```

## 规范 PR 与集成分支 {#spec-integration-branches}

网站会持续集成来自 [opentelemetry-specification][] 和 [semantic-conventions][]
仓库的未发布变更。两个定时工作流（[详情][ci-section]）每天运行一次，并保持一个草稿“集成” PR
与下一个开发版本同步：

- 分支模式：`otelbot/spec-integration-vX.Y.Z-dev` 和 `otelbot/semconv-integration-vX.Y.Z-dev`。
- 当前活跃分支列表：[spec][spec-branches] · [semconv][semconv-branches]。

[opentelemetry-specification]:
  https://github.com/open-telemetry/opentelemetry-specification
[semantic-conventions]: https://github.com/open-telemetry/semantic-conventions
[ci-section]: /site/build/ci-workflows/#spec-integration-branches
[spec-branches]:
  https://github.com/open-telemetry/opentelemetry.io/branches/all?query=spec-integration
[semconv-branches]:
  https://github.com/open-telemetry/opentelemetry.io/branches/all?query=semconv-integration

### Spec / semconv SIG 维护者 {#spec-semconv-sig-maintainers}

在发布版本前：

1. 通过上一节中的链接找到对应规范的最新集成分支（例如 `otelbot/spec-integration-v1.56.0-dev`）。
2. 打开关联的 PR（可从分支页面进入）。
3. 触发 [specs-integration.yml][] 工作流的新运行，以拉取最新变更。
4. 如果 PR 检查为绿色，则可以安全发布该规范。如果没有通过，请提醒
   `@open-telemetry/docs-maintainers`，以便我们在发布前修复问题。

### Comms SIG 维护者 {#comms-sig-maintainers}

在整个月中，定期检查集成 PR，并提交增量修复以保持 CI 检查通过。尽早发现破坏性变更（此时上游变更集仍然较小），
会比等到发布日再紧急处理容易得多。

[specs-integration.yml]:
  https://github.com/open-telemetry/opentelemetry.io/actions/workflows/specs-integration.yml
