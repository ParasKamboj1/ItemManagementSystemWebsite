import React from 'react';
import { ShoppingCart, TrendingDown, TrendingUp, Settings } from 'lucide-react';

const NavigationTabs = ({ activePage, onPageChange }) => {
  const navigationTabs = [
    { id: 'buyer', label: 'Purchase Management', icon: ShoppingCart, gradient: 'from-blue-500 to-blue-600' },
    { id: 'consumption', label: 'Consumption Tracking', icon: TrendingDown, gradient: 'from-emerald-500 to-emerald-600' },
    { id: 'forecasting', label: 'Demand Forecasting', icon: TrendingUp, gradient: 'from-purple-500 to-purple-600' },
    { id: 'utilities', label: 'Utility Tools', icon: Settings, gradient: 'from-indigo-500 to-indigo-600' }
  ];

  return (
    <div className="bg-white rounded-2xl shadow-lg border border-slate-200/60 overflow-hidden">
      <div className="flex border-b border-slate-200/60">
        {navigationTabs.map(page => (
          <button
            key={page.id}
            onClick={() => onPageChange(page.id)}
            className={`flex-1 py-4 px-6 font-semibold text-sm transition-all duration-200 ${
              activePage === page.id
                ? `bg-gradient-to-r ${page.gradient} text-white shadow-lg`
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <div className="flex items-center justify-center gap-3">
              <page.icon className="w-5 h-5" />
              <span>{page.label}</span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};

export default NavigationTabs;