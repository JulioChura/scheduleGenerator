import { useScheduleStore } from '@/store'
import { uid, parseTime, formatTime, areTimesOverlap, deepClone } from '@/utils/helpers'

export function useSchedule() {
  const store = useScheduleStore()

  // --- Configuración ---
  function generateBlocksFromRange() {
    const s = parseTime(store.startTime)
    const e = parseTime(store.endTime)
    if (s >= e) { alert('La hora final debe ser mayor que la inicial'); return }
    const duration = 50
    const gap = 10
    const blocks = []
    let current = s
    while (current + duration <= e) {
      blocks.push({ start: formatTime(current), end: formatTime(current + duration) })
      current = current + duration + gap
    }
    store.blocks = blocks
  }

  function addBlock(block) {
    const si = parseTime(block.start)
    const ei = parseTime(block.end)
    for (const b of store.blocks) {
      if (areTimesOverlap(si, ei, parseTime(b.start), parseTime(b.end))) {
        alert(`Se solapa con ${b.start}–${b.end}`)
        return false
      }
    }
    store.blocks.push({ start: block.start, end: block.end })
    store.blocks.sort((a, b) => parseTime(a.start) - parseTime(b.start))
    return true
  }

  function removeBlock(index) {
    store.blocks.splice(index, 1)
  }

  function addBreak(breakObj) {
    // validar solapamiento
    const si = parseTime(breakObj.start)
    const ei = parseTime(breakObj.end)
    for (const b of store.breaks) {
      if (areTimesOverlap(si, ei, parseTime(b.start), parseTime(b.end))) {
        alert(`Se solapa con ${b.start}–${b.end}`)
        return false
      }
    }
    store.breaks.push({ ...breakObj })
    store.breaks.sort((a, b) => parseTime(a.start) - parseTime(b.start))
    return true
  }

  function removeBreak(index) {
    store.breaks.splice(index, 1)
  }

  // --- Cursos ---
  function addCourse(name, groupNames) {
    const course = {
      id: uid(),
      name,
      groups: groupNames.map(g => ({ id: uid(), name: g, sessions: [] })),
    }
    store.courses.push(course)
  }

  function deleteCourse(id) {
    store.courses = store.courses.filter(c => c.id !== id)
  }

  function editCourse(id, newName) {
    const course = store.courses.find(c => c.id === id)
    if (course) course.name = newName
  }

  function addGroupToCourse(courseId, groupName) {
    const course = store.courses.find(c => c.id === courseId)
    if (!course) return
    if (course.groups.some(g => g.name === groupName)) {
      alert('Ya existe un grupo con ese nombre')
      return
    }
    course.groups.push({ id: uid(), name: groupName, sessions: [] })
  }

  // --- Sesiones ---
  function addSession(courseId, groupId, day, start, end) {
    const course = store.courses.find(c => c.id === courseId)
    if (!course) return
    const group = course.groups.find(g => g.id === groupId)
    if (!group) return
    group.sessions.push({ id: uid(), day, start, end })
  }

  function deleteSession(sessionId) {
    for (const c of store.courses) {
      for (const g of c.groups) {
        const idx = g.sessions.findIndex(s => s.id === sessionId)
        if (idx !== -1) {
          g.sessions.splice(idx, 1)
          return
        }
      }
    }
  }

  function editSession(sessionId, newData) {
    for (const c of store.courses) {
      for (const g of c.groups) {
        const session = g.sessions.find(s => s.id === sessionId)
        if (session) {
          Object.assign(session, newData)
          return
        }
      }
    }
  }

  // --- Importación de texto ---
  function importFromText(text) {
    // Similar a la función anterior, pero adaptada a Pinia
    // Devuelve un objeto con mensajes de error o éxito
    const lines = text.split('\n').map(l => l.trim()).filter(l => l)
    let importData = { courses: [] }
    let currentCourse = null
    let currentGroup = null
    let errors = []

    for (let line of lines) {
      if (line.startsWith('CURSO:')) {
        const name = line.substring(6).trim()
        if (!name) { errors.push('Línea CURSO sin nombre.'); continue }
        currentCourse = { name, groups: [] }
        importData.courses.push(currentCourse)
        currentGroup = null
      } else if (line.startsWith('GRUPO:')) {
        const gname = line.substring(6).trim()
        if (!currentCourse) { errors.push('GRUPO sin CURSO previo.'); continue }
        if (!gname) { errors.push('GRUPO sin nombre.'); continue }
        currentGroup = { name: gname, sessions: [] }
        currentCourse.groups.push(currentGroup)
      } else if (line.startsWith('HORARIO:')) {
        const rest = line.substring(8).trim()
        const parts = rest.split('|').map(p => p.trim())
        if (parts.length !== 3) { errors.push(`Formato de HORARIO incorrecto: "${line}"`); continue }
        const [day, start, end] = parts
        if (!store.days.includes(day)) { errors.push(`Día desconocido: "${day}"`); continue }
        if (!start || !end) { errors.push(`Horario incompleto: "${line}"`); continue }
        const si = parseTime(start), ei = parseTime(end)
        if (isNaN(si) || isNaN(ei)) { errors.push(`Hora inválida: "${line}"`); continue }
        if (si >= ei) { errors.push(`Hora final no es mayor que inicial: "${line}"`); continue }
        if (!currentGroup) { errors.push('HORARIO sin GRUPO asociado.'); continue }
        currentGroup.sessions.push({ day, start, end })
      } else {
        errors.push(`Línea no reconocida: "${line}"`)
      }
    }

    if (errors.length > 0) {
      return { success: false, errors }
    }

    // Aplicar importación
    let added = 0
    for (const impCourse of importData.courses) {
      let existing = store.courses.find(c => c.name === impCourse.name)
      if (!existing) {
        existing = { id: uid(), name: impCourse.name, groups: [] }
        store.courses.push(existing)
      }
      for (const impGroup of impCourse.groups) {
        let group = existing.groups.find(g => g.name === impGroup.name)
        if (!group) {
          group = { id: uid(), name: impGroup.name, sessions: [] }
          existing.groups.push(group)
        }
        for (const sess of impGroup.sessions) {
          group.sessions.push({ id: uid(), ...sess })
        }
      }
      added++
    }
    return { success: true, added }
  }

  return {
    generateBlocksFromRange,
    addBlock,
    removeBlock,
    addBreak,
    removeBreak,
    addCourse,
    deleteCourse,
    editCourse,
    addGroupToCourse,
    addSession,
    deleteSession,
    editSession,
    importFromText,
  }
}