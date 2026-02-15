import React from 'react';
import { Settings, User, Bell } from 'lucide-react';
import type { PortfolioPerformance } from '../api/client';

interface HeaderProps {
    performance: PortfolioPerformance | null;
}

export const Header: React.FC<HeaderProps> = ({ performance }) => {
    const totalValue = performance?.total_value ?? 0;
    // Mock daily change for demo visuals (since backend might not provide it yet)
    const dailyChange = 2340.50;
    const dailyChangePercent = 1.9;

    return (
        <header className="flex justify-between items-center py-4 mb-6">
            <div className="flex items-center gap-3">
                <div className="bg-gradient-to-br from-green-500 to-blue-600 p-2 rounded-lg">
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="24"
                        height="24"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="text-white"
                    >
                        <path d="M3 3v18h18" />
                        <path d="m19 9-5 5-4-4-3 3" />
                    </svg>
                </div>
                <h1 className="text-2xl font-bold text-white tracking-wide">
                    AI Investor
                </h1>
            </div>

            <div className="flex items-center gap-6">
                <div className="bg-yellow-600/20 text-yellow-500 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border border-yellow-600/30">
                    Demo Mode
                </div>

                <div className="text-right">
                    <div className="text-2xl font-bold text-white">
                        £{totalValue.toLocaleString('en-GB', { minimumFractionDigits: 2 })}
                    </div>
                    <div className="text-sm font-medium text-accent-green flex justify-end gap-1">
                        <span>+£{dailyChange.toLocaleString()}</span>
                        <span>(+{dailyChangePercent}%)</span>
                    </div>
                </div>

                <div className="flex gap-2">
                    <button className="p-2 text-gray-400 hover:text-white hover:bg-white/10 rounded-full transition-colors relative">
                        <Bell size={20} />
                        <span className="absolute top-2 right-2 w-2 h-2 bg-accent-red rounded-full"></span>
                    </button>
                    <button className="p-2 text-gray-400 hover:text-white hover:bg-white/10 rounded-full transition-colors">
                        <Settings size={20} />
                    </button>
                    <button className="p-1 ml-2 bg-blue-600 rounded-full">
                        <User size={24} className="text-white p-0.5" />
                    </button>
                </div>
            </div>
        </header>
    );
};
