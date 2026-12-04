const resultEl = document.getElementById("result");
const historyEl = document.getElementById("history");
const keypad = document.querySelector(".keypad");

let displayValue = "0";
let firstOperand = null;
let operator = null;
let waitingForSecondOperand = false;
let justCalculated = false;

function formatDisplay(value) {
  if (value === "Error") return value;
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return "Error";
  if (Math.abs(numeric) >= 1e12 || (Math.abs(numeric) > 0 && Math.abs(numeric) < 1e-7)) {
    return numeric.toExponential(6).replace(".", ",");
  }
  return Number(numeric.toPrecision(10)).toString().replace(".", ",");
}

function updateDisplay() {
  resultEl.textContent = formatDisplay(displayValue);
}

function clearSelection() {
  document.querySelectorAll(".key-operator").forEach(button => {
    button.classList.remove("is-selected");
  });
}

function inputDigit(digit) {
  if (displayValue === "Error" || waitingForSecondOperand || justCalculated) {
    displayValue = digit;
    waitingForSecondOperand = false;
    justCalculated = false;
  } else {
    displayValue = displayValue === "0" ? digit : displayValue + digit;
  }
  updateDisplay();
}

function inputDecimal() {
  if (displayValue === "Error" || waitingForSecondOperand || justCalculated) {
    displayValue = "0.";
    waitingForSecondOperand = false;
    justCalculated = false;
  } else if (!displayValue.includes(".")) {
    displayValue += ".";
  }
  updateDisplay();
}

function calculate(a, b, op) {
  switch (op) {
    case "+": return a + b;
    case "−": return a - b;
    case "×": return a * b;
    case "÷": return b === 0 ? NaN : a / b;
    default: return b;
  }
}

function chooseOperator(nextOperator) {
  const inputValue = Number(displayValue);
  if (!Number.isFinite(inputValue)) return;

  if (operator && !waitingForSecondOperand) {
    const result = calculate(firstOperand, inputValue, operator);
    if (!Number.isFinite(result)) {
      displayValue = "Error";
      firstOperand = null;
      operator = null;
      historyEl.textContent = "Cannot divide by zero";
      clearSelection();
      updateDisplay();
      return;
    }
    displayValue = String(result);
    firstOperand = result;
  } else {
    firstOperand = inputValue;
  }

  operator = nextOperator;
  waitingForSecondOperand = true;
  justCalculated = false;
  historyEl.textContent = `${formatDisplay(String(firstOperand))} ${operator}`;
  clearSelection();
  document.querySelector(`[data-operator="${nextOperator}"]`)?.classList.add("is-selected");
  updateDisplay();
}

function performCalculation() {
  if (!operator || firstOperand === null || waitingForSecondOperand) return;
  const secondOperand = Number(displayValue);
  const result = calculate(firstOperand, secondOperand, operator);
  historyEl.textContent = `${formatDisplay(String(firstOperand))} ${operator} ${formatDisplay(String(secondOperand))} =`;
  if (!Number.isFinite(result)) {
    displayValue = "Error";
  } else {
    displayValue = String(result);
  }
  firstOperand = null;
  operator = null;
  waitingForSecondOperand = false;
  justCalculated = true;
  clearSelection();
  updateDisplay();
}

function handleAction(action) {
  switch (action) {
    case "clear":
      displayValue = "0";
      firstOperand = null;
      operator = null;
      waitingForSecondOperand = false;
      justCalculated = false;
      historyEl.textContent = "";
      clearSelection();
      updateDisplay();
      break;
    case "sign":
      if (displayValue !== "0" && displayValue !== "Error") {
        displayValue = String(Number(displayValue) * -1);
        updateDisplay();
      }
      break;
    case "percent":
      if (displayValue !== "Error") {
        displayValue = String(Number(displayValue) / 100);
        updateDisplay();
      }
      break;
    case "decimal":
      inputDecimal();
      break;
    case "equals":
      performCalculation();
      break;
  }
}

keypad.addEventListener("click", event => {
  const button = event.target.closest("button");
  if (!button) return;

  if (button.dataset.number !== undefined) {
    inputDigit(button.dataset.number);
  } else if (button.dataset.operator) {
    chooseOperator(button.dataset.operator);
  } else if (button.dataset.action) {
    handleAction(button.dataset.action);
  }
});

document.addEventListener("keydown", event => {
  if (/^[0-9]$/.test(event.key)) {
    inputDigit(event.key);
  } else if (event.key === "." || event.key === ",") {
    inputDecimal();
  } else if (event.key === "+") {
    chooseOperator("+");
  } else if (event.key === "-") {
    chooseOperator("−");
  } else if (event.key === "*") {
    chooseOperator("×");
  } else if (event.key === "/") {
    event.preventDefault();
    chooseOperator("÷");
  } else if (event.key === "Enter" || event.key === "=") {
    performCalculation();
  } else if (event.key === "Escape" || event.key === "Delete") {
    handleAction("clear");
  } else if (event.key === "%") {
    handleAction("percent");
  } else if (event.key === "Backspace") {
    if (displayValue !== "Error" && !waitingForSecondOperand) {
      displayValue = displayValue.length > 1 ? displayValue.slice(0, -1) : "0";
      updateDisplay();
    }
  }
});

updateDisplay();
