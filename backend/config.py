import os
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    PERPLEXITY_API_KEY: str
    ALPHA_VANTAGE_API_KEY: str
    DATABASE_URL: str = "sqlite+aiosqlite:///./data/investing_agent.db"
    INITIAL_CAPITAL: float = 100000.0
    MAX_PORTFOLIO_DRAWDOWN: float = 0.05
    UNIVERSE: str = "SPY,QQQ,IWM,EWG,EWU,LQD,TLT,GLD"

    class Config:
        env_file = ".env"

settings = Settings()
