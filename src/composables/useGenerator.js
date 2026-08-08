import { useScheduleStore } from '@/store'
import { parseTime, areTimesOverlap } from '@/utils/helpers'

export function useGenerator() {
  const store = useScheduleStore()

  function generateCombinations(preferences) {
    const selectedIds = store.selectedCourseIds
    if (selectedIds.length === 0) {
      alert('Selecciona al menos un curso')
      return []
    }
    const courses = store.courses.filter(c => selectedIds.includes(c.id))
    for (const c of courses) {
      const hasSessions = c.groups.some(g => g.sessions.length > 0)
      if (!hasSessions) {
        alert(`El curso "${c.name}" no tiene ningún grupo con horarios.`)
        return []
      }
    }
    // Generar todas las combinaciones posibles
    const combos = getCombinationsWithPruning(courses, preferences)
    if (combos.length === 0) return []

    // --- FILTRO ESTRICTO según preferencias ---
    let filtered = combos

    if (preferences.noEarly) {
      filtered = filtered.filter(combo => {
        // Revisar todas las sesiones de la combinación
        const allSessions = combo.flatMap(item => item.sessions)
        // Si alguna sesión empieza antes de las 8:00, descartar
        return !allSessions.some(s => parseTime(s.start) < 8 * 60)
      })
    }

    if (preferences.noLate) {
      filtered = filtered.filter(combo => {
        const allSessions = combo.flatMap(item => item.sessions)
        // Si alguna sesión termina después de las 18:00, descartar
        return !allSessions.some(s => parseTime(s.end) > 18 * 60)
      })
    }

    // Si después del filtro no queda nada, mostrar mensaje y devolver vacío
    if (filtered.length === 0) {
      let msg = 'No se encontraron horarios que cumplan con las restricciones.'
      if (preferences.noEarly) msg += ' Todos los horarios disponibles tienen clases antes de las 8:00.'
      if (preferences.noLate) msg += ' Todos los horarios disponibles tienen clases después de las 18:00.'
      alert(msg)
      return []
    }

    // --- Puntuación y ordenamiento (sobre las combinaciones filtradas) ---
    const scored = filtered.map(combo => {
      const metrics = computeMetrics(combo)
      let score = 0
      score += metrics.daysUsed * 10
      if (preferences.minGaps) score += metrics.gaps * 1.5
      else score += metrics.gaps * 0.5

      // Ya no penalizamos temprano/tarde porque ya filtramos
      // pero mantenemos la duración total
      const totalDuration = parseTime(metrics.last) - parseTime(metrics.first)
      score += totalDuration * 0.1
      return { combo, score, metrics }
    })

    scored.sort((a, b) => a.score - b.score)
    store.generatedCombinations = scored.map(item => item.combo)
    store._scoredData = scored
    return store.generatedCombinations
  }

  function getCombinationsWithPruning(courses, preferences) {
    const results = []
    const MAX_COMBOS = 50000

    const sortedCourses = [...courses].sort((a, b) => {
      const aGroups = a.groups.filter(g => g.sessions.length > 0).length
      const bGroups = b.groups.filter(g => g.sessions.length > 0).length
      return aGroups - bGroups
    })

    function backtrack(idx, currentCombo, selectedSessions) {
      if (results.length >= MAX_COMBOS) return
      if (idx === sortedCourses.length) {
        results.push([...currentCombo])
        return
      }
      const course = sortedCourses[idx]
      let candidateGroups = course.groups.filter(g => g.sessions.length > 0)

      // Ordenar grupos: si se pide evitar temprano, poner primero los que empiezan más tarde
      if (preferences.noEarly) {
        candidateGroups.sort((a, b) => {
          const aStart = Math.min(...a.sessions.map(s => parseTime(s.start)))
          const bStart = Math.min(...b.sessions.map(s => parseTime(s.start)))
          return bStart - aStart
        })
      }

      for (const group of candidateGroups) {
        let conflict = false
        // Verificar solapamiento
        for (const existing of selectedSessions) {
          for (const ses1 of group.sessions) {
            for (const ses2 of existing) {
              if (ses1.day === ses2.day) {
                const a1 = parseTime(ses1.start)
                const a2 = parseTime(ses1.end)
                const b1 = parseTime(ses2.start)
                const b2 = parseTime(ses2.end)
                if (areTimesOverlap(a1, a2, b1, b2)) {
                  conflict = true
                  break
                }
              }
              if (conflict) break
            }
            if (conflict) break
          }
          if (conflict) break
        }

        // Verificar pausas
        if (!conflict) {
          for (const ses of group.sessions) {
            const sStart = parseTime(ses.start)
            const sEnd = parseTime(ses.end)
            for (const br of store.breaks) {
              const bStart = parseTime(br.start)
              const bEnd = parseTime(br.end)
              if (areTimesOverlap(sStart, sEnd, bStart, bEnd)) {
                conflict = true
                break
              }
            }
            if (conflict) break
          }
        }

        if (!conflict) {
          currentCombo.push({
            courseId: course.id,
            groupId: group.id,
            sessions: group.sessions
          })
          selectedSessions.push(group.sessions)
          backtrack(idx + 1, currentCombo, selectedSessions)
          currentCombo.pop()
          selectedSessions.pop()
        }

        if (results.length >= MAX_COMBOS) break
      }
    }

    backtrack(0, [], [])

    if (results.length >= MAX_COMBOS) {
      alert(`Se generaron solo las primeras ${MAX_COMBOS} combinaciones. Es posible que algunas opciones no se hayan explorado.`)
    }
    return results
  }

  function computeMetrics(combo) {
    const sessions = combo.flatMap(item => item.sessions)
    const days = new Set(sessions.map(s => s.day))
    const daysUsed = days.size
    const sorted = sessions.sort((a, b) => {
      if (a.day !== b.day) return store.days.indexOf(a.day) - store.days.indexOf(b.day)
      return parseTime(a.start) - parseTime(b.start)
    })
    let gaps = 0
    let first = '--', last = '--'
    if (sorted.length > 0) {
      first = sorted[0].start
      last = sorted[sorted.length - 1].end
      const byDay = {}
      sorted.forEach(s => {
        if (!byDay[s.day]) byDay[s.day] = []
        byDay[s.day].push(s)
      })
      for (const day of store.days) {
        const list = byDay[day] || []
        if (list.length > 1) {
          list.sort((a, b) => parseTime(a.start) - parseTime(b.start))
          for (let i = 0; i < list.length - 1; i++) {
            const gap = parseTime(list[i + 1].start) - parseTime(list[i].end)
            if (gap > 0) gaps += gap
          }
        }
      }
    }
    return { daysUsed, gaps, first, last }
  }

  return { generateCombinations, computeMetrics }
}