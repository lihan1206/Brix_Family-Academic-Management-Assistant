<template>
  <div class="score-list fade-in-up">
    <div class="page-header">
      <div class="header-row">
        <div>
          <h2 class="page-title">成绩列表</h2>
          <p class="page-subtitle">共 {{ filteredExams.length }} 条考试记录</p>
        </div>
        <el-button type="primary" @click="$router.push('/score/entry')">
          <el-icon><Plus /></el-icon> 录入新成绩
        </el-button>
      </div>

      <!-- 搜索过滤 -->
      <div class="filter-bar">
        <el-input
          v-model="searchKeyword"
          placeholder="搜索考试名称"
          clearable
          style="width: 200px"
        >
          <template #prefix><el-icon><Search /></el-icon></template>
        </el-input>
        <el-select v-model="filterSemester" placeholder="按学期筛选" clearable style="width: 180px">
          <el-option label="全部学期" value="" />
          <el-option
            v-for="sem in semesters"
            :key="sem.id"
            :label="sem.name"
            :value="sem.id"
          />
        </el-select>
      </div>
    </div>

    <!-- 无学生提示 -->
    <EmptyState
      v-if="!hasStudent"
      icon="👤"
      title="请先创建学生档案"
      action-label="去创建"
      @action="$router.push('/profile')"
    />

    <!-- 无数据 -->
    <EmptyState
      v-else-if="filteredExams.length === 0"
      icon="📝"
      title="暂无成绩记录"
      description="点击右上角按钮录入第一次成绩"
      action-label="立即录入"
      action-icon="Plus"
      @action="$router.push('/score/entry')"
    />

    <!-- 成绩列表 -->
    <div v-else class="exams-list">
      <div
        v-for="exam in filteredExams"
        :key="exam.id"
        class="card exam-card"
        @click="$router.push(`/score/detail/${exam.id}`)"
      >
        <div class="exam-header">
          <div class="exam-head-left">
            <div class="exam-icon">📝</div>
            <div>
              <div class="exam-name">{{ exam.name }}</div>
              <div class="exam-meta">
                <span class="exam-date">{{ formatDate(exam.date) }}</span>
                <span class="exam-sem">{{ getSemesterName(exam.semesterId) }}</span>
              </div>
            </div>
          </div>
          <div class="exam-actions" @click.stop>
            <span class="total-score">总分 {{ calcTotal(exam) }}</span>
            <el-button size="small" text @click="goEdit(exam.id)">
              <el-icon><Edit /></el-icon>
            </el-button>
            <el-button size="small" text type="danger" @click="openDelete(exam.id, exam.name)">
              <el-icon><Delete /></el-icon>
            </el-button>
          </div>
        </div>

        <!-- 成绩标签 -->
        <div class="scores-preview">
          <div
            v-for="score in exam.scores.slice(0, 6)"
            :key="score.subjectId"
            class="score-chip"
          >
            <span class="chip-subject">{{ getSubjectName(score.subjectId) }}</span>
            <span class="chip-score" :class="getScoreClass(score.subjectId, Number(score.score))">
              {{ score.score }}
            </span>
          </div>
          <span class="more-chip" v-if="exam.scores.length > 6">
            +{{ exam.scores.length - 6 }}门
          </span>
        </div>

        <div class="exam-remark" v-if="exam.remark">
          <el-icon><Comment /></el-icon>
          {{ exam.remark }}
        </div>
      </div>
    </div>

    <!-- 删除确认 -->
    <DeleteConfirmDialog
      v-model="deleteVisible"
      title="删除成绩记录"
      :message="`确认删除「${deletingName}」的成绩记录？`"
      warning="此操作不可撤销，数据将永久删除！"
      @confirm="doDelete"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useStudentStore } from '@/stores/student'
import { useExamStore } from '@/stores/exam'
import type { Exam } from '@/types'
import EmptyState from '@/components/EmptyState.vue'
import DeleteConfirmDialog from '@/components/DeleteConfirmDialog.vue'
import { ElMessage } from 'element-plus'

const router = useRouter()
const studentStore = useStudentStore()
const examStore = useExamStore()

const hasStudent = computed(() => !!studentStore.currentStudent)
const semesters = computed(() => studentStore.currentStudent?.semesters || [])

const searchKeyword = ref('')
const filterSemester = ref('')

onMounted(() => {
  if (studentStore.currentStudentId) {
    examStore.loadExams(studentStore.currentStudentId)
  }
})

const filteredExams = computed(() => {
  let list = examStore.exams
  if (filterSemester.value) {
    list = list.filter(e => e.semesterId === filterSemester.value)
  }
  if (searchKeyword.value) {
    list = list.filter(e => e.name.includes(searchKeyword.value))
  }
  return list
})

function formatDate(d: string) {
  const date = new Date(d)
  return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`
}
function getSemesterName(id: string) {
  return semesters.value.find(s => s.id === id)?.name || ''
}
function getSubjectName(subjectId: string) {
  return studentStore.currentStudent?.subjects.find(s => s.id === subjectId)?.name || subjectId
}
function getSubjectMax(subjectId: string) {
  return studentStore.currentStudent?.subjects.find(s => s.id === subjectId)?.maxScore || 100
}
function calcTotal(exam: Exam) {
  return exam.scores.reduce((sum, s) => sum + Number(s.score), 0)
}
function getScoreClass(subjectId: string, score: number) {
  const max = getSubjectMax(subjectId)
  const r = score / max
  if (r >= 0.9) return 'excellent'
  if (r >= 0.75) return 'good'
  if (r >= 0.6) return 'pass'
  return 'fail'
}
function goEdit(id: string) {
  router.push(`/score/entry/${id}`)
}

// 删除
const deleteVisible = ref(false)
const deletingId = ref('')
const deletingName = ref('')
function openDelete(id: string, name: string) {
  deletingId.value = id
  deletingName.value = name
  deleteVisible.value = true
}
function doDelete() {
  examStore.removeExam(deletingId.value, studentStore.currentStudentId!)
  ElMessage.success('成绩记录已删除')
}
</script>

<style scoped>
.header-row {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}
.filter-bar {
  display: flex;
  gap: 12px;
  margin-top: 16px;
  flex-wrap: wrap;
}
.exams-list {
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.exam-card {
  cursor: pointer;
  padding: 0;
}
.exam-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  gap: 12px;
  flex-wrap: wrap;
}
.exam-head-left {
  display: flex;
  align-items: center;
  gap: 12px;
}
.exam-icon {
  width: 42px;
  height: 42px;
  background: var(--primary-light);
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  flex-shrink: 0;
}
.exam-name {
  font-size: 15px;
  font-weight: 700;
  color: var(--text-primary);
}
.exam-meta {
  display: flex;
  gap: 8px;
  margin-top: 3px;
  flex-wrap: wrap;
}
.exam-date {
  font-size: 12px;
  color: var(--text-secondary);
}
.exam-sem {
  font-size: 12px;
  color: var(--primary);
  background: var(--primary-light);
  padding: 1px 6px;
  border-radius: 8px;
}
.exam-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}
.total-score {
  font-size: 15px;
  font-weight: 700;
  color: var(--primary);
  background: var(--primary-light);
  padding: 4px 10px;
  border-radius: 10px;
}
.scores-preview {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding: 0 20px 16px;
}
.score-chip {
  display: flex;
  align-items: center;
  gap: 4px;
  background: var(--bg-base);
  border-radius: 8px;
  padding: 5px 10px;
  font-size: 12px;
}
.chip-subject {
  color: var(--text-secondary);
}
.chip-score {
  font-weight: 700;
}
.excellent { color: #52c41a; }
.good { color: var(--primary); }
.pass { color: var(--warning); }
.fail { color: var(--danger); }
.more-chip {
  font-size: 12px;
  color: var(--text-muted);
  padding: 5px 10px;
}
.exam-remark {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 20px 14px;
  font-size: 12px;
  color: var(--text-secondary);
  border-top: 1px dashed var(--border-color);
}
</style>
