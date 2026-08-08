<template>
  <div class="bg-surface-container-lowest rounded-2xl p-4 sm:p-6 shadow-sm border border-outline-variant max-w-6xl mx-auto w-full select-none">
    
    <!-- Header -->
    <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-6 border-b border-outline-variant pb-4">
      <div>
        <h2 class="text-base sm:text-xl font-bold text-on-surface tracking-tight flex items-center gap-2">
          <ClipboardCheck class="w-5 h-5 text-primary" />
          3. Revisión de datos
        </h2>
        <p class="text-xs text-on-surface-variant mt-0.5">
          Verifica que la información de tus cursos, grupos y horarios sea correcta antes de generar combinaciones.
        </p>
      </div>
      <ResetButton />
    </div>

    <!-- Métricas -->
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
      <div class="p-3.5 rounded-xl border border-outline-variant/60 bg-surface-container-low flex items-center gap-3">
        <div class="p-2.5 rounded-lg bg-primary/10 text-primary">
          <BookOpen class="w-5 h-5" />
        </div>
        <div>
          <span class="text-[11px] font-medium text-on-surface-variant block">Total Cursos</span>
          <span class="text-lg font-bold text-on-surface leading-tight">{{ totalCourses }}</span>
        </div>
      </div>

      <div class="p-3.5 rounded-xl border border-outline-variant/60 bg-surface-container-low flex items-center gap-3">
        <div class="p-2.5 rounded-lg bg-secondary/10 text-secondary">
          <Users class="w-5 h-5" />
        </div>
        <div>
          <span class="text-[11px] font-medium text-on-surface-variant block">Total Grupos</span>
          <span class="text-lg font-bold text-on-surface leading-tight">{{ totalGroups }}</span>
        </div>
      </div>

      <div class="p-3.5 rounded-xl border border-outline-variant/60 bg-surface-container-low flex items-center gap-3">
        <div class="p-2.5 rounded-lg bg-tertiary/10 text-tertiary">
          <Clock class="w-5 h-5" />
        </div>
        <div>
          <span class="text-[11px] font-medium text-on-surface-variant block">Total Sesiones</span>
          <span class="text-lg font-bold text-on-surface leading-tight">{{ totalSessions }}</span>
        </div>
      </div>
    </div>

    <!-- Advertencias -->
    <div v-if="warnings.length" class="space-y-2 mb-6">
      <div 
        v-for="(w, idx) in warnings" 
        :key="idx" 
        class="flex items-center gap-2.5 p-3 rounded-xl border text-xs font-medium"
        :class="w.type"
      >
        <AlertTriangle class="w-4 h-4 shrink-0" />
        <span>{{ w.text }}</span>
        <!-- Botón para ir a Configuración si no hay bloques -->
        <button 
          v-if="w.action === 'goToConfig'"
          type="button"
          class="btn btn-sm btn-primary ml-auto text-xs"
          @click="store.currentStep = 'config'"
        >
          Ir a Configuración
        </button>
      </div>
    </div>

    <!-- Vista previa del Calendario (solo si hay bloques) -->
    <div v-if="store.blocks.length > 0" class="rounded-xl border border-outline-variant/60 bg-surface p-2 sm:p-4 shadow-2xs overflow-x-auto mb-6">
      <div class="flex items-center justify-between pb-3 mb-3 border-b border-outline-variant/40">
        <span class="text-xs font-bold text-on-surface flex items-center gap-1.5">
          <CalendarIcon class="w-4 h-4 text-primary" />
          Vista Previa Consolidada
        </span>
        <span class="text-[11px] text-on-surface-variant">
          Mapeo de todas las sesiones registradas
        </span>
      </div>
      <Calendar />
    </div>

    <!-- Mensaje cuando no hay bloques -->
    <div v-else class="p-4 text-center text-on-surface-variant bg-warning/10 rounded-xl border border-warning/20 mb-6">
      <AlertTriangle class="w-5 h-5 inline mr-2" />
      No hay bloques horarios definidos. Vuelve a la configuración para generarlos.
    </div>

    <!-- Navegación inferior -->
    <div class="flex justify-between items-center pt-4 border-t border-outline-variant">
      <button 
        type="button" 
        class="btn btn-outline btn-sm text-xs gap-1.5 font-medium" 
        @click="store.currentStep = 'load'"
      >
        <ArrowLeft class="w-3.5 h-3.5" />
        Volver
      </button>

      <button 
        type="button" 
        class="btn btn-success btn-sm sm:btn-md font-bold text-xs sm:text-sm gap-1.5"
        :disabled="store.blocks.length === 0"
        :class="{ 'opacity-50 cursor-not-allowed': store.blocks.length === 0 }"
        @click="store.currentStep = 'generate'"
      >
        Seleccionar y generar
        <ArrowRight class="w-3.5 h-3.5" />
      </button>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useScheduleStore } from '@/store'
import Calendar from './Calendar.vue'
import ResetButton from './ResetButton.vue'
import { 
  ClipboardCheck, 
  BookOpen, 
  Users, 
  Clock, 
  AlertTriangle, 
  Calendar as CalendarIcon, 
  ArrowLeft, 
  ArrowRight 
} from 'lucide-vue-next'

const store = useScheduleStore()

const totalCourses = computed(() => store.courses.length)
const totalGroups = computed(() => store.courses.reduce((acc, c) => acc + c.groups.length, 0))
const totalSessions = computed(() =>
  store.courses.reduce((acc, c) => acc + c.groups.reduce((a, g) => a + g.sessions.length, 0), 0)
)

const warnings = computed(() => {
  const result = []
  
  if (store.courses.length === 0) {
    result.push({
      type: 'bg-error/10 text-error border-error/20',
      text: 'No has registrado ningún curso. Vuelve al paso anterior para añadir tus asignaturas.',
      // no action porque el botón "Volver" ya lleva a 'load'
    })
  }

  const noSessions = store.courses.some(c => c.groups.some(g => g.sessions.length === 0))
  if (noSessions) {
    result.push({
      type: 'bg-warning/10 text-warning-700 border-warning/20',
      text: 'Algunos grupos no tienen horarios o bloques asignados.',
    })
  }

  // Si no hay bloques, añadimos una advertencia con acción para ir a configuración
  if (store.blocks.length === 0) {
    result.push({
      type: 'bg-warning/10 text-warning-700 border-warning/20',
      text: 'No hay bloques horarios definidos. Debes configurarlos antes de continuar.',
      action: 'goToConfig', // esto activa el botón en el template
    })
  }

  return result
})
</script>