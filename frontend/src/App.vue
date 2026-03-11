<template>
  <router-view />
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { useStudentStore } from '@/stores/student'
import { useExamStore } from '@/stores/exam'

const studentStore = useStudentStore()
const examStore = useExamStore()

onMounted(() => {
  studentStore.loadStudents()
  if (studentStore.currentStudentId) {
    examStore.loadExams(studentStore.currentStudentId)
  }
})
</script>
