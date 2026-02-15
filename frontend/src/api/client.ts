import axios from 'axios';

const client = axios.create({
    baseURL: 'http://localhost:8000',
});

// Types
export interface Position {
    shares: number;
    entry_price: number;
    stop_loss: number;
    conviction: number;
}

export interface PortfolioPerformance {
    total_value: number;
    cash: number;
    drawdown: number;
}

export interface RiskMetrics {
    max_drawdown_limit: number;
    current_drawdown: number;
    peak_value: number;
}

export interface MacroView {
    risks: { description: string; probability: string }[];
    opportunities: string[];
    positioning: Record<string, string>;
    timestamp: string;
    citations: string[];
}

export const portfolioAPI = {
    getPositions: async () => {
        const response = await client.get<Record<string, Position>>('/portfolio/positions');
        return response.data;
    },
    getPerformance: async () => {
        const response = await client.get<PortfolioPerformance>('/portfolio/performance');
        return response.data;
    },
};

export const macroAPI = {
    getCurrentView: async () => {
        const response = await client.get<MacroView>('/macro/current');
        return response.data;
    },
    triggerScan: async () => {
        const response = await client.post<MacroView>('/macro/scan');
        return response.data;
    },
};

export const riskAPI = {
    getMetrics: async () => {
        const response = await client.get<RiskMetrics>('/risk/metrics');
        return response.data;
    },
};
