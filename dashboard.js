window.updateDashboardUI = () => {
    if (!userData || document.getElementById('view-citizen-dashboard').classList.contains('hidden')) return;
    document.getElementById('dash-user-name').innerText = userData.name;
    document.getElementById('dash-user-loc').innerText = `${userData.area || ''}, ${userData.city || ''}`;
    document.getElementById('dash-eco-points').innerText = Math.floor(userData.ecoPoints || 0);
    document.getElementById('dash-wallet').innerText = Math.floor(userData.wallet || 0);
    
    // Impact calculations [cite: 424-436]
    const myWaste = allTransactions.filter(t => t.userId === currentUser.uid && t.category !== 'bulky-request').reduce((s, t) => s + (t.quantity || 0), 0);
    document.getElementById('impact-waste').innerText = myWaste.toFixed(1);
    document.getElementById('impact-co2').innerText = (myWaste * 0.84).toFixed(1);

    // Transaction History [cite: 509-521]
    const history = allTransactions.filter(t => t.userId === currentUser.uid).sort((a,b) => new Date(b.timestamp) - new Date(a.timestamp)).slice(0, 5);
    document.getElementById('history-list').innerHTML = history.map(t => `
        <div class="p-4 flex justify-between">
            <div><p class="font-bold capitalize">${t.category}</p><p class="text-[10px] text-slate-400">${new Date(t.timestamp).toLocaleDateString()}</p></div>
            <div class="text-right"><p class="text-emerald-600 font-bold">+${Math.floor(t.points || 0)} pts</p></div>
        </div>
    `).join('') || '<div class="p-6 text-center text-slate-400">No activity</div>';
};

window.openWasteModal = (catId) => {
    activeWasteCat = CATEGORIES.find(c => c.id === catId);
    const content = document.getElementById('modal-content');
    content.innerHTML = `
        <h2 class="text-xl font-bold mb-4">${activeWasteCat.icon} ${activeWasteCat.name}</h2>
        <input id="waste-qty" type="number" placeholder="Quantity (${activeWasteCat.unit || 'pc'})" class="w-full p-4 bg-slate-50 rounded-xl mb-4 border">
        <div class="flex gap-2">
            <button onclick="document.getElementById('waste-modal').classList.add('hidden')" class="flex-1 py-3 bg-slate-100 rounded-xl font-bold">Cancel</button>
            <button onclick="submitWaste()" class="flex-1 py-3 bg-emerald-600 text-white rounded-xl font-bold">Submit</button>
        </div>`;
    document.getElementById('waste-modal').classList.remove('hidden');
};

window.submitWaste = async () => {
    const qty = parseFloat(document.getElementById('waste-qty').value);
    if (!qty || qty <= 0) return showToast("Enter quantity");
    const pts = qty * activeWasteCat.rate;
    const reward = Math.floor(pts * (WALLET_PERCENT / 100));
    const txId = 'txn-' + Date.now();
    const transaction = { id: txId, userId: currentUser.uid, userName: userData.name, category: activeWasteCat.id, quantity: qty, points: pts, timestamp: new Date().toISOString() };
    
    await window.fbSetDoc(window.fbDoc(window.db, 'transactions', txId), transaction);
    const newPoints = (userData.ecoPoints || 0) + pts;
    const newWallet = (userData.wallet || 0) + reward;
    await window.fbUpdateDoc(window.fbDoc(window.db, 'users', currentUser.uid), { ecoPoints: newPoints, wallet: newWallet });
    
    userData.ecoPoints = newPoints; userData.wallet = newWallet;
    allTransactions.push(transaction);
    updateDashboardUI();
    document.getElementById('waste-modal').classList.add('hidden');
    showToast(`Earned ${Math.floor(pts)} points!`);
};

window.onBulkyPhotoSelected = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
        document.getElementById('bulky-preview-img').src = event.target.result;
        document.getElementById('bulky-photo-preview').classList.remove('hidden');
        window.bulkyImg = event.target.result;
    };
    reader.readAsDataURL(file);
};

window.handleBulkyRequest = async () => {
    const txt = document.getElementById('bulky-text').value;
    if (!txt || !window.bulkyImg) return showToast("Add description and photo");
    const reqId = 'req-' + Date.now();
    const request = { id: reqId, userId: currentUser.uid, userName: userData.name, area: userData.area, city: userData.city, category: 'bulky-request', description: txt, photo: window.bulkyImg, timestamp: new Date().toISOString(), status: 'pending' };
    await window.fbSetDoc(window.fbDoc(window.db, 'transactions', reqId), request);
    showToast("Request submitted!");
    document.getElementById('bulky-text').value = "";
    document.getElementById('bulky-photo-preview').classList.add('hidden');
};