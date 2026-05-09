window.handleCitizenAuth = async (e) => {
    e.preventDefault();
    const email = document.getElementById('auth-email').value;
    const pass = document.getElementById('auth-pass').value;
    const authBtn = document.getElementById('auth-btn-text');
    authBtn.innerText = "Processing...";

    try {
        if (currentAuthMode === 'signup') {
            const name = document.getElementById('auth-name').value;
            const mobile = document.getElementById('auth-mobile').value;
            isNewSignup = true;
            const cred = await window.fbCreateUser(window.auth, email, pass);
            const profile = { name, email, mobile, role: 'citizen', ecoPoints: 0, wallet: 0, createdAt: new Date().toISOString() };
            await window.fbSetDoc(window.fbDoc(window.db, 'users', cred.user.uid), profile);
            userData = profile;
        } else {
            isNewSignup = false;
            await window.fbSignIn(window.auth, email, pass);
        }
    } catch (err) { alert(err.message); authBtn.innerText = "Try Again"; }
};

window.handleAdminLogin = async (e) => {
    e.preventDefault();
    const id = document.getElementById('admin-id').value;
    const pin = document.getElementById('admin-pin').value;
    if (ADMIN_IDS.includes(id) && pin === ADMIN_PIN) {
        currentAdminName = id;
        document.getElementById('admin-staff-name').innerText = id;
        await loadAllData();
        switchView('admin-dashboard');
    } else { alert("Unauthorized"); }
};

window.handleLogout = async () => {
    await window.fbSignOut(window.auth);
    window.location.reload();
};

window.setAuthMode = (m) => {
    currentAuthMode = m;
    document.getElementById('signup-fields').style.display = m === 'signup' ? 'block' : 'none';
    document.getElementById('auth-btn-text').innerText = m === 'signup' ? "Create Account" : "Log In";
};