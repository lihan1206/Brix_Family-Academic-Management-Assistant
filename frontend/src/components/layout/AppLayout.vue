<template>
  <div class="app-layout">
    <!-- 侧边栏（桌面端） -->
    <aside class="sidebar hide-mobile">
      <div class="sidebar-logo">
        <div class="logo-icon">📚</div>
        <div class="logo-text">
          <div class="logo-title">学业管理</div>
          <div class="logo-sub">家庭学习助手</div>
        </div>
      </div>

      <!-- 学生选择器 -->
      <div class="student-selector" v-if="studentStore.students.length > 0">
        <el-select
          v-model="currentStudentId"
          placeholder="选择学生"
          size="small"
          style="width: 100%"
          @change="handleStudentChange"
        >
          <el-option
            v-for="s in studentStore.students"
            :key="s.id"
            :label="s.name"
            :value="s.id"
          />
        </el-select>
      </div>

      <!-- 导航菜单 -->
      <nav class="sidebar-nav">
        <router-link
          v-for="item in navItems"
          :key="item.name"
          :to="item.path"
          class="nav-item"
          :class="{ active: isActive(item.path) }"
        >
          <el-icon class="nav-icon"><component :is="item.icon" /></el-icon>
          <span class="nav-label">{{ item.label }}</span>
          <div class="nav-indicator" v-if="isActive(item.path)"></div>
        </router-link>
      </nav>

      <div class="sidebar-footer">
        <div class="logout-btn" @click="handleLogout">
          <el-icon><SwitchButton /></el-icon>
          <span>退出登录</span>
        </div>
        <div class="sidebar-footer-text">数据本地存储 · 安全可靠</div>
      </div>
    </aside>

    <!-- 主内容区 -->
    <div class="main-wrapper">
      <!-- 顶部栏 -->
      <header class="top-header">
        <div class="header-left">
          <span class="header-logo hide-desktop">📚</span>
          <h2 class="header-title">{{ currentPageTitle }}</h2>
        </div>
        <div class="header-right">
          <el-button
            type="primary"
            size="small"
            class="quick-entry-btn hide-mobile"
            @click="$router.push('/score/entry')"
          >
            <el-icon><Plus /></el-icon>
            <span>录入成绩</span>
          </el-button>
          <div class="student-badge" v-if="studentStore.currentStudent">
            <span class="student-name">{{ studentStore.currentStudent.name }}</span>
            <span class="student-grade">{{ studentStore.currentStudent.grade }}</span>
          </div>
          <!-- 移动端退出按钮 -->
          <el-button
            size="small"
            class="hide-desktop logout-mobile-btn"
            @click="handleLogout"
          >
            <el-icon><SwitchButton /></el-icon>
          </el-button>
        </div>
      </header>

      <!-- 页面内容 -->
      <main class="main-content">
        <router-view v-slot="{ Component }">
          <transition name="page" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </main>
    </div>

    <!-- 底部 Tab 导航（移动端） -->
    <nav class="bottom-nav hide-desktop">
      <router-link
        v-for="item in mobileNavItems"
        :key="item.name"
        :to="item.path"
        class="bottom-nav-item"
        :class="{ active: isActive(item.path) }"
      >
        <el-icon class="bottom-nav-icon"><component :is="item.icon" /></el-icon>
        <span class="bottom-nav-label">{{ item.label }}</span>
      </router-link>
    </nav>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useStudentStore } from '@/stores/student'
import { useExamStore } from '@/stores/exam'
import { logout } from '@/services/auth'
import { ElMessageBox, ElMessage } from 'element-plus'

const route = useRoute()
const router = useRouter()
const studentStore = useStudentStore()
const examStore = useExamStore()

async function handleLogout() {
  try {
    await ElMessageBox.confirm('确定要退出登录吗？', '退出确认', {
      confirmButtonText: '退出',
      cancelButtonText: '取消',
      type: 'warning',
      confirmButtonClass: 'el-button--danger'
    })
    logout()
    ElMessage.success('已退出登录')
    router.push('/login')
  } catch {
    // 用户取消
  }
}

const currentStudentId = ref(studentStore.currentStudentId)

watch(() => studentStore.currentStudentId, (val) => {
  currentStudentId.value = val
})

function handleStudentChange(id: string) {
  studentStore.selectStudent(id)
  examStore.loadExams(id)
}

const navItems = [
  { name: 'Dashboard', path: '/', label: '学业总览', icon: 'House' },
  { name: 'StudentProfile', path: '/profile', label: '学生档案', icon: 'User' },
  { name: 'ScoreEntry', path: '/score/entry', label: '录入成绩', icon: 'EditPen' },
  { name: 'ScoreList', path: '/score/list', label: '成绩列表', icon: 'List' },
  { name: 'TrendAnalysis', path: '/analysis', label: '趋势分析', icon: 'TrendCharts' },
  { name: 'Settings', path: '/settings', label: '设置', icon: 'Setting' },
]

const mobileNavItems = [
  { name: 'Dashboard', path: '/', label: '总览', icon: 'House' },
  { name: 'ScoreEntry', path: '/score/entry', label: '录入', icon: 'EditPen' },
  { name: 'ScoreList', path: '/score/list', label: '成绩', icon: 'List' },
  { name: 'TrendAnalysis', path: '/analysis', label: '分析', icon: 'TrendCharts' },
  { name: 'Settings', path: '/settings', label: '设置', icon: 'Setting' },
]

const currentPageTitle = computed(() => {
  return route.meta.title as string || '家庭学业管理助手'
})

function isActive(path: string) {
  if (path === '/') return route.path === '/'
  return route.path.startsWith(path)
}
</script>

<style scoped>
.app-layout {
  display: flex;
  height: 100vh;
  overflow: hidden;
}

/* 侧边栏 */
.sidebar {
  width: var(--sidebar-width);
  background: var(--bg-sidebar);
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  overflow: hidden;
  position: relative;
}
.sidebar::after {
  content: '';
  position: absolute;
  top: 0;
  right: 0;
  width: 1px;
  height: 100%;
  background: rgba(255,255,255,0.06);
}

.sidebar-logo {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 24px 20px 20px;
  border-bottom: 1px solid rgba(255,255,255,0.08);
}
.logo-icon {
  width: 40px;
  height: 40px;
  border-radius: 10px;
  background: linear-gradient(135deg, var(--primary) 0%, #8b5cf6 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  flex-shrink: 0;
}
.logo-title {
  font-size: 15px;
  font-weight: 700;
  color: white;
}
.logo-sub {
  font-size: 11px;
  color: rgba(255,255,255,0.5);
  margin-top: 2px;
}

.student-selector {
  padding: 16px 16px 8px;
}
.student-selector :deep(.el-input__wrapper) {
  background: rgba(255,255,255,0.08) !important;
  border: 1px solid rgba(255,255,255,0.12) !important;
  box-shadow: none !important;
}
.student-selector :deep(.el-input__inner) {
  color: white !important;
}
.student-selector :deep(.el-select__caret) {
  color: rgba(255,255,255,0.5) !important;
}

.sidebar-nav {
  flex: 1;
  padding: 8px 12px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 11px 12px;
  border-radius: var(--radius-sm);
  color: rgba(255,255,255,0.6);
  text-decoration: none;
  font-size: 13.5px;
  font-weight: 500;
  position: relative;
  transition: var(--transition);
  cursor: pointer;
}
.nav-item:hover {
  background: var(--bg-sidebar-hover);
  color: rgba(255,255,255,0.9);
}
.nav-item.active {
  background: rgba(79,126,248,0.2);
  color: white;
}
.nav-item.active .nav-icon {
  color: var(--primary);
}
.nav-icon {
  font-size: 16px;
  flex-shrink: 0;
}
.nav-label { flex: 1; }
.nav-indicator {
  width: 3px;
  height: 20px;
  background: var(--primary);
  border-radius: 2px;
  position: absolute;
  right: -4px;
}

.sidebar-footer {
  padding: 12px 12px 16px;
  border-top: 1px solid rgba(255,255,255,0.08);
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.logout-btn {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  border-radius: var(--radius-sm);
  color: rgba(255,255,255,0.5);
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: var(--transition);
  border: 1px solid rgba(255,255,255,0.08);
}
.logout-btn:hover {
  background: rgba(255,77,79,0.15);
  border-color: rgba(255,77,79,0.3);
  color: #ff7875;
}
.logout-btn .el-icon {
  font-size: 16px;
}
.sidebar-footer-text {
  font-size: 11px;
  color: rgba(255,255,255,0.3);
  text-align: center;
}
.logout-mobile-btn {
  padding: 7px 10px !important;
}

/* 主区域 */
.main-wrapper {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  min-width: 0;
}

.top-header {
  height: var(--header-height);
  background: white;
  border-bottom: 1px solid var(--border-color);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  flex-shrink: 0;
  box-shadow: 0 1px 4px rgba(0,0,0,0.04);
}
.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}
.header-logo {
  font-size: 24px;
}
.header-title {
  font-size: 17px;
  font-weight: 600;
  color: var(--text-primary);
}
.header-right {
  display: flex;
  align-items: center;
  gap: 12px;
}
.quick-entry-btn {
  border-radius: 20px !important;
}
.student-badge {
  display: flex;
  align-items: center;
  gap: 6px;
  background: var(--primary-light);
  padding: 5px 12px;
  border-radius: 20px;
}
.student-name {
  font-size: 13px;
  font-weight: 600;
  color: var(--primary);
}
.student-grade {
  font-size: 11px;
  color: var(--text-secondary);
  background: white;
  padding: 1px 6px;
  border-radius: 10px;
}

.main-content {
  flex: 1;
  overflow-y: auto;
  padding: 24px;
  padding-bottom: 80px; /* 移动端底部导航预留 */
}

/* 底部导航（移动端） */
.bottom-nav {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  height: 60px;
  background: white;
  border-top: 1px solid var(--border-color);
  display: flex;
  z-index: 100;
  box-shadow: 0 -2px 12px rgba(0,0,0,0.06);
}
.bottom-nav-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 3px;
  text-decoration: none;
  color: var(--text-muted);
  font-size: 11px;
  transition: var(--transition);
}
.bottom-nav-item.active {
  color: var(--primary);
}
.bottom-nav-icon {
  font-size: 20px;
}
.bottom-nav-label {
  font-weight: 500;
}

/* 页面过渡动画 */
.page-enter-active,
.page-leave-active {
  transition: opacity 0.2s, transform 0.2s;
}
.page-enter-from {
  opacity: 0;
  transform: translateX(10px);
}
.page-leave-to {
  opacity: 0;
  transform: translateX(-10px);
}

/* 移动端适配 */
@media (max-width: 768px) {
  .main-content {
    padding: 16px;
    padding-bottom: 72px;
  }
  .top-header {
    padding: 0 16px;
  }
}
</style>
