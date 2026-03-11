<template>
  <div class="login-page">
    <div class="login-bg">
      <div class="bg-circle c1"></div>
      <div class="bg-circle c2"></div>
      <div class="bg-circle c3"></div>
    </div>

    <div class="login-card">
      <!-- Logo -->
      <div class="login-logo">
        <div class="logo-icon">📚</div>
        <h1 class="app-name">家庭学业管理助手</h1>
        <p class="app-desc">记录孩子的学习成长轨迹</p>
      </div>

      <!-- 首次设置 PIN -->
      <template v-if="mode === 'setup'">
        <div class="form-section">
          <div class="form-title">🔐 设置访问密码</div>
          <div class="form-subtitle">首次使用，请设置一个 4-6 位数字密码</div>
          <div class="pin-input-group">
            <el-input
              v-model="setupPin"
              type="password"
              placeholder="输入密码（4-6位）"
              :maxlength="6"
              show-word-limit
              size="large"
              @keydown.enter="handleSetup"
            />
          </div>
          <div class="pin-input-group">
            <el-input
              v-model="confirmPin"
              type="password"
              placeholder="再次输入密码确认"
              :maxlength="6"
              show-word-limit
              size="large"
              @keydown.enter="handleSetup"
            />
          </div>
          <div class="error-msg" v-if="errorMsg">{{ errorMsg }}</div>
          <el-button
            type="primary"
            size="large"
            class="login-btn"
            @click="handleSetup"
            :loading="loading"
          >
            完成设置，进入应用
          </el-button>
          <div class="skip-tip">
            <el-button link @click="handleSkip">跳过，直接进入</el-button>
          </div>
        </div>
      </template>

      <!-- 登录输入 PIN -->
      <template v-else-if="mode === 'login'">
        <div class="form-section">
          <div class="form-title">🔑 欢迎回来</div>
          <div class="form-subtitle">请输入访问密码</div>
          <div class="pin-input-group">
            <el-input
              v-model="loginPin"
              type="password"
              placeholder="输入密码"
              :maxlength="6"
              size="large"
              autofocus
              @keydown.enter="handleLogin"
            />
          </div>
          <div class="error-msg" v-if="errorMsg">{{ errorMsg }}</div>
          <el-button
            type="primary"
            size="large"
            class="login-btn"
            @click="handleLogin"
            :loading="loading"
          >
            进入应用
          </el-button>
          <div class="skip-tip">
            <el-button link type="danger" @click="handleReset">忘记密码（重置所有）</el-button>
          </div>
        </div>
      </template>
    </div>

    <!-- 重置确认 -->
    <el-dialog v-model="resetVisible" title="重置密码" width="380px" align-center>
      <div style="text-align:center;padding:8px 0">
        <div style="font-size:40px;margin-bottom:12px">⚠️</div>
        <p style="color:#666;line-height:1.7">重置密码将同时<b style="color:#ff4d4f">清除所有本地数据</b>（学生档案和成绩），此操作不可恢复。</p>
      </div>
      <template #footer>
        <el-button @click="resetVisible = false">取消</el-button>
        <el-button type="danger" @click="doReset">确认重置</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { isAuthSetup, setupPin as doSetupPin, verifyPin, login, resetAuth } from '@/services/auth'
import { ElMessage } from 'element-plus'

const router = useRouter()

const mode = ref<'setup' | 'login'>('login')
const setupPin = ref('')
const confirmPin = ref('')
const loginPin = ref('')
const errorMsg = ref('')
const loading = ref(false)
const resetVisible = ref(false)

onMounted(() => {
  if (!isAuthSetup()) {
    mode.value = 'setup'
  }
})

function handleSetup() {
  errorMsg.value = ''
  const pin = setupPin.value.trim()
  const confirm = confirmPin.value.trim()
  if (pin.length < 4) {
    errorMsg.value = '密码至少需要 4 位'
    return
  }
  if (pin.length > 6) {
    errorMsg.value = '密码最多 6 位'
    return
  }
  if (pin !== confirm) {
    errorMsg.value = '两次输入的密码不一致，请重新输入'
    confirmPin.value = ''
    return
  }
  loading.value = true
  setTimeout(() => {
    doSetupPin(setupPin.value)
    login()
    loading.value = false
    ElMessage.success('密码设置成功！')
    router.replace('/')
  }, 500)
}

function handleSkip() {
  // 跳过密码，直接设置空密码哈希
  doSetupPin('skip_no_password')
  login()
  router.replace('/')
}

function handleLogin() {
  errorMsg.value = ''
  if (!loginPin.value) {
    errorMsg.value = '请输入密码'
    return
  }
  loading.value = true
  setTimeout(() => {
    if (verifyPin(loginPin.value)) {
      login()
      loading.value = false
      router.replace('/')
    } else {
      errorMsg.value = '密码错误，请重试'
      loading.value = false
      loginPin.value = ''
    }
  }, 400)
}

function handleReset() {
  resetVisible.value = true
}

function doReset() {
  resetAuth()
  localStorage.clear()
  resetVisible.value = false
  mode.value = 'setup'
  ElMessage.success('已重置，请重新设置密码')
  location.reload()
}
</script>

<style scoped>
.login-page {
  width: 100vw;
  height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #e8edff 0%, #f0e8ff 50%, #e8f4ff 100%);
  position: relative;
  overflow: hidden;
}

/* 背景装饰圆 */
.login-bg { position: absolute; inset: 0; pointer-events: none; }
.bg-circle {
  position: absolute;
  border-radius: 50%;
  opacity: 0.15;
}
.c1 {
  width: 500px; height: 500px;
  background: #4f7ef8;
  top: -150px; left: -100px;
}
.c2 {
  width: 350px; height: 350px;
  background: #8b5cf6;
  bottom: -80px; right: -60px;
}
.c3 {
  width: 200px; height: 200px;
  background: #52c41a;
  top: 40%; right: 20%;
}

.login-card {
  background: white;
  border-radius: 24px;
  box-shadow: 0 20px 60px rgba(79, 126, 248, 0.15);
  padding: 48px 40px;
  width: 420px;
  max-width: 90vw;
  position: relative;
  z-index: 1;
  animation: fadeInUp 0.5s ease;
}

.login-logo {
  text-align: center;
  margin-bottom: 36px;
}
.logo-icon {
  width: 72px;
  height: 72px;
  border-radius: 20px;
  background: linear-gradient(135deg, #4f7ef8 0%, #8b5cf6 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 36px;
  margin: 0 auto 16px;
  box-shadow: 0 8px 24px rgba(79, 126, 248, 0.3);
}
.app-name {
  font-size: 20px;
  font-weight: 800;
  color: #1a2236;
  margin-bottom: 6px;
}
.app-desc {
  font-size: 13px;
  color: #6b7a99;
}

.form-section {
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.form-title {
  font-size: 16px;
  font-weight: 700;
  color: #1a2236;
  text-align: center;
}
.form-subtitle {
  font-size: 13px;
  color: #6b7a99;
  text-align: center;
  margin-top: -6px;
  margin-bottom: 4px;
}
.pin-input-group :deep(.el-input__inner) {
  letter-spacing: 4px;
  font-size: 18px;
  text-align: center;
}
.error-msg {
  font-size: 13px;
  color: #ff4d4f;
  text-align: center;
  background: #fff2f0;
  border: 1px solid #ffccc7;
  padding: 7px 12px;
  border-radius: 8px;
}
.login-btn {
  width: 100%;
  font-size: 15px;
  font-weight: 600;
  border-radius: 12px !important;
  height: 48px !important;
  background: linear-gradient(135deg, #4f7ef8 0%, #8b5cf6 100%) !important;
  border: none !important;
}
.login-btn:hover {
  opacity: 0.9;
}
.skip-tip {
  text-align: center;
  margin-top: -4px;
}

@keyframes fadeInUp {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}
</style>
