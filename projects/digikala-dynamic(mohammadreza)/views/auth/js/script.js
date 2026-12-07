import { login, register } from "../../../services/user/userService.js";

function showForm(form, button) {
    document.getElementById('login').classList.add('hidden');
    document.getElementById('register').classList.add('hidden');

    document.getElementById(form).classList.remove('hidden');

    document.querySelectorAll('.tab').forEach(tab => {
        tab.classList.remove('active');
    });

    button.classList.add('active');
    document.getElementById('message').textContent = '';
}

function togglePassword(id) {
    const input = document.getElementById(id);
    input.type = input.type === 'password' ? 'text' : 'password';
}

function handleSubmit(event, type) {
    event.preventDefault();

    document.getElementById('message').textContent =
        type === 'login'
        ? 'فرم ورود آماده ارسال به سرور است.'
        : 'فرم ثبت نام آماده ارسال به سرور است.';
}

window.showForm = showForm;
window.togglePassword = togglePassword;
window.handleSubmit = handleSubmit;


// Login Action
let loginForm = document.getElementById('loginForm');
loginForm.addEventListener('submit', async e => {
    e.preventDefault();

    // Collecting Data
    let credentials = {
        phone: document.getElementById('loginPhone').value,
        password: document.getElementById('loginPassword').value
    }
    // Validate Inputs
    if(credentials.phone === "" || credentials.password === ""){
        alert("Fill Your Informations");
        return;
    }

    // Login Action
    const loginStatus = await login(credentials);
    
    alert(loginStatus.message);

    if(loginStatus.status) 
        window.location.href = "../dashboard/index.html"
})

// Register Action
let registerForm = document.getElementById('registerForm');
registerForm.addEventListener('submit', async e => {
    e.preventDefault();

    // Collecting Data
    let user = {
        full_name: document.getElementById('registerFullname').value,
        phone: document.getElementById('registerPhone').value,
        email: document.getElementById('registerEmail').value,
        password: document.getElementById('registerPassword').value
    }

    // Calling Register API
    const reigsterStatus = await register(user);

    alert(reigsterStatus.message);
    
    if(loginStatus.status) 
        window.location.href = "../auth/index.html"
});