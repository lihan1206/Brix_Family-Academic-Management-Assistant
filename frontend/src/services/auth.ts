// 认证服务：基于 localStorage 的本地 PIN 码登录

const AUTH_KEY = 'fsm_auth_v1'
const SESSION_KEY = 'fsm_session'

interface AuthData {
    pinHash: string
    setupDone: boolean
}

function simpleHash(str: string): string {
    let hash = 0
    for (let i = 0; i < str.length; i++) {
        const char = str.charCodeAt(i)
        hash = (hash << 5) - hash + char
        hash = hash & hash
    }
    return Math.abs(hash).toString(36)
}

export function isAuthSetup(): boolean {
    const raw = localStorage.getItem(AUTH_KEY)
    if (!raw) return false
    try {
        const data = JSON.parse(raw) as AuthData
        return data.setupDone
    } catch {
        return false
    }
}

export function setupPin(pin: string): void {
    const data: AuthData = {
        pinHash: simpleHash(pin),
        setupDone: true
    }
    localStorage.setItem(AUTH_KEY, JSON.stringify(data))
    // 设置 session
    sessionStorage.setItem(SESSION_KEY, 'true')
}

export function verifyPin(pin: string): boolean {
    const raw = localStorage.getItem(AUTH_KEY)
    if (!raw) return false
    try {
        const data = JSON.parse(raw) as AuthData
        return data.pinHash === simpleHash(pin)
    } catch {
        return false
    }
}

export function isLoggedIn(): boolean {
    return sessionStorage.getItem(SESSION_KEY) === 'true'
}

export function login(): void {
    sessionStorage.setItem(SESSION_KEY, 'true')
}

export function logout(): void {
    sessionStorage.removeItem(SESSION_KEY)
}

export function resetAuth(): void {
    localStorage.removeItem(AUTH_KEY)
    sessionStorage.removeItem(SESSION_KEY)
}
