import React from 'react';
import { Plus, ShoppingCart, TrendingDown } from 'lucide-react';

const PurchaseConsumptionForm = ({
  activePage,
  newItem,
  setNewItem,
  editingId,
  isLoading,
  employeeIds,
  onAddOrUpdate,
  onCancelEdit
}) => {
  return (
    <div className="bg-white rounded-2xl shadow-lg border border-slate-200/60 p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-slate-900 flex items-center gap-3">
          {activePage === 'buyer' ? (
            <div className="p-2 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg">
              <ShoppingCart className="w-5 h-5 text-white" />
            </div>
          ) : (
            <div className="p-2 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-lg">
              <TrendingDown className="w-5 h-5 text-white" />
            </div>
          )}
          {editingId ? `Edit ${activePage === 'buyer' ? 'Purchase' : 'Consumption'}` : `Add New ${activePage === 'buyer' ? 'Purchase' : 'Consumption'}`}
        </h2>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-8 gap-4">
        <div className="xl:col-span-2">
          <label className="block text-sm font-medium text-slate-700 mb-2">Item Name</label>
          <input
            type="text"
            placeholder="Enter item name"
            value={newItem.name}
            onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
            className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Quantity</label>
          <input
            type="number"
            placeholder="0"
            value={newItem.quantity}
            onChange={(e) => setNewItem({ ...newItem, quantity: e.target.value })}
            className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
          />
        </div>
        
        {activePage === 'consumption' && (
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Employee ID</label>
            <input
              type="text"
              placeholder="Employee ID"
              value={newItem.employeeId}
              onChange={(e) => setNewItem({ ...newItem, employeeId: e.target.value })}
              className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
            />
          </div>
        )}
        
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Date</label>
          <input
            type="date"
            value={newItem.date}
            onChange={(e) => setNewItem({ ...newItem, date: e.target.value })}
            className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Item Brand</label>        
          <input
            type="text"
            placeholder={activePage === 'brand' ? 'Brand name' : 'Product name'}
            value={newItem.brand}
            onChange={(e) => setNewItem({ ...newItem, brand: e.target.value })}
            className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            {activePage === 'buyer' ? 'Buyer' : 'Consumer'}
          </label>
          <input
            type="text"
            placeholder={activePage === 'buyer' ? 'Buyer name' : 'Consumer name'}
            value={newItem.buyer}
            onChange={(e) => setNewItem({ ...newItem, buyer: e.target.value })}
            className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
          />
        </div>
        
        {activePage === 'buyer' && (
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Cost (₹)</label>
            <input
              type="number"
              step="0.01"
              placeholder="0.00"
              value={newItem.cost}
              onChange={(e) => setNewItem({ ...newItem, cost: e.target.value })}
              className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
            />
          </div>
        )}
        
        <div className="flex gap-2">
          <button
            onClick={onAddOrUpdate}
            disabled={isLoading}
            className="flex-1 px-4 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl hover:from-blue-600 hover:to-blue-700 transition-all duration-200 flex items-center justify-center gap-2 font-semibold shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
            ) : (
              <Plus className="w-4 h-4" />
            )}
            {editingId ? 'Update' : 'Add'}
          </button>
          {editingId && (
            <button
              onClick={onCancelEdit}
              className="px-4 py-3 bg-gray-500 text-white rounded-xl hover:bg-gray-600 transition-all duration-200 font-semibold"
            >
              Cancel
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default PurchaseConsumptionForm;