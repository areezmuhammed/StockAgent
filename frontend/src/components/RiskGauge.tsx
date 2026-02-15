import React from 'react';
import type { RiskMetrics } from '../api/client';
import { AlertCircle, ShieldAlert } from 'lucide-react';

interface RiskGaugeProps {
    data: RiskMetrics | null;
}

export const RiskGauge: React.FC<RiskGaugeProps> = ({ data }) => {
    const drawdown = (data?.current_drawdown ?? 0) * 100;
    const maxDrawdown = (data?.max_drawdown_limit ?? 0.05) * 100;

    // Calculate percentage of limit used for the semi-circle gauge
    // 0% DD -> 0 deg, Max DD -> 180 deg
    const percentageUsed = Math.min((drawdown / maxDrawdown) * 100, 100);
    const rotation = (percentageUsed / 100) * 180;

    const isCrisis = drawdown >= maxDrawdown * 0.9;

    return (
        <div className="bg-card-bg rounded-xl border border-gray-800 p-6 relative overflow-hidden">
            <h3 className="text-gray-400 font-medium text-sm mb-4">Risk Monitor</h3>

            <div className="flex items-center gap-6">
                {/* Gauge Area */}
                <div className="relative w-24 h-12 flex justify-center items-end mt-2">
                    {/* Background Arc */}
                    <div className="absolute w-24 h-24 rounded-full border-[6px] border-gray-800 border-b-0 top-0 box-border clip-half"></div>

                    {/* Active Arc (Simulated with simple rotation for now or SVG) */}
                    <svg className="absolute top-0 left-0 w-24 h-12 overflow-visible">
                        <path
                            d="M 5,24 A 19,19 0 0 1 43,24"
                            fill="none"
                            stroke="#333"
                            strokeWidth="4"
                            opacity="0"
                        />
                        {/* Simple CSS Hack for Gauge Needle/Fill */}
                    </svg>

                    {/* Value Display */}
                    <div className="absolute bottom-0 flex flex-col items-center">
                        <span className={`text-xl font-bold ${isCrisis ? 'text-accent-red' : 'text-white'}`}>
                            {drawdown.toFixed(1)}%
                        </span>
                        <span className="text-[9px] text-gray-500 uppercase tracking-wide">
                            -{maxDrawdown}% Max
                        </span>
                    </div>
                </div>

                {/* Risk Stats */}
                <div className="flex-1 space-y-2">
                    <div className="flex items-start gap-2 text-xs">
                        <AlertCircle className="w-3 h-3 text-accent-yellow mt-0.5" />
                        <span className="text-gray-400">Positions at risk: <span className="text-white font-bold">1</span></span>
                    </div>
                    <div className="flex items-start gap-2 text-xs">
                        <ShieldAlert className="w-3 h-3 text-accent-green mt-0.5" />
                        <span className="text-gray-400">Stop losses hit today: <span className="text-white font-bold">0</span></span>
                    </div>
                    <div className="w-full bg-gray-800 h-1.5 rounded-full mt-2 relative">
                        <div
                            className="bg-accent-green h-1.5 rounded-full absolute top-0 left-0"
                            style={{ width: '18.5%' }}
                        ></div>
                        <span className="absolute right-0 -top-3 text-[9px] text-gray-500">Max Pos Size: 18.5% (SPY)</span>
                    </div>
                </div>
            </div>

            {isCrisis && (
                <div className="mt-4 bg-red-900/20 border border-red-900/50 rounded p-2 flex items-center gap-2">
                    <AlertCircle className="w-3 h-3 text-accent-red" />
                    <span className="text-[10px] text-red-200 font-medium">
                        ALERT: Max drawdown approaching - consider de-risking
                    </span>
                </div>
            )}
        </div>
    );
};
