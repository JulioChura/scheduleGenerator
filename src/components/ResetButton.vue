<template>
  <button
    class="text-on-surface-variant hover:text-red-600 transition-colors flex items-center gap-1 text-sm font-medium px-3 py-1 rounded-full hover:bg-red-50"
    @click="confirmReset"
  >
    <span class="material-symbols-outlined text-[18px]">restart_alt</span>
    Reiniciar
  </button>
</template>

<script setup>
import { useScheduleStore } from '@/store'

const store = useScheduleStore()

function confirmReset() {
  if (confirm('¿Estás seguro? Se perderán todos los datos.')) {
    store.resetAll()
    // También podrías recargar la página o ir a config
    store.currentStep = 'config'
  }
}
</script>