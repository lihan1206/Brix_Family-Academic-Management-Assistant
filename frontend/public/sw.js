// Service Worker — 离线缓存策略
// 使应用首屏可在无网络环境下加载

const CACHE_NAME = 'fsm-cache-v1'

// 安装：预缓存核心资源
self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => {
            return cache.addAll(['/', '/index.html'])
        })
    )
    self.skipWaiting()
})

// 激活：清理旧版本缓存
self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((keys) =>
            Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
        )
    )
    self.clients.claim()
})

// 请求拦截：优先网络，失败时读缓存（Network First）
self.addEventListener('fetch', (event) => {
    // 只缓存同源 GET 请求
    if (event.request.method !== 'GET') return
    event.respondWith(
        fetch(event.request)
            .then((response) => {
                const clone = response.clone()
                caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone))
                return response
            })
            .catch(() => caches.match(event.request))
    )
})
