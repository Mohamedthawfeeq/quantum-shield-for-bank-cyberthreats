# 🛡️ QuantumShield — AI Banking Security Platform

> **A quantum-safe, AI-powered Security Operations Center (SOC) dashboard built for real-time insider threat detection and automated response in the banking sector.**

![HTML](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Chart.js](https://img.shields.io/badge/Chart.js-FF6384?style=for-the-badge&logo=chartdotjs&logoColor=white)

---

## 📌 Overview

QuantumShield is a fully browser-based, zero-backend Security Operations Center dashboard designed for banking institutions. It combines **AI behavioral analysis**, **post-quantum cryptography standards**, and **real-time monitoring** into a single premium dark-mode interface.

The platform simulates a live SOC environment with 40 employees across 8 departments, continuously evaluating risk scores, flagging anomalies, and executing automated incident response — no server required.

---

## ✨ Features

### 🔍 Real-Time Monitoring
- **Live Activity Feed** — Streaming log of security events (logins, downloads, USB connections, VPN activity) auto-refreshed every few seconds
- **Live Clock** — Real-time HH:MM:SS display in the navigation bar
- **Alert Counter** — Tracks and displays active security alerts as they occur

### 👥 Employee Risk Grid
- **40 simulated employees** across 8 departments (Database, IT Security, HR, Finance, Operations, Compliance, Network, Customer Support)
- **Animated SVG risk rings** — Color-coded progress rings (🟢 Safe · 🟡 Warning · 🔴 Critical · 🔒 Locked) for each employee card
- **Search & Filter** — Filter employees by name or by status (All / Critical / Warning / Blocked)
- **Hover Actions** — View Details or Block / Override Access directly from the grid

### 🤖 AI Security Assistant
- **AI Behavioral Analysis panel** — Highlights anomalous activity (e.g., 5,200+ downloads vs. a 250-record daily baseline)
- **Automated Response Actions** — Session termination, account lock, VPN disconnect, security team notification, and digitally signed audit evidence
- **Interactive AI Chatbox** — Ask the assistant about any employee, incident, or security event in natural language

### 📊 Security Analytics (Chart.js)

| Chart | Description |
|-------|-------------|
| **Risk Distribution** | Donut chart showing Safe / Warning / Critical / Locked breakdown |
| **Employee Activity** | Line chart of access events over the last 7 days |
| **Department Risk** | Bar chart comparing risk levels across all 8 departments |
| **Threat Trend** | Area chart tracking threat escalation over time |

### ⚡ Threat Timeline
- Chronological incident timeline for the active high-risk subject (Jeeva Kumar — Incident #QS-2024-001)
- Step-by-step escalation from login → mass download → USB insertion → upload attempt → account lock

### ⚛️ Quantum Security Panel
- Live status cards for **CRYSTALS-Kyber** (quantum-resistant key exchange) and **CRYSTALS-Dilithium** (post-quantum digital signatures)
- NIST PQC standard compliance indicators displayed in the navigation bar

### 📂 Employee Data Import
- Drag-and-drop (or click-to-browse) file uploader
- Supports `.xlsx`, `.xls`, and `.csv` employee data files
- Powered by **SheetJS** for client-side spreadsheet parsing

### 🪟 UI / UX
- **Animated loading screen** with sequential quantum status messages
- **Toast notification stack** — Non-blocking alerts for all system actions
- **Confirm dialog** — Safe confirmation prompts before destructive actions (block/override)
- **Employee Detail Modal** — Full profile including department, role, device, location, download count, and a personal activity timeline
- **Glassmorphism design** — Dark `#0B1220` base with translucent glass cards, neon accent borders, and smooth micro-animations
- **Inter + JetBrains Mono** typography via Google Fonts

---

## 🗂️ Project Structure

```
QuantumShield/
├── index.html     # App shell — layout, modals, nav, section scaffolding
├── style.css      # Full design system — tokens, glassmorphism, animations
├── script.js      # All dashboard logic — data, rendering, charts, AI chat
└── README.md
```

> **No build step, no framework, no server.** Open `index.html` directly in any modern browser.

---

## 🚀 Getting Started

### Prerequisites
- Any modern browser (Chrome 90+, Firefox 88+, Edge 90+, Safari 14+)
- No Node.js, no npm, no backend required

### Run Locally

```bash
# Clone the repository
git clone https://github.com/your-username/QuantumShield.git

# Navigate into the project
cd QuantumShield

# Open directly in browser (Windows)
start index.html

# Or use VS Code Live Server for hot-reload
```

### Import Employee Data
1. Prepare an `.xlsx` / `.xls` / `.csv` file with employee records
2. Scroll to the **Import Employee Data** section at the bottom of the dashboard
3. Drag-and-drop the file or click **click to browse**
4. The grid will automatically re-render with the imported data

---

## 🔐 Quantum Cryptography Standards

QuantumShield's security indicators are based on **NIST Post-Quantum Cryptography (PQC)** finalists:

| Algorithm | Type | Purpose |
|-----------|------|---------|
| **CRYSTALS-Kyber** | Key Encapsulation Mechanism (KEM) | Quantum-resistant encrypted key exchange |
| **CRYSTALS-Dilithium** | Digital Signature Scheme | Tamper-proof audit trail signing |

> These are displayed as live status badges in the navigation bar and detailed in the Quantum Security panel.

---

## 🏗️ Tech Stack

| Technology | Role |
|------------|------|
| **HTML5** | Semantic app structure, ARIA accessibility |
| **Vanilla CSS** | Design system, glassmorphism, animations |
| **JavaScript (ES6+)** | Dashboard logic, state management, DOM rendering |
| **Chart.js 4.4.3** | Donut, line, bar, and area analytics charts |
| **SheetJS 0.20.2** | Client-side `.xlsx` / `.csv` file parsing |
| **Google Fonts** | Inter (UI) + JetBrains Mono (data/code) |

---

## 📸 Sections at a Glance

1. **Security Overview** — 7 KPI cards with animated count-up numbers
2. **Real-Time Monitoring** — 3-column layout: Activity Feed · Employee Risk Grid · AI Security Assistant
3. **Threat Timeline + Quantum Panel** — Incident timeline & PQC algorithm status
4. **Security Analytics** — 4 Chart.js charts in a responsive grid
5. **Recent Incidents** — Real-time incidents table with action buttons
6. **Import Employee Data** — Drag-and-drop file uploader

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/your-feature`
3. Commit your changes: `git commit -m 'Add some feature'`
4. Push to the branch: `git push origin feature/your-feature`
5. Open a Pull Request

---

## 📄 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.

---

<p align="center">
  Built with ❤️ for the future of banking security &nbsp;|&nbsp; QuantumShield © 2024
</p>
