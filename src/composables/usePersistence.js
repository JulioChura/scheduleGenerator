import { useScheduleStore } from '@/store'
import { uid } from '@/utils/helpers'

export function usePersistence() {
  const store = useScheduleStore()

  function saveState() {
    try {
      const data = {
        days: store.days,
        startTime: store.startTime,
        endTime: store.endTime,
        blocks: store.blocks,
        breaks: store.breaks,
        courses: store.courses,
        selectedCourseIds: store.selectedCourseIds,
      }
      localStorage.setItem('scheduleAppState', JSON.stringify(data))
    } catch (e) {}
  }

  function loadState() {
    try {
      const raw = localStorage.getItem('scheduleAppState')
      if (!raw) return false
      const data = JSON.parse(raw)
      store.days = data.days || ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes']
      store.startTime = data.startTime || '07:00'
      store.endTime = data.endTime || '20:10'
      store.blocks = data.blocks || []
      store.breaks = data.breaks || []
      store.courses = data.courses || []
      store.selectedCourseIds = data.selectedCourseIds || []
      // Reconstruir ids
      store.courses.forEach(c => {
        if (!c.id) c.id = uid()
        c.groups.forEach(g => {
          if (!g.id) g.id = uid()
          g.sessions.forEach(s => { if (!s.id) s.id = uid() })
        })
      })
      return true
    } catch (e) { return false }
  }

  return { saveState, loadState }
}