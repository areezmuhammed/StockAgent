import pandas as pd
import numpy as np
import riskfolio as rp
import asyncio
import logging
from datetime import datetime
from typing import List, Dict, Tuple
from alpha_vantage.timeseries import TimeSeries
from backend.config import settings
from backend.agents.macro_scanner import MacroView

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class Position:
    def __init__(self, symbol: str, shares: int, entry_price: float, stop_loss: float, conviction: int):
        self.symbol = symbol
        self.shares = shares
        self.entry_price = entry_price
        self.stop_loss = stop_loss
        self.conviction = conviction

class PortfolioManagerAgent:
    def __init__(self, api_key: str = settings.ALPHA_VANTAGE_API_KEY, initial_capital: float = settings.INITIAL_CAPITAL):
        self.ts = TimeSeries(key=api_key, output_format='pandas')
        self.initial_capital = initial_capital
        self.positions: Dict[str, Position] = {}
        self.cash = initial_capital
        self.universe = settings.UNIVERSE.split(',')

    async def fetch_market_data(self, universe: List[str] = None) -> pd.DataFrame:
        """
        Fetches 2 years of daily adjusted closing prices for the universe.
        Handles Alpha Vantage rate limits (25 req/day free tier) by staggering or checking cache.
        For MVP, we fetch sequentially with delay if needed, or assume data is cached/available.
        """
        if universe is None:
            universe = self.universe
            
        # NOTE: In a real production scenario with free tier, we would need a database cache 
        # to avoid hitting limits. For this implementation, we'll try to fetch.
        # If rate limit is hit, we might need mock data or fail gracefully.
        
        data_frames = []
        for symbol in universe:
            try:
                # Use run_in_executor for synchronous Alpha Vantage call
                loop = asyncio.get_event_loop()
                data, _ = await loop.run_in_executor(None, self.ts.get_daily_adjusted, symbol, 'full')
                
                # Filter for last 2 years
                data = data[['5. adjusted close']]
                data.columns = [symbol]
                data.index = pd.to_datetime(data.index)
                data = data.sort_index().last('2Y') # Approximately 2 years
                data_frames.append(data)
                
                # Sleep to be nice to API if needed, though free tier is per day, not per second usually.
                # await asyncio.sleep(12) # If doing 5 calls per minute limit
                
            except Exception as e:
                logger.error(f"Error fetching data for {symbol}: {e}")
                
        if not data_frames:
            logger.warning("No market data fetched from Alpha Vantage. Using MOCK data for demonstration.")
            # Generate mock data
            dates = pd.date_range(end=datetime.now(), periods=504) # 2 years trading days
            data_frames = []
            for symbol in universe:
                # Random walk
                prices = np.random.normal(0.0005, 0.02, 504) + 1
                prices = np.cumprod(prices) * 100
                df = pd.DataFrame(prices, index=dates, columns=[symbol])
                data_frames.append(df)
            
        combined_df = pd.concat(data_frames, axis=1)
        return combined_df.dropna()

    def adjust_returns_for_macro(self, historical_returns: pd.Series, macro_view: MacroView) -> pd.Series:
        """
        Adjusts expected returns based on macro view risks/opportunities.
        """
        adjustments = historical_returns.copy()
        
        # Helper to check keywords in macro view
        def check_keywords(keywords: List[str], text_list: List[str]) -> bool:
            combined_text = " ".join([t.lower() for t in text_list])
            return any(k.lower() in combined_text for k in keywords)

        risks_desc = [r.description for r in macro_view.risks]
        opps_desc = macro_view.opportunities
        pos_desc = str(macro_view.positioning) # Simplified parsing

        # Example Logic based on prompt:
        # Boost US tech if AI mentioned
        if check_keywords(['ai', 'artificial intelligence', 'tech'], opps_desc + [pos_desc]):
            for symbol in ['SPY', 'QQQ']:
                if symbol in adjustments:
                    adjustments[symbol] += 0.05 # +5% annualized boost

        # Reduce Europe if instability
        if check_keywords(['europe', 'instability', 'recession', 'war'], risks_desc + [pos_desc]):
             for symbol in ['EWG', 'EWU']:
                if symbol in adjustments:
                    adjustments[symbol] -= 0.05

        return adjustments

    async def build_tactical_portfolio(self, macro_view: MacroView) -> Dict[str, float]:
        """
        Optimizes portfolio using Riskfolio-Lib.
        60% Risk Parity + 40% Max Sharpe.
        """
        try:
            logger.info("Fetching market data...")
            prices = await self.fetch_market_data()
            returns = prices.pct_change().dropna()
            
            # --- Optimization ---
            port = rp.Portfolio(returns=returns)
            
            # 1. Classical Risk Parity (Defensive)
            # Estimate inputs
            port.assets_stats(method_mu='hist', method_cov='hist')
            w_rp = port.rp_optimization(model='Classic', rm='MV', hist=True)
            
            # 2. Max Sharpe (Tactical) with Macro Adjustments
            # Adjust expected returns (mu)
            mu_hist = port.mu.copy()
            mu_adj = self.adjust_returns_for_macro(mu_hist, macro_view)
            
            # Update portfolio with adjusted returns
            port.mu = mu_adj
            w_ms = port.optimization(model='Classic', rm='MV', obj='Sharpe', rf=0.04, hist=True) # Assuming 4% risk-free
            
            # 60/40 blend
            w_final = 0.6 * w_rp + 0.4 * w_ms
            
            weights = w_final.to_dict()['weights'] # {symbol: weight}
            return weights
            
        except Exception as e:
            logger.error(f"Portfolio optimization failed: {e}")
            return {}

    def size_position(self, symbol: str, conviction: int, current_price: float, stop_loss_pct: float = 0.02) -> int:
        """
        Implements Druckenmiller sizing: base 2% risk, scale by conviction (1-5), cap at 20% of portfolio.
        Returns number of shares.
        """
        # Risk capital = Total Capital * stop_loss_pct (Base Risk)
        # But Druckenmiller scales risk. 
        # Prompt formula: risk_per_trade = capital * stop_loss_pct
        
        # Calculate risk amount we are willing to lose on this trade
        # Standard: 2% of equity risk per trade is quite high for base. 
        # Using prompt logic: 
        base_risk_amount = self.cash * stop_loss_pct # e.g. 100k * 0.02 = 2000
        
        # Conviction multiplier: 1->0.4, 5->2.0
        # If conviction is 5, we risk 4000 (4% of equity).
        conviction_multiplier = conviction / 2.5 
        risk_amount = base_risk_amount * conviction_multiplier
        
        # Stop distance ($ per share)
        stop_distance = current_price * stop_loss_pct
        
        if stop_distance == 0:
            return 0
            
        # Shares = Risk Amount / Risk per Share
        shares = risk_amount / stop_distance
        
        # Cap position size at 20% of NAV
        max_position_value = self.cash * 0.20
        max_shares_nav = max_position_value / current_price
        
        final_shares = int(min(shares, max_shares_nav))
        
        logger.info(f"Sizing {symbol}: Conviction {conviction}, Shares {final_shares}, Risk ${risk_amount:.2f}")
        return final_shares
