import React from 'react';
import type { Position } from '../api/client';
import { Pencil, X, AlertTriangle } from 'lucide-react';

interface CurrentPositionsProps {
    positions: Record<string, Position>;
}

export const CurrentPositions: React.FC<CurrentPositionsProps> = ({ positions }) => {
    const positionList = Object.entries(positions);

    // Mock calculations for demo visual (since backend doesn't send P&L % or Price yet)
    // In a real app, these would come from the API or be calculated with live price data.
    const getMockData = (ticker: string, entry: number) => {
        const mockCurrent = entry * (1 + (Math.random() * 0.1 - 0.05));
        const pnl = ((mockCurrent - entry) / entry) * 100;
        return {
            current: mockCurrent,
            pnl: pnl,
            stopDist: Math.random() * 100
        }
    };

    return (
        <div className="bg-card-bg rounded-xl border border-gray-800 p-6">
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-gray-400 font-medium text-sm">Open Positions <span className="text-gray-600">({positionList.length})</span></h3>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="text-xs text-gray-500 border-b border-gray-800">
                            <th className="py-2 font-medium">Ticker</th>
                            <th className="py-2 font-medium">Shares</th>
                            <th className="py-2 font-medium">Entry Price</th>
                            <th className="py-2 font-medium">Current Price</th>
                            <th className="py-2 font-medium">P&L %</th>
                            <th className="py-2 font-medium">Stop Loss Distance</th>
                            <th className="py-2 font-medium text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="text-sm">
                        {positionList.length === 0 ? (
                            <tr>
                                <td colSpan={7} className="py-8 text-center text-gray-600">
                                    No active positions.
                                </td>
                            </tr>
                        ) : (
                            positionList.map(([ticker, pos]) => {
                                const mock = getMockData(ticker, pos.entry_price);
                                return (
                                    <tr key={ticker} className="border-b border-gray-800/50 hover:bg-gray-800/30 transition-colors">
                                        <td className="py-3 font-bold text-gray-200">{ticker}</td>
                                        <td className="py-3 text-gray-300">{pos.shares}</td>
                                        <td className="py-3 text-gray-400">£{pos.entry_price.toFixed(2)}</td>
                                        <td className="py-3 text-gray-200">£{mock.current.toFixed(2)}</td>
                                        <td className="py-3">
                                            <span className={`px-2 py-0.5 rounded text-xs font-bold ${mock.pnl >= 0 ? 'bg-green-900/30 text-green-400' : 'bg-red-900/30 text-red-400'}`}>
                                                {mock.pnl > 0 ? '+' : ''}{mock.pnl.toFixed(1)}%
                                            </span>
                                        </td>
                                        <td className="py-3 w-1/4 pr-4">
                                            <div className="w-full bg-gray-800 h-1.5 rounded-full overflow-hidden">
                                                <div
                                                    className={`h-1.5 rounded-full ${mock.stopDist < 30 ? 'bg-red-500' : 'bg-green-500'}`}
                                                    style={{ width: `${mock.stopDist}%` }}
                                                ></div>
                                            </div>
                                        </td>
                                        <td className="py-3 text-right">
                                            <div className="flex justify-end gap-2">
                                                <button className="p-1 hover:bg-gray-700 rounded text-gray-500 hover:text-gray-300">
                                                    <Pencil size={14} />
                                                </button>
                                                <button className="p-1 hover:bg-red-900/30 rounded text-gray-500 hover:text-red-400">
                                                    <X size={14} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })
                        )}

                        {/* Total Row */}
                        {positionList.length > 0 && (
                            <tr className="border-t border-gray-700">
                                <td className="py-3 font-medium text-gray-400">Total</td>
                                <td></td>
                                <td></td>
                                <td></td>
                                <td className="py-3">
                                    <span className="bg-green-900/30 text-green-400 px-2 py-0.5 rounded text-xs font-bold">+4.2%</span>
                                </td>
                                <td></td>
                                <td></td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};
