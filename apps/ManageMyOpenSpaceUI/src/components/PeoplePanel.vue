<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import type { Person } from '../people'

const props = defineProps<{
  people: Person[]
  now: number
  deskCount: number
  error: string | null
  canManage: boolean
}>()
const emit = defineEmits<{
  close: []
  change: [id: string, employ: boolean]
}>()

const dialog = ref<HTMLDialogElement | null>(null)
const filter = ref<'all' | 'team' | 'candidates'>('all')
const teamCount = computed(() => props.people.filter((person) => person.employed).length)
const waitingCount = computed(() => props.people.filter(
  (person) => !person.employed && person.availableAt !== null && person.availableAt > props.now,
).length)
const visiblePeople = computed(() => props.people.filter((person) => {
  if (!person.employed && person.availableAt !== null && person.availableAt > props.now) return false
  if (filter.value === 'team') return person.employed
  if (filter.value === 'candidates') return !person.employed
  return true
}))

onMounted(() => dialog.value?.showModal())
</script>

<template>
  <dialog ref="dialog" class="people-dialog" aria-labelledby="people-title" @close="emit('close')">
    <header class="people-dialog__header">
      <div>
        <p class="people-dialog__eyebrow">Gestion de l'entreprise</p>
        <h2 id="people-title">Personnes</h2>
        <p v-if="canManage" class="people-dialog__subtitle">{{ teamCount }} / {{ deskCount }} postes occupés</p>
        <p v-else class="people-dialog__subtitle">Effectif indisponible</p>
      </div>
      <button type="button" class="people-dialog__close" aria-label="Fermer la liste des personnes" autofocus @click="dialog?.close()">×</button>
    </header>

    <p v-if="error" class="people-dialog__error" role="alert">{{ error }}</p>
    <template v-if="canManage">
      <div class="people-dialog__filters" role="group" aria-label="Filtrer les personnes">
        <button type="button" :aria-pressed="filter === 'all'" @click="filter = 'all'">Toutes</button>
        <button type="button" :aria-pressed="filter === 'team'" @click="filter = 'team'">Mon équipe</button>
        <button type="button" :aria-pressed="filter === 'candidates'" @click="filter = 'candidates'">Candidats</button>
      </div>

      <p v-if="teamCount >= deskCount" class="people-dialog__notice">
        Tous les bureaux sont occupés. Libérez un poste avant d'embaucher.
      </p>
      <p v-if="waitingCount" class="people-dialog__notice">
        {{ waitingCount }} personne(s) licenciée(s) pourront postuler à nouveau après cinq minutes.
      </p>

      <ul v-if="visiblePeople.length" class="people-list">
        <li v-for="person in visiblePeople" :key="person.id" class="people-list__item">
          <div class="people-list__avatar" aria-hidden="true">{{ person.name.charAt(0) }}</div>
          <div class="people-list__identity">
            <strong>{{ person.name }}</strong>
            <span>{{ person.employed ? 'Dans mon équipe' : 'Candidat' }}</span>
          </div>
          <button
            type="button"
            class="people-list__action"
            :class="{ 'people-list__action--fire': person.employed }"
            :disabled="!person.employed && teamCount >= deskCount"
            :aria-label="`${person.employed ? 'Licencier' : 'Embaucher'} ${person.name}`"
            @click="emit('change', person.id, !person.employed)"
          >
            {{ person.employed ? 'Licencier' : 'Embaucher' }}
          </button>
        </li>
      </ul>
      <p v-else class="people-dialog__empty">Aucune personne dans cette liste.</p>
    </template>
  </dialog>
</template>
