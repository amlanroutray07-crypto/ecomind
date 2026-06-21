# 🌱 EcoMind — Carbon Footprint Awareness Platform

## Chosen Vertical
Carbon Footprint Awareness

## How It Works
EcoMind guides users through a feedback loop:
1. **Activity Tracker**: Users log daily activities in 4 categories: **Transport**, **Food & Diet**, **Home Energy**, and **Shopping**.
2. **Dashboard Visualization**: Real-time totals are computed against the global average (70 kg CO₂e/week). Dynamic charts present weekly trends and category allocations.
3. **AI Insights & Assistant**: Personalized recommendations are calculated and fetched on page load, while an interactive chatbot answers carbon questions and suggests custom eco challenges.
4. **Goals & Gamification**: Users set reduction targets to dynamically update progress bounds, triggering custom 3-step action plans. Logging habits earn streak rewards and badges.

## Approach & Logic
- **Emission Factors**: Static carbon coefficients are hardcoded in `src/data/emissionFactors.js`. Each log entry computes equivalent carbon mass in kilograms of CO₂ equivalent ($kg\text{ CO}_2e$).
- **AI Prompt Engineering**: The chatbot uses structured system prompting to define its role as "EcoMind". It receives the user's weekly footprint, category breakdown, and target limit, allowing it to provide highly contextual, realistic, and specific feedback.
- **Gamification**: Streaks count consecutive calendar days with at least 1 log entry. Badges unlock dynamically based on history events:
  - **First Log**: Unlocks upon your first entry.
  - **Green Week**: Unlocks if rolling weekly carbon output is under 50 kg CO₂e.
  - **Carbon Neutral Day**: Unlocks if any single day's logs result in <1.0 kg CO₂e.

## Running Locally
1. Clone the repository.
2. Navigate to the project root directory and install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file by copying the template:
   ```bash
   cp .env.example .env
   ```
4. Add your OpenRouter API key:
   ```env
   VITE_OPENROUTER_API_KEY=your_openrouter_api_key_here
   ```
5. Run the local development server:
   ```bash
   npm run dev
   ```

## Assumptions
- Emission factors sourced from IPCC 2023 and UK DESNZ guidelines.
- Weekly global average carbon footprint set at 70 kg CO₂e (World Bank data).
- Single-user client-side state saved using `localStorage`.

## Technologies Used
- React 18 + Vite (JS)
- Tailwind CSS v4 (styling)
- Recharts (visualizations)
- Lucide React (icons)
- OpenRouter API (Claude 3.5 Sonnet LLM)
