import httpx
import asyncio
import json
import logging
from datetime import datetime
from typing import List, Dict, Optional
from pydantic import BaseModel
from backend.config import Settings

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

settings = Settings()

class Risk(BaseModel):
    description: str
    probability: str  # "low", "medium", "high"

class MacroView(BaseModel):
    risks: List[Risk]
    opportunities: List[str]
    positioning: Dict[str, str]  # {"US_equities": "overweight", "Europe": "underweight"}
    timestamp: datetime
    citations: List[str]

class MacroScannerAgent:
    def __init__(self, api_key: str = settings.PERPLEXITY_API_KEY):
        self.api_key = api_key
        self.base_url = "https://api.perplexity.ai/chat/completions"
        self.headers = {
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type": "application/json"
        }
        self.client = httpx.AsyncClient(timeout=60.0) # Increased timeout for Perplexity

    async def scan_macro_signals(self) -> MacroView:
        """
        Scans global macro signals using Perplexity API.
        Queries multiple topics and synthesizes a cohesive view.
        """
        queries = [
            "Current geopolitical risks: US-China tensions, Russia-Ukraine war updates, and their market impact.",
            "Central Bank policies: Federal Reserve and ECB interest rate decisions, inflation outlook for 2026.",
            "US fiscal policy: Latest government spending, debt ceiling, and defense budget updates.",
            "Global market sentiment: VIX levels, fear/greed index, and major equity indices trends."
        ]

        logger.info(f"Starting macro scan with {len(queries)} queries.")
        
        results = []
        citations = []
        
        # Execute queries concurrently
        tasks = [self._query_perplexity(query) for query in queries]
        responses = await asyncio.gather(*tasks, return_exceptions=True)

        for response in responses:
            if isinstance(response, Exception):
                logger.error(f"Error querying Perplexity: {response}")
                continue
            results.append(response['content'])
            if 'citations' in response:
                citations.extend(response['citations'])

        # remove duplicates from citations
        citations = list(set(citations))

        logger.info("Synthesizing macro view from results.")
        macro_view = await self._synthesize_view(results, citations)
        
        logger.info(f"Macro scan complete. View timestamp: {macro_view.timestamp}")
        return macro_view

    async def _query_perplexity(self, query: str, model: str = "sonar") -> Dict:
        """
        Helper to query Perplexity API.
        """
        payload = {
            "model": model,
            "messages": [
                {"role": "system", "content": "You are a financial analyst. Provide concise, factual summaries."},
                {"role": "user", "content": query}
            ]
        }
        
        try:
            response = await self.client.post(self.base_url, headers=self.headers, json=payload)
            response.raise_for_status()
            data = response.json()
            return {
                "content": data["choices"][0]["message"]["content"],
                "citations": data.get("citations", [])
            }
        except httpx.HTTPStatusError as e:
            logger.error(f"HTTP error querying Perplexity: {e.response.text}")
            raise
        except Exception as e:
            logger.error(f"Unexpected error: {e}")
            raise

    async def _synthesize_view(self, scan_results: List[str], citations: List[str]) -> MacroView:
        """
        Synthesizes individual query results into a structured MacroView using a stronger model.
        """
        combined_text = "\n\n".join([f"--- Signal {i+1} ---\n{res}" for i, res in enumerate(scan_results)])
        
        prompt = f"""
        Analyze the following macro-economic signals and synthesized a Druckenmiller-style global macro view.
        
        Signals:
        {combined_text}
        
        Output strictly in JSON format matching this schema:
        {{
            "risks": [{{"description": "string", "probability": "low/medium/high"}}],
            "opportunities": ["string"],
            "positioning": {{"asset_class": "overweight/underweight/neutral"}}
        }}
        """

        payload = {
            "model": "sonar-pro", # Use stronger model for synthesis
            "messages": [
                {"role": "system", "content": "You are a legendary global macro investor like Stanley Druckenmiller. Synthesize risks and position appropriately."},
                {"role": "user", "content": prompt}
            ]
        }

        try:
            response = await self.client.post(self.base_url, headers=self.headers, json=payload)
            response.raise_for_status()
            content = response.json()["choices"][0]["message"]["content"]
            
            # Clean up markdown code blocks if present
            if "```json" in content:
                content = content.split("```json")[1].split("```")[0].strip()
            elif "```" in content:
                content = content.split("```")[1].strip()

            data = json.loads(content)
            
            return MacroView(
                risks=[Risk(**r) for r in data.get("risks", [])],
                opportunities=data.get("opportunities", []),
                positioning=data.get("positioning", {}),
                timestamp=datetime.now(),
                citations=citations
            )
        except Exception as e:
            logger.error(f"Error synthesizing view: {e}")
            # Fallback/Empty view on error to prevent crash
            from datetime import timezone
            return MacroView(
                risks=[], 
                opportunities=["Error synthesizing view"], 
                positioning={}, 
                timestamp=datetime.now(timezone.utc),
                citations=[]
            )

    async def close(self):
        await self.client.aclose()
