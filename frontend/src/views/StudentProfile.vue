<template>
  <div class="student-profile fade-in-up">
    <!-- 无学生时创建引导 -->
    <div v-if="studentStore.students.length === 0">
      <EmptyState
        icon="👤"
        title="还没有学生档案"
        description="创建第一个学生档案，开始记录学习成长"
        action-label="创建学生档案"
        action-icon="Plus"
        @action="openCreateDialog"
      />
    </div>

    <div v-else>
      <!-- 学生基本信息 -->
      <div class="card student-info-card">
        <div class="card-header">
          <div class="card-header-left">
            <div class="student-avatar">
              {{ studentStore.currentStudent?.name?.[0] || '？' }}
            </div>
            <div>
              <h3 class="card-title">{{ studentStore.currentStudent?.name }}</h3>
              <div class="student-meta">
                <span class="badge badge-primary">{{ studentStore.currentStudent?.stage }}</span>
                <span class="badge badge-primary" style="margin-left:6px">{{ studentStore.currentStudent?.grade }}</span>
              </div>
            </div>
          </div>
          <div class="card-actions">
            <el-button size="small" @click="openEditDialog">
              <el-icon><Edit /></el-icon> 编辑信息
            </el-button>
            <el-button size="small" type="primary" @click="openCreateDialog">
              <el-icon><Plus /></el-icon> 添加学生
            </el-button>
          </div>
        </div>
      </div>

      <!-- 两列布局 -->
      <div class="profile-grid">
        <!-- 科目管理 -->
        <div class="card subject-card">
          <div class="card-header-simple">
            <h3 class="section-title">📚 科目管理</h3>
            <el-button size="small" type="primary" text @click="openAddSubjectDialog">
              <el-icon><Plus /></el-icon> 添加科目
            </el-button>
          </div>

          <div class="subject-list">
            <div
              v-for="subject in currentSubjects"
              :key="subject.id"
              class="subject-row"
            >
              <div class="subject-info">
                <span class="subject-name">{{ subject.name }}</span>
                <span class="subject-type-badge" :class="`type-${subject.scoreType}`">
                  {{ scoreTypeLabel(subject.scoreType) }}
                </span>
              </div>
              <div class="subject-actions">
                <el-button link size="small" @click="editSubject(subject)">
                  <el-icon><Edit /></el-icon>
                </el-button>
                <el-button link size="small" type="danger" @click="confirmDeleteSubject(subject.id)">
                  <el-icon><Delete /></el-icon>
                </el-button>
              </div>
            </div>
            <EmptyState
              v-if="!currentSubjects.length"
              icon="📚"
              title="还没有科目"
              description="点击上方添加科目"
            />
          </div>
        </div>

        <!-- 学期管理 -->
        <div class="card semester-card">
          <div class="card-header-simple">
            <h3 class="section-title">📅 学期管理</h3>
            <el-button size="small" type="primary" text @click="openAddSemesterDialog">
              <el-icon><Plus /></el-icon> 创建学期
            </el-button>
          </div>

          <div class="semester-list">
            <div
              v-for="sem in currentSemesters"
              :key="sem.id"
              class="semester-row"
              :class="{ 'is-default': sem.isDefault }"
            >
              <div class="semester-info">
                <div class="semester-name">{{ sem.name }}</div>
                <span class="default-badge" v-if="sem.isDefault">当前学期</span>
              </div>
              <div class="semester-actions">
                <el-button link size="small" v-if="!sem.isDefault" @click="setDefault(sem.id)">
                  设为默认
                </el-button>
                <el-button link size="small" type="danger" @click="confirmDeleteSemester(sem.id)">
                  <el-icon><Delete /></el-icon>
                </el-button>
              </div>
            </div>
            <EmptyState
              v-if="!currentSemesters.length"
              icon="📅"
              title="还没有学期"
              description="创建当前学年学期"
            />
          </div>
        </div>
      </div>
    </div>

    <!-- 学生编辑/创建对话框 -->
    <el-dialog
      v-model="studentDialogVisible"
      :title="editingStudent ? '编辑学生信息' : '创建学生档案'"
      width="480px"
      align-center
    >
      <el-form :model="studentForm" :rules="studentRules" ref="studentFormRef" label-width="80px">
        <el-form-item label="姓名" prop="name">
          <el-input v-model="studentForm.name" placeholder="请输入学生姓名" />
        </el-form-item>
        <el-form-item label="学段" prop="stage">
          <el-select v-model="studentForm.stage" style="width:100%" @change="onStageChange">
            <el-option label="小学" value="小学" />
            <el-option label="初中" value="初中" />
            <el-option label="高中" value="高中" />
          </el-select>
        </el-form-item>
        <el-form-item label="年级" prop="grade">
          <el-select v-model="studentForm.grade" style="width:100%">
            <el-option v-for="g in gradeOptions" :key="g" :label="g" :value="g" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="studentDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveStudentInfo">保存</el-button>
      </template>
    </el-dialog>

    <!-- 添加科目对话框 -->
    <el-dialog
      v-model="subjectDialogVisible"
      :title="editingSubject ? '编辑科目' : '添加科目'"
      width="420px"
      align-center
    >
      <el-form :model="subjectForm" :rules="subjectRules" ref="subjectFormRef" label-width="80px">
        <el-form-item label="科目名称" prop="name">
          <el-input v-model="subjectForm.name" placeholder="如：语文、数学" />
        </el-form-item>
        <el-form-item label="计分方式" prop="scoreType">
          <el-select v-model="subjectForm.scoreType" style="width:100%" @change="onScoreTypeChange">
            <el-option label="百分制 (满分100)" value="100" />
            <el-option label="150分制 (满分150)" value="150" />
            <el-option label="等级制 (A/B/C/D)" value="grade" />
          </el-select>
        </el-form-item>
        <el-form-item label="满分分值" v-if="subjectForm.scoreType !== 'grade'">
          <el-input-number v-model="subjectForm.maxScore" :min="1" :max="300" style="width:100%" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="subjectDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveSubject">保存</el-button>
      </template>
    </el-dialog>

    <!-- 创建学期对话框 -->
    <el-dialog v-model="semesterDialogVisible" title="创建学期" width="440px" align-center>
      <el-form :model="semesterForm" :rules="semesterRules" ref="semesterFormRef" label-width="80px">
        <el-form-item label="学年" prop="year">
          <el-input v-model="semesterForm.year" placeholder="如：2024-2025" />
        </el-form-item>
        <el-form-item label="学期" prop="term">
          <el-select v-model="semesterForm.term" style="width:100%" @change="updateSemesterName">
            <el-option label="第一学期" value="第一学期" />
            <el-option label="第二学期" value="第二学期" />
          </el-select>
        </el-form-item>
        <el-form-item label="学期名称" prop="name">
          <el-input v-model="semesterForm.name" placeholder="自动生成，可修改" />
        </el-form-item>
        <el-form-item label="设为默认">
          <el-switch v-model="semesterForm.isDefault" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="semesterDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveSemester">创建</el-button>
      </template>
    </el-dialog>

    <!-- 删除确认 -->
    <DeleteConfirmDialog
      v-model="deleteSubjectVisible"
      title="删除科目"
      message="删除科目后，该科目下的历史成绩数据将无法正确展示。"
      warning="此操作不可撤销！"
      @confirm="doDeleteSubject"
    />
    <DeleteConfirmDialog
      v-model="deleteSemesterVisible"
      title="删除学期"
      message="确认删除此学期？相关考试记录将不受影响。"
      @confirm="doDeleteSemester"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useStudentStore } from '@/stores/student'
import type { Subject, ScoreType } from '@/types'
import EmptyState from '@/components/EmptyState.vue'
import DeleteConfirmDialog from '@/components/DeleteConfirmDialog.vue'
import { ElMessage } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'

const studentStore = useStudentStore()

// 学生对话框
const studentDialogVisible = ref(false)
const editingStudent = ref(false)
const studentFormRef = ref<FormInstance>()
const studentForm = ref({ name: '', stage: '初中' as any, grade: '初一' })
const studentRules: FormRules = {
  name: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
  stage: [{ required: true, message: '请选择学段', trigger: 'change' }],
  grade: [{ required: true, message: '请选择年级', trigger: 'change' }],
}

const gradeOptions = computed(() => {
  const s = studentForm.value.stage
  if (s === '小学') return ['一年级','二年级','三年级','四年级','五年级','六年级']
  if (s === '初中') return ['初一','初二','初三']
  return ['高一','高二','高三']
})

function onStageChange() {
  studentForm.value.grade = gradeOptions.value[0]
}

function openCreateDialog() {
  editingStudent.value = false
  studentForm.value = { name: '', stage: '初中', grade: '初一' }
  studentDialogVisible.value = true
}
function openEditDialog() {
  const s = studentStore.currentStudent
  if (!s) return
  editingStudent.value = true
  studentForm.value = { name: s.name, stage: s.stage, grade: s.grade }
  studentDialogVisible.value = true
}
async function saveStudentInfo() {
  await studentFormRef.value?.validate()
  if (editingStudent.value && studentStore.currentStudent) {
    const updated = { ...studentStore.currentStudent, ...studentForm.value }
    studentStore.updateStudent(updated)
    ElMessage.success('学生信息已更新')
  } else {
    studentStore.createStudent({
      ...studentForm.value,
      subjects: [],
      semesters: []
    })
    ElMessage.success('学生档案创建成功')
  }
  studentDialogVisible.value = false
}

// 科目管理
const currentSubjects = computed(() => studentStore.currentStudent?.subjects || [])
const subjectDialogVisible = ref(false)
const editingSubject = ref<Subject | null>(null)
const subjectFormRef = ref<FormInstance>()
const subjectForm = ref({ name: '', scoreType: '100' as ScoreType, maxScore: 100 })
const subjectRules: FormRules = {
  name: [{ required: true, message: '请输入科目名称', trigger: 'blur' }],
  scoreType: [{ required: true, message: '请选择计分方式', trigger: 'change' }]
}
const deleteSubjectVisible = ref(false)
const deletingSubjectId = ref<string>('')

function scoreTypeLabel(t: ScoreType) {
  if (t === '100') return '百分制'
  if (t === '150') return '150分'
  return '等级制'
}
function onScoreTypeChange(val: ScoreType) {
  if (val === '100') subjectForm.value.maxScore = 100
  else if (val === '150') subjectForm.value.maxScore = 150
}
function openAddSubjectDialog() {
  editingSubject.value = null
  subjectForm.value = { name: '', scoreType: '100', maxScore: 100 }
  subjectDialogVisible.value = true
}
function editSubject(s: Subject) {
  editingSubject.value = s
  subjectForm.value = { name: s.name, scoreType: s.scoreType, maxScore: s.maxScore || 100 }
  subjectDialogVisible.value = true
}
async function saveSubject() {
  await subjectFormRef.value?.validate()
  if (editingSubject.value) {
    studentStore.updateSubject({ ...editingSubject.value, ...subjectForm.value })
    ElMessage.success('科目已更新')
  } else {
    studentStore.addSubject(subjectForm.value)
    ElMessage.success('科目已添加')
  }
  subjectDialogVisible.value = false
}
function confirmDeleteSubject(id: string) {
  deletingSubjectId.value = id
  deleteSubjectVisible.value = true
}
function doDeleteSubject() {
  studentStore.removeSubject(deletingSubjectId.value)
  ElMessage.success('科目已删除')
}

// 学期管理
const currentSemesters = computed(() => studentStore.currentStudent?.semesters || [])
const semesterDialogVisible = ref(false)
const semesterFormRef = ref<FormInstance>()
const semesterForm = ref({ year: '', term: '第一学期' as any, name: '', isDefault: false })
const semesterRules: FormRules = {
  year: [{ required: true, message: '请输入学年，如2024-2025', trigger: 'blur' }],
  term: [{ required: true, trigger: 'change' }],
  name: [{ required: true, message: '请输入学期名称', trigger: 'blur' }]
}
const deleteSemesterVisible = ref(false)
const deletingSemesterId = ref<string>('')

function updateSemesterName() {
  semesterForm.value.name = `${semesterForm.value.year}学年${semesterForm.value.term}`
}
function openAddSemesterDialog() {
  semesterForm.value = { year: '', term: '第一学期', name: '', isDefault: true }
  semesterDialogVisible.value = true
}
async function saveSemester() {
  await semesterFormRef.value?.validate()
  studentStore.addSemester(semesterForm.value)
  ElMessage.success('学期创建成功')
  semesterDialogVisible.value = false
}
function setDefault(id: string) {
  studentStore.setDefaultSemester(id)
  ElMessage.success('已设为默认学期')
}
function confirmDeleteSemester(id: string) {
  deletingSemesterId.value = id
  deleteSemesterVisible.value = true
}
function doDeleteSemester() {
  studentStore.removeSemester(deletingSemesterId.value)
  ElMessage.success('学期已删除')
}
</script>

<style scoped>
.student-info-card .card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 24px;
  flex-wrap: wrap;
  gap: 12px;
}
.card-header-left {
  display: flex;
  align-items: center;
  gap: 16px;
}
.card-actions {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}
.student-avatar {
  width: 52px;
  height: 52px;
  border-radius: 50%;
  background: linear-gradient(135deg, var(--primary) 0%, #8b5cf6 100%);
  color: white;
  font-size: 22px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
}
.student-meta {
  margin-top: 6px;
  display: flex;
  gap: 4px;
}

.profile-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  margin-top: 20px;
}

.card-header-simple {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-bottom: 1px solid var(--border-color);
}
.section-title {
  font-size: 15px;
  font-weight: 700;
  color: var(--text-primary);
}

.subject-list, .semester-list {
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-height: 100px;
}
.subject-row, .semester-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 12px;
  border-radius: var(--radius-sm);
  background: var(--bg-base);
  transition: var(--transition);
}
.subject-row:hover, .semester-row:hover {
  background: var(--primary-light);
}
.semester-row.is-default {
  background: #f0f4ff;
  border: 1px solid #c5d3ff;
}
.subject-info, .semester-info {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 1;
}
.subject-name {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
}
.subject-type-badge {
  font-size: 11px;
  padding: 2px 7px;
  border-radius: 8px;
}
.type-100 { background: #e8edff; color: var(--primary); }
.type-150 { background: #fff7e6; color: var(--warning); }
.type-grade { background: #f6ffed; color: var(--success); }
.subject-actions, .semester-actions {
  display: flex;
  align-items: center;
  gap: 4px;
}
.semester-name {
  font-size: 13px;
  font-weight: 500;
  color: var(--text-primary);
}
.default-badge {
  font-size: 11px;
  background: var(--primary);
  color: white;
  padding: 2px 8px;
  border-radius: 10px;
}

@media (max-width: 768px) {
  .profile-grid {
    grid-template-columns: 1fr;
  }
}
</style>
