import React from 'react';
import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer
} from 'recharts';

interface PortfolioChartProps {
    data: any[];
}

export const PortfolioChart: React.FC<PortfolioChartProps> = ({ data }) => {
    return (
        <div className="bg-card-bg rounded-xl border border-gray-800 p-6 h-[400px]">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h3 className="text-gray-400 font-medium text-sm">Portfolio Value (6M)</h3>
                    <p className="text-2xl font-bold text-white mt-1">£125,430.50</p>
                </div>
                <select className="bg-gray-800 text-gray-300 text-xs border border-gray-700 rounded px-2 py-1 outline-none">
                    <option>6 Months</option>
                    <option>1 Year</option>
                    <option>YTD</option>
                </select>
            </div>

            <ResponsiveContainer width="100%" height="80%">
                <AreaChart data={data}>
                    <defs>
                        <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#22C55E" stopOpacity={0.3} />
                            <stop offset="95%" stopColor="#22C55E" stopOpacity={0} />
                        </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#333" vertical={false} />
                    <XAxis
                        dataKey="timestamp"
                        stroke="#666"
                        tick={{ fontSize: 10 }}
                        tickLine={false}
                        axisLine={false}
                    />
                    <YAxis
                        stroke="#666"
                        tick={{ fontSize: 10 }}
                        tickLine={false}
                        axisLine={false}
                        tickFormatter={(value) => `£${value / 1000}k`}
                    />
                    <Tooltip
                        contentStyle={{ backgroundColor: '#1f2937', borderColor: '#374151', color: '#fff' }}
                        itemStyle={{ color: '#fff' }}
                    />
                    <Area
                        type="monotone"
                        dataKey="total_value"
                        stroke="#22C55E"
                        strokeWidth={2}
                        fillOpacity={1}
                        fill="url(#colorValue)"
                    />
                </AreaChart>
            </ResponsiveContainer>

            <div className="flex gap-4 mt-2">
                <div className="bg-red-900/30 border border-red-900/50 rounded px-2 py-1 text-[10px] text-red-400">
                    Max Drawdown: -3.2%
                </div>
                <div className="bg-gray-800 border border-gray-700 rounded px-2 py-1 text-[10px] text-gray-400">
                    Sharpe Ratio: 1.8
                </div>
                <div className="bg-green-900/30 border border-green-900/50 rounded px-2 py-1 text-[10px] text-green-400">
                    Win Rate: 68%
                </div>
            </div>
        </div>
    );
};
