import React from 'react';
import type { PortfolioPerformance } from '../api/client';
import { RefreshCw, Zap } from 'lucide-react';

interface BrokerStatusProps {
    performance: PortfolioPerformance | null;
    onScan: () => void;
    isScanning: boolean;
}

export const BrokerStatus: React.FC<BrokerStatusProps> = ({ performance, onScan, isScanning }) => {
    const cash = performance?.cash ?? 0;

    return (
        <div className="bg-card-bg rounded-xl border border-gray-800 p-6">
            <div className="flex justify-between items-start mb-6">
                <div>
                    <h3 className="text-gray-400 font-medium text-sm mb-1">Broker Status</h3>
                    <div className="flex items-center text-xs text-gray-500">
                        Trading 212 ISA <span className="mx-2">•</span> <span className="text-accent-green flex items-center">● Connected</span>
                    </div>
                </div>
                <div className="bg-yellow-600/20 text-yellow-500 px-2 py-0.5 rounded text-[10px] font-bold uppercase border border-yellow-600/30">
                    Demo
                </div>
            </div>

            <div className="mb-6">
                <div className="flex justify-between items-end mb-2">
                    <span className="text-gray-400 text-sm">Cash Available</span>
                    <span className="text-xl font-bold text-white">£{cash.toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-end mb-1">
                    <span className="text-gray-500 text-xs">Open Orders</span>
                    <span className="text-gray-300 text-xs">2 pending</span>
                </div>
                <div className="flex justify-between items-end">
                    <span className="text-gray-500 text-xs">Last Sync</span>
                    <span className="text-gray-300 text-xs">Just now</span>
                </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
                <button
                    className="bg-gray-800 hover:bg-gray-700 text-gray-300 py-2 px-3 rounded-lg text-xs font-semibold transition-colors border border-gray-700"
                >
                    Manual Rebalance
                </button>
                <button
                    onClick={onScan}
                    disabled={isScanning}
                    className={`bg-gray-800 hover:bg-gray-700 text-gray-300 py-2 px-3 rounded-lg text-xs font-semibold transition-colors border border-gray-700 flex justify-center items-center gap-2 ${isScanning ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                    {isScanning ? <RefreshCw className="animate-spin w-3 h-3" /> : <Zap className="w-3 h-3 text-accent-yellow" />}
                    {isScanning ? 'Scanning...' : 'Trigger Macro Scan'}
                </button>
            </div>
        </div>
    );
};
