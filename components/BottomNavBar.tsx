
import React from 'react';

export interface NavTab {
    id: string;
    label: string;
    icon: React.ReactNode;
}

interface BottomNavBarProps {
    tabs: NavTab[];
    activeTab: string;
    onTabSelect: (tabId: string) => void;
}

const BottomNavBar: React.FC<BottomNavBarProps> = ({ tabs, activeTab, onTabSelect }) => {
    return (
        <div className="bg-white/80 backdrop-blur-sm border-t border-gray-200">
            <div className="flex justify-around items-center h-16">
                {tabs.map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => onTabSelect(tab.id)}
                        className={`flex flex-col items-center justify-center w-full h-full transition-colors duration-200 ${
                            activeTab === tab.id
                                ? 'text-blue-600'
                                : 'text-gray-500 hover:text-blue-500'
                        }`}
                    >
                        {tab.icon}
                        <span className="text-xs font-medium mt-1">{tab.label}</span>
                    </button>
                ))}
            </div>
        </div>
    );
};

export default BottomNavBar;
