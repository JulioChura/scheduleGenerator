<template>
  <div class="bg-surface-container-lowest rounded-2xl p-4 sm:p-6 border border-outline-variant max-w-6xl mx-auto w-full select-none space-y-5">
    
    <!-- Header principal -->
    <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-outline-variant pb-4">
      <div>
        <h2 class="text-lg sm:text-xl font-bold text-on-surface tracking-tight flex items-center gap-2">
          <CalendarIcon class="w-5 h-5 text-primary shrink-0" />
          4. Horarios generados
        </h2>
        <p class="text-xs text-on-surface-variant mt-0.5" v-if="store.generatedCombinations.length > 0">
          Mostrando <strong class="text-on-surface">{{ paginatedResults.length }}</strong> de <strong class="text-on-surface">{{ totalCombinations }}</strong> combinaciones encontradas.
        </p>
      </div>
      <ResetButton />
    </div>

    <!-- Estado vacío / Sin resultados -->
    <div v-if="store.generatedCombinations.length === 0" class="flex flex-col items-center justify-center p-8 text-center border border-dashed border-outline-variant rounded-2xl bg-surface-container-low/30 my-4 space-y-3">
      <div class="p-3 bg-surface-container-high text-on-surface-variant rounded-full">
        <CalendarX class="w-8 h-8" />
      </div>
      <div>
        <p class="text-sm font-semibold text-on-surface">No hay combinaciones generadas</p>
        <p class="text-xs text-on-surface-variant mt-0.5">Regresa al paso anterior para configurar tus preferencias y generar horarios.</p>
      </div>
      <button 
        type="button" 
        class="btn btn-primary btn-sm text-xs font-semibold gap-1.5 mt-2" 
        @click="store.currentStep = 'generate'"
      >
        <ArrowLeft class="w-3.5 h-3.5" />
        Ir a configuración
      </button>
    </div>

    <!-- VISOR PRINCIPAL DEL HORARIO CON BARRA DE HERRAMIENTAS SUPERIOR -->
    <div v-if="currentCombo && store.generatedCombinations.length > 0" class="space-y-3">
      
      <!-- Panel de Control y Exportación Superior -->
      <div class="p-3 bg-surface-container-low border border-outline-variant/70 rounded-xl space-y-3">
        
        <!-- Fila 1: Indicadores del horario activo + Navegador rápida (#1 de N) -->
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-2.5 border-b border-outline-variant/40">
          
          <div class="flex items-center gap-2 flex-wrap">
            <span class="text-xs font-bold text-on-surface px-2.5 py-1 rounded-lg bg-surface-container-highest border border-outline-variant/40">
              Horario #{{ store.currentResultIndex + 1 }}
            </span>

            <span 
              v-if="store.currentResultIndex === 0" 
              class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 text-xs font-semibold"
            >
              <Sparkles class="w-3.5 h-3.5" />
              Mejor opción
            </span>

            <span class="text-xs font-medium px-2.5 py-1 rounded-lg border" :class="qualityClass(store.currentResultIndex)">
              {{ qualityLabel(store.currentResultIndex) }}
            </span>
          </div>

          <!-- Paginador compacto del visualizador -->
          <div class="flex items-center justify-between sm:justify-end gap-2">
            <button 
              type="button" 
              class="btn btn-ghost btn-xs text-[11px] gap-1 text-primary hover:bg-primary/10" 
              @click="goToBest"
              v-if="store.currentResultIndex !== 0"
            >
              <Star class="w-3 h-3 fill-current" />
              Ir al mejor (#1)
            </button>

            <div class="flex items-center gap-1">
              <button 
                type="button"
                class="p-1 rounded-lg border border-outline-variant/80 hover:bg-surface-container-high text-on-surface-variant disabled:opacity-30 transition-colors" 
                @click="prevResult" 
                :disabled="store.currentResultIndex <= 0"
                title="Anterior horario"
              >
                <ChevronLeft class="w-4 h-4" />
              </button>
              
              <span class="text-xs font-mono font-bold px-1.5 text-on-surface">
                {{ store.currentResultIndex + 1 }} / {{ store.generatedCombinations.length }}
              </span>

              <button 
                type="button"
                class="p-1 rounded-lg border border-outline-variant/80 hover:bg-surface-container-high text-on-surface-variant disabled:opacity-30 transition-colors" 
                @click="nextResult" 
                :disabled="store.currentResultIndex >= store.generatedCombinations.length - 1"
                title="Siguiente horario"
              >
                <ChevronRight class="w-4 h-4" />
              </button>
            </div>
          </div>

        </div>

        <!-- Fila 2: Botones de Exportación e Impresión -->
        <div class="flex flex-wrap items-center justify-between gap-2">
          <span class="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider flex items-center gap-1">
            <Download class="w-3.5 h-3.5 text-primary" />
            Descargar este horario:
          </span>

          <div class="flex items-center gap-1.5 flex-wrap w-full sm:w-auto">
            <button 
              type="button" 
              class="flex-1 sm:flex-none btn btn-outline btn-xs sm:btn-sm text-xs gap-1.5 bg-surface hover:bg-surface-container-high" 
              @click="exportExcel"
            >
              <FileSpreadsheet class="w-3.5 h-3.5 text-emerald-600" /> 
              Excel
            </button>

            <button 
              type="button" 
              class="flex-1 sm:flex-none btn btn-outline btn-xs sm:btn-sm text-xs gap-1.5 bg-surface hover:bg-surface-container-high" 
              @click="exportPDF"
            >
              <FileText class="w-3.5 h-3.5 text-rose-600" /> 
              PDF
            </button>

            <button 
              type="button" 
              class="flex-1 sm:flex-none btn btn-outline btn-xs sm:btn-sm text-xs gap-1.5 bg-surface hover:bg-surface-container-high" 
              @click="exportImage"
            >
              <Image class="w-3.5 h-3.5 text-sky-600" /> 
              Imagen
            </button>

            <!-- BOTÓN DE IMPRIMIR -->
            <button 
              type="button" 
              class="flex-1 sm:flex-none btn btn-outline btn-xs sm:btn-sm text-xs gap-1.5 bg-surface hover:bg-surface-container-high" 
              @click="printSchedule"
            >
              <Printer class="w-3.5 h-3.5 text-slate-600" /> 
              Imprimir
            </button>
          </div>
        </div>

      </div>

      <!-- Contenedor capturable para exportación (Calendario) -->
      <div ref="calendarContainer" class="rounded-xl border border-outline-variant/60 bg-surface p-2 sm:p-4 overflow-x-auto shadow-2xs">
        <div class="print-area">
          <h2 class="hidden print:block text-2xl font-bold text-center mb-4">Horario Generado</h2>
          <Calendar :sessions="flattenSessions(currentCombo)" />
        </div>
      </div>

    </div>

    <!-- SECCIÓN INFERIOR: TARJETAS DE ALTERNATIVAS DISPONIBLES -->
    <div v-if="store.generatedCombinations.length > 0" class="space-y-3 pt-3 border-t border-outline-variant">
      <div class="flex items-center justify-between">
        <h3 class="text-xs font-bold text-on-surface uppercase tracking-wider flex items-center gap-1.5">
          <Grid class="w-3.5 h-3.5 text-primary" />
          Otras Combinaciones
        </h3>
        <button 
          type="button" 
          class="text-xs text-error hover:underline flex items-center gap-1 font-medium" 
          @click="resetResults"
        >
          <RotateCcw class="w-3 h-3" />
          Reiniciar resultados
        </button>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        <div
          v-for="(combo, idx) in paginatedResults"
          :key="idx"
          class="group p-3 rounded-xl border transition-all cursor-pointer flex flex-col justify-between space-y-2 relative"
          :class="[
            (page * pageSize + idx) === store.currentResultIndex
              ? 'border-primary bg-primary/5 ring-1 ring-primary'
              : (page * pageSize + idx) === 0
                ? 'border-emerald-500/40 bg-emerald-500/5 hover:border-emerald-500/70'
                : 'border-outline-variant/70 bg-surface-container-lowest hover:border-outline hover:bg-surface-container-low/40'
          ]"
          @click="viewResult(page * pageSize + idx)"
        >
          <div class="flex justify-between items-center">
            <span class="text-xs font-bold text-on-surface flex items-center gap-1.5">
              Horario #{{ page * pageSize + idx + 1 }}
            </span>
            
            <span 
              v-if="page * pageSize + idx === 0" 
              class="inline-flex items-center gap-1 text-[10px] bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded-full font-bold"
            >
              <Award class="w-3 h-3" /> #1
            </span>
          </div>

          <!-- Métricas reducidas -->
          <div class="grid grid-cols-3 gap-1 py-1 px-2 rounded-lg bg-surface-container-low/60 text-[10px] font-medium text-on-surface-variant text-center border border-outline-variant/30">
            <div>
              <span class="block text-[9px] text-on-surface-variant/70">Días</span>
              <span class="font-bold text-on-surface">{{ computeMetrics(combo).daysUsed }}d</span>
            </div>
            <div class="border-x border-outline-variant/30">
              <span class="block text-[9px] text-on-surface-variant/70">Huecos</span>
              <span class="font-bold text-on-surface">{{ computeMetrics(combo).gaps }}m</span>
            </div>
            <div>
              <span class="block text-[9px] text-on-surface-variant/70">Rango</span>
              <span class="font-bold text-on-surface">{{ computeMetrics(combo).first }}</span>
            </div>
          </div>

          <!-- Asignaturas -->
          <p class="text-[11px] text-on-surface-variant line-clamp-1 leading-tight">
            {{ groupNames(combo) }}
          </p>

          <div class="flex items-center justify-between pt-1 border-t border-outline-variant/30">
            <span class="text-[10px] font-semibold" :class="qualityClass(page * pageSize + idx)">
              {{ qualityLabel(page * pageSize + idx) }}
            </span>

            <button 
              type="button" 
              class="text-xs font-semibold text-primary group-hover:underline flex items-center gap-1"
              @click.stop="viewResult(page * pageSize + idx)"
            >
              Ver
              <Eye class="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      <!-- Paginación secundaria -->
      <div v-if="totalPages > 1" class="flex justify-between items-center pt-2">
        <button 
          type="button"
          class="btn btn-outline btn-xs gap-1 text-xs" 
          :disabled="page === 0" 
          @click="page--"
        >
          <ChevronLeft class="w-3.5 h-3.5" />
          Anterior
        </button>

        <span class="text-xs font-medium text-on-surface-variant">
          Página <strong class="text-on-surface">{{ page + 1 }}</strong> de <strong class="text-on-surface">{{ totalPages }}</strong>
        </span>

        <button 
          type="button"
          class="btn btn-outline btn-xs gap-1 text-xs" 
          :disabled="page >= totalPages - 1" 
          @click="page++"
        >
          Siguiente
          <ChevronRight class="w-3.5 h-3.5" />
        </button>
      </div>
    </div>

    <!-- Navegación global inferior -->
    <div class="flex justify-between items-center pt-3 border-t border-outline-variant">
      <button 
        type="button" 
        class="btn btn-outline btn-sm text-xs gap-1.5 font-medium" 
        @click="store.currentStep = 'generate'"
      >
        <ArrowLeft class="w-3.5 h-3.5" />
        Volver a configuración
      </button>
    </div>

  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useScheduleStore } from '@/store'
import Calendar from './Calendar.vue'
import ResetButton from './ResetButton.vue'
import { useGenerator } from '@/composables/useGenerator'
import { 
  Calendar as CalendarIcon, 
  CalendarX,
  Star, 
  FileSpreadsheet, 
  FileText, 
  Image, 
  Printer,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Grid,
  RotateCcw,
  Award,
  Eye,
  ArrowLeft,
  Download
} from 'lucide-vue-next'
import ExcelJS from 'exceljs'
import { saveAs } from 'file-saver'
import html2canvas from 'html2canvas'
import jsPDF from 'jspdf'

const store = useScheduleStore()
const { computeMetrics } = useGenerator()

const calendarContainer = ref(null)

const page = ref(0)
const pageSize = 6

const totalCombinations = computed(() => store.generatedCombinations.length)
const totalPages = computed(() => Math.ceil(totalCombinations.value / pageSize))

const paginatedResults = computed(() => {
  const start = page.value * pageSize
  const end = start + pageSize
  return store.generatedCombinations.slice(start, end)
})

const currentCombo = computed(() => {
  if (store.currentResultIndex < 0 || store.currentResultIndex >= store.generatedCombinations.length)
    return null
  return store.generatedCombinations[store.currentResultIndex]
})

function flattenSessions(combo) {
  const result = []
  combo.forEach(item => {
    const course = store.courses.find(c => c.id === item.courseId)
    const group = course ? course.groups.find(g => g.id === item.groupId) : null
    item.sessions.forEach(s => {
      result.push({
        ...s,
        courseName: course ? course.name : '?',
        groupName: group ? group.name : '?',
      })
    })
  })
  return result
}

function viewResult(idx) {
  store.currentResultIndex = idx
}

function prevResult() {
  if (store.currentResultIndex > 0) viewResult(store.currentResultIndex - 1)
}

function nextResult() {
  if (store.currentResultIndex < store.generatedCombinations.length - 1)
    viewResult(store.currentResultIndex + 1)
}

function goToBest() {
  viewResult(0)
}

function resetResults() {
  store.generatedCombinations = []
  store.currentResultIndex = -1
  store._scoredData = []
  page.value = 0
}

function groupNames(combo) {
  return combo
    .map(item => {
      const course = store.courses.find(c => c.id === item.courseId)
      const group = course ? course.groups.find(g => g.id === item.groupId) : null
      return `${course ? course.name : '?'}: ${group ? group.name : '?'}`
    })
    .join(' • ')
}

function qualityLabel(idx) {
  const scored = store._scoredData || []
  if (scored.length === 0) return ''
  const score = scored[idx]?.score || 0
  if (score < 50) return 'Excelente'
  if (score < 100) return 'Bueno'
  if (score < 200) return 'Aceptable'
  return 'Regular'
}

function qualityClass(idx) {
  const scored = store._scoredData || []
  if (scored.length === 0) return ''
  const score = scored[idx]?.score || 0
  if (score < 50) return 'text-emerald-600 dark:text-emerald-400 border-emerald-500/30 bg-emerald-500/10'
  if (score < 100) return 'text-sky-600 dark:text-sky-400 border-sky-500/30 bg-sky-500/10'
  if (score < 200) return 'text-amber-600 dark:text-amber-400 border-amber-500/30 bg-amber-500/10'
  return 'text-rose-600 dark:text-rose-400 border-rose-500/30 bg-rose-500/10'
}

// ============================================================
// IMPRESIÓN (window.print)
// ============================================================
function printSchedule() {
  window.print()
}

// ============================================================
// EXPORTACIONES (PDF, Imagen, Excel)
// ============================================================

function parseTime(str) {
  const [h, m] = str.split(':').map(Number)
  return h * 60 + m
}

function areTimesOverlap(a1, a2, b1, b2) {
  return a1 < b2 && b1 < a2
}

/**
 * Exportar a Excel usando ExcelJS
 */
async function exportExcel() {
  if (!currentCombo.value) return

  const workbook = new ExcelJS.Workbook()
  workbook.creator = 'Generador de Horarios'
  const worksheet = workbook.addWorksheet('Horario', {
    pageSetup: { orientation: 'landscape', margins: { left: 0.7, right: 0.7, top: 0.7, bottom: 0.7 } }
  })

  const titleRow = worksheet.getRow(1)
  titleRow.height = 40
  worksheet.mergeCells(`A1:${String.fromCharCode(64 + store.days.length + 1)}1`)
  const titleCell = worksheet.getCell('A1')
  titleCell.value = 'HORARIO GENERADO'
  titleCell.font = { name: 'Arial', size: 18, bold: true, color: { argb: 'FFFFFFFF' } }
  titleCell.alignment = { horizontal: 'center', vertical: 'middle' }
  titleCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1E3A8A' } }

  const headerRow = worksheet.getRow(2)
  headerRow.values = ['Hora', ...store.days]
  headerRow.font = { name: 'Arial', size: 11, bold: true, color: { argb: 'FFFFFFFF' } }
  headerRow.alignment = { horizontal: 'center', vertical: 'middle' }
  headerRow.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF4B41E1' } }
  headerRow.height = 28

  const sessions = currentCombo.value ? flattenSessions(currentCombo.value) : []
  let rowIndex = 3
  store.blocks.forEach(block => {
    const row = worksheet.getRow(rowIndex)
    row.height = 35
    row.getCell(1).value = block.start + '–' + block.end
    row.getCell(1).font = { name: 'Arial', size: 10, bold: true, color: { argb: 'FF333333' } }
    row.getCell(1).alignment = { horizontal: 'center', vertical: 'middle' }
    row.getCell(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF0F4F8' } }

    store.days.forEach((day, colIdx) => {
      const cell = row.getCell(colIdx + 2)
      const cellSessions = sessions.filter(s => s.day === day &&
        areTimesOverlap(parseTime(s.start), parseTime(s.end), parseTime(block.start), parseTime(block.end)))
      if (cellSessions.length) {
        cell.value = cellSessions.map(s => `${s.courseName} (${s.groupName})`).join('\n')
        cell.font = { name: 'Arial', size: 9, bold: true, color: { argb: 'FF1E3A8A' } }
        cell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true }
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE8F0FE' } }
      } else {
        cell.value = ''
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFFFFF' } }
      }
    })
    rowIndex++
  })

  worksheet.getColumn(1).width = 18
  for (let i = 0; i < store.days.length; i++) {
    worksheet.getColumn(i + 2).width = 30
  }

  const buffer = await workbook.xlsx.writeBuffer()
  const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
  saveAs(blob, 'horario.xlsx')
}

/**
 * Exportar a PDF (con clonación segura para evitar error oklab)
 */
async function exportPDF() {
  if (!calendarContainer.value) return

  // 1. Clonar el contenedor
  const clone = calendarContainer.value.cloneNode(true)

  // 2. Limpiar clases problemáticas (las que contienen '/')
  clone.classList.remove('shadow-2xs', 'border-outline-variant/60')
  clone.style.border = '1px solid #e2e8f0'
  clone.style.backgroundColor = '#ffffff'
  clone.style.boxShadow = 'none'

  // 3. Eliminar clases con '/' en todos los elementos hijos
  clone.querySelectorAll('*').forEach(el => {
    const classes = Array.from(el.classList)
    classes.forEach(cls => {
      if (cls.includes('/')) {
        el.classList.remove(cls)
      }
    })
  })

  // 4. Insertar en un contenedor oculto en el DOM
  const wrapper = document.createElement('div')
  wrapper.style.position = 'absolute'
  wrapper.style.left = '-9999px'
  wrapper.style.top = '-9999px'
  wrapper.style.width = '100%'
  wrapper.style.background = '#ffffff'
  wrapper.appendChild(clone)
  document.body.appendChild(wrapper)

  // 5. Renderizar con html2canvas
  const canvas = await html2canvas(clone, {
    scale: 3,
    useCORS: true,
    backgroundColor: '#ffffff',
    logging: false,
  })

  // 6. Limpiar
  document.body.removeChild(wrapper)

  // 7. Generar PDF
  const imgData = canvas.toDataURL('image/png', 1.0)
  const pdf = new jsPDF('landscape', 'mm', 'a4')
  const pdfWidth = pdf.internal.pageSize.getWidth()
  const pdfHeight = (canvas.height * pdfWidth) / canvas.width
  pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight, undefined, 'FAST')
  pdf.save('horario.pdf')
}

/**
 * Exportar a Imagen (con clonación segura)
 */
async function exportImage() {
  if (!calendarContainer.value) return

  // Misma lógica que exportPDF pero sin generar PDF
  const clone = calendarContainer.value.cloneNode(true)
  clone.classList.remove('shadow-2xs', 'border-outline-variant/60')
  clone.style.border = '1px solid #e2e8f0'
  clone.style.backgroundColor = '#ffffff'
  clone.style.boxShadow = 'none'

  clone.querySelectorAll('*').forEach(el => {
    const classes = Array.from(el.classList)
    classes.forEach(cls => {
      if (cls.includes('/')) {
        el.classList.remove(cls)
      }
    })
  })

  const wrapper = document.createElement('div')
  wrapper.style.position = 'absolute'
  wrapper.style.left = '-9999px'
  wrapper.style.top = '-9999px'
  wrapper.style.width = '100%'
  wrapper.style.background = '#ffffff'
  wrapper.appendChild(clone)
  document.body.appendChild(wrapper)

  const canvas = await html2canvas(clone, {
    scale: 3,
    useCORS: true,
    backgroundColor: '#ffffff',
    logging: false,
  })
  document.body.removeChild(wrapper)

  const link = document.createElement('a')
  link.download = 'horario.png'
  link.href = canvas.toDataURL('image/png', 1.0)
  link.click()
}
</script>

<style scoped>
/* Estilos adicionales para impresión */
@media print {
  .btn, .no-print {
    display: none !important;
  }
  .print-area {
    display: block !important;
  }
}
</style>