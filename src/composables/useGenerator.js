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

    const combos = getCombinationsWithPruning(courses, preferences)
    if (combos.length === 0) return []

    const scored = combos.map(combo => {
      const metrics = computeMetrics(combo)
      let score = 0
      score += metrics.daysUsed * 10
      if (preferences.minGaps) score += metrics.gaps * 1.5
      else score += metrics.gaps * 0.5

      if (preferences.noEarly) {
        const firstMin = parseTime(metrics.first)
        if (firstMin < 8 * 60) {
          score += (8 * 60 - firstMin) * 20
        }
      }
      if (preferences.noLate) {
        const lastMin = parseTime(metrics.last)
        if (lastMin > 18 * 60) {
          score += (lastMin - 18 * 60) * 20
        }
      }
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
    const MAX_COMBOS = 80000 // Un poco más bajo para evitar bloqueo

    // Ordenar cursos: primero los que tienen menos grupos
    const sortedCourses = [...courses].sort((a, b) => {
      const aGroups = a.groups.filter(g => g.sessions.length > 0).length
      const bGroups = b.groups.filter(g => g.sessions.length > 0).length
      if (aGroups !== bGroups) return aGroups - bGroups
      const aSessions = a.groups.reduce((sum, g) => sum + g.sessions.length, 0)
      const bSessions = b.groups.reduce((sum, g) => sum + g.sessions.length, 0)
      return aSessions - bSessions
    })

    // Pre-calcular para cada grupo: lista de intervalos (day, start, end) y puntuación de "tempranidad"
    const enrichedCourses = sortedCourses.map(course => {
      const enrichedGroups = course.groups
        .filter(g => g.sessions.length > 0)
        .map(group => {
          const sessions = group.sessions.map(s => ({
            day: s.day,
            start: parseTime(s.start),
            end: parseTime(s.end)
          }))
          // Calcular el inicio más temprano del grupo (para ordenar)
          const earliestStart = sessions.length > 0 ? Math.min(...sessions.map(s => s.start)) : Infinity
          return { ...group, sessions, earliestStart }
        })
      return { ...course, groups: enrichedGroups }
    })

    // Función rápida de conflicto
    function hasConflict(groupSessions, selectedIntervals) {
      // selectedIntervals es un array de { day, start, end }
      for (const s of groupSessions) {
        for (const sel of selectedIntervals) {
          if (s.day === sel.day && areTimesOverlap(s.start, s.end, sel.start, sel.end)) {
            return true
          }
        }
      }
      return false
    }

    function backtrack(idx, currentCombo, selectedIntervals) {
      if (results.length >= MAX_COMBOS) return
      if (idx === enrichedCourses.length) {
        results.push([...currentCombo])
        return
      }

      const course = enrichedCourses[idx]
      let candidateGroups = course.groups

      // Si se pide evitar temprano, ordenar grupos por earliestStart descendente (más tarde primero)
      if (preferences.noEarly) {
        candidateGroups = [...candidateGroups].sort((a, b) => b.earliestStart - a.earliestStart)
      }
      // También ordenar por número de sesiones (menos primero)
      candidateGroups.sort((a, b) => a.sessions.length - b.sessions.length)

      for (const group of candidateGroups) {
        if (hasConflict(group.sessions, selectedIntervals)) continue

        // Verificar pausas
        let conflictWithBreak = false
        for (const s of group.sessions) {
          for (const br of store.breaks) {
            const bStart = parseTime(br.start)
            const bEnd = parseTime(br.end)
            if (areTimesOverlap(s.start, s.end, bStart, bEnd)) {
              conflictWithBreak = true
              break
            }
          }
          if (conflictWithBreak) break
        }
        if (conflictWithBreak) continue

        currentCombo.push({
          courseId: course.id,
          groupId: group.id,
          sessions: group.sessions.map(s => ({ ...s, start: formatTime(s.start), end: formatTime(s.end) }))
        })
        // Añadir los intervalos seleccionados
        const newIntervals = selectedIntervals.concat(group.sessions)
        backtrack(idx + 1, currentCombo, newIntervals)
        currentCombo.pop()

        if (results.length >= MAX_COMBOS) break
      }
    }

    backtrack(0, [], [])

    if (results.length >= MAX_COMBOS) {
      console.warn(`Límite de ${MAX_COMBOS} combinaciones alcanzado.`)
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

function formatTime(min) {
  const h = Math.floor(min / 60)
  const m = min % 60
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}