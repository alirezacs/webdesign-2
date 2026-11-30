
const input = document.getElementById("loginInput");
const msg = document.getElementById("loginMsg");

const continueBtn = document.getElementById("continueBtn");
const switchBtn = document.getElementById("switchBtn");

const formTitle = document.getElementById("formTitle");
const formSub = document.getElementById("formSub");
const switchText = document.getElementById("switchText");

let isSignup = false;

// گرفتن ایمیل از صفحه اصلی
const params = new URLSearchParams(window.location.search);
input.value = params.get("email") || "";

// تغییر حالت ورود و ثبت نام
switchBtn.addEventListener("click", function (e) {
    e.preventDefault();

    isSignup = !isSignup;
    msg.textContent = "";

    if (isSignup) {
        formTitle.textContent = "Create your account";
        formSub.textContent = "Enter your email to sign up.";
        continueBtn.textContent = "Sign Up";
        switchText.textContent = "Already have an account?";
        switchBtn.textContent = "Sign in now";
    } else {
        formTitle.textContent = "Sign in";
        formSub.textContent = "Enter your email to continue.";
        continueBtn.textContent = "Continue";
        switchText.textContent = "New to Netflix?";
        switchBtn.textContent = "Sign up now";
    }
});

// ثبت نام و ورود
continueBtn.addEventListener("click", function () {

    const email = input.value.trim();

    msg.textContent = "";

    if (!email) {
        msg.textContent = "Please enter your email.";
        return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        msg.textContent = "Please enter a valid email.";
        return;
    }

    let users = JSON.parse(localStorage.getItem("users")) || [];

    if (isSignup) {

        const exists = users.find(function (user) {
            return user.email === email;
        });

        if (exists) {
            msg.textContent = "This email is already registered.";
            return;
        }

        users.push({ email: email });

        localStorage.setItem("users", JSON.stringify(users));

        alert("Registration successful!");

        isSignup = false;
        formTitle.textContent = "Sign in";
        formSub.textContent = "Enter your email to continue.";
        continueBtn.textContent = "Continue";
        switchText.textContent = "New to Netflix?";
        switchBtn.textContent = "Sign up now";

    } else {

        const user = users.find(function (item) {
            return item.email === email;
        });

        if (user) {
            localStorage.setItem("loggedInUser", email);

            alert("Welcome!");

            window.location.href = "index.html";
        } else {
            msg.textContent = "Account not found. Please sign up first.";
        }
    }
});
