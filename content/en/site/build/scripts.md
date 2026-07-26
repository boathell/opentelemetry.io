---
title: Helper scripts
description: >-
  Shell scripts used by CI workflows and local development for label management,
  link checking, registry updates, and more.
weight: 30
---

All scripts live under
[`.github/scripts/`](https://github.com/open-telemetry/opentelemetry.io/tree/main/.github/scripts).

## check-i18n-helper.sh

Validates that repository-owned localization pages include the required
`default_lang_commit` front matter field. Pages with `external_source` metadata
are skipped here and validated by their source-specific localization check. If
pages are missing the required metadata, the script outputs a fix command:

```sh
npm run fix:i18n:new
```

## Semantic Conventions localization

Chinese Semantic Conventions pages are translated templates rather than copies
of the generated upstream documents. The website-owned profile at
`config/localization/semconv-zh.json` pins the source snapshot, maps `README.md`
to `_index.md`, defines the translation glossary, and identifies generated
blocks that remain in English.

Templates live under `content/zh/docs/specs/semconv`. During prebuild,
`semconv:compose` injects generated blocks from `tmp/semconv/docs` into
`tmp/semconv-zh-composed`; Hugo mounts the composed pages first and falls back
to the pinned English source for pages without a Chinese template.

Use `semconv:status` to view progress, `semconv:check` to validate templates and
source hashes, and `test:local-tools:semconv` to test the tooling. An external
orchestrator may consume the profile to prepare translation batches, but the
website build does not depend on that orchestrator or another checkout.

When upgrading the Semantic Conventions source, update the submodule gitlink,
`data/spec-versions.yml`, and the profile's snapshot and inventory together,
then run `npm run cp:spec`. Review added, removed, and renamed Markdown pages as
well as localized-template drift before committing. Changes confined to
configured generated blocks should not require retranslation; changes to the
manual source projection should. Finish with `semconv:check`, localization
checks, composition, and a full Hugo build.

## pr-approval-labels.sh

Manages PR approval labels based on review state and file ownership. Called by
the [`pr-approval-labels` workflow](../ci-workflows/#pr-approval-labels).

**How it works:**

1. Fetches PR data (files changed, latest reviews, current labels) via `gh`.
2. Resolves `docs-approvers` team members from the GitHub org API.
3. Determines required SIG teams by matching changed files against
   [`.github/component-owners.yml`][owners] (parses YAML manually, no `yq`
   dependency).
4. Checks whether each required group has an approving review.
5. Adds or removes labels using tri-state logic (`true`/`false`/`unknown`) to
   avoid changing labels when team membership can't be fetched.

[owners]:
  https://github.com/open-telemetry/opentelemetry.io/blob/main/.github/component-owners.yml

**Required env vars:** `REPO`, `PR`, `GITHUB_TOKEN`.

## update-registry-versions.sh

Auto-updates package versions in `data/registry/*.yml` by querying upstream
registries. Supports: npm, Packagist, RubyGems, Go, NuGet, Hex, Maven.

- In CI (`GITHUB_ACTIONS` set): creates a branch and opens a PR.
- Locally: runs in **dry-run** mode by default. Use `-f` to force real
  execution.

Deduplicates PRs by generating a SHA-1 tag from the update summary.
