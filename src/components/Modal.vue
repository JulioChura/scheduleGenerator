<template>
  <div v-if="store.modalVisible" class="modal-overlay" @click="closeModal">
    <div class="modal-box" @click.stop>
      <slot></slot>
    </div>
  </div>
</template>

<script setup>
import { useScheduleStore } from '@/store'

const store = useScheduleStore()

function closeModal() {
  store.modalVisible = false
}
</script>