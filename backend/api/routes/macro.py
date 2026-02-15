from fastapi import APIRouter
from backend.services import orchestrator
from backend.agents.macro_scanner import MacroView

router = APIRouter()

@router.get("/current")
async def get_current_macro_view():
    """
    Returns the latest cached macro view.
    """
    # In a real app, this would query the DB for the latest scan.
    # For MVP, we'll trigger a scan if none exists or return a placeholder.
    # Since Orchestrator holds the agent, we can ask it.
    
    # Placeholder: Return empty or last known. 
    # Ideally, Orchestrator stores the last result in memory or DB.
    return {"message": "No scan performed yet. Trigger a scan."}

@router.post("/scan", response_model=MacroView)
async def trigger_macro_scan():
    """
    Triggers a manual macro scan.
    """
    view = await orchestrator.macro_agent.scan_macro_signals()
    return view
