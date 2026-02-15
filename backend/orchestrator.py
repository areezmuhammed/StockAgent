import asyncio
import logging
from apscheduler.schedulers.asyncio import AsyncIOScheduler
from apscheduler.triggers.cron import CronTrigger
from backend.agents.macro_scanner import MacroScannerAgent
from backend.agents.portfolio_manager import PortfolioManagerAgent
from backend.agents.risk_monitor import RiskMonitorAgent

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class Orchestrator:
    def __init__(self):
        self.macro_agent = MacroScannerAgent()
        self.portfolio_agent = PortfolioManagerAgent()
        self.risk_agent = RiskMonitorAgent(self.portfolio_agent)
        self.scheduler = AsyncIOScheduler()

    def start(self):
        logger.info("Starting Orchestrator...")
        
        # Schedule Macro Scan: Daily at 8:00 AM Mon-Fri
        self.scheduler.add_job(
            self.run_macro_scan,
            CronTrigger(day_of_week='mon-fri', hour=8, minute=0),
            id='macro_scan'
        )
        
        # Schedule Risk Check: Hourly 9:30 AM - 4:00 PM Mon-Fri
        self.scheduler.add_job(
            self.run_risk_check,
            CronTrigger(day_of_week='mon-fri', hour='9-16', minute=0),
            id='risk_check'
        )
        
        self.scheduler.start()

    async def run_macro_scan(self):
        logger.info("Running scheduled Macro Scan...")
        try:
            macro_view = await self.macro_agent.scan_macro_signals()
            
            # Logic to trigger rebalance would go here
            # e.g., new_weights = await self.portfolio_agent.build_tactical_portfolio(macro_view)
            # await self.portfolio_agent.rebalance(new_weights)
            
        except Exception as e:
            logger.error(f"Macro scan failed: {e}")

    async def run_risk_check(self):
        logger.info("Running scheduled Risk Check...")
        try:
            # 1. Update prices (In real app, fetch snapshot here)
            # await self.portfolio_agent.update_prices() 
            
            # 2. Check Portfolio Drawdown
            alert = self.risk_agent.check_portfolio_risk()
            if alert:
                # Trigger emergency Logic
                logger.error(alert)
                
            # 3. Check Stop Losses
            stop_hits = self.risk_agent.check_position_stops()
            if stop_hits:
                logger.info(f"Stop losses hit: {stop_hits}")
                # Execute sells
                
        except Exception as e:
            logger.error(f"Risk check failed: {e}")

    async def shutdown(self):
        self.scheduler.shutdown()
        await self.macro_agent.close()
