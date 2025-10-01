import React from 'react';
import { Package, Eye, Edit3, Trash2, User, IndianRupee } from 'lucide-react';
import { getBrandColor } from '../utils/brandColors';

const DataTable = ({ 
  activePage, 
  filteredItems, 
  isFetching, 
  onEditItem, 
  onDeleteItem 
}) => {
  if (isFetching) {
    return (
      <div className="bg-white rounded-2xl shadow-lg border border-slate-200/60 overflow-hidden">
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
          <h3 className="text-lg font-semibold text-slate-900 mt-4">Loading data...</h3>
          <p className="text-slate-500">Please wait while we fetch the records</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-lg border border-slate-200/60 overflow-hidden">
      <div className="p-6 border-b border-slate-200/60">
        <h3 className="text-xl font-bold text-slate-900 flex items-center gap-3">
          <Eye className="w-5 h-5 text-slate-600" />
          {activePage === 'buyer' ? 'Purchase Records' : 'Consumption Records'}
          <span className="text-sm font-normal text-slate-500">({filteredItems.length} records)</span>
        </h3>
      </div>
      
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-slate-50 border-b border-slate-200/60">
            <tr>
              <th className="px-6 py-4 text-left text-xs font-bold text-slate-700 uppercase tracking-wider">Item</th>
              <th className="px-6 py-4 text-left text-xs font-bold text-slate-700 uppercase tracking-wider">Quantity</th>
              {activePage === 'consumption' && (
                <th className="px-6 py-4 text-left text-xs font-bold text-slate-700 uppercase tracking-wider">Employee ID</th>
              )}
              <th className="px-6 py-4 text-left text-xs font-bold text-slate-700 uppercase tracking-wider">Date</th>
              <th className="px-6 py-4 text-left text-xs font-bold text-slate-700 uppercase tracking-wider">Item Brand</th>
              <th className="px-6 py-4 text-left text-xs font-bold text-slate-700 uppercase tracking-wider">
                {activePage === 'buyer' ? 'Buyer' : 'Consumer'}
              </th>
              {activePage === 'buyer' && (
                <th className="px-6 py-4 text-left text-xs font-bold text-slate-700 uppercase tracking-wider">Cost</th>
              )}
              <th className="px-6 py-4 text-left text-xs font-bold text-slate-700 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200/60">
            {filteredItems.map((item, index) => (
              <tr key={item.id} className={`transition-colors duration-200 ${index % 2 === 0 ? 'bg-white' : 'bg-slate-50/30'} hover:bg-blue-50/50`}>
                <td className="px-6 py-4">
                  <div>
                    <div className="font-semibold text-slate-900">{item.name}</div>
                    <div className="text-sm text-slate-500">{item.quantity} units</div>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span className="text-lg font-bold text-slate-900">{item.quantity}</span>
                  <span className="text-sm text-slate-500 ml-1">units</span>
                </td>
                {activePage === 'consumption' && (
                  <td className="px-6 py-4">
                    <span className="inline-flex px-3 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800 border border-blue-200">
                      {item.employeeId}
                    </span>
                  </td>
                )}
                <td className="px-6 py-4 text-sm text-slate-600">{item.date}</td>
                <td className="px-6 py-4">
                  <span className={`inline-flex px-3 py-1 text-xs font-semibold rounded-full border ${getBrandColor(item.brand)}`}>
                    {item.brand}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center">
                      <User className="w-4 h-4 text-white" />
                    </div>
                    <span className="font-medium text-slate-900">{item.buyer}</span>
                  </div>
                </td>
                {activePage === 'buyer' && (
                  <td className="px-6 py-4">
                    <span className="font-bold text-green-600 flex items-baseline">
                      <span className="text-sm mr-0.2">
                        <IndianRupee />
                      </span>
                      <span className="text-lg">{item.cost.toFixed(2)}</span>
                    </span>
                  </td>
                )}
                <td className="px-6 py-4">
                  <div className="flex gap-2">
                    <button
                      onClick={() => onEditItem(item)}
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors duration-200"
                      title="Edit item"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onDeleteItem(item)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors duration-200"
                      title="Delete item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        
        {filteredItems.length === 0 && (
          <div className="text-center py-12">
            <Package className="w-12 h-12 text-slate-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-slate-900 mb-2">No records found</h3>
            <p className="text-slate-500">Try adjusting your filters or add some new records.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default DataTable;