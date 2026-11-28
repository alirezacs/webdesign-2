let result = document.getElementById("result");
let buttons = document.querySelectorAll("button");

let expression = "";

buttons.forEach(btn => {
    btn.onclick = () => {
        let value = btn.innerText;

        if (value === "AC") {
            expression = "";
        } 
        else if (value === "DEL") {
            expression = expression.slice(0, -1);
        }
        else if (value === "=") {
            try {
                expression = String(Function("return " + expression.replaceAll("×", "*").replaceAll("÷", "/").replaceAll("−", "-"))());
            } catch {
                expression = "Error";
            }
        }
        else if (value === "%") {
            expression = String(Number(expression) / 100);
        }
        else if (value === "±") {
            expression = String(Number(expression) * -1);
        }
        else {
            expression += value;
        }

        result.innerText = expression || "0";
    };
});