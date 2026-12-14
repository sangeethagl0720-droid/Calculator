// Simple calculator logic (no eval used)
const screen = document.getElementById("screen");
const history = document.getElementById("history");

let current = "0";       // number being typed
let previous = null;     // stored first number
let operator = null;     // + - * /
let justEvaluated = false;

const symbols = { "+": "+", "-": "\u2212", "*": "\u00d7", "/": "\u00f7" };

function updateScreen() {
  screen.textContent = current;
  history.textContent =
    previous !== null && operator ? previous + " " + symbols[operator] : "";
}

function inputNumber(n) {
  if (justEvaluated) {
    current = "0";
    justEvaluated = false;
  }
  if (current === "Error") current = "0";
  current = current === "0" ? n : current + n;
  updateScreen();
}

function inputDecimal() {
  if (justEvaluated) {
    current = "0";
    justEvaluated = false;
  }
  if (current === "Error") current = "0";
  if (!current.includes(".")) current += ".";
  updateScreen();
}

function calculate(a, b, op) {
  a = parseFloat(a);
  b = parseFloat(b);
  let result;
  if (op === "+") result = a + b;
  else if (op === "-") result = a - b;
  else if (op === "*") result = a * b;
  else if (op === "/") {
    if (b === 0) return "Error"; // cannot divide by zero
    result = a / b;
  }
  // round to avoid 0.1 + 0.2 = 0.30000000000000004
  return String(parseFloat(result.toFixed(10)));
}

function chooseOperator(op) {
  if (current === "Error") return;
  if (previous !== null && operator && !justEvaluated) {
    current = calculate(previous, current, operator);
    if (current === "Error") {
      previous = null;
      operator = null;
      updateScreen();
      return;
    }
  }
  previous = current;
  operator = op;
  current = "0";
  justEvaluated = false;
  updateScreen();
  history.textContent = previous + " " + symbols[op];
}

function equals() {
  if (previous === null || !operator) return;
  const expression = previous + " " + symbols[operator] + " " + current + " =";
  current = calculate(previous, current, operator);
  previous = null;
  operator = null;
  justEvaluated = true;
  screen.textContent = current;
  history.textContent = expression;
}

function clearAll() {
  current = "0";
  previous = null;
  operator = null;
  justEvaluated = false;
  updateScreen();
}

function deleteLast() {
  if (justEvaluated || current === "Error") {
    clearAll();
    return;
  }
  current = current.length > 1 ? current.slice(0, -1) : "0";
  updateScreen();
}

function percent() {
  if (current === "Error") return;
  current = String(parseFloat(current) / 100);
  updateScreen();
}

// Button clicks
document.querySelector(".keys").addEventListener("click", (e) => {
  const btn = e.target.closest("button");
  if (!btn) return;
  if (btn.dataset.num !== undefined) inputNumber(btn.dataset.num);
  else if (btn.dataset.op) chooseOperator(btn.dataset.op);
  else if (btn.dataset.action === "decimal") inputDecimal();
  else if (btn.dataset.action === "equals") equals();
  else if (btn.dataset.action === "clear") clearAll();
  else if (btn.dataset.action === "delete") deleteLast();
  else if (btn.dataset.action === "percent") percent();
});

// Keyboard support
document.addEventListener("keydown", (e) => {
  if (e.key >= "0" && e.key <= "9") inputNumber(e.key);
  else if (e.key === ".") inputDecimal();
  else if (["+", "-", "*", "/"].includes(e.key)) chooseOperator(e.key);
  else if (e.key === "Enter" || e.key === "=") { e.preventDefault(); equals(); }
  else if (e.key === "Backspace") deleteLast();
  else if (e.key === "Escape") clearAll();
  else if (e.key === "%") percent();
});
