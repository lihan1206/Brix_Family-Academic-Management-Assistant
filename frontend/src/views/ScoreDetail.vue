<template>
  <div class="score-detail fade-in-up">
    <div class="page-header">
      <el-button link @click="$router.back()">
        <el-icon><ArrowLeft /></el-icon>返回列表
      </el-button>
    </div>

    <!-- 加载中 -->
    <div v-if="!exam" class="card" style="padding:40px;text-align:center;">
      <el-empty description="成绩记录不存在" />
    </div>

    <div v-else>
      <!-- 考试信息头 -->
      <div class="card detail-header-card">
        <div class="detail-header">
          <div class="detail-icon">📝</div>
          <div class="detail-title-info">
            <h2 class="detail-title">{{ exam.name }}</h2>
            <div class="detail-meta">
              <span><el-icon><Calendar /></el-icon> {{ formatDate(exam.date) }}</span>
              <span><el-icon><Notebook /></el-icon> {{ semesterName }}</span>
            </div>
          </div>
          <div class="detail-summary">
            <div class="summary-stat">
              <div class="summary-value">{{ totalScore }}</div>
              <div class="summary-label">总分</div>
            </div>
            <div class="summary-stat">
              <div class="summary-value">{{ avgScore }}</div>
              <div class="summary-label">平均分</div>
            </div>
          </div>
          <div class="detail-actions">
            <el-button @click="$router.push(`/score/entry/${exam.id}`)">
              <el-icon><Edit /></el-icon> 编辑
            </el-button>
            <el-button type="danger" @click="deleteVisible = true">
              <el-icon><Delete /></el-icon> 删除
            </el-button>
          </div>
        </div>
        <div class="exam-remark" v-if="exam.remark">
          <el-icon><Comment /></el-icon>
          {{ exam.remark }}
        </div>
      </div>

      <!-- 全科成绩表格 -->
      <div class="card scores-table-card">
        <div class="card-header-simple">
          <h3 class="section-title">📊 各科成绩详情</h3>
        </div>
        <el-table :data="tableData" style="width:100%" stripe row-class-name="score-table-row">
          <el-table-column label="科目" prop="subject" width="100">
            <template #default="{ row }">
              <span class="td-subject">{{ row.subject }}</span>
            </template>
          </el-table-column>
          <el-table-column label="成绩" prop="score">
            <template #default="{ row }">
              <div class="score-display">
                <span class="td-score" :class="row.levelClass">{{ row.score }}</span>
                <div class="score-progress" v-if="typeof row.score === 'number'">
                  <div class="progress-fill" :class="row.levelClass" :style="{ width: row.percentage + '%' }"></div>
                </div>
              </div>
            </template>
          </el-table-column>
          <el-table-column label="满分" prop="maxScore" width="80" />
          <el-table-column label="得分率" width="90">
            <template #default="{ row }">
              <span :class="row.levelClass">{{ row.percentage }}%</span>
            </template>
          </el-table-column>
          <el-table-column label="班级排名" width="100">
            <template #default="{ row }">
              <span v-if="row.rank" class="rank-display">第 {{ row.rank }} 名</span>
              <span v-else class="no-rank">—</span>
            </template>
          </el-table-column>
          <el-table-column label="表现" width="90">
            <template #default="{ row }">
              <el-tag :type="row.tagType" effect="light" size="small">{{ row.level }}</el-tag>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </div>

    <DeleteConfirmDialog
      v-model="deleteVisible"
      title="删除成绩记录"
      :message="`确认删除「${exam?.name}」的成绩记录？`"
      warning="此操作不可撤销！"
      @confirm="doDelete"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useStudentStore } from '@/stores/student'
import { useExamStore } from '@/stores/exam'
import DeleteConfirmDialog from '@/components/DeleteConfirmDialog.vue'
import { ElMessage } from 'element-plus'

const route = useRoute()
const router = useRouter()
const studentStore = useStudentStore()
const examStore = useExamStore()

const deleteVisible = ref(false)

const exam = computed(() => examStore.findById(route.params.id as string))

const semesterName = computed(() => {
  const sems = studentStore.currentStudent?.semesters || []
  return sems.find(s => s.id === exam.value?.semesterId)?.name || ''
})

const totalScore = computed(() => {
  if (!exam.value) return 0
  return exam.value.scores.reduce((sum, s) => sum + Number(s.score), 0)
})

const avgScore = computed(() => {
  if (!exam.value || exam.value.scores.length === 0) return '0'
  return (totalScore.value / exam.value.scores.length).toFixed(1)
})

function formatDate(d: string) {
  const date = new Date(d)
  return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`
}

function getSubject(id: string) {
  return studentStore.currentStudent?.subjects.find(s => s.id === id)
}

function getLevel(ratio: number) {
  if (ratio >= 0.9) return { level: '优秀', levelClass: 'excellent', tagType: 'success' as const }
  if (ratio >= 0.75) return { level: '良好', levelClass: 'good', tagType: 'primary' as const }
  if (ratio >= 0.6) return { level: '合格', levelClass: 'pass', tagType: 'warning' as const }
  return { level: '待提高', levelClass: 'fail', tagType: 'danger' as const }
}

const tableData = computed(() => {
  if (!exam.value) return []
  return exam.value.scores.map(s => {
    const subject = getSubject(s.subjectId)
    const maxScore = subject?.maxScore || 100
    const score = Number(s.score)
    const percentage = Math.round((score / maxScore) * 100)
    return {
      subject: subject?.name || s.subjectId,
      score: s.score,
      maxScore,
      percentage,
      rank: s.rank,
      ...getLevel(score / maxScore)
    }
  })
})

function doDelete() {
  if (!exam.value) return
  examStore.removeExam(exam.value.id, exam.value.studentId)
  ElMessage.success('成绩记录已删除')
  router.push('/score/list')
}
</script>

<style scoped>
.detail-header-card { padding: 0; }
.detail-header {
  padding: 24px;
  display: flex;
  align-items: flex-start;
  gap: 16px;
  flex-wrap: wrap;
}
.detail-icon {
  width: 52px;
  height: 52px;
  background: var(--primary-light);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 26px;
  flex-shrink: 0;
}
.detail-title-info { flex: 1; min-width: 160px; }
.detail-title { font-size: 20px; font-weight: 800; color: var(--text-primary); margin-bottom: 8px; }
.detail-meta {
  display: flex;
  gap: 16px;
  font-size: 13px;
  color: var(--text-secondary);
  flex-wrap: wrap;
}
.detail-meta span {
  display: flex;
  align-items: center;
  gap: 4px;
}
.detail-summary {
  display: flex;
  gap: 24px;
  margin-left: auto;
}
.summary-stat { text-align: center; }
.summary-value { font-size: 30px; font-weight: 800; color: var(--primary); }
.summary-label { font-size: 12px; color: var(--text-secondary); }
.detail-actions { display: flex; gap: 8px; }
.exam-remark {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 10px 24px 16px;
  font-size: 13px;
  color: var(--text-secondary);
  border-top: 1px solid var(--border-color);
}

.card-header-simple {
  padding: 16px 20px;
  border-bottom: 1px solid var(--border-color);
}
.section-title { font-size: 15px; font-weight: 700; color: var(--text-primary); }
.scores-table-card { padding: 0; margin-top: 20px; overflow: hidden; }

.td-subject { font-weight: 600; color: var(--text-primary); }
.score-display { display: flex; flex-direction: column; gap: 4px; }
.td-score { font-size: 18px; font-weight: 800; }
.score-progress {
  height: 4px;
  background: #f0f0f0;
  border-radius: 2px;
  overflow: hidden;
  width: 80px;
}
.progress-fill {
  height: 100%;
  border-radius: 2px;
  transition: width 0.4s;
}
.excellent { color: #52c41a; }
.excellent.progress-fill { background: #52c41a; }
.good { color: var(--primary); }
.good.progress-fill { background: var(--primary); }
.pass { color: var(--warning); }
.pass.progress-fill { background: var(--warning); }
.fail { color: var(--danger); }
.fail.progress-fill { background: var(--danger); }
.rank-display { font-weight: 600; color: var(--text-primary); }
.no-rank { color: var(--text-muted); }
</style>
