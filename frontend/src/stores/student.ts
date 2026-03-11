import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Student, Subject, Semester } from '@/types'
import { getStudents, saveStudent, deleteStudent as deleteStudentStorage, generateId, getSettings, saveSettings } from '@/services/storage'

export const useStudentStore = defineStore('student', () => {
    const students = ref<Student[]>([])
    const currentStudentId = ref<string | undefined>(undefined)

    const currentStudent = computed(() => {
        return students.value.find(s => s.id === currentStudentId.value)
    })

    function loadStudents() {
        students.value = getStudents()
        const settings = getSettings()
        if (settings.currentStudentId) {
            currentStudentId.value = settings.currentStudentId
        } else if (students.value.length > 0) {
            currentStudentId.value = students.value[0].id
        }
    }

    function selectStudent(id: string) {
        currentStudentId.value = id
        saveSettings({ currentStudentId: id })
    }

    function createStudent(data: Omit<Student, 'id' | 'createdAt' | 'updatedAt'>): Student {
        const student: Student = {
            ...data,
            id: generateId('student'),
            createdAt: '',
            updatedAt: ''
        }
        saveStudent(student)
        students.value = getStudents()
        if (!currentStudentId.value) {
            selectStudent(student.id)
        }
        return student
    }

    function updateStudent(student: Student) {
        saveStudent(student)
        students.value = getStudents()
    }

    function removeStudent(id: string) {
        deleteStudentStorage(id)
        students.value = getStudents()
        if (currentStudentId.value === id) {
            currentStudentId.value = students.value[0]?.id
        }
    }

    // 科目管理
    function addSubject(subject: Omit<Subject, 'id'>) {
        const student = currentStudent.value
        if (!student) return
        const newSubject: Subject = {
            ...subject,
            id: generateId('subject')
        }
        student.subjects.push(newSubject)
        updateStudent({ ...student })
    }

    function removeSubject(subjectId: string) {
        const student = currentStudent.value
        if (!student) return
        student.subjects = student.subjects.filter(s => s.id !== subjectId)
        updateStudent({ ...student })
    }

    function updateSubject(subject: Subject) {
        const student = currentStudent.value
        if (!student) return
        const idx = student.subjects.findIndex(s => s.id === subject.id)
        if (idx >= 0) {
            student.subjects[idx] = subject
            updateStudent({ ...student })
        }
    }

    // 学期管理
    function addSemester(semester: Omit<Semester, 'id'>): Semester {
        const student = currentStudent.value
        if (!student) throw new Error('No current student')
        const newSem: Semester = {
            ...semester,
            id: generateId('sem')
        }
        student.semesters.push(newSem)
        if (semester.isDefault) {
            student.semesters.forEach(s => {
                if (s.id !== newSem.id) s.isDefault = false
            })
            student.defaultSemesterId = newSem.id
        }
        updateStudent({ ...student })
        return newSem
    }

    function removeSemester(semesterId: string) {
        const student = currentStudent.value
        if (!student) return
        student.semesters = student.semesters.filter(s => s.id !== semesterId)
        if (student.defaultSemesterId === semesterId) {
            student.defaultSemesterId = student.semesters[0]?.id
        }
        updateStudent({ ...student })
    }

    function setDefaultSemester(semesterId: string) {
        const student = currentStudent.value
        if (!student) return
        student.semesters.forEach(s => {
            s.isDefault = s.id === semesterId
        })
        student.defaultSemesterId = semesterId
        updateStudent({ ...student })
    }

    return {
        students,
        currentStudentId,
        currentStudent,
        loadStudents,
        selectStudent,
        createStudent,
        updateStudent,
        removeStudent,
        addSubject,
        removeSubject,
        updateSubject,
        addSemester,
        removeSemester,
        setDefaultSemester
    }
})
