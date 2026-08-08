import { defineStore } from 'pinia'
import { uid } from '@/utils/helpers'

export const useScheduleStore = defineStore('schedule', {
  state: () => ({
    days: ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes'],
    startTime: '07:00',
    endTime: '20:10',
    blocks: [],
    breaks: [],
    courses: [],
    selectedCourseIds: [],
    generatedCombinations: [],
    currentResultIndex: -1,
    _scoredData: [],
    currentStep: 'config',
    modalVisible: false,
    modalContent: '',
  }),

  actions: {
    resetAll() {
      this.days = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes']
      this.startTime = '07:00'
      this.endTime = '20:10'
      this.blocks = []
      this.breaks = []
      this.courses = []
      this.selectedCourseIds = []
      this.generatedCombinations = []
      this.currentResultIndex = -1
      this._scoredData = []
      this.currentStep = 'config'
      localStorage.removeItem('scheduleAppState')
    },

    addCourse(course) {
      if (!course.id) course.id = uid()
      if (!course.groups) course.groups = []
      this.courses.push(course)
      return course.id
    },
    deleteCourse(courseId) {
      this.courses = this.courses.filter(c => c.id !== courseId)
    },
    updateCourse(courseId, newName) {
      const course = this.courses.find(c => c.id === courseId)
      if (course) course.name = newName
    },

    addGroup(courseId, group) {
      const course = this.courses.find(c => c.id === courseId)
      if (!course) return
      if (!group.id) group.id = uid()
      if (!group.sessions) group.sessions = []
      course.groups.push(group)
    },
    deleteGroup(courseId, groupId) {
      const course = this.courses.find(c => c.id === courseId)
      if (!course) return
      course.groups = course.groups.filter(g => g.id !== groupId)
    },
    updateGroup(courseId, groupId, newName) {
      const course = this.courses.find(c => c.id === courseId)
      if (!course) return
      const group = course.groups.find(g => g.id === groupId)
      if (group) group.name = newName
    },

    addSession(courseId, groupId, session) {
      const course = this.courses.find(c => c.id === courseId)
      if (!course) return
      const group = course.groups.find(g => g.id === groupId)
      if (!group) return
      if (!session.id) session.id = uid()
      group.sessions.push(session)
    },
    deleteSession(courseId, groupId, sessionId) {
      const course = this.courses.find(c => c.id === courseId)
      if (!course) return
      const group = course.groups.find(g => g.id === groupId)
      if (!group) return
      group.sessions = group.sessions.filter(s => s.id !== sessionId)
    },
    updateSession(courseId, groupId, sessionId, newData) {
      const course = this.courses.find(c => c.id === courseId)
      if (!course) return
      const group = course.groups.find(g => g.id === groupId)
      if (!group) return
      const session = group.sessions.find(s => s.id === sessionId)
      if (session) Object.assign(session, newData)
    },
  },
})