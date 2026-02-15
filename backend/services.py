from backend.orchestrator import Orchestrator

# Global orchestrator instance
# This is imported by main.py (lifecycle) and routes (endpoints)
orchestrator = Orchestrator()
