export async function requestNotificationPermission() {
  if (!('Notification' in window)) return false;
  if (Notification.permission === 'granted') return true;
  const res = await Notification.requestPermission();
  return res === 'granted';
}

export async function scheduleNotification(title: string, options: NotificationOptions & { at: Date }) {
  try {
    const ok = await requestNotificationPermission();
    if (!ok) return;
    const reg = await navigator.serviceWorker.getRegistration();
    if (!reg) return;

    const delay = Math.max(0, options.at.getTime() - Date.now());
    setTimeout(() => {
      reg.showNotification(title, options);
    }, delay);
  } catch {}
}
