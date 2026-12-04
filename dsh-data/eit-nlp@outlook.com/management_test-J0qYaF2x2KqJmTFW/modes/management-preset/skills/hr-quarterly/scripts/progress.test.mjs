import { test } from 'node:test'
import assert from 'node:assert/strict'
import { inspectProgress, planWindow } from './progress.mjs'

function input() {
  return {
    now: '2026-12-04T09:00:00+08:00', deadline: '2026-12-10T15:00:00+08:00',
    people: { employee: 'ou_employee', pm: 'ou_pm', manager: 'ou_manager', pi: 'ou_pi' },
    confirmations: {},
    table: { columns: ['序号', '满分', '本季实际情况／证据', '自评', '主管评', 'PM评', 'PI评'],
      data: [10, 20, 10, 10, 10, 10, 12, 10, 8].map((max, index) => [index + 1, max, '验收记录', 0, null, null, null]) },
  }
}

test('zero scores and complete evidence finish self review and request PM', () => {
  const result = inspectProgress(input())
  assert.equal(result.complete.employee, true)
  assert.deepEqual(result.reminderRoles, ['pm'])
})
test('missing facts or one missing score keeps the employee stage', () => {
  for (const column of [2, 3]) { const value = input(); value.table.data[8][column] = null; assert.equal(inspectProgress(value).stage, 'self') }
})
test('PM scores alone do not bypass the PM confirmation', () => {
  const value = input(); value.table.data.forEach(row => { row[5] = 0 })
  assert.equal(inspectProgress(value).stage, 'pm')
  value.confirmations.pm = '已确认'
  assert.deepEqual(inspectProgress(value).reminderRoles, ['manager', 'pi'])
})
test('no assigned PM goes directly to both final reviewers', () => {
  const value = input(); value.people.pm = null
  assert.deepEqual(inspectProgress(value).reminderRoles, ['manager', 'pi'])
})
test('pending or refused confirmation text never advances the PM stage', () => {
  for (const confirmation of ['未完成', '待确认：张三', '不同意', 'false', '0', '尚未确认', '#REF!', 'N/A', '请在此签名']) {
    const value = input(); value.table.data.forEach(row => { row[5] = 0 }); value.confirmations.pm = confirmation
    assert.equal(inspectProgress(value).stage, 'pm')
  }
})
test('a signature confirms only when it matches the resolved role holder name', () => {
  const value = input(); value.table.data.forEach(row => { row[5] = 0 }); value.confirmations.pm = '项目评价人甲'
  assert.equal(inspectProgress(value).stage, 'pm')
  value.names = { pm: '项目评价人乙' }; assert.equal(inspectProgress(value).stage, 'pm')
  value.names.pm = '项目评价人甲'; assert.deepEqual(inspectProgress(value).reminderRoles, ['manager', 'pi'])
})
test('formula errors and placeholders are not self-review evidence', () => {
  for (const fact of ['#REF!', '#VALUE!', '#DIV/0!', '#N/A', '待填写', 'N/A', { error: '#REF!' }]) {
    const value = input(); value.table.data.forEach(row => { row[2] = fact })
    assert.equal(inspectProgress(value).stage, 'self')
  }
})
test('one final reviewer finished leaves only the other reminder', () => {
  const value = input(); value.people.pm = null; value.table.data.forEach(row => { row[4] = 0 }); value.confirmations.manager = '已确认'
  assert.deepEqual(inspectProgress(value).reminderRoles, ['pi'])
  value.table.data.forEach(row => { row[6] = 0 }); value.confirmations.pi = true
  assert.equal(inspectProgress(value).stage, 'complete')
})
test('one person holding PM and manager roles fills and confirms only one column', () => {
  const value = input(); value.people.manager = value.people.pm; value.table.data.forEach(row => { row[5] = 0 }); value.confirmations.pm = true
  assert.deepEqual(inspectProgress(value).reminderRoles, ['pi'])
  value.table.data.forEach(row => { row[4] = 0 })
  assert.equal(inspectProgress(value).stage, 'blocked')
})
test('negative, oversized and nonnumeric scores block automatic progression', () => {
  for (const score of [-1, 11, '#VALUE!']) { const value = input(); value.table.data[0][3] = score; assert.equal(inspectProgress(value).stage, 'blocked') }
})
test('an earlier blank score does not hide a later invalid score', () => {
  const value = input(); value.table.data[0][3] = null; value.table.data[8][3] = 99
  assert.equal(inspectProgress(value).stage, 'blocked')
})
test('deadline prohibits reminders even when scores are incomplete or invalid', () => {
  const value = input(); value.now = value.deadline; value.table.data[0][3] = '#REF!'
  assert.equal(inspectProgress(value).stage, 'closing')
  assert.deepEqual(inspectProgress(value).reminderRoles, [])
})
test('a missing employee account remains visible as blocked delivery', () => {
  const value = input(); value.people.employee = null; value.table.data[0][3] = null
  assert.deepEqual(inspectProgress(value).missingAccounts, ['employee'])
})
test('incomplete pages, duplicate rows and changed template maxima are refused', () => {
  const short = input(); short.table.data.pop(); assert.throws(() => inspectProgress(short))
  const duplicate = input(); duplicate.table.data[8][0] = 1; assert.throws(() => inspectProgress(duplicate))
  const changed = input(); changed.table.data[8][1] = 9; assert.throws(() => inspectProgress(changed))
})
test('window gives seven Shanghai mornings and a precise seven-day closing instant', () => {
  const plan = planWindow('2026-12-03T15:30:00+08:00')
  assert.equal(plan.deadline, '2026-12-10T07:30:00.000Z')
  assert.equal(plan.occurrences.length, 7)
  assert.equal(plan.occurrences[0], '2026-12-04T01:00:00.000Z')
  assert.ok(plan.occurrences.every(value => Date.parse(value) < Date.parse(plan.deadline)))
})
test('starting exactly at nine excludes the creation instant and the deadline morning', () => {
  const plan = planWindow('2026-12-03T09:00:00+08:00')
  assert.equal(plan.occurrences.length, 6)
  assert.equal(plan.occurrences[0], '2026-12-04T01:00:00.000Z')
  assert.equal(plan.occurrences.at(-1), '2026-12-09T01:00:00.000Z')
})
test('closing rule never fires before a deadline with fractional seconds', () => {
  const plan = planWindow('2026-12-03T15:30:00.123+08:00')
  assert.equal(plan.closingRrule, 'DTSTART:20261210T073001Z\nRRULE:FREQ=DAILY;COUNT=1')
  assert.match(plan.dailyRrule, /^DTSTART;TZID=Asia\/Shanghai:20261204T090000\n/)
})
