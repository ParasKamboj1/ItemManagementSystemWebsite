import { useMemo } from 'react';

export const useDataProcessing = (items, activePage, selectedBrand, selectedBuyer, searchTerm) => {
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

  const monthlyData = useMemo(() => {
    const grouped = filteredItems.reduce((acc, item) => {
      const date = new Date(item.date);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      const monthName = date.toLocaleString('default', { month: 'long', year: 'numeric' });
      
      if (!acc[monthKey]) {
        acc[monthKey] = { 
          month: monthKey,
          monthName: monthName,
          quantity: 0, 
          cost: 0, 
          items: 0,
          purchases: 0,
          consumption: 0,
          rawData: [] 
        };
      }
      
      acc[monthKey].quantity += item.quantity;
      acc[monthKey].cost += item.cost;
      acc[monthKey].items += 1;
      acc[monthKey].rawData.push(item);
      
      if (item.type === 'purchase') {
        acc[monthKey].purchases += item.quantity;
      } else {
        acc[monthKey].consumption += item.quantity;
      }
      
      return acc;
    }, {});
    
    return Object.values(grouped).sort((a, b) => a.month.localeCompare(b.month));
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

  return {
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
  };
};