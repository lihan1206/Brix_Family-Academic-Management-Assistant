import type { StorageData, Student, Exam, AppSettings } from '@/types'

const STORAGE_KEY = 'family_study_manager_v1'
const DATA_VERSION = '1.0.0'

// 预置科目列表
const DEFAULT_SUBJECTS = [
    { id: 'chinese', name: '语文', scoreType: '150' as const, maxScore: 150 },
    { id: 'math', name: '数学', scoreType: '150' as const, maxScore: 150 },
    { id: 'english', name: '英语', scoreType: '150' as const, maxScore: 150 },
    { id: 'physics', name: '物理', scoreType: '100' as const, maxScore: 100 },
    { id: 'chemistry', name: '化学', scoreType: '100' as const, maxScore: 100 },
    { id: 'biology', name: '生物', scoreType: '100' as const, maxScore: 100 },
    { id: 'history', name: '历史', scoreType: '100' as const, maxScore: 100 },
    { id: 'geography', name: '地理', scoreType: '100' as const, maxScore: 100 },
    { id: 'politics', name: '政治', scoreType: '100' as const, maxScore: 100 },
]

// Seed 数据：示例学生和成绩
const SEED_DATA: StorageData = {
    version: DATA_VERSION,
    settings: {
        theme: 'light',
        showGuide: true,
        currentStudentId: 'student_demo_001'
    },
    students: [
        {
            id: 'student_demo_001',
            name: '张小明',
            stage: '初中',
            grade: '初二',
            subjects: [
                { id: 'chinese', name: '语文', scoreType: '150', maxScore: 150 },
                { id: 'math', name: '数学', scoreType: '150', maxScore: 150 },
                { id: 'english', name: '英语', scoreType: '150', maxScore: 150 },
                { id: 'physics', name: '物理', scoreType: '100', maxScore: 100 },
                { id: 'history', name: '历史', scoreType: '100', maxScore: 100 },
                { id: 'politics', name: '政治', scoreType: '100', maxScore: 100 },
            ],
            semesters: [
                {
                    id: 'sem_2024_1',
                    name: '2024-2025学年第一学期',
                    year: '2024-2025',
                    term: '第一学期',
                    isDefault: false
                },
                {
                    id: 'sem_2024_2',
                    name: '2024-2025学年第二学期',
                    year: '2024-2025',
                    term: '第二学期',
                    isDefault: true
                }
            ],
            defaultSemesterId: 'sem_2024_2',
            createdAt: '2024-09-01T00:00:00.000Z',
            updatedAt: '2025-02-01T00:00:00.000Z'
        }
    ],
    exams: [
        {
            id: 'exam_001',
            studentId: 'student_demo_001',
            semesterId: 'sem_2024_1',
            name: '期中考试',
            date: '2024-11-15',
            scores: [
                { subjectId: 'chinese', score: 128, rank: 8 },
                { subjectId: 'math', score: 136, rank: 5 },
                { subjectId: 'english', score: 122, rank: 12 },
                { subjectId: 'physics', score: 85, rank: 10 },
                { subjectId: 'history', score: 88, rank: 7 },
                { subjectId: 'politics', score: 79, rank: 15 },
            ],
            remark: '物理有所进步，政治需要加强',
            createdAt: '2024-11-16T00:00:00.000Z',
            updatedAt: '2024-11-16T00:00:00.000Z'
        },
        {
            id: 'exam_002',
            studentId: 'student_demo_001',
            semesterId: 'sem_2024_1',
            name: '期末考试',
            date: '2025-01-20',
            scores: [
                { subjectId: 'chinese', score: 132, rank: 6 },
                { subjectId: 'math', score: 141, rank: 3 },
                { subjectId: 'english', score: 118, rank: 14 },
                { subjectId: 'physics', score: 91, rank: 7 },
                { subjectId: 'history', score: 92, rank: 5 },
                { subjectId: 'politics', score: 85, rank: 10 },
            ],
            remark: '数学进步明显，英语需要多练习口语',
            createdAt: '2025-01-21T00:00:00.000Z',
            updatedAt: '2025-01-21T00:00:00.000Z'
        },
        {
            id: 'exam_003',
            studentId: 'student_demo_001',
            semesterId: 'sem_2024_2',
            name: '第一次月考',
            date: '2025-03-08',
            scores: [
                { subjectId: 'chinese', score: 125, rank: 9 },
                { subjectId: 'math', score: 138, rank: 4 },
                { subjectId: 'english', score: 125, rank: 8 },
                { subjectId: 'physics', score: 88, rank: 8 },
                { subjectId: 'history', score: 90, rank: 6 },
                { subjectId: 'politics', score: 88, rank: 8 },
            ],
            remark: '整体稳定，英语提升不错',
            createdAt: '2025-03-09T00:00:00.000Z',
            updatedAt: '2025-03-09T00:00:00.000Z'
        }
    ]
}

function initializeData(): StorageData {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_DATA))
        return SEED_DATA
    }
    try {
        const data = JSON.parse(raw) as StorageData
        return data
    } catch {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_DATA))
        return SEED_DATA
    }
}

function saveData(data: StorageData): void {
    data.version = DATA_VERSION
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
}

function getData(): StorageData {
    return initializeData()
}

// Student 操作
export function getStudents(): Student[] {
    return getData().students
}

export function saveStudent(student: Student): void {
    const data = getData()
    const idx = data.students.findIndex(s => s.id === student.id)
    if (idx >= 0) {
        student.updatedAt = new Date().toISOString()
        data.students[idx] = student
    } else {
        student.createdAt = new Date().toISOString()
        student.updatedAt = new Date().toISOString()
        data.students.push(student)
    }
    saveData(data)
}

export function deleteStudent(id: string): void {
    const data = getData()
    data.students = data.students.filter(s => s.id !== id)
    data.exams = data.exams.filter(e => e.studentId !== id)
    if (data.settings.currentStudentId === id) {
        data.settings.currentStudentId = data.students[0]?.id
    }
    saveData(data)
}

// Exam 操作
export function getExams(studentId?: string): Exam[] {
    const data = getData()
    const exams = studentId ? data.exams.filter(e => e.studentId === studentId) : data.exams
    return exams.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
}

export function saveExam(exam: Exam): void {
    const data = getData()
    const idx = data.exams.findIndex(e => e.id === exam.id)
    if (idx >= 0) {
        exam.updatedAt = new Date().toISOString()
        data.exams[idx] = exam
    } else {
        exam.createdAt = new Date().toISOString()
        exam.updatedAt = new Date().toISOString()
        data.exams.push(exam)
    }
    saveData(data)
}

export function deleteExam(id: string): void {
    const data = getData()
    data.exams = data.exams.filter(e => e.id !== id)
    saveData(data)
}

export function getExamById(id: string): Exam | undefined {
    return getData().exams.find(e => e.id === id)
}

// Settings 操作
export function getSettings(): AppSettings {
    return getData().settings
}

export function saveSettings(settings: Partial<AppSettings>): void {
    const data = getData()
    data.settings = { ...data.settings, ...settings }
    saveData(data)
}

// 备份与恢复
export function exportBackup(): string {
    return JSON.stringify(getData(), null, 2)
}

export function importBackup(jsonStr: string): { success: boolean; error?: string } {
    try {
        const data = JSON.parse(jsonStr) as StorageData
        if (!data.students || !data.exams || !data.settings) {
            return { success: false, error: '数据格式不正确，缺少必要字段' }
        }
        saveData(data)
        return { success: true }
    } catch {
        return { success: false, error: 'JSON 解析失败，请检查文件格式' }
    }
}

// 生成唯一 ID
export function generateId(prefix: string = 'id'): string {
    return `${prefix}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
}

export { DEFAULT_SUBJECTS }
