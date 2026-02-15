import logging
from typing import Dict, List, Optional
from backend.config import settings
from backend.agents.portfolio_manager import PortfolioManagerAgent, Position

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class RiskMonitorAgent:
    def __init__(self, portfolio_manager: PortfolioManagerAgent, max_drawdown: float = settings.MAX_PORTFOLIO_DRAWDOWN):
        self.pm = portfolio_manager
        self.max_drawdown = max_drawdown
        self.peak_value = settings.INITIAL_CAPITAL
        self.drawdown_history: List[float] = []

    def check_portfolio_risk(self) -> Optional[str]:
        """
        Checks total portfolio drawdown.
        Returns alert message if drawdown exceeds limit.
        """
        total_value = self._calculate_portfolio_value()
        
        # Update peak
        if total_value > self.peak_value:
            self.peak_value = total_value
            
        # Calculate drawdown
        drawdown = (self.peak_value - total_value) / self.peak_value
        self.drawdown_history.append(drawdown)
        
        logger.info(f"Current Value: ${total_value:,.2f}, Peak: ${self.peak_value:,.2f}, Drawdown: {drawdown:.2%}")
        
        if drawdown >= self.max_drawdown:
            alert = f"CRITICAL: Portfolio drawdown {drawdown:.2%} exceeds limit {self.max_drawdown:.2%}! Initiate de-risking."
            logger.warning(alert)
            return alert
            
        return None

    def check_position_stops(self) -> List[str]:
        """
        Checks all positions against their stop loss levels.
        Returns list of symbols that hit stop loss.
        """
        alerts = []
        # In a real app, we'd need to fetch real-time prices here.
        # For this agent architecture, we assume the PM agent or another service updates current prices.
        # Since we don't have a live feed in this snippet, we will assume we call fetch_market_data or accept current prices.
        
        # For implementation purposes, we'll placeholder "get_current_price"
        # In the Orchestrator, we would likely inject fresh prices or have the PM fetch them.
        
        logger.info("Checking position stop losses...")
        
        # NOTE: This part requires current prices. 
        # We will assume for the MVP the orchestration loop fetches new prices before calling this.
        # OR we can make this agent fetch a snapshot.
        
        return alerts

    def _calculate_portfolio_value(self) -> float:
        """
        Calculates total portfolio value (Cash + Market Value of Positions).
        """
        # Placeholder for current market value calculation
        # In reality, needs current prices.
        # We'll return cash + cost basis for now to enable basic flow testing without live data
        pos_value = sum([p.shares * p.entry_price for p in self.pm.positions.values()])
        return self.pm.cash + pos_value
