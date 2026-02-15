from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from backend.db.session import init_db
from backend.services import orchestrator
from backend.api.routes import portfolio, macro, risk

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    await init_db()
    orchestrator.start()
    yield
    # Shutdown
    await orchestrator.shutdown()

app = FastAPI(title="AI Investing Agent API", lifespan=lifespan)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # Allow all for dev, restrict in prod
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Routers
app.include_router(portfolio.router, prefix="/portfolio", tags=["Portfolio"])
app.include_router(macro.router, prefix="/macro", tags=["Macro"])
app.include_router(risk.router, prefix="/risk", tags=["Risk"])

@app.get("/")
async def root():
    return {"status": "AI Investing Agent Running"}
