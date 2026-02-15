import React from 'react';
import { Position } from '../api/client';

interface CurrentPositionsProps {
    positions: Record<string, Position>;
}

export const CurrentPositions: React.FC<CurrentPositionsProps> = ({ positions }) => {
    return (
        <div className="bg-white p-6 rounded-lg shadow-md overflow-hidden">
            <h2 className="text-xl font-bold mb-4">Current Positions</h2>
            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Symbol</th>
                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Shares</th>
                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Entry Price</th>
                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Stop Loss</th>
                            <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Conviction</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {Object.entries(positions).length === 0 ? (
                            <tr>
                                <td colSpan={5} className="px-6 py-4 text-center text-gray-500">
                                    No active positions (Cash: 100%)
                                </td>
                            </tr>
                        ) : (
                            Object.entries(positions).map(([symbol, pos]) => (
                                <tr key={symbol}>
                                    <td className="px-6 py-4 whitespace-nowrap font-bold text-gray-900">{symbol}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right text-gray-700">{pos.shares}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right text-gray-700">${pos.entry_price.toFixed(2)}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right text-red-600">${pos.stop_loss.toFixed(2)}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-center">
                                        <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                                            {pos.conviction}/5
                                        </span>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};
