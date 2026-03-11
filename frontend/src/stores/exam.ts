import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { Exam } from '@/types'
import { getExams, saveExam, deleteExam as deleteExamStorage, generateId, getExamById } from '@/services/storage'

export const useExamStore = defineStore('exam', () => {
    const exams = ref<Exam[]>([])
    const loading = ref(false)

    function loadExams(studentId?: string) {
        exams.value = getExams(studentId)
    }

    function getLatestExam(studentId: string): Exam | undefined {
        const studentExams = getExams(studentId)
        return studentExams[0] // 已按时间倒序
    }

    function createExam(data: Omit<Exam, 'id' | 'createdAt' | 'updatedAt'>): Exam {
        const exam: Exam = {
            ...data,
            id: generateId('exam'),
            createdAt: '',
            updatedAt: ''
        }
        saveExam(exam)
        loadExams(data.studentId)
        return exam
    }

    function updateExam(exam: Exam) {
        saveExam(exam)
        loadExams(exam.studentId)
    }

    function removeExam(id: string, studentId: string) {
        deleteExamStorage(id)
        loadExams(studentId)
    }

    function findById(id: string): Exam | undefined {
        return getExamById(id)
    }

    return {
        exams,
        loading,
        loadExams,
        getLatestExam,
        createExam,
        updateExam,
        removeExam,
        findById
    }
})
