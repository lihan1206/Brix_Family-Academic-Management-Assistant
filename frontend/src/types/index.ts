// 类型定义

export type ScoreType = '100' | '150' | 'grade'
export type GradeStage = '小学' | '初中' | '高中'

export interface Subject {
    id: string
    name: string
    scoreType: ScoreType
    maxScore?: number // 百分制默认100，150分制为150
}

export interface Semester {
    id: string
    name: string // 如 "2024-2025学年第一学期"
    year: string
    term: '第一学期' | '第二学期'
    isDefault: boolean
}

export interface Student {
    id: string
    name: string
    stage: GradeStage
    grade: string // 如 "三年级", "初一"
    subjects: Subject[]
    semesters: Semester[]
    defaultSemesterId?: string
    createdAt: string
    updatedAt: string
}

export interface ScoreEntry {
    subjectId: string
    score: number | string // 等级制时为字符串（如 "A", "B"）
    rank?: number // 班级排名
    totalRank?: number // 年级排名
}

export interface Exam {
    id: string
    studentId: string
    semesterId: string
    name: string // 如 "10月月考"
    date: string // ISO 日期字符串
    scores: ScoreEntry[]
    remark?: string
    createdAt: string
    updatedAt: string
}

export interface AppSettings {
    theme: 'light' | 'dark'
    currentStudentId?: string
    showGuide: boolean // 是否展示新手引导
}

export interface StorageData {
    students: Student[]
    exams: Exam[]
    settings: AppSettings
    version: string
}
