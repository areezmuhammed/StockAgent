from fastapi import APIRouter, Depends
from typing import List, Dict
from backend.services import orchestrator

router = APIRouter()

@router.get("/positions")
async def get_positions():
    """
    Returns current positions from the Portfolio Manager.
    """
    # Convert Position objects to dicts for JSON serialization
    positions_data = {}
    for symbol, pos in orchestrator.portfolio_agent.positions.items():
        positions_data[symbol] = {
            "shares": pos.shares,
            "entry_price": pos.entry_price,
            "stop_loss": pos.stop_loss,
            "conviction": pos.conviction
        }
    return positions_data

@router.get("/performance")
async def get_performance():
    """
    Returns performance metrics (placeholder for MVP).
    """
    return {
        "total_value": orchestrator.risk_agent._calculate_portfolio_value(),
        "cash": orchestrator.portfolio_agent.cash,
        "drawdown": orchestrator.risk_agent.drawdown_history[-1] if orchestrator.risk_agent.drawdown_history else 0.0
    }
