import assert from 'node:assert/strict'
import test from 'node:test'
import { changeEmployment, initialPeople, parsePeople } from '../src/people.ts'

test('hiring fills the team without exceeding the number of desks', () => {
  let people = initialPeople()
  for (const person of people.slice(0, 6)) {
    people = changeEmployment(people, person.id, true, 6, 1000)
  }
  assert.equal(people.filter((person) => person.employed).length, 6)
  assert.throws(() => changeEmployment(people, people[6].id, true, 6, 1000), /bureau disponible/)
  assert.throws(() => changeEmployment(people, people[0].id, true, 6, 1000), /ne peut plus/)
})

test('a dismissed person can apply again only after five real minutes', () => {
  let people = changeEmployment(initialPeople(), 'person-1', true, 6, 1000)
  people = changeEmployment(people, 'person-1', false, 6, 2000)
  assert.equal(people[0].employed, false)
  assert.equal(people[0].availableAt, 302000)
  assert.throws(() => changeEmployment(people, 'person-1', true, 6, 301999), /pas encore/)
  people = changeEmployment(people, 'person-1', true, 6, 302000)
  assert.equal(people[0].employed, true)
  assert.equal(people[0].availableAt, null)
})

test('stored people round-trip and malformed data is rejected', () => {
  const people = changeEmployment(initialPeople(), 'person-1', true, 6, 1000)
  assert.deepEqual(parsePeople(JSON.stringify({ version: 1, people })), people)
  assert.throws(() => parsePeople('{'))
  assert.throws(() => parsePeople(JSON.stringify({ version: 2, people })))
  assert.throws(() => parsePeople(JSON.stringify({ version: 1, people: [people[0], people[0]] })))
  assert.throws(() => parsePeople(JSON.stringify({
    version: 1,
    people: [{ ...people[0], availableAt: 2000 }],
  })))
})
