# Mini Calculator App 🧮

A sleek, responsive, and modern web-based calculator built with vanilla JavaScript, HTML5, and CSS3. Features a dark glassmorphic UI layout, robust expression validation, clipboard integration, a persistent history log, and custom interactive toast notifications.

## ✨ Features

- **Modern Glassmorphism UI:** Features a dark scheme with soft gradients, subtle borders, responsive button click scaling, and polished typography.
- **Custom Interactive Toasts:** Replaced native browser alerts with non-blocking, beautifully animated, color-coded toast notifications (`Success`, `Info`, `Warning/Error`).
- **Smart Math Expression Input:** \* Prevents sequential repeating operators (automatically overwrites with the latest pressed operator).
  - Handles decimal-point tracking per number token.
  - Supports parentheses balancing checking.
  - Prevents invalid starting/trailing symbols.
- **Clipboard Management (Paste Support):** Paste directly via the dedicated interactive button or standard keyboard shortcut (`Ctrl+V` / `Cmd+V`). Validates text strings on the fly before executing.
- **Calculations History Log:** Slide-over modal overlay that tracks user session expressions and calculations without cluttering the screen.
- **Precision Backspace:** Double-functional backspace handles single character omissions or context-aware highlighted text range deletions.

---

## 🚀 Getting Started

### Project Structure

Ensure your local project matches the following arrangement:

```text
├── index.html
└── src/
    ├── main.js
    └── index.css
```
