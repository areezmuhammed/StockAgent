import React from 'react';
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer
} from 'recharts';

interface PortfolioChartProps {
    data: any[];
}

export const PortfolioChart: React.FC<PortfolioChartProps> = ({ data }) => {
    return (
        <div className="bg-white p-4 rounded-lg shadow-md h-96">
            <h2 className="text-xl font-bold mb-4">Portfolio Performance</h2>
            <ResponsiveContainer width="100%" height="100%">
                <LineChart
                    data={data}
                    margin={{
                        top: 5,
                        right: 30,
                        left: 20,
                        bottom: 5,
                    }}
                >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="timestamp" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="total_value" stroke="#8884d8" name="Total Value" />
                    <Line type="monotone" dataKey="drawdown" stroke="#82ca9d" name="Drawdown %" />
                </LineChart>
            </ResponsiveContainer>
        </div>
    );
};
