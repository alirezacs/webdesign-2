const getLink = document.getElementById("url-input");
const submitBtn = document.getElementById("check-btn");

submitBtn.addEventListener("click", (event) => {
    event.preventDefault();

    let link = getLink.value.trim().toLowerCase();
    let resultText = document.getElementById("status-result");

    // Check the input for protocol
    let isLink = link.slice(0, 4);

    if (isLink === "http") {

        const checkSSl = link[4];

        if (checkSSl === "s") {
            resultText.textContent = "Status: SECURE 🔒✅";
        } else {
            resultText.textContent = "Status: NOT SECURE 🔒❌";
        }

    } else {
        resultText.textContent = "Invalid URL ❌";
    }
});