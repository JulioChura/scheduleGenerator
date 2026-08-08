<template>
  <div v-if="store.days.length && store.blocks.length" class="overflow-x-auto">
    <table class="calendar-table w-full min-w-[700px]">
      <thead>
        <tr>
          <th class="time-label">Hora</th>
          <th v-for="d in store.days" :key="d" class="min-w-[80px]">{{ d }}</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(block, rowIdx) in store.blocks" :key="rowIdx">
          <td class="time-label">{{ block.start }}–{{ block.end }}</td>
          <td
            v-for="(day, colIdx) in store.days"
            :key="colIdx"
            class="relative"
            style="height:50px;"
          >
            <div
              v-for="session in getSessionsForCell(day, block)"
              :key="session.id"
              class="session-block"
              :class="{ conflict: isConflict(session) }"
              :style="getStyle(session, block)"
            >
              <span class="session-title">{{ session.courseName }} ({{ session.groupName }})</span>
              <span class="session-time">{{ session.start }}–{{ session.end }}</span>
            </div>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
  <div v-else class="text-sm text-muted p-4">
    Configura los días y bloques en la etapa de Configuración.
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useScheduleStore } from '@/store'
import { parseTime, areTimesOverlap } from '@/utils/helpers'

const store = useScheduleStore()

const props = defineProps({
  sessions: {
    type: Array,
    default: null,
  },
})

const allSessions = computed(() => {
  if (props.sessions) {
    return props.sessions
  }
  const result = []
  store.courses.forEach(c => {
    c.groups.forEach(g => {
      g.sessions.forEach(s => {
        result.push({
          ...s,
          courseName: c.name,
          groupName: g.name,
          courseId: c.id,
          groupId: g.id,
        })
      })
    })
  })
  return result
})

function getSessionsForCell(day, block) {
  const startMin = parseTime(block.start)
  const endMin = parseTime(block.end)
  return allSessions.value.filter(s => {
    if (s.day !== day) return false
    const sStart = parseTime(s.start)
    const sEnd = parseTime(s.end)
    return areTimesOverlap(sStart, sEnd, startMin, endMin)
  })
}

function getStyle(session, block) {
  const startMin = parseTime(block.start)
  const endMin = parseTime(block.end)
  const sStart = parseTime(session.start)
  const sEnd = parseTime(session.end)
  const total = endMin - startMin
  const offset = ((sStart - startMin) / total) * 100
  const height = ((sEnd - sStart) / total) * 100
  return {
    top: offset + '%',
    height: Math.max(height, 10) + '%',
  }
}

function isConflict(session) {
  const sStart = parseTime(session.start)
  const sEnd = parseTime(session.end)
  for (const other of allSessions.value) {
    if (other.id === session.id) continue
    if (other.day === session.day) {
      const oStart = parseTime(other.start)
      const oEnd = parseTime(other.end)
      if (areTimesOverlap(sStart, sEnd, oStart, oEnd)) {
        return true
      }
    }
  }
  return false
}
</script>

<style scoped>
/* Ajustes para que el scroll sea suave y la tabla no se rompa */
.calendar-table {
  border-collapse: separate;
  border-spacing: 0;
  font-size: 0.8rem;
}

.calendar-table th,
.calendar-table td {
  padding: 0.4rem 0.2rem;
  text-align: center;
  vertical-align: middle;
}

/* En pantallas muy pequeñas, reducimos un poco el tamaño de la fuente */
@media (max-width: 480px) {
  .calendar-table {
    font-size: 0.65rem;
  }
  .calendar-table th,
  .calendar-table td {
    padding: 0.2rem 0.1rem;
  }
  .session-block {
    font-size: 0.55rem;
    padding: 0.1rem 0.2rem;
  }
}
</style>