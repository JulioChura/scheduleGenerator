<template>
  <div class="bg-surface-container-lowest rounded-2xl p-3 sm:p-6 shadow-sm border border-outline-variant max-w-4xl mx-auto w-full">
    <!-- Cabecera -->
    <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-5 border-b border-outline-variant pb-4">
      <div>
        <h2 class="text-base sm:text-xl font-bold text-on-surface tracking-tight">1. Configuración del calendario</h2>
        <p class="text-xs text-on-surface-variant mt-0.5">Define los días lectivos y los bloques horarios de tu jornada.</p>
      </div>
      <ResetButton />
    </div>

    <!-- SECCIÓN DE SELECCIÓN DE MÉTODO (3 OPCIONES) -->
    <div class="mb-6">
      <label class="text-[11px] sm:text-xs font-bold text-on-surface uppercase tracking-wider block mb-2">
        Selecciona cómo cargar tus bloques de hora
      </label>

      <!-- Selector en Tabs / Grid responsive -->
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
        <!-- Método 1: Asistido con IA (Destacado) -->
        <button
          type="button"
          @click="selectedMethod = 'ai'"
          class="relative text-left p-3 rounded-xl border transition-all flex sm:flex-col items-center sm:items-start gap-3 sm:gap-2"
          :class="[
            selectedMethod === 'ai'
              ? 'bg-primary/10 border-primary shadow-xs ring-1 ring-primary/30'
              : 'bg-surface-container-low border-outline-variant hover:border-primary/40'
          ]"
        >
          <span class="absolute top-2 right-2 text-[10px] font-bold px-1.5 py-0.5 rounded bg-primary text-on-primary uppercase hidden sm:block">
            Recomendado
          </span>
          <div class="p-2 rounded-lg bg-primary/15 text-primary shrink-0">
            <Sparkles class="w-4 h-4" />
          </div>
          <div>
            <div class="flex items-center gap-1.5">
              <span class="text-xs font-bold text-on-surface">Escanear con IA</span>
              <span class="text-[9px] font-bold px-1 rounded bg-primary/20 text-primary uppercase sm:hidden">
                Top
              </span>
            </div>
            <p class="text-[11px] text-on-surface-variant mt-0.5 leading-tight">
              Sube foto de tu horario y copia los bloques.
            </p>
          </div>
        </button>

        <!-- Método 2: Plantilla Estándar -->
        <button
          type="button"
          @click="selectedMethod = 'preset'"
          class="text-left p-3 rounded-xl border transition-all flex sm:flex-col items-center sm:items-start gap-3 sm:gap-2"
          :class="[
            selectedMethod === 'preset'
              ? 'bg-primary/10 border-primary shadow-xs ring-1 ring-primary/30'
              : 'bg-surface-container-low border-outline-variant hover:border-primary/40'
          ]"
        >
          <div class="p-2 rounded-lg bg-secondary/15 text-secondary shrink-0">
            <Zap class="w-4 h-4" />
          </div>
          <div>
            <span class="text-xs font-bold text-on-surface block">Horario Predefinido</span>
            <p class="text-[11px] text-on-surface-variant mt-0.5 leading-tight">
              Carga turnos estándar continuos de 7am a 8pm.
            </p>
          </div>
        </button>

        <!-- Método 3: Configuración Manual -->
        <button
          type="button"
          @click="selectedMethod = 'manual'"
          class="text-left p-3 rounded-xl border transition-all flex sm:flex-col items-center sm:items-start gap-3 sm:gap-2"
          :class="[
            selectedMethod === 'manual'
              ? 'bg-primary/10 border-primary shadow-xs ring-1 ring-primary/30'
              : 'bg-surface-container-low border-outline-variant hover:border-primary/40'
          ]"
        >
          <div class="p-2 rounded-lg bg-outline/15 text-on-surface-variant shrink-0">
            <SlidersHorizontal class="w-4 h-4" />
          </div>
          <div>
            <span class="text-xs font-bold text-on-surface block">Personalizado</span>
            <p class="text-[11px] text-on-surface-variant mt-0.5 leading-tight">
              Genera por rango dinámico o añade 1 a 1.
            </p>
          </div>
        </button>
      </div>
    </div>

    <!-- DETALLE DEL MÉTODO SELECCIONADO -->

    <!-- PANEL 1: Asistido con IA -->
    <div v-if="selectedMethod === 'ai'" class="mb-6 p-3.5 sm:p-4 rounded-xl bg-surface-container-low border border-primary/20 space-y-3">
      <div class="flex items-center justify-between gap-2">
        <div class="flex items-center gap-1.5 text-xs font-bold text-primary">
          <Bot class="w-4 h-4" />
          <span>Importación Inteligente</span>
        </div>
        <button
          type="button"
          class="btn btn-xs sm:btn-sm btn-outline text-primary border-primary/30 hover:bg-primary/10 text-[11px] gap-1"
          @click="copyAiPrompt"
        >
          <Check v-if="promptCopied" class="w-3.5 h-3.5" />
          <Copy v-else class="w-3.5 h-3.5" />
          {{ promptCopied ? 'Copiado' : 'Copiar Prompt' }}
        </button>
      </div>

      <p class="text-xs text-on-surface leading-relaxed">
        1. Copia nuestro prompt y envíalo junto a la foto de tu horario a ChatGPT o Claude.<br />
        2. Presiona el botón para pegar el texto resultante.
      </p>

      <div class="pt-1">
        <button 
          type="button" 
          class="btn btn-primary btn-sm font-semibold text-xs w-full sm:w-auto shadow-xs gap-1.5" 
          @click="openModal('paste')"
        >
          <ClipboardPaste class="w-3.5 h-3.5" />
          Pegar bloques formateados
        </button>
      </div>
    </div>

    <!-- PANEL 2: Horario Predefinido -->
    <div v-if="selectedMethod === 'preset'" class="mb-6 p-3.5 sm:p-4 rounded-xl bg-surface-container-low border border-outline-variant space-y-3">
      <div class="flex items-center gap-1.5 text-xs font-bold text-on-surface">
        <Clock class="w-4 h-4 text-primary" />
        <span>Cargar intervalos predeterminados (15 bloques de 50 min)</span>
      </div>
      <p class="text-xs text-on-surface-variant leading-relaxed">
        Se agregarán los bloques desde las <code class="bg-surface-container px-1 py-0.5 rounded font-mono text-[11px]">07:00-07:50</code> hasta las <code class="bg-surface-container px-1 py-0.5 rounded font-mono text-[11px]">19:20-20:10</code> con sus recesos regulares.
      </p>
      <button 
        type="button" 
        class="btn btn-primary btn-sm font-semibold text-xs w-full sm:w-auto gap-1.5" 
        @click="loadPresetBlocks"
      >
        <ListPlus class="w-3.5 h-3.5" />
        Aplicar plantilla predeterminada
      </button>
    </div>

    <!-- PANEL 3: Configuración Manual -->
    <div v-if="selectedMethod === 'manual'" class="mb-6 p-3.5 sm:p-4 rounded-xl bg-surface-container-low border border-outline-variant/60 space-y-3">
      <label class="text-xs font-bold text-on-surface uppercase tracking-wider block">Generación por rango de horas</label>
      <div class="flex items-center gap-2 sm:gap-3 flex-wrap">
        <div class="flex items-center gap-1.5 bg-surface-container-lowest px-2.5 py-1.5 rounded-lg border border-outline-variant">
          <span class="text-xs text-on-surface-variant font-medium">Desde:</span>
          <input
            type="time"
            v-model="store.startTime"
            class="bg-transparent text-xs font-medium focus:outline-none text-on-surface"
          />
        </div>

        <span class="text-on-surface-variant font-bold text-xs">—</span>

        <div class="flex items-center gap-1.5 bg-surface-container-lowest px-2.5 py-1.5 rounded-lg border border-outline-variant">
          <span class="text-xs text-on-surface-variant font-medium">Hasta:</span>
          <input
            type="time"
            v-model="store.endTime"
            class="bg-transparent text-xs font-medium focus:outline-none text-on-surface"
          />
        </div>

        <button type="button" class="btn btn-outline btn-sm text-xs w-full sm:w-auto ml-auto sm:ml-0 gap-1" @click="generateBlocks">
          <Zap class="w-3.5 h-3.5" />
          Generar bloques
        </button>
      </div>
    </div>

    <!-- SECCIÓN: DÍAS DE CLASE -->
    <div class="mb-6">
      <label class="text-xs font-bold text-on-surface uppercase tracking-wider block mb-2.5">Días de clase</label>
      <div class="flex flex-wrap gap-1.5 sm:gap-2">
        <label
          v-for="day in allDays"
          :key="day"
          class="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium cursor-pointer transition-all select-none"
          :class="[
            store.days.includes(day)
              ? 'bg-primary-container text-on-primary-container border-primary/30 font-semibold shadow-2xs'
              : 'bg-surface-container-low text-on-surface-variant border-outline-variant hover:bg-surface-container'
          ]"
        >
          <input
            type="checkbox"
            :value="day"
            v-model="store.days"
            class="rounded border-outline-variant text-primary focus:ring-primary/40 h-3.5 w-3.5 accent-primary"
          />
          {{ day }}
        </label>
      </div>
    </div>

    <!-- GRID DE BLOQUES Y PAUSAS CREADOS -->
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 mb-6">
      <!-- Bloques Horarios -->
      <div class="p-3.5 sm:p-4 rounded-xl border border-outline-variant bg-surface-container-lowest flex flex-col justify-between">
        <div>
          <div class="flex justify-between items-center mb-3">
            <span class="text-xs font-bold text-on-surface uppercase tracking-wider">
              Bloques horarios ({{ store.blocks.length }})
            </span>
            <button type="button" class="btn btn-xs btn-outline gap-1" @click="openModal('block')">
              <Plus class="w-3 h-3" /> Añadir
            </button>
          </div>

          <div class="flex flex-wrap gap-1.5 min-h-[56px] p-2 rounded-xl bg-surface-container-low border border-dashed border-outline-variant max-h-40 overflow-y-auto">
            <span
              v-for="(b, idx) in store.blocks"
              :key="idx"
              class="inline-flex items-center gap-1.5 bg-secondary-container text-on-secondary-container px-2 py-1 rounded-md text-xs font-medium border border-secondary/20 shadow-2xs"
            >
              {{ b.start }} – {{ b.end }}
              <button
                type="button"
                class="hover:bg-error-container hover:text-on-error-container rounded-full w-4 h-4 inline-flex items-center justify-center transition-colors text-on-secondary-container/70"
                @click="removeBlock(idx)"
              >
                <X class="w-3 h-3" />
              </button>
            </span>
            <span v-if="store.blocks.length === 0" class="text-xs text-on-surface-variant self-center mx-auto italic">
              Sin bloques definidos.
            </span>
          </div>
        </div>
      </div>

      <!-- Pausas -->
      <div class="p-3.5 sm:p-4 rounded-xl border border-outline-variant bg-surface-container-lowest flex flex-col justify-between">
        <div>
          <div class="flex justify-between items-center mb-3">
            <span class="text-xs font-bold text-on-surface uppercase tracking-wider">Pausas (opcional)</span>
            <button type="button" class="btn btn-xs btn-outline gap-1" @click="openModal('break')">
              <Plus class="w-3 h-3" /> Pausa
            </button>
          </div>

          <div class="flex flex-wrap gap-1.5 min-h-[56px] p-2 rounded-xl bg-surface-container-low border border-dashed border-outline-variant max-h-40 overflow-y-auto">
            <span
              v-for="(b, idx) in store.breaks"
              :key="idx"
              class="inline-flex items-center gap-1.5 bg-amber-100 text-amber-900 px-2 py-1 rounded-md text-xs font-medium border border-amber-300 shadow-2xs"
            >
              {{ b.start }} – {{ b.end }} {{ b.label ? '(' + b.label + ')' : '' }}
              <button
                type="button"
                class="hover:bg-red-200 hover:text-red-900 rounded-full w-4 h-4 inline-flex items-center justify-center transition-colors text-amber-800"
                @click="removeBreak(idx)"
              >
                <X class="w-3 h-3" />
              </button>
            </span>
            <span v-if="store.breaks.length === 0" class="text-xs text-on-surface-variant self-center mx-auto italic">
              Sin pausas definidas.
            </span>
          </div>
        </div>
      </div>
    </div>

    <!-- Continuar -->
    <div class="flex justify-end pt-4 border-t border-outline-variant">
      <button type="button" class="btn btn-success btn-lg font-bold w-full sm:w-auto text-sm gap-1.5" @click="store.currentStep = 'load'">
        Continuar con los cursos
        <ArrowRight class="w-4 h-4" />
      </button>
    </div>

    <!-- MODAL INTEGRADO (Optimizado para 354x573 px) -->
    <div v-if="activeModal" class="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/50 backdrop-blur-xs">
      <div class="bg-surface-container-lowest rounded-xl border border-outline-variant p-4 w-full max-w-sm shadow-xl max-h-[90vh] overflow-y-auto">
        
        <!-- Modal: Pegar Bloques -->
        <template v-if="activeModal === 'paste'">
          <div class="flex items-center justify-between mb-2">
            <h3 class="text-sm font-bold text-on-surface flex items-center gap-1.5">
              <ClipboardPaste class="w-4 h-4 text-primary" />
              Pegar bloques en lote
            </h3>
            <button type="button" @click="closeModal" class="text-on-surface-variant hover:text-on-surface">
              <X class="w-4 h-4" />
            </button>
          </div>
          <p class="text-[11px] text-on-surface-variant mb-2.5">Pega un bloque por línea en formato <code>HH:MM-HH:MM</code></p>
          <textarea
            v-model="pasteText"
            rows="5"
            placeholder="07:00-07:50&#10;07:50-08:40&#10;08:50-09:40"
            class="w-full p-2.5 border border-outline-variant rounded-lg bg-surface font-mono text-xs mb-3 focus:outline-none focus:border-primary"
          ></textarea>
          <div class="flex justify-end gap-2">
            <button type="button" class="btn btn-outline btn-sm text-xs" @click="closeModal">Cancelar</button>
            <button type="button" class="btn btn-primary btn-sm text-xs font-semibold" @click="submitPaste">Procesar</button>
          </div>
        </template>

        <!-- Modal: Bloque Manual -->
        <template v-if="activeModal === 'block'">
          <div class="flex items-center justify-between mb-3">
            <h3 class="text-sm font-bold text-on-surface">Añadir bloque horario</h3>
            <button type="button" @click="closeModal" class="text-on-surface-variant hover:text-on-surface">
              <X class="w-4 h-4" />
            </button>
          </div>
          <div class="grid grid-cols-2 gap-2 mb-4">
            <div>
              <label class="text-[11px] font-semibold text-on-surface-variant block mb-1">Inicio</label>
              <input type="time" v-model="formBlock.start" class="w-full p-2 border border-outline-variant rounded-lg bg-surface text-xs" />
            </div>
            <div>
              <label class="text-[11px] font-semibold text-on-surface-variant block mb-1">Fin</label>
              <input type="time" v-model="formBlock.end" class="w-full p-2 border border-outline-variant rounded-lg bg-surface text-xs" />
            </div>
          </div>
          <div class="flex justify-end gap-2">
            <button type="button" class="btn btn-outline btn-sm text-xs" @click="closeModal">Cancelar</button>
            <button type="button" class="btn btn-primary btn-sm text-xs font-semibold" @click="submitBlock">Guardar</button>
          </div>
        </template>

        <!-- Modal: Pausa Manual -->
        <template v-if="activeModal === 'break'">
          <div class="flex items-center justify-between mb-3">
            <h3 class="text-sm font-bold text-on-surface">Añadir pausa</h3>
            <button type="button" @click="closeModal" class="text-on-surface-variant hover:text-on-surface">
              <X class="w-4 h-4" />
            </button>
          </div>
          <div class="grid grid-cols-2 gap-2 mb-3">
            <div>
              <label class="text-[11px] font-semibold text-on-surface-variant block mb-1">Inicio</label>
              <input type="time" v-model="formBreak.start" class="w-full p-2 border border-outline-variant rounded-lg bg-surface text-xs" />
            </div>
            <div>
              <label class="text-[11px] font-semibold text-on-surface-variant block mb-1">Fin</label>
              <input type="time" v-model="formBreak.end" class="w-full p-2 border border-outline-variant rounded-lg bg-surface text-xs" />
            </div>
          </div>
          <div class="mb-4">
            <label class="text-[11px] font-semibold text-on-surface-variant block mb-1">Descripción (opcional)</label>
            <input type="text" v-model="formBreak.label" placeholder="Ej. Receso" class="w-full p-2 border border-outline-variant rounded-lg bg-surface text-xs" />
          </div>
          <div class="flex justify-end gap-2">
            <button type="button" class="btn btn-outline btn-sm text-xs" @click="closeModal">Cancelar</button>
            <button type="button" class="btn btn-primary btn-sm text-xs font-semibold" @click="submitBreak">Guardar</button>
          </div>
        </template>

      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useScheduleStore } from '@/store'
import { useSchedule } from '@/composables/useSchedule'
import ResetButton from './ResetButton.vue'
import { 
  Sparkles, 
  Zap, 
  SlidersHorizontal, 
  Bot, 
  Copy, 
  Check, 
  ClipboardPaste, 
  Clock, 
  ListPlus, 
  Plus, 
  X, 
  ArrowRight 
} from 'lucide-vue-next'

const store = useScheduleStore()
const { generateBlocksFromRange, addBlock, removeBlock: removeBlockFn, addBreak, removeBreak: removeBreakFn } = useSchedule()
const allDays = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo']

// Estado de selección de flujo: 'ai' | 'preset' | 'manual'
const selectedMethod = ref('ai')

// Control de modales
const activeModal = ref(null)
const pasteText = ref('')
const promptCopied = ref(false)

const formBlock = ref({ start: '08:00', end: '08:50' })
const formBreak = ref({ start: '12:00', end: '13:00', label: '' })

const aiPromptText = 'Analiza la imagen o texto de mi horario y extrae todos los intervalos/bloques de clases. Devuélveme ÚNICAMENTE la lista de bloques de tiempo en líneas separadas utilizando estrictamente este formato (sin explicaciones extra): HH:MM-HH:MM (Ejemplo: 07:00-07:50)'

// Plantilla de horas estándar solicitadas
const presetBlocks = [
  '07:00-07:50',
  '07:50-08:40',
  '08:50-09:40',
  '09:40-10:30',
  '10:40-11:30',
  '11:30-12:20',
  '12:20-13:10',
  '13:10-14:00',
  '14:00-14:50',
  '14:50-15:40',
  '15:50-16:40',
  '16:40-17:30',
  '17:40-18:30',
  '18:30-19:20',
  '19:20-20:10'
]

function loadPresetBlocks() {
  presetBlocks.forEach(interval => {
    const [start, end] = interval.split('-')
    addBlock({ start, end })
  })
}

function openModal(type) {
  activeModal.value = type
}

function closeModal() {
  activeModal.value = null
  pasteText.value = ''
  formBlock.value = { start: '08:00', end: '08:50' }
  formBreak.value = { start: '12:00', end: '13:00', label: '' }
}

function copyAiPrompt() {
  navigator.clipboard.writeText(aiPromptText)
  promptCopied.value = true
  setTimeout(() => {
    promptCopied.value = false
  }, 2000)
}

function generateBlocks() {
  generateBlocksFromRange()
}

function removeBlock(idx) {
  removeBlockFn(idx)
}

function removeBreak(idx) {
  removeBreakFn(idx)
}

function submitBlock() {
  if (formBlock.value.start && formBlock.value.end) {
    addBlock({ start: formBlock.value.start, end: formBlock.value.end })
    closeModal()
  }
}

function submitPaste() {
  if (!pasteText.value.trim()) return
  const lines = pasteText.value.split('\n').map(l => l.trim()).filter(Boolean)
  for (const line of lines) {
    let parts = null
    if (line.includes('-')) parts = line.split('-').map(s => s.trim())
    else if (line.includes('|')) parts = line.split('|').map(s => s.trim())
    if (parts && parts.length === 2) {
      addBlock({ start: parts[0], end: parts[1] })
    }
  }
  closeModal()
}

function submitBreak() {
  if (formBreak.value.start && formBreak.value.end) {
    addBreak({ 
      start: formBreak.value.start, 
      end: formBreak.value.end, 
      label: formBreak.value.label 
    })
    closeModal()
  }
}
</script>