<template>
  <div class="app-container max-w-7xl mx-auto px-4 py-4 md:px-8">
    <!-- Barra superior alineada con soporte responsive -->
    <header class="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6 border-b border-outline-variant pb-4">
      <div class="flex items-center justify-between w-full md:w-auto">
        <h1 class="text-2xl font-bold text-primary tracking-tight">Horario</h1>
        <ResetButton class="md:hidden" />
      </div>

      <!-- Indicador de pasos estilo línea de tiempo -->
      <div class="w-full md:max-w-xl">
        <StepIndicator />
      </div>

      <ResetButton class="hidden md:block" />
    </header>

    <!-- Vistas según etapa con renderizado dinámico -->
    <main class="mt-4">
      <component :is="currentView" />
    </main>

    <!-- Modal controlado por estado de visibilidad -->
    <Modal v-if="store.isModalOpen">
      <div v-html="store.modalContent"></div>
    </Modal>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useScheduleStore } from '@/store'
import { usePersistence } from './composables/usePersistence'
import ConfigView from './components/ConfigView.vue'
import LoadView from './components/LoadView.vue'
import ReviewView from './components/ReviewView.vue'
import GenerateView from './components/GenerateView.vue'
import ResultsView from './components/ResultsView.vue'
import Modal from './components/Modal.vue'
import ResetButton from './components/ResetButton.vue'
import StepIndicator from './components/StepIndicator.vue'

const store = useScheduleStore()
const { loadState } = usePersistence()
loadState()

// Mapeo de vistas para evitar v-if repetitivos
const views = {
  config: ConfigView,
  load: LoadView,
  review: ReviewView,
  generate: GenerateView,
  results: ResultsView,
}

const currentView = computed(() => views[store.currentStep] || ConfigView)
</script>