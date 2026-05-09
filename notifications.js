window.addNotification = (msg) => {
    let notifs = JSON.parse(localStorage.getItem('eco_notifications') || '[]');
    notifs.unshift({ text: msg, time: new Date().toLocaleTimeString() });
    localStorage.setItem('eco_notifications', JSON.stringify(notifs.slice(0, 10)));
    updateNotificationUI();
};

window.updateNotificationUI = () => {
    let notifs = JSON.parse(localStorage.getItem('eco_notifications') || '[]');
    const list = document.getElementById('notification-list');
    if (!list) return;
    list.innerHTML = notifs.map(n => `<div class="p-4 border-b"><p class="text-sm">${n.text}</p><p class="text-[10px] text-slate-400">${n.time}</p></div>`).join('') || '<p class="p-6 text-center">Empty</p>';
    document.getElementById('notif-count').innerText = notifs.length;
    document.getElementById('notif-count').classList.toggle('hidden', notifs.length === 0);
};

window.toggleNotifications = () => document.getElementById('notification-panel').classList.toggle('hidden');
window.clearNotifications = () => { localStorage.removeItem('eco_notifications'); updateNotificationUI(); };