<template>
  <div class="score-entry fade-in-up">
    <div class="page-header">
      <h2 class="page-title">{{ isEdit ? '编辑成绩' : '录入新成绩' }}</h2>
      <p class="page-subtitle">{{ isEdit ? '修改考试成绩记录' : '记录孩子的考试成绩' }}</p>
    </div>

    <!-- 无学生提示 -->
    <EmptyState
      v-if="!hasStudent"
      icon="👤"
      title="请先创建学生档案"
      description="去学生档案页面创建学生"
      action-label="去创建"
      @action="$router.push('/profile')"
    />

    <div v-else>
      <div class="entry-form-wrapper">
        <!-- 基本信息卡片 -->
        <div class="card form-card">
          <div class="form-section-title">
            <span class="section-icon">📋</span>
            考试基本信息
          </div>
          <el-form :model="form" :rules="rules" ref="formRef" label-width="90px">
            <div class="form-row">
              <el-form-item label="考试名称" prop="name">
                <el-input v-model="form.name" placeholder="如：第一次月考、期中考试" />
              </el-form-item>
              <el-form-item label="考试日期" prop="date">
                <el-date-picker
                  v-model="form.date"
                  type="date"
                  placeholder="选择日期"
                  style="width:100%"
                  format="YYYY年MM月DD日"
                  value-format="YYYY-MM-DD"
                  :disabled-date="disabledDate"
                />
              </el-form-item>
            </div>
            <div class="form-row">
              <el-form-item label="所属学期" prop="semesterId">
                <el-select v-model="form.semesterId" placeholder="选择学期" style="width:100%">
                  <el-option
                    v-for="sem in semesters"
                    :key="sem.id"
                    :label="sem.name"
                    :value="sem.id"
                  />
                </el-select>
              </el-form-item>
              <el-form-item label="备注">
                <el-input v-model="form.remark" placeholder="可填写考试总体评价（可选）" />
              </el-form-item>
            </div>
          </el-form>
        </div>

        <!-- 成绩录入卡片 -->
        <div class="card form-card">
          <div class="form-section-title">
            <span class="section-icon">🎯</span>
            各科目成绩
          </div>
          <div class="scores-form">
            <div
              v-for="subject in currentSubjects"
              :key="subject.id"
              class="score-row"
            >
              <div class="score-subject-info">
                <div class="score-subject-name">{{ subject.name }}</div>
                <span class="score-type-tag" :class="`type-${subject.scoreType}`">
                  满分 {{ subject.scoreType === 'grade' ? '等级' : subject.maxScore }}
                </span>
              </div>

              <!-- 等级制 -->
              <div class="score-input-area" v-if="subject.scoreType === 'grade'">
                <el-select
                  v-model="scoreInputs[subject.id].score"
                  placeholder="选择等级"
                  style="width: 120px"
                >
                  <el-option label="A（优秀）" value="A" />
                  <el-option label="B（良好）" value="B" />
                  <el-option label="C（合格）" value="C" />
                  <el-option label="D（待改进）" value="D" />
                </el-select>
              </div>

              <!-- 数值制 -->
              <div class="score-input-area" v-else>
                <el-input-number
                  v-model="scoreInputs[subject.id].score"
                  :min="0"
                  :max="subject.maxScore || 100"
                  :precision="1"
                  placeholder="分数"
                  style="width: 120px"
                  controls-position="right"
                />
                <span class="score-max-label">/ {{ subject.maxScore || 100 }} 分</span>
              </div>

              <div class="rank-inputs">
                <el-input-number
                  v-model="scoreInputs[subject.id].rank"
                  :min="1"
                  :max="200"
                  placeholder="班级排名"
                  style="width: 110px"
                  controls-position="right"
                />
                <span class="rank-label">班级排名（可选）</span>
              </div>
            </div>

            <div class="no-subjects" v-if="!currentSubjects.length">
              <el-empty description="请先在学生档案中添加科目" />
            </div>
          </div>
        </div>

        <!-- 操作按钮 -->
        <div class="form-actions">
          <el-button size="large" @click="$router.back()">返回</el-button>
          <el-button type="primary" size="large" @click="handleSave" :loading="saving">
            <el-icon><Check /></el-icon>
            {{ isEdit ? '保存修改' : '保存成绩' }}
          </el-button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, reactive } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useStudentStore } from '@/stores/student'
import { useExamStore } from '@/stores/exam'
import EmptyState from '@/components/EmptyState.vue'
import { ElMessage } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'

const route = useRoute()
const router = useRouter()
const studentStore = useStudentStore()
const examStore = useExamStore()

const isEdit = computed(() => !!route.params.id)
const hasStudent = computed(() => !!studentStore.currentStudent)

const formRef = ref<FormInstance>()
const saving = ref(false)

const form = ref({
  name: '',
  date: '',
  semesterId: '',
  remark: ''
})

const rules: FormRules = {
  name: [{ required: true, message: '请输入考试名称', trigger: 'blur' }],
  date: [{ required: true, message: '请选择考试日期', trigger: 'change' }],
  semesterId: [{ required: true, message: '请选择所属学期', trigger: 'change' }]
}

const scoreInputs = reactive<Record<string, { score: number | string, rank?: number }>>({})

const currentSubjects = computed(() => studentStore.currentStudent?.subjects || [])
const semesters = computed(() => studentStore.currentStudent?.semesters || [])

onMounted(() => {
  // 设置默认学期
  const defaultSem = semesters.value.find(s => s.isDefault) || semesters.value[0]
  if (defaultSem) form.value.semesterId = defaultSem.id

  // 初始化成绩输入
  currentSubjects.value.forEach(s => {
    scoreInputs[s.id] = { score: s.scoreType === 'grade' ? '' : 0, rank: undefined }
  })

  // 如果是编辑模式，加载已有数据
  if (isEdit.value && route.params.id) {
    const exam = examStore.findById(route.params.id as string)
    if (exam) {
      form.value = {
        name: exam.name,
        date: exam.date,
        semesterId: exam.semesterId,
        remark: exam.remark || ''
      }
      exam.scores.forEach(s => {
        scoreInputs[s.subjectId] = { score: s.score, rank: s.rank }
      })
    }
  }
})

function disabledDate(date: Date) {
  return date.getTime() > Date.now()
}

async function handleSave() {
  await formRef.value?.validate()

  // 验证成绩
  const validSubjects = currentSubjects.value.filter(s => {
    const input = scoreInputs[s.id]
    if (!input) return false
    if (s.scoreType === 'grade') return !!input.score
    return input.score !== undefined && input.score !== null && (input.score as number) >= 0
  })

  if (validSubjects.length === 0) {
    ElMessage.warning('请至少录入一门科目的成绩')
    return
  }

  const scores = validSubjects.map(s => ({
    subjectId: s.id,
    score: scoreInputs[s.id].score,
    rank: scoreInputs[s.id].rank || undefined,
    totalRank: undefined
  }))

  saving.value = true
  try {
    if (isEdit.value && route.params.id) {
      const exam = examStore.findById(route.params.id as string)
      if (exam) {
        examStore.updateExam({
          ...exam,
          ...form.value,
          scores
        })
        ElMessage.success('成绩已更新')
      }
    } else {
      examStore.createExam({
        studentId: studentStore.currentStudentId!,
        ...form.value,
        scores
      })
      ElMessage.success('成绩录入成功！')
    }
    router.push('/score/list')
  } finally {
    saving.value = false
  }
}
</script>

<style scoped>
.entry-form-wrapper {
  max-width: 880px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.form-card {
  padding: 0;
}
.form-section-title {
  padding: 16px 24px;
  font-size: 15px;
  font-weight: 700;
  color: var(--text-primary);
  border-bottom: 1px solid var(--border-color);
  display: flex;
  align-items: center;
  gap: 8px;
}
.section-icon { font-size: 18px; }

.el-form {
  padding: 20px 24px;
}
.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0 24px;
}

.scores-form {
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.score-row {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 14px 16px;
  background: var(--bg-base);
  border-radius: var(--radius-sm);
  flex-wrap: wrap;
  transition: var(--transition);
}
.score-row:hover {
  background: var(--primary-light);
}
.score-subject-info {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 110px;
}
.score-subject-name {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
}
.score-type-tag {
  font-size: 11px;
  padding: 2px 6px;
  border-radius: 6px;
}
.type-100 { background: #e8edff; color: var(--primary); }
.type-150 { background: #fff7e6; color: var(--warning); }
.type-grade { background: #f6ffed; color: var(--success); }
.score-input-area {
  display: flex;
  align-items: center;
  gap: 8px;
}
.score-max-label {
  font-size: 13px;
  color: var(--text-muted);
  white-space: nowrap;
}
.rank-inputs {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-left: auto;
}
.rank-label {
  font-size: 12px;
  color: var(--text-muted);
  white-space: nowrap;
}
.no-subjects {
  padding: 20px;
  text-align: center;
}
.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding: 4px 0;
}

@media (max-width: 768px) {
  .form-row {
    grid-template-columns: 1fr;
  }
  .score-row {
    flex-direction: column;
    align-items: flex-start;
  }
  .rank-inputs {
    margin-left: 0;
  }
}
</style>
