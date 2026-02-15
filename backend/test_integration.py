import asyncio
import logging
import os
import sys

# Add project root to path
sys.path.append(os.getcwd())

from backend.orchestrator import Orchestrator
from backend.config import settings

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

async def test_system_flow():
    logger.info(">>> Starting System Integration Test")
    
    # 1. Initialize Orchestrator
    orchestrator = Orchestrator()
    
    # 2. Test Macro Scanner
    logger.info("\n[1/3] Testing Macro Scanner (Perplexity API)...")
    try:
        # We'll use a mocked response if API key is invalid/missing, but locally we expect it to work
        macro_view = await orchestrator.macro_agent.scan_macro_signals()
        logger.info(f"Macro View Generated: {len(macro_view.risks)} risks, {len(macro_view.opportunities)} opportunities")
        logger.info(f"Positioning: {macro_view.positioning}")
    except Exception as e:
        logger.error(f"Macro Scanner Failed: {e}")
        return

    # 3. Test Portfolio Manager
    logger.info("\n[2/3] Testing Portfolio Manager (Alpha Vantage + Riskfolio)...")
    try:
        # Fetch data and optimize
        weights = await orchestrator.portfolio_agent.build_tactical_portfolio(macro_view)
        logger.info(f"Optimization Complete. Target Weights: {weights}")
        
        # Test Sizing
        logger.info("Testing Position Sizing for SPY with High Conviction...")
        shares = orchestrator.portfolio_agent.size_position("SPY", conviction=5, current_price=500.0)
        logger.info(f"Sized Position: {shares} shares")
        
    except Exception as e:
        logger.error(f"Portfolio Manager Failed: {e}")
        # Continue to risk check even if PM fails (to test isolation)

    # 4. Test Risk Monitor
    logger.info("\n[3/3] Testing Risk Monitor...")
    try:
        # Mock some positions
        orchestrator.portfolio_agent.positions['SPY'] = type('obj', (object,), {
            'shares': 10, 'entry_price': 400.0, 'stop_loss': 390.0, 'conviction': 5
        })
        
        # Run Check
        alert = orchestrator.risk_agent.check_portfolio_risk()
        if alert:
            logger.warning(f"Risk Alert: {alert}")
        else:
            logger.info("Risk Check Passed (No Drawdown Alert)")
            
    except Exception as e:
        logger.error(f"Risk Monitor Failed: {e}")

    logger.info("\n>>> System Test Complete")
    await orchestrator.macro_agent.close()

if __name__ == "__main__":
    asyncio.run(test_system_flow())
