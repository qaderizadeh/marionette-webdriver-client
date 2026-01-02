# Marionette WebDriver Client

## Overview

This repository contains a clean Node.js client for **Firefox’s Marionette/WebDriver protocol**. It connects directly to Firefox’s built‑in automation server over raw TCP, sends WebDriver commands, and parses responses with exact protocol fidelity.

The project is designed for developers who want to understand and work with Marionette at the protocol level, without relying on external libraries.

---

## Features

- 🔌 Direct TCP connection to Firefox’s Marionette server (default port `2828`)
- 🖥 Session management: start and delete WebDriver sessions
- 🌐 Navigation: load URLs in the browser
- 📜 Script execution: run JavaScript in the page context
- ⚠️ Alert handling: read and accept alerts
- 📸 Screenshots: capture base64 PNG images
- 🖱 Pointer actions: click at viewport coordinates
- 🎯 Element interaction: find and click elements by CSS selector

---

## Prerequisites

- **Firefox with Marionette enabled**

  - Run Firefox with Marionette support:
    - **Windows:**  
      `"%ProgramFiles%\Mozilla Firefox\firefox.exe" --marionette`
    - **Linux/macOS:**  
      `firefox --marionette`
  - Default Marionette port: `2828`
  - Optional: run headless with `--headless`

- **Node.js**
  - Version 16+ recommended

---

## Project Structure

```
marionette-webdriver-client/
├── marionette.js   # Core client implementation
└── README.md
```

---

## Purpose

This project exists to:

- **Learn**: Explore how Firefox’s Marionette/WebDriver protocol works under the hood
- **Test**: Automate Firefox with reproducible, protocol‑level commands
- **Extend**: Build custom automation workflows without external dependencies

---

## How It Works

1. **Connection**: Establishes a TCP socket to Firefox’s Marionette server.
2. **Handshake**: Receives an initial hello message from Firefox.
3. **Framing**: Commands are sent as JSON arrays with a length prefix (`length:json`).
4. **Response parsing**: Reads the length prefix, slices the body, and parses JSON.
5. **Command execution**: Implements WebDriver commands like `NewSession`, `Navigate`, `ExecuteScript`, `FindElement`, `ElementClick`, etc.

---

## Troubleshooting

- **Firefox not listening**: Ensure you launched Firefox with `--marionette`.
- **Port issues**: Verify port `2828` is open (`telnet localhost 2828`).
- **Element not found**: Double‑check CSS selectors and DOM timing.
- **Alert timing**: Add small delays before reading alert text.
- **Headless mode quirks**: Some UI interactions differ when running headless.

---

## Contributing

Pull requests are welcome! Please keep contributions:

- Clean and readable
- Protocol‑faithful
- Well‑documented

---

## License

MIT License – free to use, modify, and distribute.
