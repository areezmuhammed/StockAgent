from sqlalchemy import Column, Integer, String, Float, DateTime, Text
from sqlalchemy.orm import DeclarativeBase
from sqlalchemy.ext.asyncio import AsyncAttrs
from datetime import datetime

class Base(AsyncAttrs, DeclarativeBase):
    pass

class Trade(Base):
    __tablename__ = "trades"

    id = Column(Integer, primary_key=True, index=True)
    timestamp = Column(DateTime, default=datetime.utcnow)
    symbol = Column(String, index=True)
    action = Column(String)  # 'BUY' or 'SELL'
    shares = Column(Integer)
    price = Column(Float)
    conviction = Column(Integer)  # 1-5
    macro_context = Column(Text)  # JSON string of MacroView

class MacroScan(Base):
    __tablename__ = "macro_scans"

    id = Column(Integer, primary_key=True, index=True)
    timestamp = Column(DateTime, default=datetime.utcnow)
    risks = Column(Text)  # JSON string
    opportunities = Column(Text)  # JSON string
    positioning = Column(Text)  # JSON string
    citations = Column(Text)  # JSON string

class PortfolioSnapshot(Base):
    __tablename__ = "portfolio_snapshots"

    id = Column(Integer, primary_key=True, index=True)
    timestamp = Column(DateTime, default=datetime.utcnow)
    total_value = Column(Float)
    cash = Column(Float)
    positions = Column(Text)  # JSON string
    drawdown = Column(Float)
