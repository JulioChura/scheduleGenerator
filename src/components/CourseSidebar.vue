<template>
  <div>
    <div v-if="store.courses.length === 0" class="text-sm text-muted">
      No hay cursos.
    </div>

    <div
      v-for="course in store.courses"
      :key="course.id"
      class="course-card"
    >
      <div class="font-bold text-sm">{{ course.name }}</div>

      <div
        v-for="group in course.groups"
        :key="group.id"
        class="group-item"
      >
        <span>{{ group.name }}</span>

        <span
          class="badge"
          :class="group.sessions.length === 0 ? 'missing' : ''"
        >
          {{ group.sessions.length }} sesiones
          <span v-if="group.sessions.length === 0">⚠</span>
        </span>
      </div>

      <div class="mt-2 flex gap-1 flex-wrap">
        <button
          class="btn btn-sm btn-outline"
          @click="handleEditCourse(course.id)"
        >
          Editar
        </button>

        <button
          class="btn btn-sm btn-danger"
          @click="handleDeleteCourse(course.id)"
        >
          Eliminar
        </button>

        <button
          class="btn btn-sm btn-primary"
          @click="addGroup(course.id)"
        >
          + Grupo
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useScheduleStore } from '@/store'
import { useSchedule } from '@/composables/useSchedule'

const store = useScheduleStore()

const {
  deleteCourse,
  editCourse,
  addGroupToCourse
} = useSchedule()

function handleEditCourse(id) {
  const course = store.courses.find(c => c.id === id)
  if (!course) return

  const newName = prompt('Nuevo nombre:', course.name)

  if (newName) {
    editCourse(id, newName)
  }
}

function handleDeleteCourse(id) {
  if (confirm('¿Eliminar este curso?')) {
    deleteCourse(id)
  }
}

function addGroup(id) {
  const name = prompt('Nombre del nuevo grupo:')

  if (name) {
    addGroupToCourse(id, name)
  }
}
</script>