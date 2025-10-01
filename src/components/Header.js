import React from 'react';
import { Package, Activity, IndianRupee, User } from 'lucide-react';

const Header = ({ totalItems, totalCost, uniqueItems, uniqueBuyers }) => {
  return (
    <div className="bg-white rounded-2xl shadow-lg border border-slate-200/60 p-8">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg">
              <Package className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-slate-900">Inventory Management</h1>
              <p className="text-slate-600 text-lg">Tracking for purchases and consumption</p>
            </div>
          </div>
        </div>
        
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-4 rounded-xl border border-blue-200/50">
            <div className="flex items-center gap-2 mb-1">
              <Activity className="w-4 h-4 text-blue-600" />
              <span className="text-sm font-medium text-blue-700">Records</span>
            </div>
            <div className="text-2xl font-bold text-blue-900">{totalItems}</div>
          </div>
          
          <div className="bg-gradient-to-br from-green-50 to-green-100 p-4 rounded-xl border border-green-200/50">
            <div className="flex items-center gap-2 mb-1">
              <IndianRupee className="w-4 h-4 text-green-600" />
              <span className="text-sm font-medium text-green-700">Total Value</span>
            </div>
            <div className="text-2xl font-bold text-green-900">{totalCost.toFixed(2)}</div>
          </div>
          
          <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-4 rounded-xl border border-purple-200/50">
            <div className="flex items-center gap-2 mb-1">
              <Package className="w-4 h-4 text-purple-600" />
              <span className="text-sm font-medium text-purple-700">Unique Items</span>
            </div>
            <div className="text-2xl font-bold text-purple-900">{uniqueItems}</div>
          </div>
          
          <div className="bg-gradient-to-br from-orange-50 to-orange-100 p-4 rounded-xl border border-orange-200/50">
            <div className="flex items-center gap-2 mb-1">
              <User className="w-4 h-4 text-orange-600" />
              <span className="text-sm font-medium text-orange-700">People</span>
            </div>
            <div className="text-2xl font-bold text-orange-900">{uniqueBuyers}</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Header;