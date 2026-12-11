export interface Person {
  id: string
  name: string
  employed: boolean
  availableAt: number | null
}

export const peopleStorageKey = 'managemyopenspace.people.v1'
export const reapplicationDelay = 5 * 60 * 1000

const initialNames = [
  'Alex Martin',
  'Camille Bernard',
  'Samira Petit',
  'Noah Robert',
  'Léa Richard',
  'Sacha Moreau',
  'Inès Laurent',
  'Robin Simon',
]

export function initialPeople(): Person[] {
  return initialNames.map((name, index) => ({
    id: `person-${index + 1}`,
    name,
    employed: false,
    availableAt: null,
  }))
}

export function parsePeople(value: string): Person[] {
  const data: unknown = JSON.parse(value)
  if (!data || typeof data !== 'object' || !('version' in data) || data.version !== 1 ||
      !('people' in data) || !Array.isArray(data.people)) {
    throw new Error('Données de personnel invalides.')
  }

  const ids = new Set<string>()
  return data.people.map((person: unknown) => {
    if (!person || typeof person !== 'object' || !('id' in person) ||
        typeof person.id !== 'string' || !person.id || ids.has(person.id) ||
        !('name' in person) || typeof person.name !== 'string' || !person.name.trim() ||
        !('employed' in person) || typeof person.employed !== 'boolean' ||
        !('availableAt' in person) ||
        !(person.availableAt === null || (typeof person.availableAt === 'number' &&
          Number.isSafeInteger(person.availableAt) && person.availableAt >= 0)) ||
        (person.employed && person.availableAt !== null)) {
      throw new Error('Données de personnel invalides.')
    }
    ids.add(person.id)
    return {
      id: person.id,
      name: person.name,
      employed: person.employed,
      availableAt: person.availableAt,
    }
  })
}

export function changeEmployment(
  people: Person[],
  id: string,
  employ: boolean,
  deskCount: number,
  now: number,
): Person[] {
  const person = people.find((item) => item.id === id)
  if (!person || person.employed === employ) {
    throw new Error('Cette personne ne peut plus effectuer cette action.')
  }
  if (employ && person.availableAt !== null && person.availableAt > now) {
    throw new Error('Cette personne ne peut pas encore postuler à nouveau.')
  }
  if (employ && people.filter((item) => item.employed).length >= deskCount) {
    throw new Error('Il faut un bureau disponible pour embaucher.')
  }
  return people.map((item) => item.id === id
    ? { ...item, employed: employ, availableAt: employ ? null : now + reapplicationDelay }
    : item)
}
