
const captchaCode = document.getElementById("captcha-code");
const captchaInput = document.getElementById("captcha-input");
const captchaForm = document.getElementById("captcha-form");
const resultMessage = document.getElementById("result-message");

// Generate a random 6-digit CAPTCHA
let captcha = Math.floor(Math.random() * 900000) + 100000;

// Display CAPTCHA
captchaCode.textContent = captcha;

// Check CAPTCHA 
captchaForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const userInput = captchaInput.value.trim();

    if (userInput === captcha.toString()) {
        resultMessage.textContent = "Correct CAPTCHA! ✅";
        resultMessage.style.color = "green";
    } else {
        resultMessage.textContent = "Incorrect CAPTCHA! ❌";
        resultMessage.style.color = "red";
    }

    // Generate a new CAPTCHA
    captcha = Math.floor(Math.random() * 900000) + 100000;
    captchaCode.textContent = captcha;

    captchaInput.value = "";
});
