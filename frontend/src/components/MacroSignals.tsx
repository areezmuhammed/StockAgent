import React, { useState } from 'react';
import type { MacroView } from '../api/client';
import { ChevronDown, ChevronUp, RefreshCw } from 'lucide-react';

interface MacroSignalsProps {
    data: MacroView | null;
}

export const MacroSignals: React.FC<MacroSignalsProps> = ({ data }) => {
    const [risksOpen, setRisksOpen] = useState(true);
    const [oppsOpen, setOppsOpen] = useState(true);

    if (!data) return <div className="text-gray-500 text-sm">Loading macro data...</div>;

    return (
        <div className="bg-card-bg rounded-xl border border-gray-800 p-6">
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-gray-400 font-medium text-sm">Macro View <span className="text-xs text-gray-600">(Last Scan: 2h ago)</span></h3>
                <RefreshCw className="w-3 h-3 text-gray-600 cursor-pointer hover:text-gray-400" />
            </div>

            <div className="space-y-4">
                {/* Risks Section */}
                <div className="border border-gray-800 rounded-lg p-3 bg-gray-900/30">
                    <div
                        className="flex justify-between items-center cursor-pointer"
                        onClick={() => setRisksOpen(!risksOpen)}
                    >
                        <h4 className="text-sm font-bold text-gray-200">Risks</h4>
                        {risksOpen ? <ChevronUp className="w-3 h-3 text-gray-500" /> : <ChevronDown className="w-3 h-3 text-gray-500" />}
                    </div>

                    {risksOpen && (
                        <div className="mt-3 space-y-2">
                            {data.risks.map((risk, idx) => (
                                <div key={idx} className="flex justify-between items-start text-xs">
                                    <span className="text-gray-400 truncate w-3/4" title={risk.description}>{risk.description}</span>
                                    <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold uppercase ${risk.probability.toLowerCase() === 'high' ? 'bg-red-900/40 text-red-400' :
                                            risk.probability.toLowerCase() === 'medium' ? 'bg-yellow-900/40 text-yellow-500' : 'bg-green-900/40 text-green-400'
                                        }`}>
                                        {risk.probability}
                                    </span>
                                </div>
                            ))}
                            <div className="text-[10px] text-blue-500 cursor-pointer mt-1 hover:underline">View 4 more...</div>
                        </div>
                    )}
                </div>

                {/* Opportunities Section */}
                <div className="border border-gray-800 rounded-lg p-3 bg-gray-900/30">
                    <div
                        className="flex justify-between items-center cursor-pointer"
                        onClick={() => setOppsOpen(!oppsOpen)}
                    >
                        <h4 className="text-sm font-bold text-gray-200">Opportunities</h4>
                        {oppsOpen ? <ChevronUp className="w-3 h-3 text-gray-500" /> : <ChevronDown className="w-3 h-3 text-gray-500" />}
                    </div>

                    {oppsOpen && (
                        <div className="mt-3 space-y-2">
                            {data.opportunities.map((opp, idx) => (
                                <div key={idx} className="flex items-start gap-2 text-xs">
                                    <div className="min-w-[12px] h-[12px] rounded-full bg-green-500/20 flex items-center justify-center border border-green-500/30 mt-0.5">
                                        <div className="w-1.5 h-1.5 rounded-full bg-green-500"></div>
                                    </div>
                                    <span className="text-gray-300">{opp}</span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Positioning Recommendation */}
                <div>
                    <h4 className="text-sm font-bold text-gray-200 mb-3">Positioning Recommendation</h4>
                    <div className="space-y-2">
                        {Object.entries(data.positioning).map(([asset, bias]) => {
                            // Mock percentage based on bias for visual
                            let width = '10%';
                            let color = 'bg-gray-600';
                            if (bias.toLowerCase().includes('over')) { width = '60%'; color = 'bg-accent-green'; }
                            if (bias.toLowerCase().includes('neutral')) { width = '30%'; color = 'bg-gray-500'; }
                            if (bias.toLowerCase().includes('under')) { width = '10%'; color = 'bg-accent-yellow'; }

                            return (
                                <div key={asset} className="flex items-center text-xs">
                                    <span className="w-24 text-gray-400">{asset}</span>
                                    <div className="flex-1 bg-gray-800 h-1.5 rounded-full mr-3">
                                        <div className={`h-1.5 rounded-full ${color}`} style={{ width }}></div>
                                    </div>
                                    <span className="text-gray-500 w-8 text-right">{width}</span>
                                </div>
                            )
                        })}
                    </div>
                </div>

                <div className="flex gap-2 text-[10px] text-gray-600 mt-2">
                    <span>[1] Reuters</span>
                    <span>[2] Bloomberg</span>
                    <span>[3] FT</span>
                </div>
            </div>
        </div>
    );
};
