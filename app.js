const CITIES = {
    "Mumbai": ["Andheri", "Bandra", "Colaba", "Dadar"],
    "Delhi": ["Rohini", "Saket", "Dwarka", "Karol Bagh"],
    "Bangalore": ["Indiranagar", "Koramangala", "Whitefield", "Jayanagar"]
};

const CATEGORIES = [
    { id: 'plastic', name: 'Plastic', icon: '🥤', rate: 8, unit: 'KG', rateLabel: '₹8/kg', options: ['PET Bottle', 'HDPE Bag', 'Other'] },
    { id: 'paper', name: 'Paper', icon: '📄', rate: 6, hasModes: true, rateLabel: '₹6/kg', options: ['Newspaper', 'Books', 'Other'] },
    { id: 'metal', name: 'Metal', icon: '⚙️', rate: 22, hasModes: true, rateLabel: '₹22/kg', options: ['Iron Scrap', 'Steel', 'Other'] }
];

const ADMIN_IDS = ["Admin Harshit", "Admin Deep", "Admin Access"];
const ADMIN_PIN = "123456";

let currentUser = null, userData = null, isNewSignup = false;
let allTransactions = [], allSchedules = [], allUsers = {}, allLogins = [];
let THRESHOLD_POINTS = 500, WALLET_PERCENT = 50, FALLBACK_DAYS = 3;
let currentAuthMode = 'signup', currentAdminName = '', activeWasteCat = null;

window.initApp = () => {
    renderCategories();
    populateCitySelects();
    if (typeof lucide !== 'undefined') lucide.createIcons();
    updateNotificationUI();
    
    window.fbOnAuthStateChanged(window.auth, async (user) => {
        if (user) {
            currentUser = { uid: user.uid };
            const doc = await window.fbGetDoc(window.fbDoc(window.db, 'users', user.uid));
            if (doc.exists()) {
                userData = doc.data();
                await loadAllData();
                switchView(isNewSignup ? 'citizen-details' : 'citizen-dashboard');
            }
        } else if (!currentAdminName) { switchView('landing'); }
        document.getElementById('loading-screen').classList.add('hidden');
        document.getElementById('app-root').classList.remove('hidden');
    });
};

async function loadAllData() {
    const txSnap = await window.fbGetDocs(window.fbCollection(window.db, 'transactions'));
    allTransactions = txSnap.docs.map(d => ({ ...d.data() }));
    const uSnap = await window.fbGetDocs(window.fbCollection(window.db, 'users'));
    uSnap.docs.forEach(d => { allUsers[d.id] = d.data(); });
}

window.switchView = (id) => {
    document.querySelectorAll('.view').forEach(v => v.classList.add('hidden'));
    document.getElementById(`view-${id}`).classList.remove('hidden');
    updateDashboardUI();
    updateAdminUI();
    if (typeof lucide !== 'undefined') lucide.createIcons();
};

function renderCategories() {
    document.getElementById('categories-grid').innerHTML = CATEGORIES.map(cat => `
        <button onclick="openWasteModal('${cat.id}')" class="bg-white p-5 rounded-2xl border text-center active:scale-95">
            <div class="text-3xl mb-2">${cat.icon}</div>
            <p class="text-xs font-bold">${cat.name}</p>
            <p class="text-[9px] text-slate-400">${cat.rate} pts / ${cat.unit || 'pc'}</p>
        </button>
    `).join('');
}

function populateCitySelects() {
    const html = '<option value="">Select City</option>' + Object.keys(CITIES).map(c => `<option value="${c}">${c}</option>`).join('');
    document.getElementById('loc-city').innerHTML = html;
}

window.populateAreas = (city) => {
    document.getElementById('loc-area').innerHTML = city ? '<option value="">Select Area</option>' + CITIES[city].map(a => `<option value="${a}">${a}</option>`).join('') : '<option value="">Select Area</option>';
};

window.showToast = (message) => {
    let toast = document.createElement("div");
    toast.innerText = message;
    toast.className = "toast fixed top-5 right-5 bg-emerald-500 text-white z-[9999]";
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
};

if (window.firebaseReady) { window.initApp(); }