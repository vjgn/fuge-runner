# Dependency Replacement Plan

## Goal
Remove vulnerable direct runtime dependencies from this project, while keeping only these allowed runtime dependencies:

- dockerode
- dotenv
- lodash
- chalk
- chokidar
- chokidar-child

All replacement code will be added to `./support` and wired into existing runtime code so current tests continue to pass.

## Dependencies To Remove
From `dependencies` in `package.json`, remove:

- async
- is-git-url
- parse-github-url
- parse-url
- pump
- simple-grep
- split2

Notes:
- `is-git-url` and `parse-github-url` are currently not used by runtime code in this repo.
- `event-stream` is used in code but not declared directly; this plan removes that usage as part of local replacement.

## Local Replacements To Add (`./support`)
1. `support/eachSeries.js`
- Native sequential async iterator for array inputs.
- Callback style compatible with current call sites.

2. `support/simpleGrep.js`
- Read file contents via `fs.readFile`.
- Support regex/string search input.
- Return shape compatible with existing usage (`[{ file, results: [{ line_number, line }] }]`).

3. `support/parseEngineUrl.js`
- Parse docker engine URL with Node `URL` and platform-safe file-path handling.
- Return fields needed by existing docker runner (`protocol`, `resource`, `port`, `pathname`).

4. `support/safePipe.js`
- Native stream pipe helper that forwards stream errors and avoids extra dependencies.

5. `support/lineTransform.js`
- Native `Transform` stream that splits by newline and maps each line via callback.
- Used to replace `split2` behavior in log output streaming.

## Runtime Refactors
1. Replace `async.eachSeries` call sites:
- `lib/system.js`
- `lib/commands/grep.js`
- `lib/commands/pull.js`
- `lib/commands/shell.js`
- `lib/commands/status.js`
- `lib/commands/test.js`
- `lib/support/processRunner.js`

2. Replace `simple-grep` usage:
- `lib/commands/grep.js`

3. Replace `parse-url` usage:
- `lib/support/dockerRunner.js`

4. Replace `split2` + `pump` usage:
- `lib/support/util.js`

5. Replace `event-stream` based ps parsing:
- `lib/support/psTree.js`

## Package Changes
- Update `package.json` runtime dependencies to keep only allowlisted packages.
- Run install to refresh lockfile (`npm install`).

## Validation
1. Run existing test suite:
- `npm test`

2. If tests fail:
- Fix regressions introduced by replacements while preserving current behavior.
- Re-run tests until green.

## Risks / Compatibility Notes
- Stream processing changes are sensitive; line splitting and output formatting must remain compatible.
- Docker engine URL parsing must support prior file/http patterns.
- grep replacement should preserve line numbering and output formatting used by tests.

## Execution Order
1. Add local support modules in `./support`.
2. Refactor runtime modules to use local modules.
3. Remove vulnerable dependencies from `package.json`.
4. Install and run test suite.
5. Address any regressions.
