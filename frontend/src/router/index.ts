import { createRouter, createWebHistory } from 'vue-router'
import { isAuthSetup, isLoggedIn } from '@/services/auth'

const router = createRouter({
    history: createWebHistory('/'),
    routes: [
        {
            path: '/login',
            name: 'Login',
            component: () => import('@/views/Login.vue'),
            meta: { title: '登录', public: true }
        },
        {
            path: '/',
            component: () => import('@/components/layout/AppLayout.vue'),
            meta: { requiresAuth: true },
            children: [
                {
                    path: '',
                    name: 'Dashboard',
                    component: () => import('@/views/Dashboard.vue'),
                    meta: { title: '学业总览' }
                },
                {
                    path: 'profile',
                    name: 'StudentProfile',
                    component: () => import('@/views/StudentProfile.vue'),
                    meta: { title: '学生档案' }
                },
                {
                    path: 'score/entry',
                    name: 'ScoreEntry',
                    component: () => import('@/views/ScoreEntry.vue'),
                    meta: { title: '录入成绩' }
                },
                {
                    path: 'score/entry/:id',
                    name: 'ScoreEdit',
                    component: () => import('@/views/ScoreEntry.vue'),
                    meta: { title: '编辑成绩' }
                },
                {
                    path: 'score/list',
                    name: 'ScoreList',
                    component: () => import('@/views/ScoreList.vue'),
                    meta: { title: '成绩列表' }
                },
                {
                    path: 'score/detail/:id',
                    name: 'ScoreDetail',
                    component: () => import('@/views/ScoreDetail.vue'),
                    meta: { title: '成绩详情' }
                },
                {
                    path: 'analysis',
                    name: 'TrendAnalysis',
                    component: () => import('@/views/TrendAnalysis.vue'),
                    meta: { title: '趋势分析' }
                },
                {
                    path: 'settings',
                    name: 'Settings',
                    component: () => import('@/views/Settings.vue'),
                    meta: { title: '设置' }
                }
            ]
        }
    ]
})

// 路由守卫：未登录时跳转到登录页
router.beforeEach((to, _from, next) => {
    if (to.meta.public) {
        // 已登录则直接到首页
        if (isLoggedIn()) {
            next('/')
        } else {
            next()
        }
        return
    }
    // 需要认证的页面
    if (to.matched.some(r => r.meta.requiresAuth)) {
        if (!isAuthSetup() || !isLoggedIn()) {
            next('/login')
            return
        }
    }
    next()
})

router.afterEach((to) => {
    document.title = `${(to.meta.title as string) || '家庭学业管理助手'} - 家庭学业管理助手`
})

export default router
