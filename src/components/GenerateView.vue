<template>
  <div class="bg-surface-container-lowest rounded-2xl p-4 sm:p-6 shadow-sm border border-outline-variant max-w-4xl mx-auto w-full select-none">
    
    <!-- Cabecera -->
    <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-6 border-b border-outline-variant pb-4">
      <div>
        <h2 class="text-base sm:text-xl font-bold text-on-surface tracking-tight flex items-center gap-2">
          <Sparkles class="w-5 h-5 text-primary" />
          4. Generar combinaciones
        </h2>
        <p class="text-xs text-on-surface-variant mt-0.5">
          Selecciona los cursos que deseas combinar y ajusta las preferencias para obtener el mejor horario.
        </p>
      </div>
      <ResetButton />
    </div>

    <!-- Selección de Cursos -->
    <div class="mb-6">
      <div class="flex items-center justify-between mb-3">
        <span class="text-xs font-bold text-on-surface uppercase tracking-wider">Cursos a considerar</span>
        <span class="text-xs text-on-surface-variant">
          {{ selectedCount }} de {{ totalCourses }} seleccionados
        </span>
      </div>
      
      <div v-if="store.courses.length === 0" class="p-4 text-center text-on-surface-variant bg-surface-container-low rounded-xl border border-dashed border-outline-variant">
        <span class="text-sm">No hay cursos registrados. Vuelve al paso anterior para cargar cursos.</span>
      </div>

      <div v-else class="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <label
          v-for="c in store.courses"
          :key="c.id"
          class="flex items-center gap-2.5 p-3 rounded-xl border transition-all cursor-pointer select-none"
          :class="[
            store.selectedCourseIds.includes(c.id)
              ? 'bg-primary-container border-primary/40 shadow-xs'
              : 'bg-surface-container-low border-outline-variant hover:border-primary/30'
          ]"
        >
          <input
            type="checkbox"
            :value="c.id"
            v-model="store.selectedCourseIds"
            class="w-4 h-4 rounded border-outline-variant text-primary focus:ring-primary/40 accent-primary shrink-0"
          />
          <span class="text-sm font-medium text-on-surface">{{ c.name }}</span>
        </label>
      </div>
    </div>

    <!-- Preferencias -->
    <div class="mb-6 p-4 rounded-xl bg-surface-container-low border border-outline-variant/60">
      <div class="flex items-center gap-2 mb-3">
        <SlidersHorizontal class="w-4 h-4 text-primary" />
        <span class="text-xs font-bold text-on-surface uppercase tracking-wider">Preferencias (opcional)</span>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <label class="flex items-center gap-2.5 p-2.5 rounded-lg bg-surface-container-lowest border border-outline-variant/40 cursor-pointer hover:border-primary/30 transition-all">
          <input type="checkbox" v-model="preferences.minDays" class="w-4 h-4 rounded border-outline-variant text-primary focus:ring-primary/40 accent-primary" />
          <span class="text-sm text-on-surface">Minimizar días</span>
        </label>
        <label class="flex items-center gap-2.5 p-2.5 rounded-lg bg-surface-container-lowest border border-outline-variant/40 cursor-pointer hover:border-primary/30 transition-all">
          <input type="checkbox" v-model="preferences.minGaps" class="w-4 h-4 rounded border-outline-variant text-primary focus:ring-primary/40 accent-primary" />
          <span class="text-sm text-on-surface">Minimizar huecos</span>
        </label>
        <label class="flex items-center gap-2.5 p-2.5 rounded-lg bg-surface-container-lowest border border-outline-variant/40 cursor-pointer hover:border-primary/30 transition-all">
          <input type="checkbox" v-model="preferences.noEarly" class="w-4 h-4 rounded border-outline-variant text-primary focus:ring-primary/40 accent-primary" />
          <span class="text-sm text-on-surface">Evitar temprano</span>
        </label>
        <label class="flex items-center gap-2.5 p-2.5 rounded-lg bg-surface-container-lowest border border-outline-variant/40 cursor-pointer hover:border-primary/30 transition-all">
          <input type="checkbox" v-model="preferences.noLate" class="w-4 h-4 rounded border-outline-variant text-primary focus:ring-primary/40 accent-primary" />
          <span class="text-sm text-on-surface">Evitar tarde</span>
        </label>
      </div>
    </div>

    <!-- Acción principal y progreso -->
    <div class="flex flex-col sm:flex-row items-start sm:items-center gap-4 mb-6">
      <button
        type="button"
        class="btn btn-primary btn-lg font-bold text-sm gap-2 w-full sm:w-auto"
        :disabled="!canGenerate || isGenerating"
        :class="{ 'opacity-50 cursor-not-allowed': !canGenerate || isGenerating }"
        @click="generateAsync"
      >
        <Zap class="w-4 h-4" />
        Generar horarios
      </button>

      <div v-if="isGenerating || progress" class="flex items-center gap-2 text-sm text-on-surface-variant">
        <div v-if="isGenerating" class="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
        {{ progress }}
      </div>
    </div>

    <!-- Navegación inferior -->
    <div class="flex justify-between items-center pt-4 border-t border-outline-variant">
      <button
        type="button"
        class="btn btn-outline btn-sm text-xs gap-1.5 font-medium"
        @click="store.currentStep = 'review'"
        :disabled="isGenerating"
      >
        <ArrowLeft class="w-3.5 h-3.5" />
        Volver
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, nextTick } from 'vue'
import { useScheduleStore } from '@/store'
import { useGenerator } from '@/composables/useGenerator'
import { usePersistence } from '@/composables/usePersistence'
import ResetButton from './ResetButton.vue'
import { 
  Sparkles, 
  SlidersHorizontal, 
  Zap, 
  ArrowLeft 
} from 'lucide-vue-next'

const store = useScheduleStore()
const { generateCombinations } = useGenerator()
const { saveState } = usePersistence()
const progress = ref('')
const isGenerating = ref(false)

const preferences = reactive({
  minDays: false,
  minGaps: false,
  noEarly: false,
  noLate: false,
})

const totalCourses = computed(() => store.courses.length)
const selectedCount = computed(() => store.selectedCourseIds.length)
const canGenerate = computed(() => selectedCount.value > 0)

function generateAsync() {
  if (!canGenerate.value || isGenerating.value) return

  isGenerating.value = true
  progress.value = 'Preparando generación...'

  // Usar nextTick para que la UI se actualice antes de empezar el cálculo pesado
  nextTick(() => {
    // Usamos setTimeout para liberar el hilo principal y permitir que el navegador pinte el spinner
    setTimeout(() => {
      try {
        progress.value = 'Generando combinaciones (puede tomar unos segundos)...'
        const startTime = performance.now()

        const combos = generateCombinations(preferences)

        const endTime = performance.now()
        const elapsed = ((endTime - startTime) / 1000).toFixed(1)

        if (combos.length === 0) {
          progress.value = `No se encontraron combinaciones válidas. (${elapsed}s)`
        } else {
          progress.value = `Se encontraron ${combos.length} combinaciones. (${elapsed}s)`
          saveState()
          // Pequeño retraso para que el usuario vea el mensaje antes de cambiar de vista
          setTimeout(() => {
            store.currentStep = 'results'
          }, 300)
        }
      } catch (error) {
        console.error(error)
        progress.value = 'Error al generar combinaciones. Intenta con menos cursos.'
      } finally {
        isGenerating.value = false
      }
    }, 50) // 50ms para dar tiempo a que el DOM se actualice
  })
}
</script>

<style scoped>
@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
.animate-spin {
  animation: spin 0.8s linear infinite;
}
</style>