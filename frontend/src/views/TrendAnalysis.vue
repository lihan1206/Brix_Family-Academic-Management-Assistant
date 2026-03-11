<template>
  <div class="trend-analysis fade-in-up">
    <div class="page-header">
      <h2 class="page-title">趋势分析</h2>
      <p class="page-subtitle">查看各科目成绩的历次变化趋势</p>
    </div>

    <EmptyState v-if="!hasStudent" icon="👤" title="请先创建学生档案" action-label="去创建" @action="$router.push('/profile')" />
    <EmptyState v-else-if="!hasExams" icon="📈" title="暂无成绩数据" description="录入成绩后可查看趋势分析" action-label="去录入成绩" @action="$router.push('/score/entry')" />

    <div v-else>
      <!-- 模式切换 Tab -->
      <div class="card mode-tab-card">
        <div class="mode-tabs">
          <div class="mode-tab" :class="{ active: viewMode === 'single' }" @click="viewMode = 'single'">
            <span>📉</span> 单科趋势
          </div>
          <div class="mode-tab" :class="{ active: viewMode === 'compare' }" @click="viewMode = 'compare'">
            <span>📊</span> 多科对比
          </div>
        </div>
      </div>

      <!-- ========= 单科趋势模式 ========= -->
      <template v-if="viewMode === 'single'">
        <div class="card subject-selector-card">
          <div class="selector-title">选择科目</div>
          <div class="subject-tabs">
            <div
              v-for="subject in currentSubjects"
              :key="subject.id"
              class="subject-tab"
              :class="{ active: selectedSubjectId === subject.id }"
              @click="selectSubject(subject.id)"
            >{{ subject.name }}</div>
          </div>
        </div>

        <div class="card chart-card" v-if="selectedSubject">
          <div class="card-header-simple">
            <div>
              <h3 class="section-title">{{ selectedSubject.name }} 成绩趋势</h3>
              <div class="chart-stats" v-if="singleStats">
                <span class="stat-item">最高 <b class="excellent">{{ singleStats.max }}</b></span>
                <span class="stat-item">最低 <b class="fail">{{ singleStats.min }}</b></span>
                <span class="stat-item">平均 <b>{{ singleStats.avg }}</b></span>
                <span class="stat-item">满分 <b>{{ selectedSubject.maxScore || 100 }}</b></span>
              </div>
            </div>
          </div>
          <div class="chart-container"><canvas ref="singleCanvas" /></div>
        </div>

        <div class="card table-card" v-if="selectedSubject">
          <div class="card-header-simple">
            <h3 class="section-title">{{ selectedSubject.name }} 详细数据</h3>
          </div>
          <el-table :data="singleTableData" style="width:100%" stripe>
            <el-table-column label="考试名称" prop="examName" />
            <el-table-column label="考试日期" prop="date" width="120" />
            <el-table-column label="成绩" prop="score">
              <template #default="{ row }">
                <span :class="row.levelClass" style="font-weight:700">{{ row.score }}</span>
              </template>
            </el-table-column>
            <el-table-column label="得分率" width="90">
              <template #default="{ row }"><span :class="row.levelClass">{{ row.percentage }}%</span></template>
            </el-table-column>
            <el-table-column label="班级排名" width="100">
              <template #default="{ row }">
                <span v-if="row.rank">第 {{ row.rank }} 名</span><span v-else class="text-muted">—</span>
              </template>
            </el-table-column>
            <el-table-column label="环比" width="90">
              <template #default="{ row, $index }">
                <span v-if="$index < singleTableData.length - 1">
                  <span v-if="row.change > 0" class="excellent">+{{ row.change }}</span>
                  <span v-else-if="row.change < 0" class="fail">{{ row.change }}</span>
                  <span v-else class="text-muted">持平</span>
                </span>
                <span v-else class="text-muted">首次</span>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </template>

      <!-- ========= 多科对比模式 ========= -->
      <template v-else>
        <!-- 科目多选 -->
        <div class="card subject-selector-card">
          <div class="selector-title">
            选择对比科目
            <span class="selector-hint">（可多选，最多 8 科）</span>
          </div>
          <div class="subject-tabs">
            <div
              v-for="subject in currentSubjects"
              :key="subject.id"
              class="subject-tab multi"
              :class="{ active: compareSubjectIds.includes(subject.id) }"
              @click="toggleCompareSubject(subject.id)"
            >
              <span class="check-dot" v-if="compareSubjectIds.includes(subject.id)">✓</span>
              {{ subject.name }}
            </div>
          </div>
        </div>

        <!-- 对比折线图 -->
        <div class="card chart-card">
          <div class="card-header-simple">
            <h3 class="section-title">📊 多科成绩对比（得分率）</h3>
            <p class="section-sub">以得分率（%）统一量纲，方便跨科目比较</p>
          </div>
          <div class="chart-container"><canvas ref="compareCanvas" /></div>
        </div>

        <!-- 对比统计表格 -->
        <div class="card table-card">
          <div class="card-header-simple">
            <h3 class="section-title">各科目汇总统计</h3>
          </div>
          <el-table :data="compareTableData" style="width:100%" stripe>
            <el-table-column label="科目" prop="name">
              <template #default="{ row }">
                <div class="subject-name-cell">
                  <span class="color-dot" :style="{ background: row.color }"></span>
                  {{ row.name }}
                </div>
              </template>
            </el-table-column>
            <el-table-column label="最高分" prop="max">
              <template #default="{ row }"><span class="excellent">{{ row.max }}</span></template>
            </el-table-column>
            <el-table-column label="最低分" prop="min">
              <template #default="{ row }"><span class="fail">{{ row.min }}</span></template>
            </el-table-column>
            <el-table-column label="平均分" prop="avg" />
            <el-table-column label="平均得分率" prop="avgPct">
              <template #default="{ row }">
                <div class="pct-bar-wrap">
                  <div class="pct-bar" :style="{ width: row.avgPct + '%', background: row.color }"></div>
                  <span class="pct-label">{{ row.avgPct }}%</span>
                </div>
              </template>
            </el-table-column>
            <el-table-column label="趋势" width="90">
              <template #default="{ row }">
                <span v-if="row.trend > 0" class="excellent">↑ 上升</span>
                <span v-else-if="row.trend < 0" class="fail">↓ 下降</span>
                <span v-else class="text-muted">— 平稳</span>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch, nextTick } from 'vue'
import { useStudentStore } from '@/stores/student'
import { useExamStore } from '@/stores/exam'
import EmptyState from '@/components/EmptyState.vue'
import { Chart, LineElement, PointElement, CategoryScale, LinearScale, Tooltip, Legend, LineController, Filler } from 'chart.js'

Chart.register(LineElement, PointElement, CategoryScale, LinearScale, Tooltip, Legend, LineController, Filler)

const studentStore = useStudentStore()
const examStore = useExamStore()

const viewMode = ref<'single' | 'compare'>('single')
const selectedSubjectId = ref<string>('')
const compareSubjectIds = ref<string[]>([])

const singleCanvas = ref<HTMLCanvasElement>()
const compareCanvas = ref<HTMLCanvasElement>()
let singleChart: Chart | null = null
let compareChart: Chart | null = null

// 多科对比配色
const PALETTE = ['#4f7ef8', '#52c41a', '#f5a623', '#8b5cf6', '#ff4d4f', '#00b8d9', '#f759ab', '#fa8c16']

const hasStudent = computed(() => !!studentStore.currentStudent)
const hasExams = computed(() => examStore.exams.length > 0)
const currentSubjects = computed(() => studentStore.currentStudent?.subjects || [])
const selectedSubject = computed(() => currentSubjects.value.find(s => s.id === selectedSubjectId.value))

onMounted(() => {
  if (studentStore.currentStudentId) examStore.loadExams(studentStore.currentStudentId)
  if (currentSubjects.value.length > 0) {
    selectedSubjectId.value = currentSubjects.value[0].id
    // 默认选前3科对比
    compareSubjectIds.value = currentSubjects.value.slice(0, 3).map(s => s.id)
  }
})

function selectSubject(id: string) { selectedSubjectId.value = id }

function toggleCompareSubject(id: string) {
  const idx = compareSubjectIds.value.indexOf(id)
  if (idx >= 0) {
    if (compareSubjectIds.value.length > 1) compareSubjectIds.value.splice(idx, 1)
  } else {
    if (compareSubjectIds.value.length < 8) compareSubjectIds.value.push(id)
  }
}

watch(currentSubjects, (val) => {
  if (val.length > 0 && !selectedSubjectId.value) {
    selectedSubjectId.value = val[0].id
    compareSubjectIds.value = val.slice(0, 3).map(s => s.id)
  }
})

// =================== 单科 ===================
const sortedExams = computed(() =>
  [...examStore.exams].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
)

const subjectExams = computed(() => {
  if (!selectedSubjectId.value) return []
  return sortedExams.value.filter(e => e.scores.some(s => s.subjectId === selectedSubjectId.value))
})

function getLevelClass(ratio: number) {
  if (ratio >= 0.9) return 'excellent'
  if (ratio >= 0.75) return 'good'
  if (ratio >= 0.6) return 'pass'
  return 'fail'
}

const singleTableData = computed(() => {
  const data = subjectExams.value.map((exam, idx) => {
    const entry = exam.scores.find(s => s.subjectId === selectedSubjectId.value)
    const maxScore = selectedSubject.value?.maxScore || 100
    const score = Number(entry?.score || 0)
    const percentage = Math.round((score / maxScore) * 100)
    const prevScore = idx > 0 ? Number(subjectExams.value[idx - 1].scores.find(s => s.subjectId === selectedSubjectId.value)?.score || 0) : score
    return { examName: exam.name, date: exam.date, score, maxScore, percentage, rank: entry?.rank, levelClass: getLevelClass(score / maxScore), change: score - prevScore }
  })
  return data.reverse()
})

const singleStats = computed(() => {
  const scores = subjectExams.value.map(e => Number(e.scores.find(s => s.subjectId === selectedSubjectId.value)?.score || 0))
  if (!scores.length) return null
  return { max: Math.max(...scores), min: Math.min(...scores), avg: (scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1) }
})

function renderSingleChart() {
  if (!singleCanvas.value) return
  if (singleChart) { singleChart.destroy(); singleChart = null }
  const labels = subjectExams.value.map(e => e.name)
  const scores = subjectExams.value.map(e => Number(e.scores.find(s => s.subjectId === selectedSubjectId.value)?.score || 0))
  const maxScore = selectedSubject.value?.maxScore || 100
  singleChart = new Chart(singleCanvas.value, {
    type: 'line',
    data: { labels, datasets: [{ label: selectedSubject.value?.name || '', data: scores, borderColor: '#4f7ef8', backgroundColor: 'rgba(79,126,248,0.1)', borderWidth: 3, pointRadius: 6, pointBackgroundColor: '#4f7ef8', pointBorderColor: 'white', pointBorderWidth: 2, tension: 0.4, fill: true }] },
    options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false }, tooltip: { callbacks: { label: ctx => `${ctx.parsed.y} / ${maxScore} 分` } } }, scales: { y: { min: 0, max: maxScore, grid: { color: 'rgba(0,0,0,0.04)' } }, x: { grid: { display: false } } } }
  })
}

// =================== 多科对比 ===================
const allExamLabels = computed(() => sortedExams.value.map(e => e.name))

const compareTableData = computed(() =>
  compareSubjectIds.value.map((subjectId, i) => {
    const subject = currentSubjects.value.find(s => s.id === subjectId)
    const maxScore = subject?.maxScore || 100
    const scores = sortedExams.value
      .map(e => e.scores.find(s => s.subjectId === subjectId))
      .filter(Boolean)
      .map(s => Number(s!.score))
    if (!scores.length) return null
    const avg = (scores.reduce((a, b) => a + b, 0) / scores.length)
    const trend = scores.length >= 2 ? scores[scores.length - 1] - scores[0] : 0
    return {
      name: subject?.name || subjectId,
      color: PALETTE[i % PALETTE.length],
      max: Math.max(...scores),
      min: Math.min(...scores),
      avg: avg.toFixed(1),
      avgPct: Math.round((avg / maxScore) * 100),
      trend
    }
  }).filter(Boolean)
)

function renderCompareChart() {
  if (!compareCanvas.value) return
  if (compareChart) { compareChart.destroy(); compareChart = null }
  const datasets = compareSubjectIds.value.map((subjectId, i) => {
    const subject = currentSubjects.value.find(s => s.id === subjectId)
    const maxScore = subject?.maxScore || 100
    const color = PALETTE[i % PALETTE.length]
    const data = sortedExams.value.map(e => {
      const s = e.scores.find(s => s.subjectId === subjectId)
      return s ? Math.round((Number(s.score) / maxScore) * 100) : null
    })
    return { label: subject?.name || subjectId, data, borderColor: color, backgroundColor: color + '20', borderWidth: 2.5, pointRadius: 5, pointBackgroundColor: color, pointBorderColor: 'white', pointBorderWidth: 2, tension: 0.4, spanGaps: true }
  })
  compareChart = new Chart(compareCanvas.value, {
    type: 'line',
    data: { labels: allExamLabels.value, datasets },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: {
        legend: { display: true, position: 'top', labels: { usePointStyle: true, padding: 16, font: { size: 12 } } },
        tooltip: { callbacks: { label: ctx => `${ctx.dataset.label}: ${ctx.parsed.y}%` } }
      },
      scales: { y: { min: 0, max: 100, grid: { color: 'rgba(0,0,0,0.04)' }, ticks: { callback: v => v + '%' } }, x: { grid: { display: false } } }
    }
  })
}

watch([selectedSubjectId, () => examStore.exams.length], async () => { await nextTick(); if (viewMode.value === 'single') renderSingleChart() })
watch([compareSubjectIds, () => examStore.exams.length], async () => { await nextTick(); if (viewMode.value === 'compare') renderCompareChart() }, { deep: true })
watch(viewMode, async (mode) => { await nextTick(); if (mode === 'single') renderSingleChart(); else renderCompareChart() })
watch(singleCanvas, async val => { if (val && selectedSubjectId.value) { await nextTick(); renderSingleChart() } })
watch(compareCanvas, async val => { if (val) { await nextTick(); renderCompareChart() } })
</script>

<style scoped>
/* 模式切换 Tab */
.mode-tab-card { padding: 6px; margin-bottom: 16px; }
.mode-tabs { display: flex; gap: 4px; }
.mode-tab {
  flex: 1; text-align: center; padding: 10px 16px; border-radius: 10px;
  font-size: 13px; font-weight: 600; cursor: pointer; color: var(--text-secondary);
  transition: var(--transition); display: flex; align-items: center; justify-content: center; gap: 6px;
}
.mode-tab:hover { background: var(--bg-base); }
.mode-tab.active { background: var(--primary); color: white; }

/* 科目选择器 */
.subject-selector-card { padding: 16px 20px; margin-bottom: 16px; }
.selector-title { font-size: 13px; font-weight: 600; color: var(--text-secondary); margin-bottom: 12px; }
.selector-hint { font-size: 11px; color: var(--text-muted); font-weight: 400; }
.subject-tabs { display: flex; flex-wrap: wrap; gap: 8px; }
.subject-tab {
  padding: 7px 16px; border-radius: 20px; font-size: 13px; font-weight: 500;
  cursor: pointer; background: var(--bg-base); color: var(--text-secondary);
  transition: var(--transition); border: 1px solid transparent; display: flex; align-items: center; gap: 4px;
}
.subject-tab:hover { background: var(--primary-light); color: var(--primary); }
.subject-tab.active { background: var(--primary); color: white; }
.subject-tab.multi.active { background: var(--primary-light); color: var(--primary); border-color: var(--primary); }
.check-dot { font-size: 11px; }

/* 图表 */
.card-header-simple { padding: 16px 20px; border-bottom: 1px solid var(--border-color); }
.section-title { font-size: 15px; font-weight: 700; color: var(--text-primary); }
.section-sub { font-size: 12px; color: var(--text-secondary); margin-top: 3px; }
.chart-stats { display: flex; gap: 16px; margin-top: 6px; flex-wrap: wrap; }
.stat-item { font-size: 13px; color: var(--text-secondary); }
.stat-item b { font-weight: 700; color: var(--text-primary); margin-left: 2px; }
.chart-card, .table-card { padding: 0; margin-bottom: 20px; overflow: hidden; }
.chart-container { height: 300px; padding: 20px; }

.excellent { color: #52c41a; }
.good { color: var(--primary); }
.pass { color: var(--warning); }
.fail { color: var(--danger); }
.text-muted { color: var(--text-muted); }

/* 对比表格 */
.subject-name-cell { display: flex; align-items: center; gap: 8px; }
.color-dot { width: 10px; height: 10px; border-radius: 50%; flex-shrink: 0; }
.pct-bar-wrap { display: flex; align-items: center; gap: 8px; }
.pct-bar { height: 6px; border-radius: 3px; min-width: 4px; max-width: 100px; }
.pct-label { font-size: 12px; font-weight: 600; color: var(--text-primary); }
</style>
