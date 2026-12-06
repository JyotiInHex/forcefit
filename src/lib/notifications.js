// "Force Mode" reminders.
// Limitation: true background push (app closed) needs a push server + VAPID keys.
// This shows a local notification when the app is opened or backgrounded with a pending workout.

export async function requestNotifications() {
  if (!('Notification' in window)) return 'unsupported'
  if (Notification.permission === 'default') return Notification.requestPermission()
  return Notification.permission
}

export async function maybeNotify() {
  if (!('Notification' in window) || Notification.permission !== 'granted') return
  const reg = await navigator.serviceWorker?.ready
  const opts = {
    body: 'Your workout is not optional. Streak Shield is draining.',
    icon: '/pwa-192.png',
    tag: 'forcefit-daily',
  }
  if (reg) reg.showNotification('FORCE MODE', opts)
  else new Notification('FORCE MODE', opts)
}
