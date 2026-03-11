<template>
  <div class="dashboard fade-in-up">
    <!-- 增强版新手引导 -->
    <div class="guide-section" v-if="showGuide">
      <div class="guide-header">
        <div class="guide-title">
          <span>👋</span>
          <div>
            <div class="guide-main-title">欢迎使用家庭学业管理助手！</div>
            <div class="guide-main-sub">按照以下步骤，轻松开始记录学习轨迹</div>
          </div>
        </div>
        <el-button link size="small" @click="dismissGuide">不再显示</el-button>
      </div>
      <div class="guide-steps">
        <div
          v-for="(step, idx) in guideSteps"
          :key="idx"
          class="guide-step-card"
          :class="{ done: step.done }"
          @click="$router.push(step.path)"
        >
          <div class="step-number" :class="{ done: step.done }">
            <span v-if="step.done">✓</span>
            <span v-else>{{ idx + 1 }}</span>
          </div>
          <div class="step-icon">{{ step.icon }}</div>
          <div class="step-content">
            <div class="step-title">{{ step.title }}</div>
            <div class="step-desc">{{ step.desc }}</div>
          </div>
          <div class="step-status">
            <el-tag v-if="step.done" type="success" size="small" effect="light">✓ 已完成</el-tag>
            <el-tag v-else type="info" size="small" effect="plain">点击前往</el-tag>
          </div>
        </div>
      </div>
    </div>

    <!-- 统计卡片区 -->
    <div class="stats-row" v-if="hasStudent && latestExam">
      <div class="stat-card primary-stat">
        <div class="stat-icon">📊</div>
        <div class="stat-info">
          <div class="stat-value">{{ totalScore }}</div>
          <div class="stat-label">最近考试总分</div>
          <div class="stat-sub">{{ latestExam.name }} · {{ formatDate(latestExam.date) }}</div>
        </div>
      </div>
      <div class="stat-card secondary-stat">
        <div class="stat-icon">📈</div>
        <div class="stat-info">
          <div class="stat-value">{{ avgScore }}</div>
          <div class="stat-label">平均分</div>
          <div class="stat-sub">共 {{ latestExam.scores.length }} 门科目</div>
        </div>
      </div>
      <div class="stat-card accent-stat" v-if="bestRank">
        <div class="stat-icon">🏆</div>
        <div class="stat-info">
          <div class="stat-value">第 {{ bestRank.rank }} 名</div>
          <div class="stat-label">最佳班级排名</div>
          <div class="stat-sub">{{ getSubjectName(bestRank.subjectId) }}</div>
        </div>
      </div>
      <div class="stat-card count-stat">
        <div class="stat-icon">📝</div>
        <div class="stat-info">
          <div class="stat-value">{{ totalExams }}</div>
          <div class="stat-label">累计考试次数</div>
          <div class="stat-sub">继续加油！</div>
        </div>
      </div>
    </div>

    <!-- 无数据状态 -->
    <div class="no-data-state" v-if="hasStudent && !latestExam">
      <EmptyState
        icon="📋"
        title="还没有成绩记录"
        description="点击下方按钮，录入第一次考试成绩吧"
        action-label="立即录入成绩"
        action-icon="Plus"
        @action="$router.push('/score/entry')"
      />
    </div>

    <!-- 内容区（有成绩时） -->
    <div class="content-grid" v-if="hasStudent && latestExam">
      <!-- 最近成绩详情 -->
      <div class="card latest-exam-card">
        <div class="card-header">
          <div class="card-header-left">
            <h3 class="card-title">最近成绩</h3>
            <span class="exam-badge">{{ latestExam.name }}</span>
          </div>
          <el-button size="small" text @click="$router.push(`/score/detail/${latestExam.id}`)">
            查看详情
            <el-icon><ArrowRight /></el-icon>
          </el-button>
        </div>
        <div class="scores-grid">
          <div
            v-for="score in latestExam.scores"
            :key="score.subjectId"
            class="score-item"
          >
            <div class="score-subject">{{ getSubjectName(score.subjectId) }}</div>
            <div class="score-value" :class="getScoreClass(score.subjectId, Number(score.score))">
              {{ score.score }}
            </div>
            <div class="score-max">/ {{ getSubjectMax(score.subjectId) }}</div>
            <div class="score-rank" v-if="score.rank">第{{ score.rank }}名</div>
          </div>
        </div>
        <div class="exam-remark" v-if="latestExam.remark">
          <el-icon><Comment /></el-icon>
          {{ latestExam.remark }}
        </div>
      </div>

      <!-- 快捷操作 -->
      <div class="quick-actions-panel">
        <div class="card quick-entry-card" @click="$router.push('/score/entry')">
          <div class="quick-icon entry-icon">✏️</div>
          <div class="quick-info">
            <div class="quick-title">录入新成绩</div>
            <div class="quick-sub">记录最新考试</div>
          </div>
          <el-icon class="quick-arrow"><ArrowRight /></el-icon>
        </div>
        <div class="card quick-entry-card" @click="$router.push('/score/list')">
          <div class="quick-icon list-icon">📋</div>
          <div class="quick-info">
            <div class="quick-title">成绩列表</div>
            <div class="quick-sub">全部历史记录</div>
          </div>
          <el-icon class="quick-arrow"><ArrowRight /></el-icon>
        </div>
        <div class="card quick-entry-card" @click="$router.push('/analysis')">
          <div class="quick-icon chart-icon">📈</div>
          <div class="quick-info">
            <div class="quick-title">趋势分析</div>
            <div class="quick-sub">查看成绩变化</div>
          </div>
          <el-icon class="quick-arrow"><ArrowRight /></el-icon>
        </div>
        <div class="card quick-entry-card" @click="$router.push('/profile')">
          <div class="quick-icon profile-icon">👤</div>
          <div class="quick-info">
            <div class="quick-title">学生档案</div>
            <div class="quick-sub">管理科目学期</div>
          </div>
          <el-icon class="quick-arrow"><ArrowRight /></el-icon>
        </div>
      </div>
    </div>

    <!-- 无学生时的功能导航卡片 -->
    <div class="feature-cards" v-if="!hasStudent">
      <div class="card feature-item" v-for="f in features" :key="f.title">
        <div class="feature-icon">{{ f.icon }}</div>
        <div class="feature-title">{{ f.title }}</div>
        <div class="feature-desc">{{ f.desc }}</div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, onMounted } from 'vue'
import { useStudentStore } from '@/stores/student'
import { useExamStore } from '@/stores/exam'
import EmptyState from '@/components/EmptyState.vue'
import { getSettings, saveSettings } from '@/services/storage'

const studentStore = useStudentStore()
const examStore = useExamStore()

const showGuide = ref(true)

onMounted(() => {
  const settings = getSettings()
  showGuide.value = settings.showGuide !== false
  if (studentStore.currentStudentId) {
    examStore.loadExams(studentStore.currentStudentId)
  }
})

function dismissGuide() {
  showGuide.value = false
  saveSettings({ showGuide: false })
}

// 新手引导步骤
const guideSteps = computed(() => [
  {
    icon: '👤',
    title: '创建学生档案',
    desc: '填写孩子姓名、学段、年级，添加科目',
    path: '/profile',
    done: hasStudent.value
  },
  {
    icon: '✏️',
    title: '录入第一次成绩',
    desc: '输入考试名称、日期和各科成绩',
    path: '/score/entry',
    done: examStore.exams.length > 0
  },
  {
    icon: '📋',
    title: '查看成绩列表',
    desc: '全部历史考试记录，支持搜索和过滤',
    path: '/score/list',
    done: examStore.exams.length > 0
  },
  {
    icon: '📈',
    title: '查看趋势分析',
    desc: '单科趋势图 + 多科对比，找到强弱科',
    path: '/analysis',
    done: examStore.exams.length >= 2
  }
])

const hasStudent = computed(() => !!studentStore.currentStudent)

const latestExam = computed(() => {
  if (!studentStore.currentStudentId) return null
  const exams = examStore.exams
  return exams.length > 0 ? exams[0] : null
})

const totalScore = computed(() => {
  if (!latestExam.value) return 0
  return latestExam.value.scores.reduce((sum, s) => sum + Number(s.score), 0)
})

const avgScore = computed(() => {
  if (!latestExam.value || latestExam.value.scores.length === 0) return '0'
  return (totalScore.value / latestExam.value.scores.length).toFixed(1)
})

const bestRank = computed(() => {
  if (!latestExam.value) return null
  const withRank = latestExam.value.scores.filter(s => s.rank !== undefined)
  if (!withRank.length) return null
  return withRank.reduce((best, s) => (s.rank! < best.rank! ? s : best))
})

const totalExams = computed(() => examStore.exams.length)

function getSubjectName(subjectId: string) {
  const subject = studentStore.currentStudent?.subjects.find(s => s.id === subjectId)
  return subject?.name || subjectId
}

function getSubjectMax(subjectId: string) {
  const subject = studentStore.currentStudent?.subjects.find(s => s.id === subjectId)
  return subject?.maxScore || 100
}

function getScoreClass(subjectId: string, score: number) {
  const max = getSubjectMax(subjectId)
  const ratio = score / max
  if (ratio >= 0.9) return 'score-excellent'
  if (ratio >= 0.75) return 'score-good'
  if (ratio >= 0.6) return 'score-pass'
  return 'score-fail'
}

function formatDate(dateStr: string) {
  const d = new Date(dateStr)
  return `${d.getMonth() + 1}月${d.getDate()}日`
}

const features = [
  { icon: '👤', title: '学生档案', desc: '创建学生信息，管理科目和学期' },
  { icon: '✏️', title: '成绩录入', desc: '快速录入考试成绩，支持多种分制' },
  { icon: '📋', title: '成绩查看', desc: '时间倒序展示所有考试记录' },
  { icon: '📈', title: '趋势分析', desc: '折线图直观展示单科成绩变化' },
  { icon: '💾', title: '数据备份', desc: '导出导入 JSON，保护数据安全' },
  { icon: '📱', title: '响应式', desc: '适配手机和电脑，随时随地使用' },
]
</script>

<style scoped>
.dashboard {
  max-width: 1200px;
}

/* 新手引导步骤卡片 */
.guide-section {
  background: white;
  border-radius: var(--radius-lg);
  padding: 20px;
  margin-bottom: 24px;
  border: 1.5px solid var(--primary-light);
}
.guide-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 16px;
}
.guide-title {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 28px;
}
.guide-main-title {
  font-size: 15px;
  font-weight: 700;
  color: var(--text-primary);
}
.guide-main-sub {
  font-size: 12px;
  color: var(--text-secondary);
  margin-top: 2px;
}
.guide-steps {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 10px;
}
.guide-step-card {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 14px;
  border-radius: var(--radius-sm);
  background: var(--bg-base);
  cursor: pointer;
  transition: var(--transition);
  border: 1px solid transparent;
}
.guide-step-card:hover {
  background: var(--primary-light);
  border-color: var(--primary);
  transform: translateY(-2px);
}
.guide-step-card.done {
  opacity: 0.65;
}
.step-number {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: var(--primary-light);
  color: var(--primary);
  font-size: 12px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.step-number.done {
  background: #f6ffed;
  color: #52c41a;
}
.step-icon { font-size: 20px; flex-shrink: 0; }
.step-content { flex: 1; min-width: 0; }
.step-title {
  font-size: 13px;
  font-weight: 600;
  color: var(--text-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.step-desc {
  font-size: 11px;
  color: var(--text-muted);
  margin-top: 2px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.step-status { flex-shrink: 0; }

/* 统计卡片 */
.stats-row {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 16px;
  margin-bottom: 24px;
}

.stat-card {
  border-radius: var(--radius-md);
  padding: 20px;
  display: flex;
  align-items: flex-start;
  gap: 16px;
  color: white;
  position: relative;
  overflow: hidden;
}
.stat-card::before {
  content: '';
  position: absolute;
  bottom: -20px;
  right: -20px;
  width: 80px;
  height: 80px;
  background: rgba(255,255,255,0.1);
  border-radius: 50%;
}
.primary-stat { background: linear-gradient(135deg, #4f7ef8 0%, #6d8ff8 100%); }
.secondary-stat { background: linear-gradient(135deg, #52c41a 0%, #73d13d 100%); }
.accent-stat { background: linear-gradient(135deg, #f5a623 0%, #f7c550 100%); }
.count-stat { background: linear-gradient(135deg, #8b5cf6 0%, #a78bfa 100%); }

.stat-icon { font-size: 28px; }
.stat-value {
  font-size: 26px;
  font-weight: 800;
  letter-spacing: -0.5px;
  line-height: 1.2;
}
.stat-label {
  font-size: 12px;
  opacity: 0.85;
  margin: 2px 0;
}
.stat-sub {
  font-size: 11px;
  opacity: 0.7;
}

/* 内容网格 */
.content-grid {
  display: grid;
  grid-template-columns: 1fr 280px;
  gap: 20px;
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-bottom: 1px solid var(--border-color);
}
.card-header-left {
  display: flex;
  align-items: center;
  gap: 10px;
}
.card-title {
  font-size: 15px;
  font-weight: 700;
  color: var(--text-primary);
}
.exam-badge {
  background: var(--primary-light);
  color: var(--primary);
  font-size: 12px;
  font-weight: 500;
  padding: 2px 8px;
  border-radius: 10px;
}

.scores-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
  gap: 12px;
  padding: 20px;
}
.score-item {
  background: var(--bg-base);
  border-radius: var(--radius-sm);
  padding: 12px;
  text-align: center;
  transition: var(--transition);
}
.score-item:hover {
  background: var(--primary-light);
  transform: translateY(-2px);
}
.score-subject {
  font-size: 12px;
  color: var(--text-secondary);
  margin-bottom: 6px;
}
.score-value {
  font-size: 24px;
  font-weight: 800;
  line-height: 1;
}
.score-excellent { color: #52c41a; }
.score-good { color: var(--primary); }
.score-pass { color: var(--warning); }
.score-fail { color: var(--danger); }
.score-max {
  font-size: 11px;
  color: var(--text-muted);
  margin-top: 2px;
}
.score-rank {
  font-size: 11px;
  color: var(--text-secondary);
  background: white;
  border-radius: 8px;
  padding: 2px 6px;
  margin-top: 4px;
  display: inline-block;
}
.exam-remark {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 10px 20px 16px;
  font-size: 13px;
  color: var(--text-secondary);
  border-top: 1px solid var(--border-color);
}

/* 快捷操作 */
.quick-actions-panel {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.quick-entry-card {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 16px;
  cursor: pointer;
}
.quick-entry-card:hover {
  border-color: var(--primary) !important;
}
.quick-icon {
  width: 40px;
  height: 40px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  flex-shrink: 0;
}
.entry-icon { background: #e8edff; }
.list-icon { background: #f6ffed; }
.chart-icon { background: #fff7e6; }
.profile-icon { background: #f9f0ff; }
.quick-info { flex: 1 }
.quick-title {
  font-size: 13px;
  font-weight: 600;
  color: var(--text-primary);
}
.quick-sub {
  font-size: 11px;
  color: var(--text-muted);
}
.quick-arrow { color: var(--text-muted); }

/* 功能卡片（未创建学生时） */
.feature-cards {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  gap: 16px;
  margin-top: 8px;
}
.feature-item {
  padding: 24px 16px;
  text-align: center;
  cursor: default;
}
.feature-icon {
  font-size: 36px;
  margin-bottom: 12px;
}
.feature-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 6px;
}
.feature-desc {
  font-size: 12px;
  color: var(--text-muted);
  line-height: 1.5;
}

@media (max-width: 1024px) {
  .content-grid {
    grid-template-columns: 1fr;
  }
  .quick-actions-panel {
    display: grid;
    grid-template-columns: 1fr 1fr;
  }
}
@media (max-width: 600px) {
  .stats-row {
    grid-template-columns: 1fr 1fr;
  }
  .quick-actions-panel {
    grid-template-columns: 1fr 1fr;
  }
}
</style>
