#!/usr/bin/env node

import path from 'node:path';
import process from 'node:process';

import { auditWorkspace, composeWorkspace, loadProfile } from './index.mjs';

const DEFAULT_PROFILE = 'config/localization/semconv-zh.json';
const COMMANDS = new Set(['check', 'compose', 'status']);

function usage() {
  console.error(
    'Usage: node scripts/localization/semconv/cli.mjs <compose|check|status> [--profile PATH] [--root PATH] [--json]',
  );
}

function parseArguments(argv) {
  const command = argv.shift();
  if (!COMMANDS.has(command)) {
    usage();
    process.exitCode = 2;
    return;
  }

  const options = {
    command,
    profilePath: DEFAULT_PROFILE,
    root: process.cwd(),
    json: false,
  };
  while (argv.length > 0) {
    const argument = argv.shift();
    if (argument === '--json') {
      options.json = true;
    } else if (argument === '--profile' && argv.length > 0) {
      options.profilePath = argv.shift();
    } else if (argument === '--root' && argv.length > 0) {
      options.root = path.resolve(argv.shift());
    } else {
      throw new Error(`unknown or incomplete argument: ${argument}`);
    }
  }
  return options;
}

function report(audit, profile, json) {
  if (json) {
    console.log(
      JSON.stringify(
        {
          profile: profile.id,
          snapshot: profile.source.snapshot,
          ...audit.counts,
          anomalies: audit.sourceWarnings,
          sources: audit.sources,
          templates: audit.records.map((record) => ({
            source: record.sourcePath,
            target: record.targetRelative,
            state: record.state,
            expectedHash: record.expectedHash,
            errors: record.errors,
            warnings: record.warnings,
          })),
          missing: audit.missing,
        },
        null,
        2,
      ),
    );
    return;
  }

  const counts = audit.counts;
  console.log(
    `${profile.id}: ${counts.source} source, ${counts.templates} templates; ` +
      `${counts.current} current, ${counts.drifted} drifted, ` +
      `${counts.invalid} invalid, ${counts.missing} missing`,
  );
  console.log(
    `${counts.generatedBlocks} generated blocks; ${counts.orphanFragments} reported orphan fragments`,
  );
  for (const warning of audit.sourceWarnings) {
    const id = warning.id ? ` '${warning.id}'` : '';
    const attached = warning.attachedTo
      ? ` (attached to '${warning.attachedTo}')`
      : '';
    console.warn(
      `${warning.path}:${warning.line}: ${warning.kind}${id}${attached}`,
    );
  }
  for (const record of audit.records) {
    for (const error of record.errors) {
      console.error(`${record.targetRelative}: ${error}`);
    }
  }
}

async function main() {
  const options = parseArguments(process.argv.slice(2));
  if (!options) return;
  const profile = await loadProfile(options.root, options.profilePath);
  const audit =
    options.command === 'compose'
      ? await composeWorkspace(options.root, profile)
      : await auditWorkspace(options.root, profile);
  report(audit, profile, options.json);

  if (
    options.command === 'check' &&
    (audit.counts.drifted > 0 || audit.counts.invalid > 0)
  ) {
    process.exitCode = 1;
  }
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
