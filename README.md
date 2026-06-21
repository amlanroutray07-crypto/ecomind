# 🌱 EcoMind — Carbon Footprint Awareness Platform

<div align="center">
  <img src="https://img.shields.io/badge/React_18-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React" />
  <img src="https://img.shields.io/badge/Vite-B73BFE?style=for-the-badge&logo=vite&logoColor=FFD62E" alt="Vite" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/Firebase-FFCA28?style=for-the-badge&logo=firebase&logoColor=white" alt="Firebase" />
  <img src="https://img.shields.io/badge/AI-OpenRouter-blue?style=for-the-badge" alt="OpenRouter AI" />
</div>

<br />

EcoMind is a sleek, AI-powered carbon footprint tracker that helps users log their daily activities, visualize their environmental impact, and receive tailored reduction strategies from an integrated AI advisor.

## ✨ Features

- 📊 **Real-Time Dashboard**: Visualize your rolling 7-day carbon emissions against global benchmarks (70 kg CO₂e/week).
- 📝 **Activity Logger**: Track emissions across 4 distinct categories: **Transport**, **Food & Diet**, **Home Energy**, and **Shopping**.
- 🤖 **AI Eco Advisor**: An intelligent companion that analyzes your specific footprint and offers tailored, actionable reduction strategies.
- 🎯 **Goals & Gamification**: Set weekly reduction targets, maintain activity streaks, and unlock achievement badges (e.g., *Green Week*, *Carbon Neutral Day*).
- 🔐 **Authentication & Sync**: Secure user login via Firebase Auth with real-time data syncing to Firestore (gracefully falls back to isolated local storage if Firebase is omitted).
- 📱 **Mobile Responsive**: Fully responsive UI tailored for both desktop and mobile web experiences.

## 🚀 Quick Start

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) (v18+) installed.

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/amlanroutray07-crypto/ecomind.git
   cd ecomind
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure Environment Variables:**
   Create a `.env` file in the root directory and copy the contents from `.env.example`:
   ```bash
   cp .env.example .env
   ```
   *Required:* Add your OpenRouter API Key to enable the AI advisor.
   *Optional:* Add your Firebase credentials to enable cloud syncing and authentication. If omitted, the app runs perfectly using local browser storage!

4. **Run the local development server:**
   ```bash
   npm run dev
   ```

5. **Open your browser:**
   Visit `http://localhost:5173` to start tracking!

## 🧠 Architecture & Logic

- **Emission Factors**: Static carbon coefficients are hardcoded in `src/data/emissionFactors.js`. Each log entry computes equivalent carbon mass in kilograms of CO₂ equivalent ($kg\text{ CO}_2e$).
- **AI Prompt Engineering**: The chatbot uses structured system prompting to define its role as "EcoMind". It is continuously fed the user's weekly footprint, category breakdown, and target limit, allowing it to provide highly contextual and realistic feedback.
- **State Management & Storage**: Utilizes custom React hooks (`useCarbon`, `useChat`). Automatically detects Firebase configuration. If present, syncs to Firestore; if absent, defaults to user-isolated `localStorage` and mock session authentication.
- **Bundle Optimization**: Leverages Vite/Rolldown manual chunk splitting to keep the main bundle lightweight and deploy-ready.

## 🤝 Contributing
Contributions, issues, and feature requests are welcome! Feel free to check the [issues page](https://github.com/amlanroutray07-crypto/ecomind/issues).

## 📄 License
This project is open-source and available under the [MIT License](LICENSE).
