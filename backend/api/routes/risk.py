from fastapi import APIRouter
from backend.services import orchestrator

router = APIRouter()

@router.get("/metrics")
async def get_risk_metrics():
    """
    Returns current risk metrics.
    """
    return {
        "max_drawdown_limit": orchestrator.risk_agent.max_drawdown,
        "current_drawdown": orchestrator.risk_agent.drawdown_history[-1] if orchestrator.risk_agent.drawdown_history else 0.0,
        "peak_value": orchestrator.risk_agent.peak_value
    }
