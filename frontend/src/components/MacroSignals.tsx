import React from 'react';
import { MacroView } from '../api/client';
import { AlertTriangle, TrendingUp, Anchor } from 'lucide-react';

interface MacroSignalsProps {
    data: MacroView | null;
}

export const MacroSignals: React.FC<MacroSignalsProps> = ({ data }) => {
    if (!data) {
        return (
            <div className="bg-white p-6 rounded-lg shadow-md animate-pulse">
                <div className="h-6 bg-gray-200 rounded w-1/3 mb-4"></div>
                <div className="h-4 bg-gray-200 rounded w-full mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-full mb-2"></div>
            </div>
        );
    }

    return (
        <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-xl font-bold mb-4 flex items-center">
                <span className="mr-2">🌍</span> Global Macro View
            </h2>
            <div className="space-y-6">
                {/* Risks */}
                <div>
                    <h3 className="text-lg font-semibold text-red-600 flex items-center mb-2">
                        <AlertTriangle className="w-5 h-5 mr-1" /> Key Risks
                    </h3>
                    <ul className="list-disc pl-5 space-y-1">
                        {data.risks.map((risk, idx) => (
                            <li key={idx} className="text-sm text-gray-700">
                                <span className={`font-bold uppercase text-xs px-2 py-0.5 rounded mr-2 ${risk.probability === 'high' ? 'bg-red-100 text-red-800' :
                                        risk.probability === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                                            'bg-green-100 text-green-800'
                                    }`}>
                                    {risk.probability}
                                </span>
                                {risk.description}
                            </li>
                        ))}
                    </ul>
                </div>

                {/* Opportunities */}
                <div>
                    <h3 className="text-lg font-semibold text-green-600 flex items-center mb-2">
                        <TrendingUp className="w-5 h-5 mr-1" /> Opportunities
                    </h3>
                    <ul className="list-disc pl-5 space-y-1">
                        {data.opportunities.map((opp, idx) => (
                            <li key={idx} className="text-sm text-gray-700">{opp}</li>
                        ))}
                    </ul>
                </div>

                {/* Positioning */}
                <div>
                    <h3 className="text-lg font-semibold text-blue-600 flex items-center mb-2">
                        <Anchor className="w-5 h-5 mr-1" /> Positioning
                    </h3>
                    <div className="grid grid-cols-2 gap-2">
                        {Object.entries(data.positioning).map(([asset, bias]) => (
                            <div key={asset} className="flex justify-between bg-gray-50 p-2 rounded">
                                <span className="font-medium text-sm">{asset}</span>
                                <span className={`text-sm font-bold ${bias.toLowerCase().includes('over') ? 'text-green-600' :
                                        bias.toLowerCase().includes('under') ? 'text-red-500' : 'text-gray-500'
                                    }`}>
                                    {bias}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="text-xs text-gray-400 mt-4">
                    Updated: {new Date(data.timestamp).toLocaleString()}
                </div>
            </div>
        </div>
    );
};
