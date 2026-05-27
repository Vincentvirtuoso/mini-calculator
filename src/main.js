const displayScreen = document.querySelector(".screen");
const solveBtn = document.getElementById("solve");
const historyDiv = document.getElementById("history");

const resultHistory = [];
let hasTriggeredSolve = false;

const value = document.createElement("span");
value.textContent = "0";
displayScreen.appendChild(value);

const toastContainer = document.createElement("div");
toastContainer.id = "toast-container";
document.body.appendChild(toastContainer);

function showToast(message, type = "info") {
  const toast = document.createElement("div");
  toast.className = `toast ${type}`;

  const icons = {
    error: "⚠️",
    info: "ℹ️",
    success: "✅",
  };

  toast.innerHTML = `
    <span class="toast-icon">${icons[type] || "•"}</span>
    <span class="toast-text">${message}</span>
    <button class="toast-close">&times;</button>
  `;

  toastContainer.appendChild(toast);

  // Trigger Slide In
  setTimeout(() => toast.classList.add("show"), 10);

  // Auto Dismiss after 4 seconds
  const autoDismiss = setTimeout(() => dismissToast(toast), 4000);

  // Manual Dismiss on close click
  toast.querySelector(".toast-close").addEventListener("click", () => {
    clearTimeout(autoDismiss);
    dismissToast(toast);
  });
}

function dismissToast(toast) {
  toast.classList.remove("show");
  toast.classList.add("hide");
  toast.addEventListener("transitionend", () => {
    toast.remove();
  });
}

solveBtn.addEventListener("click", () => handleSolve());

document.addEventListener("paste", async (e) => {
  if (
    document.activeElement === document.body ||
    document.activeElement === displayScreen
  ) {
    e.preventDefault();
    await handlePaste();
  }
});

function handleButtonClick(input, type = "number") {
  if (value.textContent === "0" || (hasTriggeredSolve && type === "number")) {
    value.textContent = "";
  }

  if (type === "decimal") {
    const parts = value.textContent.split(/([+\-*/])/);
    const lastNumber = parts[parts.length - 1];
    if (lastNumber.includes(".")) return;
    if (lastNumber === "") {
      value.textContent += "0.";
      hasTriggeredSolve = false;
      return;
    }
  }

  if (
    (value.textContent === "0" || !value.textContent) &&
    type === "operator"
  ) {
    if (input === "/" || input === "*" || input === "%") {
      return showToast("Cannot start with this operator", "error");
    } else if (input === "+") {
      value.textContent = "0";
    }
  }

  hasTriggeredSolve = false;

  if (input === "%") {
    return handleSolve("percent");
  }
  value.textContent += input;

  const expression = value.textContent;
  const cleaned = expression.replace(/[+\-*/]{2,}/g, (match) => match.at(-1));
  if (cleaned !== expression) {
    value.textContent = cleaned;
  }
}

function handleClear(single = true) {
  if (single) {
    const selection = window.getSelection();
    if (
      selection.rangeCount > 0 &&
      value.contains(selection.anchorNode) &&
      value.contains(selection.focusNode)
    ) {
      const text = value.textContent;
      const start = Math.min(selection.anchorOffset, selection.focusOffset);
      const end = Math.max(selection.anchorOffset, selection.focusOffset);

      const textNode = value.firstChild;
      if (textNode && textNode.nodeType === Node.TEXT_NODE) {
        if (start !== end) {
          const newText = text.slice(0, start) + text.slice(end);
          value.textContent = newText || "0";
          selection.removeAllRanges();
          return;
        }
      }
    }

    if (value.textContent.length <= 1) {
      value.textContent = "0";
    } else {
      value.textContent = value.textContent.slice(0, -1);
    }
  } else {
    value.textContent = "0";
    showToast("Screen Cleared", "info");
  }
}

async function handlePaste() {
  try {
    const clipText = await navigator.clipboard.readText();
    if (!clipText) return;
    const trimmed = clipText.trim();
    if (!trimmed) return;

    if (!isValid(trimmed)) {
      showToast(
        "Clipboard content is not a valid mathematical expression",
        "error",
      );
      return;
    }

    const selection = window.getSelection();
    if (
      selection.rangeCount > 0 &&
      value.contains(selection.anchorNode) &&
      value.contains(selection.focusNode)
    ) {
      const text = value.textContent;
      const start = Math.min(selection.anchorOffset, selection.focusOffset);
      const end = Math.max(selection.anchorOffset, selection.focusOffset);
      if (start !== end) {
        const before = text.slice(0, start);
        const after = text.slice(end);
        const newExpression = before + trimmed + after;
        if (isValid(newExpression)) {
          value.textContent = newExpression;
          selection.removeAllRanges();
          hasTriggeredSolve = false;
          showToast("Expression pasted successfully", "success");
          return;
        }
      }
    }

    value.textContent = trimmed;
    hasTriggeredSolve = false;
    showToast("Expression pasted successfully", "success");
  } catch (err) {
    showToast(
      "Could not read clipboard. Please grant paste permissions.",
      "error",
    );
  }
}

function handleSolve(type = "equal") {
  let expression = value.textContent.trim();

  if (type === "percent") {
    expression = `${value.textContent.slice(0, -1)}/100`;
  }

  if (expression === "" || expression === "0") {
    showToast("Nothing to solve!", "info");
    return;
  }

  if (!isValid(expression)) {
    showToast("Invalid expression structure", "error");
    return;
  }

  let result;
  try {
    result = Function(`"use strict"; return (${expression})`)();
    if (!isFinite(result)) throw new Error("Math error");
  } catch (err) {
    showToast("Math error (e.g. division by zero)", "error");
    return;
  }

  value.textContent = result;
  resultHistory.push({ expression, result });
  renderHistory();
  hasTriggeredSolve = true;
}

function isValid(expression) {
  if (!/^[0-9+\-*/().\s]+$/.test(expression)) return false;
  if (/^[*/+]/.test(expression)) return false;
  if (/[+\-*/]$/.test(expression)) return false;
  if (/[+\-*/]{2,}/.test(expression) && !/\(-/.test(expression)) return false;

  let balance = 0;
  for (const char of expression) {
    if (char === "(") balance++;
    if (char === ")") balance--;
    if (balance < 0) return false;
  }
  return balance === 0;
}

function renderHistory() {
  historyDiv.innerHTML = "";
  const header = document.createElement("h3");
  const closeModal = document.createElement("button");
  header.textContent = "History Log";
  closeModal.innerHTML = "&times;";
  closeModal.addEventListener("click", () =>
    historyDiv.classList.remove("visible"),
  );
  header.appendChild(closeModal);
  historyDiv.appendChild(header);

  if (resultHistory.length === 0) {
    const emptyMsg = document.createElement("p");
    emptyMsg.className = "empty-history";
    emptyMsg.textContent = "No recent calculations";
    historyDiv.appendChild(emptyMsg);
    return;
  }

  resultHistory.forEach(({ expression, result }) => {
    const item = document.createElement("div");
    item.className = "history-item";
    item.innerHTML = `<span class="expr">${expression}</span> <span class="eq">=</span> <span class="res">${result}</span>`;
    historyDiv.appendChild(item);
  });
}

function showHistory() {
  renderHistory();
  historyDiv.classList.add("visible");
}
