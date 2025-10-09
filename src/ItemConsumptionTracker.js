import React, { useState, useMemo, useEffect } from 'react';
import { Plus, Download } from 'lucide-react';
import axios from "axios";

// Import modular components
import Header from './components/Header';
import NavigationTabs from './components/NavigationTabs';
import PurchaseConsumptionForm from './components/PurchaseConsumptionForm';
import FiltersSection from './components/FiltersSection';
import DataTable from './components/DataTable';
import AnalyticsDashboard from './components/AnalyticsDashboard';
import ForecastingPage from './components/ForecastingPage';
import { useApi } from './hooks/useApi';
import { useFilters } from './hooks/useFilters';
import { useDataProcessing } from './hooks/useDataProcessing';
import UtilitiesPage from './components/UtilitiesPage';

const ItemConsumptionTracker = () => {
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
  const [activeChart, setActiveChart] = useState('trend');
  const [selectedMonth, setSelectedMonth] = useState(null);
  const [monthlyChartData, setMonthlyChartData] = useState([]);

  // Custom hooks
  const { 
    apiItems, 
    consumptionData, 
    items, 
    setItems, 
    isLoading, 
    isFetching, 
    fetchData,
    createBuyItem,
    createConsumptionItem,
    deleteConsumptionItem,
    deletePurchaseItem
  } = useApi();

  const {
    selectedBrand,
    setSelectedBrand,
    selectedBuyer,
    setSelectedBuyer,
    searchTerm,
    setSearchTerm,
    brands,
    buyers,
    employeeIds
  } = useFilters(apiItems, consumptionData);

  const {
    filteredItems,
    chartData,
    monthlyData,
    brandData,
    buyerData,
    pieColors,
    totalItems,
    totalCost,
    uniqueItems,
    uniqueBuyers,
    avgCostPerItem
  } = useDataProcessing(items, activePage, selectedBrand, selectedBuyer, searchTerm);

  // Handle month selection for charts
  const handleMonthClick = (month) => {
    if (selectedMonth === month) {
      setSelectedMonth(null);
      setMonthlyChartData(monthlyData);
    } else {
      setSelectedMonth(month);
      const monthData = monthlyData.find(m => m.month === month);
      if (monthData) {
        const dailyData = monthData.rawData.reduce((acc, item) => {
          const key = item.date;
          if (!acc[key]) {
            acc[key] = { date: item.date, quantity: 0, cost: 0, items: 0 };
          }
          acc[key].quantity += item.quantity;
          acc[key].cost += item.cost;
          acc[key].items += 1;
          return acc;
        }, {});
        
        setMonthlyChartData(Object.values(dailyData).sort((a, b) => new Date(a.date) - new Date(b.date)));
      }
    }
  };

  const getChartData = () => {
    if (activeChart === 'month' && selectedMonth) {
      return monthlyChartData;
    }
    return monthlyData;
  };

  // Form handling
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

  const addOrUpdateItem = async () => {
    if (activePage === 'buyer') {
      if (!newItem.name || !newItem.quantity || !newItem.brand || !newItem.buyer) {
        alert('Please fill in all required fields');
        return;
      }
      
      if (!editingId) {
        try {
          await createBuyItem(newItem);
          resetForm();
          return;
        } catch (error) {
          return;
        }
      }
    } else if (activePage === 'consumption') {
      if (!newItem.name || !newItem.quantity || !newItem.employeeId || !newItem.brand || !newItem.buyer) {
        alert('Please fill in all required fields');
        return;
      }
      
      if (!editingId) {
        try {
          await createConsumptionItem(newItem);
          resetForm();
          return;
        } catch (error) {
          return;
        }
      }
    }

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

  const deleteItem = async (item) => {
    if (!window.confirm('Are you sure you want to delete this item?')) {
      return;
    }

    try {
      if (item.type === 'consumption') {
        await deleteConsumptionItem(item);
      } else {
        await deletePurchaseItem(item);
      }
      
      await fetchData();
      alert('Item deleted successfully!');
    } catch (error) {
      console.error('Error deleting item:', error);
      
      const errorMessage = error.response?.data?.message || 
                          error.response?.data?.error || 
                          'Failed to delete item. Please try again.';
      
      alert(`Delete failed: ${errorMessage}`);
      
      if (window.confirm('API deletion failed. Remove from local list?')) {
        setItems(items.filter(i => i.id !== item.id));
      }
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
      'Cost ()': item.cost.toFixed(2),
      'Person': item.buyer,
      'Type': item.type
    }));

    const summaryData = {
      'Item Name': '--- SUMMARY ---',
      'Quantity': filteredItems.reduce((sum, item) => sum + item.quantity, 0),
      'Employee ID': '',
      'Date': '',
      'Item Brand': `${filteredItems.length} records`,
      'Cost ()': filteredItems.reduce((sum, item) => sum + item.cost, 0).toFixed(2),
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

  const handlePageChange = (pageId) => {
    setActivePage(pageId);
    if (pageId !== 'forecasting' && pageId !== 'utilities') {
      setNewItem({
        ...newItem,
        type: pageId === 'buyer' ? 'purchase' : 'consumption',
        cost: pageId === 'consumption' ? '0' : newItem.cost
      });
      setEditingId(null);
      resetForm();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-4 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <Header 
          totalItems={totalItems}
          totalCost={totalCost}
          uniqueItems={uniqueItems}
          uniqueBuyers={uniqueBuyers}
        />

        <NavigationTabs 
          activePage={activePage}
          onPageChange={handlePageChange}
        />

        {activePage === 'utilities' ? (
          <UtilitiesPage />
        ) : activePage === 'forecasting' ? (
          <ForecastingPage items={items} />
        ) : (
          <>
            <PurchaseConsumptionForm
              activePage={activePage}
              newItem={newItem}
              setNewItem={setNewItem}
              editingId={editingId}
              isLoading={isLoading}
              employeeIds={employeeIds}
              onAddOrUpdate={addOrUpdateItem}
              onCancelEdit={cancelEdit}
            />

            <FiltersSection
              selectedBrand={selectedBrand}
              setSelectedBrand={setSelectedBrand}
              selectedBuyer={selectedBuyer}
              setSelectedBuyer={setSelectedBuyer}
              searchTerm={searchTerm}
              setSearchTerm={setSearchTerm}
              brands={brands}
              buyers={buyers}
              onExport={exportToCSV}
            />

            <DataTable
              activePage={activePage}
              filteredItems={filteredItems}
              isFetching={isFetching}
              onEditItem={editItem}
              onDeleteItem={deleteItem}
            />

            <AnalyticsDashboard
              activePage={activePage}
              activeChart={activeChart}
              setActiveChart={setActiveChart}
              selectedMonth={selectedMonth}
              onMonthClick={handleMonthClick}
              chartData={chartData}
              monthlyData={monthlyData}
              brandData={brandData}
              buyerData={buyerData}
              pieColors={pieColors}
              getChartData={getChartData}
            />
          </>
        )}
      </div>
    </div>
  );
};

export default ItemConsumptionTracker;