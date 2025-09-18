import React, { useState, useMemo, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell, AreaChart, Area } from 'recharts';
import { Plus, Trash2, Edit3, BarChart3, TrendingUp, Package, Calendar, Download, User, ShoppingCart, TrendingDown, Search, Filter, Eye, Activity, DollarSign } from 'lucide-react';
import axios from "axios";

const ItemConsumptionTracker = () => {
  const [apiItems, setApiItems] = useState([]);
  const [consumptionData, setConsumptionData] = useState([]);
  const [items, setItems] = useState([]);
  const [newItem, setNewItem] = useState({
    name: '',
    quantity: '',
    employeeId: '',
    date: new Date().toISOString().split('T')[0],
    brand: '',
    cost: '',
    buyer: '',
    type: 'purchase'
  });
  
  const [editingId, setEditingId] = useState(null);
  const [activePage, setActivePage] = useState('buyer');
  const [selectedBrand, setSelectedBrand] = useState('All');
  const [selectedBuyer, setSelectedBuyer] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [activeChart, setActiveChart] = useState('trend');
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(true);

  // Fetch data from APIs on component mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch purchase data
        const purchaseResponse = await axios.get('http://137.97.126.110:8008/get/all/buyingItem');
        setApiItems(purchaseResponse.data);
        
        // Transform API data to match our app's format
        const transformedData = purchaseResponse.data.map((item, index) => ({
          id: index + 1,
          name: item.itemName,
          quantity: item.totalQuantity,
          employeeId: '', // API doesn't provide this
          date: item.date,
          brand: item.itemBrand,
          cost: item.cost,
          buyer: item.boughtPersonName,
          type: 'purchase'
        }));
        
        setItems(transformedData);

        // Fetch consumption data
        const consumptionResponse = await axios.get('http://137.97.126.110:8008/consumptionData/getAllData');
        setConsumptionData(consumptionResponse.data);

        // Transform consumption data to match our app's format
        const transformedConsumptionData = consumptionResponse.data.map((item, index) => ({
          id: `consumption-${index + 1}`,
          name: item.itemName,
          quantity: item.quantity,
          employeeId: item.employeeid ? item.employeeid.toString() : '',
          date: item.date,
          brand: item.itemBrand,
          cost: 0, // Consumption doesn't have cost
          buyer: item.consumedPersonName,
          type: 'consumption'
        }));

        // Combine both purchase and consumption data
        setItems([...transformedData, ...transformedConsumptionData]);
      } catch (error) {
        console.error('Error fetching data:', error);
        alert('Failed to fetch data from server');
      } finally {
        setIsFetching(false);
      }
    };
    
    fetchData();
  }, []);

  const brands = ['All', ...new Set([...apiItems.map(item => item.itemBrand), ...consumptionData.map(item => item.itemBrand)])];
  const employeeIds = ['EMP001', 'EMP002', 'EMP003', 'EMP004', 'EMP005', 'EMP006', 'EMP007', 'EMP008', 'EMP009', 'EMP010'];
  const buyers = ['All', ...new Set([...apiItems.map(item => item.boughtPersonName), ...consumptionData.map(item => item.consumedPersonName)])];

  // API call function to create a purchase item
  const createBuyItem = async (itemData) => {
    setIsLoading(true);
    try {
      const response = await axios.post(
        "http://137.97.126.110:8008/create/buyItem",
        {
          itemName: itemData.name,
          totalQuantity: Number(itemData.quantity),
          date: itemData.date,
          itemBrand: itemData.brand,
          cost: Number(itemData.cost),
          boughtPersonName: itemData.buyer,
        },
        {
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      console.log("API Response:", response.data);
      
      // Refresh the data after successful creation
      const refreshResponse = await axios.get('http://137.97.126.110:8008/get/all/buyingItem');
      setApiItems(refreshResponse.data);
      
      // Transform API data to match our app's format
      const transformedData = refreshResponse.data.map((item, index) => ({
        id: index + 1,
        name: item.itemName,
        quantity: item.totalQuantity,
        employeeId: '',
        date: item.date,
        brand: item.itemBrand,
        cost: item.cost,
        buyer: item.boughtPersonName,
        type: 'purchase'
      }));
      
      setItems([...transformedData, ...items.filter(item => item.type === 'consumption')]);
      
      return response.data;
    } catch (error) {
      console.error("Error creating purchase item:", error);
      alert("Failed to create purchase item. Please try again.");
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  // API call function to create a consumption item
  const createConsumptionItem = async (itemData) => {
    setIsLoading(true);
    try {
      const response = await axios.post(
        "http://137.97.126.110:8008/create/consumptiondata/",
        {
          itemName: itemData.name,
          quantity: Number(itemData.quantity),
          date: itemData.date,
          itemBrand: itemData.brand,
          employeeid: Number(itemData.employeeId),
          consumedPersonName: itemData.buyer,
        },
        {
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      console.log("API Response:", response.data);
      
      // Refresh the consumption data after successful creation
      const refreshResponse = await axios.get('http://137.97.126.110:8008/consumptionData/getAllData');
      setConsumptionData(refreshResponse.data);

      // Transform consumption data to match our app's format
      const transformedConsumptionData = refreshResponse.data.map((item, index) => ({
        id: `consumption-${index + 1}`,
        name: item.itemName,
        quantity: item.quantity,
        employeeId: item.employeeid ? item.employeeid.toString() : '',
        date: item.date,
        brand: item.itemBrand,
        cost: 0,
        buyer: item.consumedPersonName,
        type: 'consumption'
      }));
      
      // Update items with new consumption data and existing purchase data
      setItems([...items.filter(item => item.type === 'purchase'), ...transformedConsumptionData]);
      
      return response.data;
    } catch (error) {
      console.error("Error creating consumption item:", error);
      alert("Failed to create consumption item. Please try again.");
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const filteredItems = useMemo(() => {
    let filtered = items;
    
    filtered = filtered.filter(item => 
      activePage === 'buyer' ? item.type === 'purchase' : item.type === 'consumption'
    );
    
    if (selectedBrand !== 'All') {
      filtered = filtered.filter(item => item.brand === selectedBrand);
    }
    
    if (selectedBuyer !== 'All') {
      filtered = filtered.filter(item => item.buyer === selectedBuyer);
    }
    
    if (searchTerm) {
      filtered = filtered.filter(item => 
        item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.buyer.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.employeeId.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    return filtered.sort((a, b) => new Date(b.date) - new Date(a.date));
  }, [items, activePage, selectedBrand, selectedBuyer, searchTerm]);

  const chartData = useMemo(() => {
    const grouped = filteredItems.reduce((acc, item) => {
      const key = item.date;
      if (!acc[key]) {
        acc[key] = { date: item.date, quantity: 0, cost: 0, items: 0 };
      }
      acc[key].quantity += item.quantity;
      acc[key].cost += item.cost;
      acc[key].items += 1;
      return acc;
    }, {});
    return Object.values(grouped).sort((a, b) => new Date(a.date) - new Date(b.date));
  }, [filteredItems]);

  const brandData = useMemo(() => {
    const grouped = filteredItems.reduce((acc, item) => {
      if (!acc[item.brand]) {
        acc[item.brand] = { brand: item.brand, total: 0, cost: 0, items: 0 };
      }
      acc[item.brand].total += item.quantity;
      acc[item.brand].cost += item.cost;
      acc[item.brand].items += 1;
      return acc;
    }, {});
    return Object.values(grouped).sort((a, b) => b.total - a.total);
  }, [filteredItems]);

  const buyerData = useMemo(() => {
    const grouped = filteredItems.reduce((acc, item) => {
      if (!acc[item.buyer]) {
        acc[item.buyer] = { buyer: item.buyer, total: 0, cost: 0, items: 0 };
      }
      acc[item.buyer].total += item.quantity;
      acc[item.buyer].cost += item.cost;
      acc[item.buyer].items += 1;
      return acc;
    }, {});
    return Object.values(grouped).sort((a, b) => b.items - a.items);
  }, [filteredItems]);

  const pieColors = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4', '#84CC16'];

  const totalItems = filteredItems.length;
  const totalCost = filteredItems.reduce((sum, item) => sum + item.cost, 0);
  const uniqueItems = new Set(filteredItems.map(item => item.name)).size;
  const uniqueBuyers = new Set(filteredItems.map(item => item.buyer)).size;
  const avgCostPerItem = totalItems > 0 ? totalCost / totalItems : 0;

  const addOrUpdateItem = async () => {
    if (activePage === 'buyer') {
      if (!newItem.name || !newItem.quantity || !newItem.brand || !newItem.buyer) {
        alert('Please fill in all required fields');
        return;
      }
      
      // If it's a new purchase item, call the API
      if (!editingId) {
        try {
          await createBuyItem(newItem);
          // API call successful, reset form
          resetForm();
          return;
        } catch (error) {
          // API call failed, don't update local state
          return;
        }
      }
    } else {
      if (!newItem.name || !newItem.quantity || !newItem.employeeId || !newItem.brand || !newItem.buyer) {
        alert('Please fill in all required fields');
        return;
      }
      
      // If it's a new consumption item, call the API
      if (!editingId) {
        try {
          await createConsumptionItem(newItem);
          // API call successful, reset form
          resetForm();
          return;
        } catch (error) {
          // API call failed, don't update local state
          return;
        }
      }
    }

    // For editing, update local state only (since APIs don't support update)
    const itemData = {
      ...newItem,
      cost: newItem.type === 'consumption' ? 0 : Number(newItem.cost || 0),
      type: activePage === 'buyer' ? 'purchase' : 'consumption'
    };

    if (editingId) {
      setItems(items.map(item => 
        item.id === editingId 
          ? { ...itemData, id: editingId, quantity: Number(itemData.quantity) }
          : item
      ));
      setEditingId(null);
    }
    
    resetForm();
  };

  const resetForm = () => {
    setNewItem({
      name: '',
      quantity: '',
      employeeId: '',
      date: new Date().toISOString().split('T')[0],
      brand: '',
      cost: '',
      buyer: '',
      type: activePage === 'buyer' ? 'purchase' : 'consumption'
    });
  };

  const deleteItem = (id) => {
    if (window.confirm('Are you sure you want to delete this item?')) {
      setItems(items.filter(item => item.id !== id));
    }
  };

  const editItem = (item) => {
    setNewItem({ 
      ...item, 
      quantity: item.quantity.toString(), 
      cost: item.cost.toString() 
    });
    setEditingId(item.id);
  };

  const cancelEdit = () => {
    setEditingId(null);
    resetForm();
  };

  const exportToCSV = () => {
    const exportData = filteredItems.map(item => ({
      'Item Name': item.name,
      'Quantity': item.quantity,
      'Employee ID': item.employeeId,
      'Date': item.date,
      'Item Brand': item.brand,
      'Cost ($)': item.cost.toFixed(2),
      'Person': item.buyer,
      'Type': item.type
    }));

    const summaryData = {
      'Item Name': '--- SUMMARY ---',
      'Quantity': filteredItems.reduce((sum, item) => sum + item.quantity, 0),
      'Employee ID': '',
      'Date': '',
      'Item Brand': `${filteredItems.length} records`,
      'Cost ($)': filteredItems.reduce((sum, item) => sum + item.cost, 0).toFixed(2),
      'Person': `${uniqueBuyers} unique people`,
      'Type': activePage
    };

    exportData.push(summaryData);

    const headers = Object.keys(exportData[0]);
    const csvContent = [
      headers.join(','),
      ...exportData.map(row => 
        headers.map(header => {
          const value = row[header];
          if (typeof value === 'string' && (value.includes(',') || value.includes('"'))) {
            return `"${value.replace(/"/g, '""')}"`;
          }
          return value;
        }).join(',')
      )
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      
      const today = new Date().toISOString().split('T')[0];
      const brandFilter = selectedBrand === 'All' ? 'All-Brands' : selectedBrand.replace(/\s+/g, '-');
      const pageType = activePage === 'buyer' ? 'Purchases' : 'Consumption';
      link.setAttribute('download', `${pageType}-${brandFilter}-${today}.csv`);
      
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const getBrandColor = (brand) => {
    const colors = {
      'Borbon': 'bg-green-100 text-green-800 border-green-200',
      'Monaco': 'bg-blue-100 text-blue-800 border-blue-200',
      'Bounce': 'bg-red-100 text-red-800 border-red-200',
      'Jeera': 'bg-purple-100 text-purple-800 border-purple-200',
      '20-20': 'bg-indigo-100 text-indigo-800 border-indigo-200',
      'Apple': 'bg-gray-100 text-gray-800 border-gray-200',
      'oreo': 'bg-amber-100 text-amber-800 border-amber-200',
      'Patanjali': 'bg-green-100 text-green-800 border-green-200',
      'bourbon': 'bg-red-100 text-red-800 border-red-200',
      'fast food': 'bg-orange-100 text-orange-800 border-orange-200',
      'Burbon': 'bg-purple-100 text-purple-800 border-purple-200',
      'Bourban': 'bg-blue-100 text-blue-800 border-blue-200',
      'Oreo': 'bg-black-100 text-black-800 border-black-200',
      'Green Colour': 'bg-green-100 text-green-800 border-green-200',
    };
    return colors[brand] || 'bg-orange-100 text-orange-800 border-orange-200';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-4 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Header Section */}
        <div className="bg-white rounded-2xl shadow-lg border border-slate-200/60 p-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg">
                  <Package className="w-8 h-8 text-white" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-slate-900">Inventory Management</h1>
                  <p className="text-slate-600 text-lg">Professional tracking for purchases and consumption</p>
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
                  <DollarSign className="w-4 h-4 text-green-600" />
                  <span className="text-sm font-medium text-green-700">Total Value</span>
                </div>
                <div className="text-2xl font-bold text-green-900">${totalCost.toFixed(2)}</div>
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

        {/* Navigation Tabs */}
        <div className="bg-white rounded-2xl shadow-lg border border-slate-200/60 overflow-hidden">
          <div className="flex border-b border-slate-200/60">
            {[
              { id: 'buyer', label: 'Purchase Management', icon: ShoppingCart, gradient: 'from-blue-500 to-blue-600' },
              { id: 'consumption', label: 'Consumption Tracking', icon: TrendingDown, gradient: 'from-emerald-500 to-emerald-600' }
            ].map(page => (
              <button
                key={page.id}
                onClick={() => {
                  setActivePage(page.id);
                  setNewItem({
                    ...newItem,
                    type: page.id === 'buyer' ? 'purchase' : 'consumption',
                    cost: page.id === 'consumption' ? '0' : newItem.cost
                  });
                  setEditingId(null);
                  resetForm();
                }}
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

        {/* Add/Edit Form */}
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
              <select
                value={newItem.brand}
                onChange={(e) => setNewItem({ ...newItem, brand: e.target.value })}
                className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
              >
                <option value="">Select brand</option>
                {brands.slice(1).map(brand => (
                  <option key={brand} value={brand}>{brand}</option>
                ))}
              </select>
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
                <label className="block text-sm font-medium text-slate-700 mb-2">Cost ($)</label>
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
                onClick={addOrUpdateItem}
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
                  onClick={cancelEdit}
                  className="px-4 py-3 bg-gray-500 text-white rounded-xl hover:bg-gray-600 transition-all duration-200 font-semibold"
                >
                  Cancel
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Filters and Search */}
        <div className="bg-white rounded-2xl shadow-lg border border-slate-200/60 p-6">
          <div className="flex flex-col lg:flex-row lg:items-center gap-4">
            <div className="flex items-center gap-2">
              <Filter className="w-5 h-5 text-slate-600" />
              <span className="text-sm font-medium text-slate-700">Filters:</span>
            </div>
            
            <div className="flex flex-wrap gap-4 flex-1">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search items, people or Employee ID..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 w-64"
                />
              </div>
              
              <select
                value={selectedBrand}
                onChange={(e) => setSelectedBrand(e.target.value)}
                className="px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
              >
                {brands.map(brand => (
                  <option key={brand} value={brand}>{brand} Brand</option>
                ))}
              </select>
              
              <select
                value={selectedBuyer}
                onChange={(e) => setSelectedBuyer(e.target.value)}
                className="px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
              >
                {buyers.map(buyer => (
                  <option key={buyer} value={buyer}>{buyer === 'All' ? 'All People' : buyer}</option>
                ))}
              </select>
            </div>
            
            <button
              onClick={exportToCSV}
              className="px-6 py-2 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg hover:from-green-600 hover:to-green-700 transition-all duration-200 flex items-center gap-2 font-semibold shadow-lg"
            >
              <Download className="w-4 h-4" />
              Export Data
            </button>
          </div>
        </div>

        {/* Data Table */}
        <div className="bg-white rounded-2xl shadow-lg border border-slate-200/60 overflow-hidden">
          <div className="p-6 border-b border-slate-200/60">
            <h3 className="text-xl font-bold text-slate-900 flex items-center gap-3">
              <Eye className="w-5 h-5 text-slate-600" />
              {activePage === 'buyer' ? 'Purchase Records' : 'Consumption Records'}
              <span className="text-sm font-normal text-slate-500">({filteredItems.length} records)</span>
            </h3>
          </div>
          
          <div className="overflow-x-auto">
            {isFetching ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
                <h3 className="text-lg font-semibold text-slate-900 mt-4">Loading data...</h3>
                <p className="text-slate-500">Please wait while we fetch the records</p>
              </div>
            ) : (
              <>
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
                            <span className="text-lg font-bold text-green-600">${item.cost.toFixed(2)}</span>
                          </td>
                        )}
                        <td className="px-6 py-4">
                          <div className="flex gap-2">
                            <button
                              onClick={() => editItem(item)}
                              className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors duration-200"
                              title="Edit item"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => deleteItem(item.id)}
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
              </>
            )}
          </div>
        </div>

        {/* Analytics Dashboard */}
        <div className="bg-white rounded-2xl shadow-lg border border-slate-200/60 p-6">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6">
            <h3 className="text-xl font-bold text-slate-900 flex items-center gap-3">
              <BarChart3 className="w-5 h-5 text-slate-600" />
              Analytics Dashboard
            </h3>
            
            <div className="flex gap-2">
              {[
                { id: 'trend', label: 'Trends', icon: TrendingUp },
                { id: 'brand', label: 'Brands', icon: BarChart3 },
                { id: 'people', label: 'People', icon: User },
                { id: 'distribution', label: 'Distribution', icon: Calendar }
              ].map(chart => (
                <button
                  key={chart.id}
                  onClick={() => setActiveChart(chart.id)}
                  className={`px-4 py-2 rounded-lg font-medium text-sm flex items-center gap-2 transition-all duration-200 ${
                    activeChart === chart.id
                      ? 'bg-blue-500 text-white shadow-lg'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <chart.icon className="w-4 h-4" />
                  {chart.label}
                </button>
              ))}
            </div>
          </div>

          <div className="h-96">
            {activeChart === 'trend' && (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="colorQuantity" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis 
                    dataKey="date" 
                    stroke="#64748b"
                    fontSize={12}
                    tickFormatter={(value) => new Date(value).toLocaleDateString()}
                  />
                  <YAxis stroke="#64748b" fontSize={12} />
                  <Tooltip 
                    contentStyle={{
                      backgroundColor: 'white',
                      border: '1px solid #e2e8f0',
                      borderRadius: '12px',
                      boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
                    }}
                  />
                  <Legend />
                  <Area 
                    type="monotone" 
                    dataKey="quantity" 
                    stroke="#3B82F6" 
                    strokeWidth={3}
                    fillOpacity={1} 
                    fill="url(#colorQuantity)" 
                    name="Quantity"
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}

            {activeChart === 'brand' && (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={brandData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis 
                    dataKey="brand" 
                    stroke="#64748b"
                    fontSize={12}
                    angle={-45}
                    textAnchor="end"
                    height={80}
                  />
                  <YAxis stroke="#64748b" fontSize={12} />
                  <Tooltip 
                    contentStyle={{
                      backgroundColor: 'white',
                      border: '1px solid #e2e8f0',
                      borderRadius: '12px',
                      boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
                    }}
                  />
                  <Legend />
                  <Bar 
                    dataKey="total" 
                    name="Total Quantity" 
                    fill="#3B82F6" 
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}

            {activeChart === 'people' && (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={buyerData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis 
                    type="number" 
                    stroke="#64748b"
                    fontSize={12}
                  />
                  <YAxis 
                    dataKey="buyer" 
                    type="category" 
                    stroke="#64748b"
                    fontSize={12}
                    width={100}
                  />
                  <Tooltip 
                    contentStyle={{
                      backgroundColor: 'white',
                      border: '1px solid #e2e8f0',
                      borderRadius: '12px',
                      boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
                    }}
                  />
                  <Legend />
                  <Bar 
                    dataKey="items" 
                    name="Number of Items" 
                    fill="#10B981" 
                    radius={[0, 4, 4, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}

            {activeChart === 'distribution' && (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={brandData}
                    cx="50%"
                    cy="50%"
                    outerRadius={120}
                    innerRadius={70}
                    fill="#8884d8"
                    dataKey="items"
                    nameKey="brand"
                    label={({ brand, items }) => `${brand}: ${items}`}
                  >
                    {brandData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={pieColors[index % pieColors.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{
                      backgroundColor: 'white',
                      border: '1px solid #e2e8f0',
                      borderRadius: '12px',
                      boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
                    }}
                  />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ItemConsumptionTracker;