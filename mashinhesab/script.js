
const display = document.getElementById("display");

function addValue(value) {
    if (display.innerText === "Error") {
        display.innerText = "0";
    }

    if (
        display.innerText === "0" &&
        !["+", "-", "*", "/", "%", "."].includes(value)
    ) {
        display.innerText = value;
    } else {
        display.innerText += value;
    }
}

function clearDisplay() {
    display.innerText = "0";
}

function deleteLast() {
    display.innerText =
        display.innerText.slice(0, -1) || "0";
}

function calculate() {
    try {
        const expression = display.innerText;

        if (!/^[0-9+\-*/%.() ]+$/.test(expression)) {
            throw new Error("Invalid");
        }

        const result = Function(
            '"use strict"; return (' + expression + ')'
        )();

        if (!Number.isFinite(result)) {
            throw new Error("Invalid");
        }

        display.innerText = String(
            Number(result.toPrecision(12))
        );

    } catch {
        display.innerText = "Error";
    }
}

// Keyboard Support
document.addEventListener("keydown", (e) => {
    if (/^[0-9.]$/.test(e.key)) addValue(e.key);

    if (["+", "-", "*", "/", "%"].includes(e.key)) {
        addValue(e.key);
    }

    if (e.key === "Enter") calculate();
    if (e.key === "Backspace") deleteLast();
    if (e.key === "Escape") clearDisplay();
});
