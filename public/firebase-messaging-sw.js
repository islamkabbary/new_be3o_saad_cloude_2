// Firebase Cloud Messaging service worker.
//
// Reads the Firebase config from URL query params so this static file
// can pick up the env vars at registration time without requiring a
// build-step substitution. Register from JS like:
//   navigator.serviceWorker.register(
//     `/firebase-messaging-sw.js?apiKey=${apiKey}&projectId=${projectId}&...`
//   )
// The src/lib/firebase.ts helper does this for you.
/* eslint-disable */
importScripts('https://www.gstatic.com/firebasejs/10.13.0/firebase-app-compat.js')
importScripts('https://www.gstatic.com/firebasejs/10.13.0/firebase-messaging-compat.js')

const params = new URLSearchParams(self.location.search)
const cfg = {
  apiKey: params.get('apiKey'),
  authDomain: params.get('authDomain'),
  projectId: params.get('projectId'),
  storageBucket: params.get('storageBucket'),
  messagingSenderId: params.get('messagingSenderId'),
  appId: params.get('appId'),
}

if (cfg.apiKey && cfg.projectId && cfg.appId) {
  firebase.initializeApp(cfg)
  const messaging = firebase.messaging()
  messaging.onBackgroundMessage((payload) => {
    const title = (payload.notification && payload.notification.title) || 'Be3o'
    const body = (payload.notification && payload.notification.body) || ''
    const icon = '/icon.png'
    self.registration.showNotification(title, {
      body,
      icon,
      data: payload.data,
    })
  })
}

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  const url = (event.notification.data && event.notification.data.click_action) || '/'
  event.waitUntil(self.clients.openWindow(url))
})
