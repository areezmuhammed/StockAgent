import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { portfolioAPI, macroAPI, riskAPI } from '../api/client';
import { PortfolioChart } from './PortfolioChart';
import { MacroSignals } from './MacroSignals';
import { CurrentPositions } from './CurrentPositions';
import { RefreshCw, Activity } from 'lucide-react';

export const Dashboard = () => {
    const queryClient = useQueryClient();

    const { data: positions } = useQuery({
        queryKey: ['positions'],
        queryFn: portfolioAPI.getPositions
    });

    const { data: performance } = useQuery({
        queryKey: ['performance'],
        queryFn: portfolioAPI.getPerformance
    });

    const { data: macroView } = useQuery({
        queryKey: ['macro'],
        queryFn: macroAPI.getCurrentView
    });

    const { data: riskMetrics } = useQuery({
        queryKey: ['risk'],
        queryFn: riskAPI.getMetrics
    });

    // Example mutation for manual scan
    const scanMutation = useMutation({
        mutationFn: macroAPI.triggerScan,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['macro'] });
        }
    });

    return (
        <div className="min-h-screen bg-gray-100 p-8">
            <header className="mb-8 flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
                        <Activity className="text-blue-600" /> AI Investing Agent
                    </h1>
                    <p className="text-gray-500 mt-1">Druckenmiller-Style Macro Strategy</p>
                </div>
                <div className="flex items-center gap-4">
                    <div className="bg-white px-4 py-2 rounded-lg shadow text-right">
                        <p className="text-xs text-gray-500 uppercase">Portfolio Value</p>
                        <p className="text-xl font-mono font-bold text-green-600">
                            ${performance?.total_value?.toLocaleString() || '---'}
                        </p>
                    </div>
                    <button
                        onClick={() => scanMutation.mutate()}
                        disabled={scanMutation.isPending}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center shadow disabled:opacity-50"
                    >
                        <RefreshCw className={`w-4 h-4 mr-2 ${scanMutation.isPending ? 'animate-spin' : ''}`} />
                        {scanMutation.isPending ? 'Scanning...' : 'Scan Macro Logic'}
                    </button>
                </div>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Column: Macro & Portfolio Stats */}
                <div className="space-y-6">
                    <div className="bg-white p-6 rounded-lg shadow-md">
                        <h3 className="text-gray-500 text-sm uppercase">Risk Monitor</h3>
                        <div className="mt-2 flex justify-between items-end">
                            <div>
                                <p className="text-3xl font-bold text-gray-900">{((riskMetrics?.current_drawdown || 0) * 100).toFixed(2)}%</p>
                                <p className="text-xs text-gray-500">Current Drawdown</p>
                            </div>
                            <div className="text-right">
                                <p className="text-sm font-medium text-red-600">Limit: {((riskMetrics?.max_drawdown_limit || 0.05) * 100).toFixed(0)}%</p>
                            </div>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2.5 mt-4">
                            <div
                                className={`h-2.5 rounded-full ${(riskMetrics?.current_drawdown || 0) > (riskMetrics?.max_drawdown_limit || 0.05) ? 'bg-red-600' : 'bg-green-600'
                                    }`}
                                style={{ width: `${Math.min(((riskMetrics?.current_drawdown || 0) / (riskMetrics?.max_drawdown_limit || 0.05)) * 100, 100)}%` }}
                            ></div>
                        </div>
                    </div>
                    <MacroSignals data={macroView || null} />
                </div>

                {/* Center & Right: Chart & Positions */}
                <div className="lg:col-span-2 space-y-6">
                    <PortfolioChart data={[]} /> {/* Placeholder data for MVP */}
                    <CurrentPositions positions={positions || {}} />
                </div>
            </div>
        </div>
    );
};
