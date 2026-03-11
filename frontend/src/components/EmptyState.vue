<template>
  <div class="empty-state">
    <div class="empty-icon">{{ icon }}</div>
    <h3 class="empty-title">{{ title }}</h3>
    <p class="empty-desc">{{ description }}</p>
    <el-button
      v-if="actionLabel"
      type="primary"
      class="empty-action"
      @click="emit('action')"
    >
      <el-icon v-if="actionIcon"><component :is="actionIcon" /></el-icon>
      {{ actionLabel }}
    </el-button>
  </div>
</template>

<script setup lang="ts">
interface Props {
  icon?: string
  title?: string
  description?: string
  actionLabel?: string
  actionIcon?: string
}

withDefaults(defineProps<Props>(), {
  icon: '📂',
  title: '暂无数据',
  description: '点击按钮开始添加',
  actionLabel: '',
  actionIcon: ''
})

const emit = defineEmits<{ action: [] }>()
</script>

<style scoped>
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 24px;
  text-align: center;
}
.empty-icon {
  font-size: 56px;
  margin-bottom: 16px;
  opacity: 0.7;
}
.empty-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-secondary);
  margin-bottom: 8px;
}
.empty-desc {
  font-size: 13px;
  color: var(--text-muted);
  max-width: 240px;
  line-height: 1.6;
  margin-bottom: 20px;
}
.empty-action {
  border-radius: 20px !important;
}
</style>
