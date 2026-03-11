<template>
  <el-dialog
    v-model="visible"
    width="400px"
    :show-close="false"
    align-center
    class="delete-dialog"
  >
    <div class="dialog-body">
      <div class="danger-icon">
        <el-icon><WarningFilled /></el-icon>
      </div>
      <h3 class="dialog-title">{{ title }}</h3>
      <p class="dialog-message">{{ message }}</p>
      <p class="dialog-warning" v-if="warning">{{ warning }}</p>
    </div>
    <template #footer>
      <div class="dialog-actions">
        <el-button class="cancel-btn" @click="handleCancel">取消</el-button>
        <el-button type="danger" class="confirm-btn" @click="handleConfirm" :loading="loading">
          确认删除
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref } from 'vue'

interface Props {
  title?: string
  message?: string
  warning?: string
}

withDefaults(defineProps<Props>(), {
  title: '确认删除',
  message: '此操作不可撤销，请谨慎操作。',
  warning: ''
})

const emit = defineEmits<{
  confirm: []
  cancel: []
}>()

const visible = defineModel<boolean>({ default: false })
const loading = ref(false)

function handleConfirm() {
  loading.value = true
  setTimeout(() => {
    loading.value = false
    visible.value = false
    emit('confirm')
  }, 300)
}

function handleCancel() {
  visible.value = false
  emit('cancel')
}
</script>

<style scoped>
.dialog-body {
  text-align: center;
  padding: 12px 8px 0;
}
.danger-icon {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  background: #fff2f0;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 16px;
}
.danger-icon .el-icon {
  font-size: 32px;
  color: var(--danger);
}
.dialog-title {
  font-size: 17px;
  font-weight: 700;
  color: var(--text-primary);
  margin-bottom: 8px;
}
.dialog-message {
  font-size: 14px;
  color: var(--text-secondary);
  line-height: 1.6;
}
.dialog-warning {
  margin-top: 10px;
  font-size: 13px;
  color: var(--danger);
  background: #fff2f0;
  padding: 8px 12px;
  border-radius: var(--radius-sm);
  border: 1px solid #ffccc7;
}
.dialog-actions {
  display: flex;
  gap: 12px;
  justify-content: center;
}
.cancel-btn {
  flex: 1;
  max-width: 140px;
}
.confirm-btn {
  flex: 1;
  max-width: 140px;
}
:deep(.el-dialog) {
  border-radius: var(--radius-lg) !important;
  overflow: hidden;
}
:deep(.el-dialog__footer) {
  padding: 16px 24px 24px !important;
}
</style>
