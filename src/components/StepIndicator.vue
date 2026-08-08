<template>
  <nav class="w-full" aria-label="Progreso del flujo de horarios">
    <!-- Vista Desktop / Tablet: Línea de Tiempo Horizontal -->
    <ol class="hidden sm:flex items-center w-full justify-between relative">
      <!-- Línea conectora de fondo -->
      <div class="absolute top-1/2 left-0 right-0 -translate-y-1/2 h-0.5 bg-outline-variant -z-0"></div>

      <li 
        v-for="(step, index) in steps" 
        :key="step.key"
        class="relative z-10 flex flex-col items-center group cursor-pointer"
        @click="goTo(step.key)"
      >
        <!-- Botón / Indicador del Nodo -->
        <button
          type="button"
          class="w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs transition-all duration-200 border-2 focus:outline-none focus:ring-2 focus:ring-primary/40"
          :class="[
            // Estado Actual
            store.currentStep === step.key
              ? 'bg-primary text-on-primary border-primary scale-110 shadow-sm'
              : '',
            // Estado Completado
            isDone(step.key)
              ? 'bg-tertiary-container text-on-tertiary-container border-tertiary-container hover:scale-105'
              : '',
            // Estado Pendiente
            !isDone(step.key) && store.currentStep !== step.key
              ? 'bg-surface-container-lowest text-on-surface-variant border-outline-variant hover:border-outline'
              : ''
          ]"
        >
          <span v-if="isDone(step.key)" class="text-xs">✓</span>
          <span v-else>{{ index + 1 }}</span>
        </button>

        <!-- Etiqueta debajo del nodo -->
        <span 
          class="mt-1.5 text-xs transition-colors duration-200 whitespace-nowrap"
          :class="[
            store.currentStep === step.key ? 'font-bold text-primary' : 'font-medium text-on-surface-variant'
          ]"
        >
          {{ step.label }}
        </span>
      </li>
    </ol>

    <!-- Vista Móvil: Selector Compacto con Indicador de Progreso -->
    <div class="flex sm:hidden items-center justify-between bg-surface-container-low px-3 py-2 rounded-xl border border-outline-variant">
      <div class="flex items-center gap-2">
        <span class="w-6 h-6 rounded-full bg-primary text-on-primary text-xs font-bold flex items-center justify-center">
          {{ currentStepIndex + 1 }}
        </span>
        <span class="text-xs font-bold text-primary">
          {{ steps[currentStepIndex]?.label }}
        </span>
      </div>
      <span class="text-[10px] text-on-surface-variant font-medium">
        Paso {{ currentStepIndex + 1 }} de {{ steps.length }}
      </span>
    </div>
  </nav>
</template>

<script setup>
import { computed } from 'vue'
import { useScheduleStore } from '@/store'

const store = useScheduleStore()

const steps = [
  { key: 'config', label: 'Configurar' },
  { key: 'load', label: 'Cargar' },
  { key: 'review', label: 'Revisar' },
  { key: 'generate', label: 'Generar' },
  { key: 'results', label: 'Resultados' },
]

const stepOrder = steps.map(s => s.key)

const currentStepIndex = computed(() => {
  return stepOrder.indexOf(store.currentStep)
})

function isDone(stepKey) {
  return stepOrder.indexOf(stepKey) < currentStepIndex.value
}

function goTo(stepKey) {
  store.currentStep = stepKey
}
</script>
