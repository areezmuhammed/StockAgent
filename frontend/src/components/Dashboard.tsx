import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { portfolioAPI, macroAPI, riskAPI } from '../api/client';
import { PortfolioChart } from './PortfolioChart';
import { MacroSignals } from './MacroSignals';
import { CurrentPositions } from './CurrentPositions';
import { Header } from './Header';
import { BrokerStatus } from './BrokerStatus';
import { RiskGauge } from './RiskGauge';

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

    const scanMutation = useMutation({
        mutationFn: macroAPI.triggerScan,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['macro'] });
        }
    });

    // Mock chart data for MVP visualization
    const mockChartData = Array.from({ length: 30 }, (_, i) => ({
        timestamp: `Feb ${i + 1}`,
        total_value: 100000 + Math.random() * 5000 + (i * 500),
        drawdown: Math.random() * 2
    }));

    return (
        <div className="min-h-screen bg-dark-bg text-gray-200 p-6 font-sans">
            <div className="max-w-[1600px] mx-auto">
                <Header performance={performance || null} />

                <div className="grid grid-cols-12 gap-6">
                    {/* Left Column (Chart & Positions) - Span 8 */}
                    <div className="col-span-12 lg:col-span-8 space-y-6">
                        <PortfolioChart data={mockChartData} />
                        <CurrentPositions positions={positions || {}} />
                    </div>

                    {/* Right Column (Macro, Broker, Risk) - Span 4 */}
                    <div className="col-span-12 lg:col-span-4 space-y-6">
                        <div className="grid grid-cols-1 gap-6">
                            {/* Top Right Grid for Broker & Risk Logic from screenshot */}
                            <BrokerStatus
                                performance={performance || null}
                                onScan={() => scanMutation.mutate()}
                                isScanning={scanMutation.isPending}
                            />

                            <MacroSignals data={macroView || null} />

                            <RiskGauge data={riskMetrics || null} />

                            {/* Recent Trades Placeholder (Visual Match) */}
                            <div className="bg-card-bg rounded-xl border border-gray-800 p-6">
                                <h3 className="text-gray-400 font-medium text-sm mb-4">Recent Trades (Last 30 Days)</h3>
                                <div className="space-y-3">
                                    <div className="flex justify-between items-center text-xs">
                                        <span className="text-gray-500">2026-02-15 14:30</span>
                                        <span className="bg-green-900/30 text-green-400 px-1.5 rounded font-bold">BUY</span>
                                        <span className="font-bold text-white">SPY</span>
                                        <span className="text-gray-400">50 shares</span>
                                        <span className="text-white">£450.20</span>
                                    </div>
                                    <div className="flex justify-between items-center text-xs">
                                        <span className="text-gray-500">2026-02-14 11:15</span>
                                        <span className="bg-red-900/30 text-red-400 px-1.5 rounded font-bold">SELL</span>
                                        <span className="font-bold text-white">TSLA</span>
                                        <span className="text-gray-400">20 shares</span>
                                        <span className="text-white">£195.30</span>
                                    </div>
                                    <div className="flex justify-between items-center text-xs">
                                        <span className="text-gray-500">2026-02-13 09:45</span>
                                        <span className="bg-green-900/30 text-green-400 px-1.5 rounded font-bold">BUY</span>
                                        <span className="font-bold text-white">NVDA</span>
                                        <span className="text-gray-400">10 shares</span>
                                        <span className="text-white">£760.50</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
