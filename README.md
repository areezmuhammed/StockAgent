# Druckenmiller-Style AI Investing Agent preview

An autonomous AI agent that manages a global macro portfolio using Perplexity for signal generation and Alpha Vantage for market data.

## Features
- **Macro Scanner**: Analyzes global risks and opportunities using Perplexity (Sonar/Sonar Pro).
- **Portfolio Manager**: Optimizes portfolios (Risk Parity + Max Sharpe) and sizes positions based on conviction.
- **Risk Monitor**: Enforces max drawdown (5%) and position stop losses (2%).
- **Dashboard**: React-based UI for real-time monitoring.

## Setup

1. **Prerequisites**
   - Python 3.11+
   - Node.js 18+
   - Docker (optional)
   - API Keys: Perplexity AI, Alpha Vantage

2. **Configuration**
   - Create a `.env` file in the root (see `.env.example`).
   ```
   PERPLEXITY_API_KEY=your_key
   ALPHA_VANTAGE_API_KEY=your_key
   ```

3. **Running Locally (Dev Mode)**

   *Backend:*
   ```bash
   cd backend
   pip install -r requirements.txt
   uvicorn api.main:app --reload
   ```

   *Frontend:*
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

4. **Running with Docker**
   ```bash
   docker-compose up --build
   ```

## Architecture
- **Agents**: MacroScanner, PortfolioManager, RiskMonitor
- **Orchestrator**: APScheduler for timed jobs
- **Database**: SQLite (local)
- **Frontend**: React + Vite + Tailwind + Recharts

## API Documentation
Once running, visit `http://localhost:8000/docs` for Swagger UI.
