<template>
  <div class="settings-page fade-in-up">
    <div class="page-header">
      <h2 class="page-title">设置</h2>
      <p class="page-subtitle">数据管理与偏好设置</p>
    </div>

    <div class="settings-grid">
      <!-- 数据备份 -->
      <div class="card settings-card">
        <div class="settings-section-header">
          <div class="settings-icon export-icon">💾</div>
          <div>
            <h3 class="settings-title">数据备份</h3>
            <p class="settings-desc">将所有数据导出为 JSON 文件，用于备份或迁移</p>
          </div>
        </div>
        <div class="settings-body">
          <div class="info-row">
            <span class="info-label">学生数量</span>
            <span class="info-value">{{ studentCount }} 人</span>
          </div>
          <div class="info-row">
            <span class="info-label">考试记录</span>
            <span class="info-value">{{ examCount }} 次</span>
          </div>
          <el-button type="primary" @click="handleExport" class="action-btn">
            <el-icon><Download /></el-icon>
            导出数据（JSON）
          </el-button>
        </div>
      </div>

      <!-- 数据恢复 -->
      <div class="card settings-card">
        <div class="settings-section-header">
          <div class="settings-icon import-icon">📥</div>
          <div>
            <h3 class="settings-title">数据恢复</h3>
            <p class="settings-desc">从 JSON 备份文件恢复数据（将覆盖现有数据）</p>
          </div>
        </div>
        <div class="settings-body">
          <div class="warning-tip">
            <el-icon><WarningFilled /></el-icon>
            <span>导入数据将覆盖所有现有数据，请谨慎操作</span>
          </div>
          <input
            ref="fileInputRef"
            type="file"
            accept=".json"
            style="display:none"
            @change="handleFileSelected"
          />
          <el-button @click="fileInputRef?.click()" class="action-btn">
            <el-icon><Upload /></el-icon>
            选择备份文件导入
          </el-button>
        </div>
      </div>

      <!-- 数据清除 -->
      <div class="card settings-card danger-card">
        <div class="settings-section-header">
          <div class="settings-icon clear-icon">🗑️</div>
          <div>
            <h3 class="settings-title">清除所有数据</h3>
            <p class="settings-desc">删除所有学生档案和成绩记录，恢复初始状态</p>
          </div>
        </div>
        <div class="settings-body">
          <div class="danger-tip">
            <el-icon><WarningFilled /></el-icon>
            <span>此操作不可撤销，所有数据将永久删除</span>
          </div>
          <el-button type="danger" @click="clearVisible = true" class="action-btn">
            <el-icon><Delete /></el-icon>
            清除所有数据
          </el-button>
        </div>
      </div>

      <!-- 关于 -->
      <div class="card settings-card">
        <div class="settings-section-header">
          <div class="settings-icon about-icon">ℹ️</div>
          <div>
            <h3 class="settings-title">关于应用</h3>
            <p class="settings-desc">家庭学业管理助手</p>
          </div>
        </div>
        <div class="settings-body">
          <div class="about-items">
            <div class="info-row">
              <span class="info-label">版本</span>
              <span class="info-value">v1.0.0</span>
            </div>
            <div class="info-row">
              <span class="info-label">数据存储</span>
              <span class="info-value">本地 localStorage</span>
            </div>
            <div class="info-row">
              <span class="info-label">技术栈</span>
              <span class="info-value">Vue3 + TypeScript + Pinia</span>
            </div>
            <div class="info-row">
              <span class="info-label">隐私</span>
              <span class="info-value">✅ 所有数据仅存于本地设备</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 清除确认 -->
    <DeleteConfirmDialog
      v-model="clearVisible"
      title="清除所有数据"
      message="确认清除全部学生档案和成绩记录？"
      warning="此操作永久删除所有数据，不可恢复！建议先备份。"
      @confirm="doClear"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useStudentStore } from '@/stores/student'
import { useExamStore } from '@/stores/exam'
import DeleteConfirmDialog from '@/components/DeleteConfirmDialog.vue'
import { exportBackup, importBackup } from '@/services/storage'
import { ElMessage } from 'element-plus'

const studentStore = useStudentStore()
const examStore = useExamStore()

const studentCount = computed(() => studentStore.students.length)
const examCount = computed(() => examStore.exams.length)

const fileInputRef = ref<HTMLInputElement | null>(null)
const clearVisible = ref(false)

function handleExport() {
  const data = exportBackup()
  const blob = new Blob([data], { type: 'application/json;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const now = new Date()
  const dateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
  const a = document.createElement('a')
  a.href = url
  a.download = `study-backup-${dateStr}.json`
  a.style.display = 'none'
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  setTimeout(() => URL.revokeObjectURL(url), 1000)
  ElMessage.success('数据导出成功！')
}

function handleFileSelected(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  const reader = new FileReader()
  reader.onload = (e) => {
    const text = e.target?.result as string
    const result = importBackup(text)
    if (result.success) {
      studentStore.loadStudents()
      if (studentStore.currentStudentId) {
        examStore.loadExams(studentStore.currentStudentId)
      }
      ElMessage.success('数据导入成功！')
    } else {
      ElMessage.error(`导入失败：${result.error}`)
    }
    input.value = ''
  }
  reader.readAsText(file)
}

function doClear() {
  localStorage.clear()
  studentStore.loadStudents()
  examStore.loadExams()
  ElMessage.success('数据已清除，页面将刷新')
  setTimeout(() => { location.reload() }, 1000)
}
</script>

<style scoped>
.settings-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}
.settings-card { padding: 0; }
.danger-card { border-color: #ffccc7 !important; }

.settings-section-header {
  display: flex;
  align-items: flex-start;
  gap: 14px;
  padding: 20px 20px 0;
}
.settings-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  flex-shrink: 0;
}
.export-icon { background: #e8edff; }
.import-icon { background: #f6ffed; }
.clear-icon { background: #fff2f0; }
.about-icon { background: #f0f5ff; }

.settings-title { font-size: 15px; font-weight: 700; color: var(--text-primary); }
.settings-desc { font-size: 12px; color: var(--text-secondary); margin-top: 3px; }

.settings-body {
  padding: 16px 20px 20px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.info-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 13px;
  padding: 6px 0;
  border-bottom: 1px solid var(--border-color);
}
.info-row:last-child { border-bottom: none; }
.info-label { color: var(--text-secondary); }
.info-value { font-weight: 600; color: var(--text-primary); }

.warning-tip, .danger-tip {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  padding: 8px 12px;
  border-radius: var(--radius-sm);
}
.warning-tip {
  background: #fffbe6;
  color: var(--warning);
  border: 1px solid #ffe58f;
}
.danger-tip {
  background: #fff2f0;
  color: var(--danger);
  border: 1px solid #ffccc7;
}
.action-btn { width: 100%; }
.about-items { display: flex; flex-direction: column; }

@media (max-width: 768px) {
  .settings-grid { grid-template-columns: 1fr; }
}
</style>
