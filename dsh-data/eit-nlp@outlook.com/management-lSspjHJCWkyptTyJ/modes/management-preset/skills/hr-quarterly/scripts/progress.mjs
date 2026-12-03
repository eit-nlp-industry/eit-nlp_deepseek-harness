/** Read-only assessment progress and bounded Shanghai schedule planning from JSON stdin. */
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const maxima = [10, 20, 10, 10, 10, 10, 12, 10, 8]
const roles = { employee: '自评', manager: '主管评', pm: 'PM评', pi: 'PI评' }

function present(value) {
  return value !== null && value !== undefined && String(value).trim() !== ''
}

function formulaError(value) {
  return typeof value === 'string' && /^#(?:REF!|VALUE!|N\/A|DIV\/0!|NAME\?|NUM!|NULL!|SPILL!|CALC!|ERROR!|CYCLE!|LOADING|GETTING_DATA)$/i.test(value.trim())
}

function confirmed(value, name) {
  if (value === true) return true
  if (typeof value !== 'string' || formulaError(value)) return false
  const text = value.trim()
  if (['已确认', '确认', '已完成', '完成', '同意', '是', '已签名'].includes(text)) return true
  return typeof name === 'string' && present(name) && text === name.trim()
}

function evidence(value) {
  return typeof value === 'string' && present(value) && !formulaError(value)
    && !['待填写', '未填写', '待补充', '请填写', '请填写事实依据', 'N/A', '-'].includes(value.trim())
}

function timestamp(value) {
  if (typeof value !== 'string' || !/(?:Z|[+-]\d{2}:\d{2})$/.test(value)) throw new Error('A timestamp with an explicit time zone is required')
  const result = Date.parse(value)
  if (!Number.isFinite(result)) throw new Error('Invalid timestamp')
  return result
}

/**
 * Inspect a complete nine-item read without scoring, modifying data, or sending reminders.
 * @param input - Typed-table columns/data, four role account ids, confirmation cells, now, and deadline.
 * @returns Stage, completion flags, reminder roles and source-data issues.
 */
export function inspectProgress(input) {
  const now = timestamp(input.now)
  const deadline = timestamp(input.deadline)
  const { columns, data } = input.table ?? {}
  const needed = ['序号', '满分', '本季实际情况／证据', ...Object.values(roles)]
  if (!Array.isArray(columns) || !Array.isArray(data) || data.length !== 9
    || needed.some(name => columns.filter(value => value === name).length !== 1)) throw new Error('Expected the complete nine-item assessment table with unique source columns')
  const people = input.people
  if (people === null || typeof people !== 'object'
    || Object.keys(roles).some(role => !Object.hasOwn(people, role)
      || (people[role] !== null && (typeof people[role] !== 'string' || !people[role].startsWith('ou_'))))) throw new Error('Provide each role as a resolved app open_id or explicit unassigned null')
  const issues = []
  const rows = new Map()
  for (const row of data) {
    if (!Array.isArray(row) || row.length !== columns.length) throw new Error('Incomplete table row')
    const item = Object.fromEntries(columns.map((name, index) => [name, row[index]]))
    const number = Number(item['序号'])
    if (!Number.isInteger(number) || number < 1 || number > 9 || rows.has(number)
      || Number(item['满分']) !== maxima[number - 1]) throw new Error('Assessment rows or score limits differ from the verified template')
    rows.set(number, item)
  }
  const scores = {}
  for (const [role, column] of Object.entries(roles)) {
    scores[role] = [...rows.values()].map(item => {
      const raw = item[column]
      if (!present(raw)) return false
      const value = typeof raw === 'number' ? raw
        : typeof raw === 'string' && /^\d+(?:\.\d+)?$/.test(raw.trim()) ? Number(raw) : Number.NaN
      if (!Number.isFinite(value) || value < 0 || value > Number(item['满分'])) {
        issues.push({ item: item['序号'], role, reason: 'invalid-score' })
        return false
      }
      return true
    }).every(Boolean)
  }
  const complete = {
    employee: scores.employee && [...rows.values()].every(item => evidence(item['本季实际情况／证据'])),
  }
  for (const role of ['pm', 'manager', 'pi']) {
    const aliases = ['pm', 'manager', 'pi'].filter(other => people[role] !== null && people[other] === people[role])
    const used = aliases.filter(other => [...rows.values()].some(item => present(item[roles[other]])))
    if (used.length > 1) issues.push({ role, reason: 'same-person-multiple-score-columns' })
    complete[role] = aliases.some(other => scores[other] && confirmed(input.confirmations?.[other], input.names?.[other]))
  }
  let stage
  let reminderRoles = []
  if (now >= deadline) stage = 'closing'
  else if (issues.length) stage = 'blocked'
  else if (!complete.employee) { stage = 'self'; reminderRoles = ['employee'] }
  else if (people.pm !== null && !complete.pm) { stage = 'pm'; reminderRoles = ['pm'] }
  else {
    reminderRoles = ['manager', 'pi'].filter(role => people[role] !== null && !complete[role])
    stage = reminderRoles.length ? 'final-review' : people.manager === null && people.pi === null ? 'missing-final-reviewer' : 'complete'
  }
  const missingAccounts = reminderRoles.filter(role => people[role] === null)
  return { stage, complete, reminderRoles, missingAccounts, issues }
}

function compactUtc(value) {
  return new Date(value).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z')
}

/**
 * Plan strictly future 09:00 Asia/Shanghai checks before a seven-day deadline and one closing run.
 * @param start - Confirmed assessment launch instant, including its time zone.
 * @returns Start/deadline, daily occurrences and RRULE strings; creates no tasks.
 */
export function planWindow(start) {
  const begin = timestamp(start)
  const deadline = begin + 7 * 24 * 60 * 60 * 1000
  const local = new Date(begin + 8 * 60 * 60 * 1000)
  let next = Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate(), 1)
  if (next <= begin) next += 24 * 60 * 60 * 1000
  const occurrences = []
  for (let instant = next; instant < deadline; instant += 24 * 60 * 60 * 1000) occurrences.push(new Date(instant).toISOString())
  return {
    start: new Date(begin).toISOString(), deadline: new Date(deadline).toISOString(), timeZone: 'Asia/Shanghai', occurrences,
    dailyRrule: occurrences.length ? `DTSTART;TZID=Asia/Shanghai:${compactUtc(next + 8 * 60 * 60 * 1000).slice(0, -1)}\nRRULE:FREQ=DAILY;COUNT=${occurrences.length}` : null,
    closingRrule: `DTSTART:${compactUtc(Math.ceil(deadline / 1000) * 1000)}\nRRULE:FREQ=DAILY;COUNT=1`,
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try {
    const input = JSON.parse(readFileSync(0, 'utf8'))
    if (!['progress', 'window'].includes(input.action)) throw new Error('action must be progress or window')
    const result = input.action === 'window' ? planWindow(input.start) : inspectProgress(input)
    process.stdout.write(`${JSON.stringify(result)}\n`)
  } catch (error) {
    process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`)
    process.exitCode = 1
  }
}
