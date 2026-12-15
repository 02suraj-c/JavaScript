let var1 = Number(prompt("Enter First number: "));
document.getElementById("td1").innerHTML = var1;

let op = prompt("Enter operation (+, -, *, /): ");
document.getElementById("op").innerHTML = op;

let var2 = Number(prompt("Enter Second number: "));
document.getElementById("td2").innerHTML = var2;

let var3;

switch (op) {
    case "+":
        var3 = var1 + var2;
        break;
    case "-":
        var3 = var1 - var2;
        break;
    case "*":
        var3 = var1 * var2;
        break;
    case "/":
        var3 = (var2 === 0) ? "Cannot divide by 0" : var1 / var2;
        break;
    default:
        var3 = "Invalid operation";
}

document.getElementById("td3").innerHTML = var3;