<template>
  <div class="bg-surface-container-lowest rounded-2xl p-3 sm:p-6 shadow-sm border border-outline-variant max-w-6xl mx-auto w-full select-none">
    
    <!-- Header -->
    <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-4 border-b border-outline-variant pb-3">
      <div>
        <h2 class="text-base sm:text-xl font-bold text-on-surface tracking-tight">2. Carga de cursos y horarios</h2>
        <p class="text-xs text-on-surface-variant mt-0.5">Arrastra celdas en la grilla para asignar bloques horarios o importa vía IA.</p>
      </div>
      <ResetButton />
    </div>

    <!-- Barra de acciones superiores -->
    <div class="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-2 mb-4">
      <div class="inline-flex p-1 bg-surface-container-low rounded-xl border border-outline-variant/60 shrink-0">
        <button
          type="button"
          class="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all"
          :class="[
            tab === 'visual'
              ? 'bg-surface-container-lowest text-primary shadow-2xs border border-outline-variant/40'
              : 'text-on-surface-variant hover:text-on-surface'
          ]"
          @click="tab = 'visual'"
        >
          <MousePointerClick class="w-3.5 h-3.5" />
          Selección en Malla
        </button>
        <button
          type="button"
          class="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all"
          :class="[
            tab === 'text'
              ? 'bg-surface-container-lowest text-primary shadow-2xs border border-outline-variant/40'
              : 'text-on-surface-variant hover:text-on-surface'
          ]"
          @click="openImportModal"
        >
          <Sparkles class="w-3.5 h-3.5" />
          Pegar datos / IA
        </button>
      </div>

      <button 
        type="button" 
        class="btn btn-primary btn-sm font-semibold text-xs gap-1.5 w-full sm:w-auto shadow-xs" 
        @click="openAddCourseModal"
      >
        <Plus class="w-4 h-4" />
        Nuevo curso
      </button>
    </div>

    <!-- LAYOUT PRINCIPAL: SIDEBAR DE CURSOS + MALLA -->
    <div v-if="tab === 'visual'" class="grid grid-cols-1 lg:grid-cols-4 gap-4 items-start">
      
      <!-- SIDEBAR LATERAL CON CURSOS Y SUS HORARIOS DETALLADOS -->
      <div class="lg:col-span-1 order-2 lg:order-1 bg-surface-container-low border border-outline-variant rounded-xl p-3 flex flex-col justify-between space-y-3">
        <div>
          <div class="flex items-center justify-between pb-2 border-b border-outline-variant/60">
            <span class="text-xs font-bold text-on-surface flex items-center gap-1.5">
              <BookOpen class="w-3.5 h-3.5 text-primary" />
              Asignaturas ({{ store.courses.length }})
            </span>
          </div>

          <p class="text-[11px] text-on-surface-variant my-2 leading-tight">
            Haz clic y arrastra celdas en el calendario para asignar horario.
          </p>

          <!-- LISTA DE CURSOS CON DETALLE DE HORARIOS -->
          <div class="max-h-[420px] overflow-y-auto space-y-2 pr-1">
            <div 
              v-for="course in store.courses" 
              :key="course.id"
              class="p-2.5 rounded-lg border border-outline-variant bg-surface-container-lowest shadow-2xs space-y-2"
            >
              <div class="flex items-center justify-between">
                <span class="text-xs font-bold text-on-surface truncate max-w-[140px]">{{ course.name }}</span>
                <button 
                  type="button" 
                  class="text-on-surface-variant hover:text-error p-0.5 rounded transition-colors"
                  @click="store.deleteCourse(course.id)"
                  title="Eliminar curso"
                >
                  <Trash2 class="w-3.5 h-3.5" />
                </button>
              </div>

              <!-- GRUPOS Y SUS SESIONES -->
              <div v-for="group in course.groups" :key="group.id" class="mt-1.5">
                <div class="flex items-center justify-between">
                  <span class="text-[10px] font-semibold text-on-surface-variant">Grupo {{ group.name }}</span>
                  <button 
                    type="button" 
                    class="text-on-surface-variant hover:text-error p-0.5 rounded transition-colors"
                    @click="store.deleteGroup(course.id, group.id)"
                    title="Eliminar grupo"
                  >
                    <X class="w-3 h-3" />
                  </button>
                </div>

                <!-- Lista de sesiones de este grupo -->
                <div v-if="group.sessions && group.sessions.length" class="mt-1 space-y-0.5">
                  <div 
                    v-for="session in group.sessions" 
                    :key="session.id"
                    class="flex items-center justify-between text-[10px] bg-surface-container-low px-1.5 py-0.5 rounded"
                  >
                    <span class="text-on-surface-variant">
                      {{ session.day }} {{ session.start }}–{{ session.end }}
                    </span>
                    <button 
                      type="button" 
                      class="text-error/70 hover:text-error transition-colors"
                      @click="deleteSessionHandler(course.id, group.id, session.id)"
                      title="Eliminar horario"
                    >
                      <X class="w-3 h-3" />
                    </button>
                  </div>
                </div>
                <div v-else class="text-[10px] text-on-surface-variant/50 italic mt-0.5">
                  Sin horarios
                </div>
              </div>

              <!-- Añadir grupo rápido -->
              <div class="mt-2 flex items-center gap-1">
                <input 
                  type="text" 
                  placeholder="+ Grupo"
                  class="flex-1 px-1.5 py-0.5 text-[10px] border border-outline-variant rounded bg-surface focus:outline-none focus:border-primary"
                  @keydown.enter.prevent="inlineAddGroup(course.id, $event)"
                  @blur="inlineAddGroup(course.id, $event)"
                />
              </div>
            </div>

            <div v-if="!store.courses.length" class="text-center py-6 text-xs text-on-surface-variant border border-dashed border-outline-variant rounded-lg">
              No hay cursos. Añade uno con el botón superior.
            </div>
          </div>
        </div>
      </div>

      <!-- CALENDARIO INTERACTIVO PARA SELECCIONAR / ARRASTRAR CELDAS -->
      <div class="lg:col-span-3 order-1 lg:order-2 overflow-x-auto rounded-xl border border-outline-variant/60 bg-surface p-2 shadow-2xs">
        
        <div 
          class="min-w-[600px] grid grid-cols-6 gap-1 text-center text-xs select-none"
          @mouseup="endDragSelection"
          @mouseleave="endDragSelection"
        >
          <!-- Encabezados de días -->
          <div class="font-bold p-1 bg-surface-container-low rounded text-[11px]">Hora</div>
          <div v-for="day in days" :key="day" class="font-bold p-1 bg-surface-container-low rounded text-[11px]">{{ day }}</div>

          <!-- Filas de horas -->
          <template v-for="(time, tIndex) in timeSlots" :key="tIndex">
            <div class="p-1 font-mono text-[10px] text-on-surface-variant flex items-center justify-center bg-surface-container-lowest border-r border-outline-variant/40">
              {{ time }}
            </div>

            <div 
              v-for="day in days" 
              :key="day + '-' + time"
              class="h-9 border border-outline-variant/30 rounded cursor-pointer transition-colors relative flex items-center justify-center"
              :class="{
                'bg-primary/20 border-primary/50': isCellSelected(day, time),
                'bg-surface hover:bg-surface-container-high': !isCellSelected(day, time)
              }"
              @mousedown="startDragSelection(day, time)"
              @mouseenter="updateDragSelection(day, time)"
            >
              <!-- Muestra bloque guardado si existe -->
              <span v-if="getScheduleAt(day, time)" class="text-[9px] font-bold text-primary truncate px-0.5">
                {{ getScheduleAt(day, time) }}
              </span>
            </div>
          </template>
        </div>

      </div>

    </div>

    <!-- Navegación -->
    <div class="flex justify-between items-center mt-6 pt-4 border-t border-outline-variant">
      <button type="button" class="btn btn-outline btn-sm text-xs gap-1.5 font-medium" @click="store.currentStep = 'config'">
        <ArrowLeft class="w-3.5 h-3.5" />
        Volver
      </button>
      <button type="button" class="btn btn-success btn-sm sm:btn-md font-bold text-xs sm:text-sm gap-1.5" @click="store.currentStep = 'review'">
        Revisar datos
        <ArrowRight class="w-3.5 h-3.5" />
      </button>
    </div>

    <!-- MODAL 1: Asignación al soltar el Arrastre (Drag & Drop) -->
    <div v-if="assignModalVisible" class="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/50 backdrop-blur-xs">
      <div class="bg-surface-container-lowest rounded-xl border border-outline-variant p-4 w-full max-w-xs shadow-xl">
        <div class="flex items-center justify-between pb-2 border-b border-outline-variant mb-3">
          <h3 class="text-xs font-bold text-on-surface flex items-center gap-1.5">
            <CalendarPlus class="w-4 h-4 text-primary" />
            Asignar Horario Seleccionado
          </h3>
          <button type="button" @click="assignModalVisible = false" class="text-on-surface-variant hover:text-on-surface">
            <X class="w-4 h-4" />
          </button>
        </div>

        <div class="mb-3 p-2 rounded-lg bg-surface-container-low text-[11px] text-on-surface-variant font-mono">
          {{ selectedRangeText }}
        </div>

        <div class="space-y-3 mb-4">
          <div>
            <label class="text-[11px] font-semibold text-on-surface-variant block mb-1">Selecciona el curso</label>
            <select v-model="selectedAssignment.courseId" class="w-full p-2 border border-outline-variant rounded-lg bg-surface text-xs focus:outline-none focus:border-primary">
              <option disabled value="">-- Seleccionar curso --</option>
              <option v-for="course in store.courses" :key="course.id" :value="course.id">
                {{ course.name }}
              </option>
            </select>
          </div>

          <div v-if="selectedAssignment.courseId">
            <label class="text-[11px] font-semibold text-on-surface-variant block mb-1">Grupo / Sección</label>
            <select v-model="selectedAssignment.groupId" class="w-full p-2 border border-outline-variant rounded-lg bg-surface text-xs focus:outline-none focus:border-primary">
              <option v-for="grp in activeCourseGroups" :key="grp.id" :value="grp.id">
                Grupo {{ grp.name }}
              </option>
            </select>
          </div>
        </div>

        <div class="flex justify-end gap-2">
          <button type="button" class="btn btn-outline btn-sm text-xs" @click="assignModalVisible = false">Cancelar</button>
          <button 
            type="button" 
            class="btn btn-primary btn-sm text-xs font-semibold" 
            :disabled="!selectedAssignment.courseId || !selectedAssignment.groupId"
            @click="submitAssignment"
          >
            Guardar en Horario
          </button>
        </div>
      </div>
    </div>

    <!-- MODAL 2: Crear Curso Manualmente con CHIPS -->
    <div v-if="addCourseModalVisible" class="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/50 backdrop-blur-xs">
      <div class="bg-surface-container-lowest rounded-xl border border-outline-variant p-4 w-full max-w-sm shadow-xl">
        <div class="flex items-center justify-between pb-3 border-b border-outline-variant mb-3">
          <h3 class="text-sm font-bold text-on-surface flex items-center gap-1.5">
            <BookPlus class="w-4 h-4 text-primary" />
            Nuevo Curso
          </h3>
          <button type="button" @click="addCourseModalVisible = false" class="text-on-surface-variant hover:text-on-surface">
            <X class="w-4 h-4" />
          </button>
        </div>

        <div class="space-y-3 mb-4">
          <div>
            <label class="text-[11px] font-semibold text-on-surface-variant block mb-1">Nombre del curso</label>
            <input 
              type="text" 
              v-model="newCourse.name" 
              placeholder="Ej. Cálculo Multivariable" 
              class="w-full p-2 border border-outline-variant rounded-lg bg-surface text-xs focus:outline-none focus:border-primary"
            />
          </div>

          <div>
            <label class="text-[11px] font-semibold text-on-surface-variant block mb-1">
              Grupos (Escribe comas o Enter para separar)
            </label>
            
            <div class="min-h-[40px] p-1.5 border border-outline-variant rounded-lg bg-surface flex flex-wrap items-center gap-1.5 focus-within:border-primary">
              <span 
                v-for="(chip, idx) in newCourse.groupsChips" 
                :key="idx" 
                class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-primary/10 text-primary text-xs font-semibold border border-primary/20"
              >
                {{ chip }}
                <button type="button" @click="removeChip(idx)" class="hover:text-error">
                  <X class="w-3 h-3" />
                </button>
              </span>

              <input 
                type="text" 
                v-model="newCourse.groupInput"
                placeholder="Ej. A, B, C" 
                class="flex-1 min-w-[80px] bg-transparent text-xs focus:outline-none"
                @input="handleGroupInput"
                @keydown.enter.prevent="addCurrentChip"
              />
            </div>
          </div>
        </div>

        <div class="flex justify-end gap-2">
          <button type="button" class="btn btn-outline btn-sm text-xs" @click="addCourseModalVisible = false">Cancelar</button>
          <button type="button" class="btn btn-primary btn-sm text-xs font-semibold" @click="submitAddCourse">Guardar Curso</button>
        </div>
      </div>
    </div>

    <!-- MODAL 3: Importación de datos / IA -->
    <div v-if="importModalVisible" class="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/50 backdrop-blur-xs">
      <div class="bg-surface-container-lowest rounded-xl border border-outline-variant p-4 w-full max-w-sm shadow-xl max-h-[90vh] overflow-y-auto">
        <div class="flex items-center justify-between mb-3">
          <h3 class="text-sm font-bold text-on-surface flex items-center gap-1.5">
            <ClipboardPaste class="w-4 h-4 text-primary" />
            Pegar datos estructurados
          </h3>
          <button type="button" @click="importModalVisible = false" class="text-on-surface-variant hover:text-on-surface">
            <X class="w-4 h-4" />
          </button>
        </div>

        <div class="mb-3">
          <p class="text-xs text-on-surface-variant">
            Pega el texto con el formato indicado. Puedes usar una IA externa para convertir tu foto/PDF.
          </p>
          <button 
            class="btn btn-xs btn-outline text-primary border-primary/30 hover:bg-primary/10 mt-1.5 gap-1" 
            @click="copyPromptToClipboard"
          >
            <Copy class="w-3 h-3" />
            {{ promptCopied ? '¡Copiado!' : 'Copiar instrucciones para IA' }}
          </button>
        </div>

        <textarea
          v-model="importText"
          rows="8"
          class="w-full p-2 border border-outline-variant rounded-lg bg-surface font-mono text-xs focus:outline-none focus:border-primary resize-none"
          placeholder="CURSO: Cálculo en una Variable&#10;GRUPO: A&#10;HORARIO: Lunes | 07:00 | 10:00&#10;..."
        ></textarea>

        <div class="flex gap-2 mt-3">
          <button class="btn btn-primary btn-sm text-xs font-semibold" @click="handleImport">Importar</button>
          <button class="btn btn-outline btn-sm text-xs" @click="importText = ''" :disabled="!importText">Limpiar</button>
        </div>

        <div v-if="importMessage" class="mt-2 text-xs p-2 rounded-lg border" v-html="importMessage"></div>
      </div>
    </div>

    <!-- TOAST en esquina superior derecha -->
    <div 
      v-if="toastVisible" 
      class="fixed top-4 right-4 z-50 bg-primary text-on-primary px-4 py-2 rounded-xl shadow-lg text-sm font-medium flex items-center gap-2 transition-all duration-300"
      :class="toastVisible ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-4'"
    >
      <CheckCircle class="w-4 h-4" />
      {{ toastMessage }}
    </div>

  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useScheduleStore } from '@/store'
import { useSchedule } from '@/composables/useSchedule'
import ResetButton from './ResetButton.vue'
import { 
  MousePointerClick, 
  Sparkles, 
  Plus, 
  ArrowLeft, 
  ArrowRight, 
  BookOpen, 
  CalendarPlus, 
  X, 
  Trash2, 
  BookPlus,
  CheckCircle,
  ClipboardPaste,
  Copy
} from 'lucide-vue-next'

const store = useScheduleStore()
const { importFromText } = useSchedule()

const tab = ref('visual')
const days = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes']
const timeSlots = ['07:00', '08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00']

// --- TOAST ---
const toastVisible = ref(false)
const toastMessage = ref('')
let toastTimeout = null

function showToast(message) {
  toastMessage.value = message
  toastVisible.value = true
  clearTimeout(toastTimeout)
  toastTimeout = setTimeout(() => {
    toastVisible.value = false
  }, 3000)
}

// --- LÓGICA DRAG & DROP ---
const isDragging = ref(false)
const dragStart = ref(null)
const selectedCells = ref([])

function startDragSelection(day, time) {
  isDragging.value = true
  const timeIndex = timeSlots.indexOf(time)
  dragStart.value = { day, timeIndex }
  selectedCells.value = [{ day, time }]
}

function updateDragSelection(day, time) {
  if (!isDragging.value || !dragStart.value) return
  if (dragStart.value.day !== day) return

  const currentIndex = timeSlots.indexOf(time)
  const startIdx = Math.min(dragStart.value.timeIndex, currentIndex)
  const endIdx = Math.max(dragStart.value.timeIndex, currentIndex)

  selectedCells.value = timeSlots.slice(startIdx, endIdx + 1).map(t => ({ day, time: t }))
}

function endDragSelection() {
  if (!isDragging.value) return
  isDragging.value = false

  if (selectedCells.value.length > 0) {
    const day = selectedCells.value[0].day
    const startTime = selectedCells.value[0].time
    const endTime = timeSlots[timeSlots.indexOf(selectedCells.value[selectedCells.value.length - 1].time) + 1] || '17:00'

    selectedRangeText.value = `${day} | ${startTime} - ${endTime}`
    
    const defaultCourse = store.courses[0]
    const defaultGroup = defaultCourse?.groups[0]
    
    selectedAssignment.value = { 
      courseId: defaultCourse?.id || '', 
      groupId: defaultGroup?.id || '' 
    }
    assignModalVisible.value = true
  }
}

function isCellSelected(day, time) {
  return selectedCells.value.some(c => c.day === day && c.time === time)
}

function getScheduleAt(day, time) {
  for (const course of store.courses) {
    for (const group of course.groups) {
      for (const session of group.sessions) {
        if (session.day === day && session.start <= time && session.end > time) {
          return `${course.name} (${group.name})`
        }
      }
    }
  }
  return null
}

// --- LÓGICA DE ASIGNACIÓN AL HORARIO ---
const assignModalVisible = ref(false)
const selectedRangeText = ref('')
const selectedAssignment = ref({ courseId: '', groupId: '' })

const activeCourseGroups = computed(() => {
  const course = store.courses.find(c => c.id === selectedAssignment.value.courseId)
  return course ? course.groups : []
})

watch(() => selectedAssignment.value.courseId, (newCourseId) => {
  const course = store.courses.find(c => c.id === newCourseId)
  if (course && course.groups.length > 0) {
    selectedAssignment.value.groupId = course.groups[0].id
  } else {
    selectedAssignment.value.groupId = ''
  }
})

function submitAssignment() {
  if (!selectedAssignment.value.courseId || !selectedAssignment.value.groupId || selectedCells.value.length === 0) return
  
  const day = selectedCells.value[0].day
  const startTime = selectedCells.value[0].time
  const endTime = timeSlots[timeSlots.indexOf(selectedCells.value[selectedCells.value.length - 1].time) + 1] || '17:00'

  store.addSession(selectedAssignment.value.courseId, selectedAssignment.value.groupId, {
    day,
    start: startTime,
    end: endTime
  })

  selectedCells.value = []
  assignModalVisible.value = false
  showToast('Horario asignado correctamente')
}

// --- ELIMINAR SESIÓN INDIVIDUAL ---
function deleteSessionHandler(courseId, groupId, sessionId) {
  store.deleteSession(courseId, groupId, sessionId)
  showToast('Horario eliminado')
}

// --- LÓGICA DE CREACIÓN DE CURSO Y CHIPS ---
const addCourseModalVisible = ref(false)
const newCourse = ref({
  name: '',
  groupInput: '',
  groupsChips: ['A']
})

function openAddCourseModal() {
  newCourse.value = { name: '', groupInput: '', groupsChips: ['A'] }
  addCourseModalVisible.value = true
}

function handleGroupInput() {
  if (newCourse.value.groupInput.includes(',')) {
    const parts = newCourse.value.groupInput.split(',')
    parts.forEach((p, idx) => {
      const trimmed = p.trim()
      if (trimmed && !newCourse.value.groupsChips.includes(trimmed)) {
        newCourse.value.groupsChips.push(trimmed)
      }
      if (idx === parts.length - 1) {
        newCourse.value.groupInput = p.trim()
      }
    })
    newCourse.value.groupInput = ''
  }
}

function addCurrentChip() {
  const trimmed = newCourse.value.groupInput.trim()
  if (trimmed && !newCourse.value.groupsChips.includes(trimmed)) {
    newCourse.value.groupsChips.push(trimmed)
    newCourse.value.groupInput = ''
  }
}

function removeChip(index) {
  newCourse.value.groupsChips.splice(index, 1)
}

function submitAddCourse() {
  addCurrentChip()
  if (!newCourse.value.name.trim()) return

  const courseId = store.addCourse({ name: newCourse.value.name.trim() })
  const groupNames = newCourse.value.groupsChips.length ? newCourse.value.groupsChips : ['A']

  groupNames.forEach(groupName => {
    store.addGroup(courseId, { name: groupName })
  })

  addCourseModalVisible.value = false
  showToast('Curso creado exitosamente')
}

function inlineAddGroup(courseId, event) {
  const val = event.target.value.trim()
  if (!val) return
  store.addGroup(courseId, { name: val })
  event.target.value = ''
  showToast('Grupo añadido')
}

// --- IMPORTACIÓN / PEGAR DATOS ---
const importModalVisible = ref(false)
const importText = ref('')
const importMessage = ref('')
const promptCopied = ref(false)

// El prompt que se copia al portapapeles (instrucciones para la IA)
const IA_PROMPT = `Por favor, convierte la siguiente imagen o texto de horario académico al siguiente formato estructurado, sin inventar información y manteniendo exactamente los nombres de cursos, grupos, días y horas. El formato debe ser:

CURSO: [nombre exacto del curso]
GRUPO: [identificador del grupo, ej. A, B, 1, 2, Mañana, Tarde]
HORARIO: [Día de la semana] | [hora inicio HH:MM] | [hora fin HH:MM]

- Cada curso puede tener uno o más grupos.
- Cada grupo puede tener uno o más horarios.
- Los días de la semana deben coincidir con: Lunes, Martes, Miércoles, Jueves, Viernes, Sábado, Domingo.
- Las horas en formato de 24h (ej. 07:00, 14:30).

Ejemplo de salida esperada:
CURSO: Cálculo en una Variable
GRUPO: A
HORARIO: Lunes | 07:00 | 10:00
HORARIO: Viernes | 08:00 | 10:00

CURSO: Estructuras Discretas II
GRUPO: A
HORARIO: Lunes | 10:40 | 12:20
HORARIO: Miércoles | 10:40 | 12:20

Devuelve únicamente el texto con el formato solicitado, sin explicaciones adicionales.`

function openImportModal() {
  importModalVisible.value = true
  importText.value = ''
  importMessage.value = ''
}

function copyPromptToClipboard() {
  navigator.clipboard.writeText(IA_PROMPT)
  promptCopied.value = true
  setTimeout(() => {
    promptCopied.value = false
  }, 2000)
}

function handleImport() {
  if (!importText.value.trim()) {
    importMessage.value = `<span class="text-red-500">⚠️ El texto está vacío.</span>`
    return
  }

  const result = importFromText(importText.value)

  if (result.success) {
    importMessage.value = `<span class="text-green-600 font-semibold">✅ Importación exitosa. Se añadieron ${result.added} cursos.</span>`
    // Cerrar modal después de 2 segundos para que el usuario vea el mensaje
    setTimeout(() => {
      importModalVisible.value = false
    }, 1500)
    showToast('Datos importados correctamente')
  } else {
    importMessage.value = `<span class="text-red-500 font-semibold">❌ Errores:</span><ul class="list-disc pl-4 mt-1 text-red-400">${result.errors.map(e => `<li>${e}</li>`).join('')}</ul>`
  }
}
</script>