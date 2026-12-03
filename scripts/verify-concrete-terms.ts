/** Reject one ambiguous origin label from maintained tracked files. */

import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { lstatSync, readFileSync, readlinkSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { historicalSchemaRegion } from './historical-schema-region.ts'

const root = resolve(import.meta.dirname, '..')
const blockedTerm = 'prove' + 'nance'
const excludedPrefixes = ['vendor/', '.agents/notes/archived/'] as const
const importedSkill = 'dsh-data/eit-nlp@outlook.com/Aris-sg3PqrXt033ICv8X/modes/development-preset/skills/ui-ux-pro-max'
const deployedModes = 'dsh-data/eit-nlp@outlook.com/机器狗-test-POw4jOHBbPamGKJE/modes'
const savedRuns = 'dsh-data/namespace-maintenance/state/runs'

// Captured deployment inputs retain their imported identifiers and saved wire fields.
// A path and its LF-normalized SHA-256 must both match; edits receive the ordinary check.
const pinnedDeploymentSnapshots: ReadonlyMap<string, string> = new Map([
  [importedSkill + '/data/data-' + blockedTerm + '.json', 'd766d1afb9fcdce89dbba580161b3dad260702a18871b12ab7f762eeaf8883e8'],
  [importedSkill + '/scripts/tests/test_data_contracts.py', '6c819a2596520e47f4f459ed6b763fec5fb71e35a8074563f8c35432fc5c9ced'],
  [importedSkill + '/scripts/tests/test_style_taxonomy.py', '58c14be6c741de5382e3aeca858480570ba96d374532c3b22f44851a02d3076b'],
  [importedSkill + '/scripts/validate_data.py', 'e31ef4e1db1e6bb7910fb14b2a4dc139c513bca17d1e2827b292bde87d7120ca'],
  [deployedModes + '/.dsh/n8n/gate0_summary.json', 'edb0cbdcb3ea566049b4c6dbe206d22808ffe53bed28f645eead807cdd79d5a2'],
  [deployedModes + '/.dsh/skills/sync-tool-namespaces/SKILL.md', '1a476eac7f4e92a3a7b4a04db486d2262f65b58b33210f3bd058b92d3110b400'],
  [deployedModes + '/dsh-namespace-tools/compat/patch-dsh-tools.mjs', '02cb1e568d529116fd1e73d9f4af03e5613beaa329588f4e13ea9966dea1d416'],
  [deployedModes + '/dsh-namespace-tools/maintenance.js', '5aaae4e2ada13b98fd05c801f353b90bf1fb795252eca273e5922968b60add81'],
  [deployedModes + '/dsh-namespace-tools/' + blockedTerm + '.js', '862fcfd3012f1294f2df571dc5c81b1fa1001d3e5f73a55810424de6fba13308'],
  [savedRuns + '/d26d6998-5910-429a-8d9d-b1533f4499b7/maintenance.json', '46f70290117a61ac22e0d4c5887215d9eb3b65cdbaee237cffcd3ccb4681fa99'],
  [savedRuns + '/d26d6998-5910-429a-8d9d-b1533f4499b7/task.json', 'e0ccf9eed6f9df0f2cab65d2836eebf40267e78198c912f182c894fb6f81969b'],
  [savedRuns + '/d9824b47-6cd1-4f10-b99f-50a34e435cdc/maintenance.json', '88a115eb1882caad5e139de015ff0134f446b2915dae48f8b0337737963791c5'],
])

const namespaceCompatibilityRoot = 'dsh-data/eit-nlp@outlook.com/机器狗-test-POw4jOHBbPamGKJE/modes/dsh-namespace-tools/'

/** Retain deployed alpha.2 identifiers and serialized report keys while checking other text in those files. */
function currentTerminology(file: string, line: string): string {
  if (file !== `${namespaceCompatibilityRoot}maintenance.js`
    && file !== `${namespaceCompatibilityRoot}compat/patch-dsh-tools.mjs`) return line
  const capitalized = blockedTerm.charAt(0).toUpperCase() + blockedTerm.slice(1)
  return line
    .replaceAll(`namespace${capitalized}Version`, '')
    .replaceAll(`preset-${blockedTerm}-v1`, '')
    .replaceAll(`${blockedTerm.toUpperCase()}_COMPAT_REQUIRED`, '')
    .replaceAll(`${blockedTerm}: registrationSource`, 'registrationSource')
}

/** One blocked term occurrence in a tracked path or text line. */
export interface ConcreteTermViolation {
  /** Repository-relative tracked path. */
  file: string
  /** One-based source line, or null when the path contains the term. */
  line: number | null
}

function isExcluded(file: string): boolean {
  return excludedPrefixes.some(prefix => file.startsWith(prefix))
    // Release snapshots retain the identifiers present in their pinned source;
    // historical-format pairing records key sections by those identifiers' headings.
    || /^docs\/persistence-changes\/releases\/dsh-v\d+\.\d+\.\d+-(?:alpha|rc)\.\d+\.schema\.json$/u.test(file)
    || /^docs\/persistence-changes\/historical-formats\/v(?:0|[1-9]\d*)\.(?:schema\.json|i18n\.yaml)$/u.test(file)
}

function containsBlockedTerm(value: string): boolean {
  return value.normalize('NFKC').toLowerCase().includes(blockedTerm)
}

/**
 * Find the blocked term in one maintained tracked file.
 * @param file - repository-relative tracked path.
 * @param source - text contents or symlink target.
 * @returns violations outside vendored sources, frozen Agent Notes, pinned deployment inputs,
 * historical schemas, their checked generated regions, and deployed compatibility identifiers.
 */
export function findConcreteTermViolations(file: string, source: string): ConcreteTermViolation[] {
  if (isExcluded(file)) return []
  const pinnedDigest = pinnedDeploymentSnapshots.get(file)
  if (pinnedDigest !== undefined
    && createHash('sha256').update(source.replaceAll('\r\n', '\n')).digest('hex') === pinnedDigest) return []
  const violations: ConcreteTermViolation[] = []
  if (containsBlockedTerm(file)) violations.push({ file, line: null })
  const lines = source.split(/\r?\n/u)
  const schemaRegion = historicalSchemaRegion(file, source)
  for (const [index, line] of lines.entries()) {
    if (schemaRegion !== undefined && index >= schemaRegion[0] && index < schemaRegion[1]) continue
    if (containsBlockedTerm(currentTerminology(file, line))) violations.push({ file, line: index + 1 })
  }
  return violations
}

function trackedFiles(repoRoot: string): string[] {
  const files = execFileSync('git', ['ls-files', '-z'], { cwd: repoRoot, encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 })
    .split('\0')
    .filter(file => file !== '')
  if (!files.includes('AGENTS.md')
    || !files.some(file => file.startsWith('packages/'))
    || !files.some(file => file.startsWith('docs/'))
    || !files.some(file => file.startsWith('vendor/'))
    || !files.some(file => file.startsWith('.agents/notes/archived/'))) {
    throw new Error('verify-concrete-terms: tracked-file discovery omitted a required repository area')
  }
  return files
}

/**
 * Read one tracked file without following a symlink to its target.
 * @param repoRoot - Repository root containing the tracked path.
 * @param file - Repository-relative tracked path.
 * @returns File text, the symlink target, or undefined when the path is absent or not a file.
 */
export function readTrackedSource(repoRoot: string, file: string): string | undefined {
  const path = resolve(repoRoot, file)
  const stat = lstatSync(path, { throwIfNoEntry: false })
  if (stat === undefined) return undefined
  if (stat.isSymbolicLink()) return readlinkSync(path)
  return stat.isFile() ? readFileSync(path, 'utf8') : undefined
}

function scanRepository(repoRoot: string): ConcreteTermViolation[] {
  const violations: ConcreteTermViolation[] = []
  for (const file of trackedFiles(repoRoot)) {
    const source = readTrackedSource(repoRoot, file)
    if (source === undefined) continue
    violations.push(...findConcreteTermViolations(file, source))
  }
  return violations
}

const invokedPath = process.argv[1]
const isMain = invokedPath !== undefined && import.meta.url === pathToFileURL(resolve(invokedPath)).href
if (isMain) {
  const violations = scanRepository(root)
  if (violations.length === 0) {
    console.log(`verify-concrete-terms: maintained tracked files contain no ${blockedTerm}.`)
  } else {
    console.error(`verify-concrete-terms: ${blockedTerm} is forbidden; name the exact source, field, identity, or evidence:`)
    for (const violation of violations) {
      console.error(violation.line === null
        ? `  ${violation.file} (path)`
        : `  ${violation.file}:${String(violation.line)}`)
    }
    process.exitCode = 1
  }
}
