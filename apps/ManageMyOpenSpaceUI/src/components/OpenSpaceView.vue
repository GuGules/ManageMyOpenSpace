<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import PeoplePanel from './PeoplePanel.vue'
import { changeEmployment, initialPeople, parsePeople, peopleStorageKey } from '../people'
import type { Person } from '../people'

type FurnitureKind = 'desk' | 'plant' | 'sofa' | 'meeting' | 'shelf' | 'coffee' | 'printer'

interface Furniture {
  id: string
  kind: FurnitureKind
  name: string
  description: string
  x: number
  y: number
}

const columns = 12
const rows = 10
const furniture: Furniture[] = [
  { id: 'shelf', kind: 'shelf', name: 'Bibliothèque', description: 'Un espace de rangement pour le bureau.', x: 0, y: 1 },
  { id: 'coffee', kind: 'coffee', name: 'Coin café', description: 'Une pause bien méritée entre deux projets.', x: 4, y: 0 },
  { id: 'plant-back', kind: 'plant', name: 'Plante', description: 'Un peu de verdure dans l’openspace.', x: 7, y: 0 },
  { id: 'printer', kind: 'printer', name: 'Imprimante', description: 'Le matériel partagé de l’équipe.', x: 10, y: 1 },
  { id: 'desk-1', kind: 'desk', name: 'Bureau 1', description: 'Un poste de travail dans l’openspace.', x: 3, y: 2 },
  { id: 'desk-2', kind: 'desk', name: 'Bureau 2', description: 'Un poste de travail dans l’openspace.', x: 5, y: 2 },
  { id: 'desk-3', kind: 'desk', name: 'Bureau 3', description: 'Un poste de travail dans l’openspace.', x: 3, y: 4 },
  { id: 'desk-4', kind: 'desk', name: 'Bureau 4', description: 'Un poste de travail dans l’openspace.', x: 5, y: 4 },
  { id: 'sofa', kind: 'sofa', name: 'Espace détente', description: 'Un coin tranquille pour faire une pause.', x: 0, y: 5 },
  { id: 'plant-left', kind: 'plant', name: 'Plante', description: 'Un peu de verdure dans l’openspace.', x: 1, y: 8 },
  { id: 'meeting', kind: 'meeting', name: 'Table de réunion', description: 'Un espace pour réunir l’équipe.', x: 9, y: 6 },
  { id: 'desk-5', kind: 'desk', name: 'Bureau 5', description: 'Un poste de travail dans l’openspace.', x: 4, y: 7 },
  { id: 'desk-6', kind: 'desk', name: 'Bureau 6', description: 'Un poste de travail dans l’openspace.', x: 6, y: 7 },
  { id: 'plant-front', kind: 'plant', name: 'Plante', description: 'Un peu de verdure dans l’openspace.', x: 9, y: 9 },
]

const selectedId = ref<string | null>(null)
const isZoomed = ref(false)
const isPeopleOpen = ref(false)
const people = ref<Person[] | null>(null)
const peopleError = ref<string | null>(null)
const now = ref(Date.now())
const selected = computed(() => furniture.find((item) => item.id === selectedId.value))
const desks = furniture.filter((item) => item.kind === 'desk')
const deskCount = desks.length
const teamCount = computed(() => people.value?.filter((person) => person.employed).length)
const occupiedDeskIds = computed(() => teamCount.value === undefined
  ? null
  : new Set(desks.slice(0, teamCount.value).map((desk) => desk.id)))
const tiles = Array.from({ length: columns * rows }, (_, index) => ({
  x: index % columns,
  y: Math.floor(index / columns),
}))
const sortedFurniture = [...furniture].sort((a, b) => a.x + a.y - b.x - b.y)

function position(x: number, y: number) {
  return { x: 520 + (x - y) * 40, y: 160 + (x + y) * 20 }
}

function selectFurniture(id: string) {
  selectedId.value = selectedId.value === id ? null : id
}

function deskStatus(id: string) {
  if (occupiedDeskIds.value === null) return 'état inconnu'
  return occupiedDeskIds.value.has(id) ? 'occupé' : 'libre'
}

function readPeople(): Person[] {
  const saved = localStorage.getItem(peopleStorageKey)
  return saved === null ? initialPeople() : parsePeople(saved)
}

function loadPeople() {
  try {
    people.value = readPeople()
    peopleError.value = null
  } catch (error) {
    console.error('Impossible de charger le personnel.', error)
    people.value = null
    peopleError.value = 'Impossible de charger le personnel enregistré. Vérifiez le stockage du navigateur.'
  }
}

function updateEmployment(id: string, employ: boolean) {
  let latest: Person[]
  try {
    latest = readPeople()
  } catch (error) {
    console.error('Impossible de charger le personnel.', error)
    people.value = null
    peopleError.value = 'Impossible de charger le personnel enregistré. Vérifiez le stockage du navigateur.'
    return
  }

  let updated: Person[]
  try {
    updated = changeEmployment(latest, id, employ, deskCount, Date.now())
  } catch (error) {
    people.value = latest
    peopleError.value = error instanceof Error ? error.message : 'Impossible de modifier le personnel.'
    return
  }

  try {
    localStorage.setItem(peopleStorageKey, JSON.stringify({ version: 1, people: updated }))
    people.value = updated
    peopleError.value = null
    now.value = Date.now()
  } catch (error) {
    console.error('Impossible de sauvegarder le personnel.', error)
    people.value = latest
    peopleError.value = 'Impossible de sauvegarder le personnel. La modification n’a pas été appliquée.'
  }
}

function handleStorage(event: StorageEvent) {
  if (event.key === peopleStorageKey || event.key === null) loadPeople()
}

let timer: ReturnType<typeof setInterval>
onMounted(() => {
  loadPeople()
  timer = setInterval(() => { now.value = Date.now() }, 1000)
  window.addEventListener('storage', handleStorage)
})
onUnmounted(() => {
  clearInterval(timer)
  window.removeEventListener('storage', handleStorage)
})
</script>

<template>
  <main class="game">
    <header class="game__header">
      <div class="game__brand hud-panel">
        <span class="game__brand-icon" aria-hidden="true">▦</span>
        <div>
          <p class="game__eyebrow">Manage My OpenSpace</p>
          <h1>Mon openspace</h1>
        </div>
      </div>
      <div class="game__summary hud-panel" aria-label="Résumé du bureau">
        <span><span class="game__summary-icon" aria-hidden="true">▣</span> {{ deskCount }} postes</span>
        <span><span class="game__summary-icon" aria-hidden="true">♟</span> {{ teamCount ?? '—' }} employés</span>
      </div>
      <div class="game__guide hud-panel">
        <span class="game__guide-icon" aria-hidden="true">!</span>
        <div><strong>À découvrir</strong><p>Sélectionnez un élément du bureau</p></div>
      </div>
    </header>

    <section class="openspace" aria-labelledby="openspace-title">
      <h2 id="openspace-title" class="sr-only">Vue de l'openspace</h2>
      <div class="openspace__viewport" tabindex="0" aria-label="Carte de l'openspace, défilable une fois agrandie">
        <svg class="openspace__map" :class="{ 'openspace__map--zoomed': isZoomed }" viewBox="-80 -50 1200 800" role="group" aria-label="Carte isométrique de l'openspace">
          <defs>
            <pattern id="grass" width="70" height="70" patternUnits="userSpaceOnUse">
              <rect width="70" height="70" fill="#86b761" />
              <path d="M8 15h5m29 19h6M19 54h4m41-42h4" stroke="#a8cb78" stroke-width="3" stroke-linecap="round" />
            </pattern>
            <symbol id="tree" viewBox="-42 -90 84 120">
              <ellipse cx="0" cy="12" rx="33" ry="13" fill="#436d43" opacity=".25" />
              <path d="M-5-26v38l6 3 6-3v-38" fill="#8a6547" stroke="#675443" stroke-width="2" />
              <path d="M0-84c-19 0-30 13-29 28-14 8-12 30 2 37 7 11 19 13 27 9 10 5 23 1 28-9 15-9 15-28 2-37 0-16-12-28-30-28Z" fill="#568c4c" stroke="#487446" stroke-width="3" />
              <path d="M-21-47c-6-12 4-25 16-28M9-69c11 1 17 10 16 19" fill="none" stroke="#83b761" stroke-width="6" stroke-linecap="round" />
            </symbol>
            <symbol id="desk" viewBox="-42 -70 84 100">
              <ellipse cx="0" cy="13" rx="38" ry="14" fill="#53465a" opacity=".16" />
              <path d="M-31-8v22l5 3V-5M27-8v22l-5 3V-5" fill="#806356" stroke="#594754" stroke-width="2" />
              <path d="M-37-15 0-33 37-15 0 3Z" fill="#dcae82" stroke="#745c56" stroke-width="2" />
              <path d="M-37-15v7L0 10V3M37-15v7L0 10V3" fill="#b98566" stroke="#745c56" stroke-width="2" />
              <path d="M-13-30v-22l24 8v22Z" fill="#343a4b" stroke="#292c39" stroke-width="2" stroke-linejoin="round" />
              <path d="M-8-47 7-42v14l-15-5Z" fill="#7795a2" />
              <path d="M-1-23v5m-7 0 8 4 7-3" fill="none" stroke="#48505a" stroke-width="3" />
              <path d="m9-14 11 5-7 3-11-5Z" fill="#ede5d8" />
            </symbol>
            <symbol id="plant" viewBox="-42 -70 84 100">
              <ellipse cx="0" cy="10" rx="19" ry="8" fill="#53465a" opacity=".16" />
              <path d="m-13-8 3 19 10 5 10-5 3-19Z" fill="#e1c3a5" stroke="#836d65" stroke-width="2" />
              <path d="M0-8v-31M0-12l-12-19M0-16l12-20" stroke="#507758" stroke-width="3" fill="none" />
              <path d="M0-27c-12-4-15-15-10-19 8 1 11 8 10 19Zm1-3c0-12 5-20 12-19 3 7-1 16-12 19Zm-3 13c-12 0-19-6-18-13 8-3 15 2 18 13Zm4-1c4-11 12-15 18-11 0 7-7 12-18 11Z" fill="#6d9a6c" stroke="#4d7656" stroke-width="2" />
            </symbol>
            <symbol id="sofa" viewBox="-42 -70 84 100">
              <ellipse cx="0" cy="13" rx="38" ry="14" fill="#53465a" opacity=".16" />
              <path d="M-34-15v-19l9-5 28 14v19Z" fill="#5a667f" stroke="#42485c" stroke-width="2" />
              <path d="M3-25 26-37l8 5v19L3 4Z" fill="#6c7891" stroke="#42485c" stroke-width="2" />
              <path d="M-34-15 0 1l34-14v17L0 20l-34-17Z" fill="#4a536a" stroke="#42485c" stroke-width="2" />
              <path d="m-27-15 27 13 27-12M0-2v18" fill="none" stroke="#8993a2" stroke-width="2" />
            </symbol>
            <symbol id="meeting" viewBox="-42 -70 84 100">
              <ellipse cx="0" cy="12" rx="39" ry="15" fill="#53465a" opacity=".16" />
              <path d="M-25-3v20m50-20v20M0 10v17" stroke="#75574b" stroke-width="4" />
              <path d="M-39-15 0-35 39-15 0 5Z" fill="#c9956f" stroke="#795b4e" stroke-width="2" />
              <path d="M-39-15v6L0 11V5m39-20v6L0 11" fill="#a87860" stroke="#795b4e" stroke-width="2" />
              <path d="m-7-18 7-4 7 4-7 4Z" fill="#f3e7d6" />
              <path d="M0-19v-8m0 5-5-5m5 5 5-6" fill="none" stroke="#56865e" stroke-width="3" />
            </symbol>
            <symbol id="shelf" viewBox="-42 -70 84 100">
              <path d="M-24-49 0-61l25 12v54L0 18-24 6Z" fill="#a87558" stroke="#705447" stroke-width="2" />
              <path d="M0-57v71m-20-45L0-21l21-10m-41 19L0-2l21-10" fill="none" stroke="#705447" stroke-width="3" />
              <path d="m-16-43 5 2v10l-5-2zm7 3 5 2v10l-5-2zM5-39l5-3v11l-5 3zm7-4 5-2v11l-5 3z" fill="#d6b57d" />
              <path d="m-16-24 5 2v9l-5-2zm7 3 5 2v9l-5-2zM5-19l5-3v10l-5 3zm7-4 5-2v10l-5 3z" fill="#66888d" />
            </symbol>
            <symbol id="coffee" viewBox="-42 -70 84 100">
              <path d="M-32-22 0-38 32-22v27L0 21-32 5Z" fill="#aab1b6" stroke="#626e78" stroke-width="2" />
              <path d="M-32-22 0-6l32-16M0-6v27" fill="none" stroke="#626e78" stroke-width="2" />
              <path d="m-13-35 7-4 11 5v13l-11 5-7-4Z" fill="#444d59" stroke="#303846" stroke-width="2" />
              <path d="m10-26 7-3 5 3v6l-7 3-5-3Z" fill="#f2ece1" stroke="#9e8d80" />
            </symbol>
            <symbol id="printer" viewBox="-42 -70 84 100">
              <path d="M-23-32 0-43l23 11v35L0 15-23 3Z" fill="#d8dce0" stroke="#68727e" stroke-width="2" />
              <path d="M-23-32 0-20l23-12M0-20v35m-23-27L0 0l23-12" fill="none" stroke="#87919a" stroke-width="2" />
              <path d="m-13-34 13-6 13 6-13 6Z" fill="#85939e" />
              <path d="m-8-39 8-4 9 4-9 4Z" fill="#f7f5ef" />
            </symbol>
          </defs>

          <rect x="-80" y="-50" width="1200" height="800" fill="url(#grass)" />
          <path d="M-80 126 415-121 1120 231v115L415-7-80 240Z" fill="#858493" />
          <path d="M-80 164 415-83l705 352" fill="none" stroke="#f4ead7" stroke-width="4" stroke-dasharray="35 30" />
          <path d="M-80 610 272 434 973 784H766L-80 750Z" fill="#777887" />
          <path d="m-80 638 353-176 576 288" fill="none" stroke="#f4ead7" stroke-width="4" stroke-dasharray="35 30" />
          <path d="M-80 252 411 6l709 355v39L411 45-80 291Z" fill="#c6bdba" stroke="#a99f9e" stroke-width="3" />
          <path d="M-80 523 90 438l690 345h-79L-80 561Z" fill="#c6bdba" stroke="#a99f9e" stroke-width="3" />
          <path d="m-80 272 491-246 709 355M-80 543l170-85 630 315" fill="none" stroke="#ded4ce" stroke-width="3" />
          <g aria-hidden="true">
            <use href="#tree" x="30" y="12" width="84" height="120" />
            <use href="#tree" x="180" y="-20" width="84" height="120" />
            <use href="#tree" x="775" y="-30" width="84" height="120" />
            <use href="#tree" x="970" y="65" width="84" height="120" />
            <use href="#tree" x="-60" y="354" width="84" height="120" />
            <use href="#tree" x="974" y="474" width="84" height="120" />
            <use href="#tree" x="725" y="618" width="84" height="120" />
          </g>
          <path d="M600 600 1000 400v104L600 704Z" fill="#d6c6ba" stroke="#786a6e" stroke-width="4" />
          <path d="M120 360 600 600v104L120 464Z" fill="#bcaaa2" stroke="#786a6e" stroke-width="4" />
          <path d="m735 592 75-38v94l-75 38Z" fill="#435b6c" stroke="#786a6e" stroke-width="5" />
          <path d="m745 599 23-12v77l-23 12Zm32-16 23-12v77l-23 12Z" fill="#7eafc0" stroke="#344c5c" stroke-width="4" />
          <path d="m836 542 49-25v44l-49 25Z" fill="#88b3c2" stroke="#786a6e" stroke-width="5" />
          <path d="m861 531v43" stroke="#e5ded2" stroke-width="4" />
          <path d="M120 360 520 160 520 60 120 260Z" fill="#e4d4c7" stroke="#786a6e" stroke-width="4" />
          <path d="M520 160 1000 400 1000 300 520 60Z" fill="#efe0d0" stroke="#786a6e" stroke-width="4" />
          <path d="M120 345 520 145m0 0 480 240" fill="none" stroke="#aa9085" stroke-width="9" />
          <path d="m191 260 65-32v-55l-65 32Zm102-51 65-32v-55l-65 32Z" fill="#93b9cc" stroke="#917c78" stroke-width="6" />
          <path d="m223 244 0-55m102 4v-55" stroke="#d7e5e9" stroke-width="4" />
          <path d="m655 155 60 30v52l-60-30Z" fill="#b7ccd2" stroke="#a28576" stroke-width="6" />
          <path d="m685 170v52m-30-45 60 30" stroke="#f1e5d7" stroke-width="4" />
          <path d="M120 360 520 160 1000 400 600 600Z" fill="#d5c1b6" stroke="#786a6e" stroke-width="4" />
          <path d="M120 360v16l480 240v-16M600 600l400-200v16L600 616" fill="#8b706d" stroke="#786a6e" stroke-width="3" />

          <polygon
            v-for="tile in tiles"
            :key="`${tile.x}-${tile.y}`"
            :points="`${position(tile.x, tile.y).x},${position(tile.x, tile.y).y} ${position(tile.x + 1, tile.y).x},${position(tile.x + 1, tile.y).y} ${position(tile.x + 1, tile.y + 1).x},${position(tile.x + 1, tile.y + 1).y} ${position(tile.x, tile.y + 1).x},${position(tile.x, tile.y + 1).y}`"
            :fill="(tile.x + tile.y) % 2 === 0 ? '#d9c8bd' : '#cdb9b1'"
            stroke="#bca9a2"
            stroke-width="0.7"
          />

          <g
            v-for="item in sortedFurniture"
            :key="item.id"
            :transform="`translate(${position(item.x + 0.5, item.y + 0.5).x} ${position(item.x + 0.5, item.y + 0.5).y})`"
            class="map-object"
            :class="{ 'map-object--selected': selectedId === item.id }"
            role="button"
            tabindex="0"
            :aria-label="item.kind === 'desk' ? `${item.name}, ${deskStatus(item.id)}` : item.name"
            :aria-pressed="selectedId === item.id"
            @click="selectFurniture(item.id)"
            @keydown.enter.prevent="selectFurniture(item.id)"
            @keydown.space.prevent="selectFurniture(item.id)"
          >
            <polygon class="map-object__highlight" points="0,-23 46,0 0,23 -46,0" />
            <use :href="`#${item.kind}`" x="-42" y="-70" width="84" height="100" />
            <g v-if="item.kind === 'desk' && occupiedDeskIds?.has(item.id)" class="map-object__occupied" aria-hidden="true">
              <circle cx="23" cy="-52" r="13" fill="#27854d" stroke="#fff" stroke-width="3" />
              <circle cx="23" cy="-56" r="3.5" fill="#fff" />
              <path d="M16-46c0-4 3-6 7-6s7 2 7 6Z" fill="#fff" />
            </g>
          </g>
        </svg>
      </div>

      <div class="openspace__label hud-panel" aria-hidden="true">
        <span class="openspace__label-icon">⌂</span>
        <span>Bureau<small>Vue isométrique</small></span>
      </div>

      <button type="button" class="people-open hud-panel" aria-haspopup="dialog" @click="now = Date.now(); isPeopleOpen = true">
        <span aria-hidden="true">♟</span> Personnes
      </button>

      <p v-if="peopleError && !isPeopleOpen" class="people-alert hud-panel" role="alert">{{ peopleError }}</p>

      <div class="openspace__legend hud-panel">
        <span class="openspace__legend-icon" aria-hidden="true">●</span>
        Bureau occupé
      </div>

      <div class="openspace__details hud-panel" aria-live="polite">
        <template v-if="selected">
          <span class="openspace__details-icon" aria-hidden="true">✦</span>
          <div>
            <h3>{{ selected.name }}</h3>
            <p>{{ selected.description }}</p>
            <p v-if="selected.kind === 'desk'">Poste {{ deskStatus(selected.id) }}.</p>
          </div>
          <button type="button" class="openspace__close" aria-label="Fermer les détails" @click="selectedId = null">×</button>
        </template>
        <p v-else>Sélectionnez un élément pour l'inspecter.</p>
      </div>
      <button type="button" class="openspace__zoom hud-panel" :aria-pressed="isZoomed" @click="isZoomed = !isZoomed">
        <span aria-hidden="true">{{ isZoomed ? '−' : '+' }}</span>
        {{ isZoomed ? 'Afficher toute la carte' : 'Agrandir la carte' }}
      </button>
    </section>
    <PeoplePanel
      v-if="isPeopleOpen"
      :people="people ?? []"
      :now="now"
      :desk-count="deskCount"
      :error="peopleError"
      :can-manage="people !== null"
      @close="isPeopleOpen = false"
      @change="updateEmployment"
    />
  </main>
</template>
