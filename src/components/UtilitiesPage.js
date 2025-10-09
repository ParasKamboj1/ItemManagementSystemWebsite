import React, { useState, useEffect, useCallback } from 'react';
import { 
  BarChart3, 
  Calendar, 
  MapPin, 
  Package, 
  TrendingUp, 
  PieChart, 
  Download, 
  Plus, 
  Edit3, 
  Trash2, 
  Search,
  Filter,
  Zap,
  Target,
  X,
  Save,
  ChevronDown,
  MoreHorizontal,
  Eye,
  RefreshCw,
  Users,
  ShoppingCart,
  Activity
} from 'lucide-react';

const BiscuitConsumptionPage = () => {
  const [currentYear, setCurrentYear] = useState(2025);
  const [selectedLocation, setSelectedLocation] = useState('All Locations');
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState('both');
  const [showForecasting, setShowForecasting] = useState(false);
  const [forecastYears, setForecastYears] = useState(3);
  const [selectedForecastType, setSelectedForecastType] = useState('both');
  const [showAddRecordModal, setShowAddRecordModal] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [newRecord, setNewRecord] = useState({
    productId: '',
    locationId: '',
    keyFigure: 'Cons Net',
    data: {}
  });

  const locations = [
    'All Locations',
    '00000-0000',
    '00000-0001', 
    '6510-1191',
    '6510-1321',
    '6510-1541',
    '6510-1551'
  ];

  const years = [2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025];

  // Initialize consumption data with localStorage or default data
  const [consumptionData, setConsumptionData] = useState(() => {
    const savedData = localStorage.getItem('biscuitConsumptionData');
    if (savedData) {
      return JSON.parse(savedData);
    }
    return [
      {
        productId: '100001634',
        locationId: '00000-0000',
        keyFigure: 'Cons Net',
        data: { 2015: '-', 2016: '-', 2017: '-', 2018: '-', 2019: '-', 2020: '-', 2021: '-', 2022: '-', 2023: '-', 2024: '-', 2025: '-' }
      },
      {
        productId: '100001634',
        locationId: '00000-0001',
        keyFigure: 'Cons Net',
        data: { 2015: '-', 2016: '-', 2017: '-', 2018: '-', 2019: '-', 2020: '-', 2021: '-', 2022: '-', 2023: '-', 2024: '-', 2025: '-' }
      },
      {
        productId: '100001634',
        locationId: '6510-1191',
        keyFigure: 'Cons Net',
        data: { 2015: '-', 2016: '-', 2017: '-', 2018: '-', 2019: '2', 2020: '5', 2021: '4', 2022: '2', 2023: '-', 2024: '-', 2025: '-' }
      },
      {
        productId: '100001634',
        locationId: '6510-1321',
        keyFigure: 'Cons Net',
        data: { 2015: '-', 2016: '2', 2017: '-', 2018: '2', 2019: '4', 2020: '2', 2021: '1', 2022: '13', 2023: '-', 2024: '-', 2025: '-' }
      },
      {
        productId: '100001634',
        locationId: '6510-1541',
        keyFigure: 'Cons Net',
        data: { 2015: '1', 2016: '-', 2017: '3', 2018: '1', 2019: '3', 2020: '1', 2021: '3', 2022: '21', 2023: '2', 2024: '-', 2025: '-' }
      },
      {
        productId: '100001634',
        locationId: '6510-1551',
        keyFigure: 'Cons Net',
        data: { 2015: '-', 2016: '-', 2017: '-', 2018: '-', 2019: '-', 2020: '-', 2021: '-', 2022: '-', 2023: '-', 2024: '-', 2025: '-' }
      }
    ];
  });

  // Save to localStorage whenever consumptionData changes
  useEffect(() => {
    localStorage.setItem('biscuitConsumptionData', JSON.stringify(consumptionData));
  }, [consumptionData]);

  // Export functionality
  const handleExport = () => {
    const dataToExport = filteredData.map(item => ({
      'Product ID': item.productId,
      'Location ID': item.locationId,
      'Key Figure': item.keyFigure,
      ...item.data
    }));

    const csvContent = [
      ['Product ID', 'Location ID', 'Key Figure', ...years],
      ...dataToExport.map(item => [
        item['Product ID'],
        item['Location ID'],
        item['Key Figure'],
        ...years.map(year => item[year] || '-')
      ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `biscuit-consumption-${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Add/Edit record functionality
  const handleAddRecord = () => {
    setEditingRecord(null);
    setNewRecord({
      productId: '',
      locationId: '',
      keyFigure: 'Cons Net',
      data: years.reduce((acc, year) => {
        acc[year] = '-';
        return acc;
      }, {})
    });
    setShowAddRecordModal(true);
  };

  const handleEditRecord = (record) => {
    setEditingRecord(record);
    setNewRecord({
      productId: record.productId,
      locationId: record.locationId,
      keyFigure: record.keyFigure,
      data: { ...record.data }
    });
    setShowAddRecordModal(true);
  };

  const handleSaveRecord = () => {
    if (!newRecord.productId || !newRecord.locationId) {
      alert('Please fill in Product ID and Location ID');
      return;
    }

    if (editingRecord) {
      // Update existing record
      setConsumptionData(prev => 
        prev.map(item => 
          item.productId === editingRecord.productId && item.locationId === editingRecord.locationId 
            ? newRecord 
            : item
        )
      );
    } else {
      // Check if record already exists
      const exists = consumptionData.some(item => 
        item.productId === newRecord.productId && item.locationId === newRecord.locationId
      );
      
      if (exists) {
        alert('A record with this Product ID and Location ID already exists');
        return;
      }
      
      // Add new record
      setConsumptionData(prev => [...prev, newRecord]);
    }

    setShowAddRecordModal(false);
    setNewRecord({
      productId: '',
      locationId: '',
      keyFigure: 'Cons Net',
      data: {}
    });
    setEditingRecord(null);
  };

  const handleDeleteRecord = (productId, locationId) => {
    if (window.confirm('Are you sure you want to delete this record?')) {
      setConsumptionData(prev => 
        prev.filter(item => !(item.productId === productId && item.locationId === locationId))
      );
    }
  };

  const handleYearDataChange = (year, value) => {
    setNewRecord(prev => ({
      ...prev,
      data: {
        ...prev.data,
        [year]: value === '' ? '-' : value
      }
    }));
  };

  // Rest of your existing functions (aggregateDataByProduct, calculateLinearForecast, etc.)
  const aggregateDataByProduct = (productId) => {
    const productItems = consumptionData.filter(item => item.productId === productId);
    const aggregatedData = {};
    
    years.forEach(year => {
      const values = productItems
        .map(item => item.data[year])
        .filter(val => val !== '-')
        .map(Number);
      
      aggregatedData[year] = values.length > 0 ? values.reduce((a, b) => a + b, 0).toString() : '-';
    });
    
    return aggregatedData;
  };

  const aggregateDataByLocation = (locationId) => {
    const locationItems = consumptionData.filter(item => item.locationId === locationId);
    const aggregatedData = {};
    
    years.forEach(year => {
      const values = locationItems
        .map(item => item.data[year])
        .filter(val => val !== '-')
        .map(Number);
      
      aggregatedData[year] = values.length > 0 ? values.reduce((a, b) => a + b, 0).toString() : '-';
    });
    
    return aggregatedData;
  };

  const calculateLinearForecast = useCallback((historicalData, forecastYears) => {
    const years = Object.keys(historicalData).filter(year => historicalData[year] !== '-').map(Number);
    const values = years.map(year => parseInt(historicalData[year]));
    
    if (years.length < 2) return null;

    const n = years.length;
    const sumX = years.reduce((a, b) => a + b, 0);
    const sumY = values.reduce((a, b) => a + b, 0);
    const sumXY = years.reduce((sum, year, index) => sum + year * values[index], 0);
    const sumX2 = years.reduce((sum, year) => sum + year * year, 0);
    
    const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
    const intercept = (sumY - slope * sumX) / n;
    
    const forecast = {};
    const lastYear = Math.max(...years);
    
    for (let i = 1; i <= forecastYears; i++) {
      const forecastYear = lastYear + i;
      const forecastValue = Math.max(0, Math.round(slope * forecastYear + intercept));
      forecast[forecastYear] = forecastValue.toString();
    }
    
    return forecast;
  }, []);

  const calculateMovingAverageForecast = useCallback((historicalData, forecastYears) => {
    const years = Object.keys(historicalData).filter(year => historicalData[year] !== '-').map(Number);
    const values = years.map(year => parseInt(historicalData[year]));
    
    if (years.length === 0) return null;
    
    const lastValue = values[values.length - 1];
    const avg = values.reduce((a, b) => a + b, 0) / values.length;
    
    const forecast = {};
    const lastYear = Math.max(...years);
    
    const recentValues = values.slice(-3);
    const recentAvg = recentValues.reduce((a, b) => a + b, 0) / recentValues.length;
    
    for (let i = 1; i <= forecastYears; i++) {
      const forecastYear = lastYear + i;
      const growthFactor = 1 + (0.05 * i);
      const forecastValue = Math.max(0, Math.round(recentAvg * growthFactor));
      forecast[forecastYear] = forecastValue.toString();
    }
    
    return forecast;
  }, []);

  const generateAllForecasts = useCallback(() => {
    const forecasts = {
      products: {},
      locations: {}
    };

    const uniqueProducts = [...new Set(consumptionData.map(item => item.productId))];
    uniqueProducts.forEach(productId => {
      const aggregatedData = aggregateDataByProduct(productId);
      
      const linearForecast = calculateLinearForecast(aggregatedData, forecastYears);
      const movingAverageForecast = calculateMovingAverageForecast(aggregatedData, forecastYears);
      
      forecasts.products[productId] = {
        linear: linearForecast,
        movingAverage: movingAverageForecast,
        historical: aggregatedData
      };
    });

    const uniqueLocations = [...new Set(consumptionData.map(item => item.locationId))];
    uniqueLocations.forEach(locationId => {
      const aggregatedData = aggregateDataByLocation(locationId);
      
      const linearForecast = calculateLinearForecast(aggregatedData, forecastYears);
      const movingAverageForecast = calculateMovingAverageForecast(aggregatedData, forecastYears);
      
      forecasts.locations[locationId] = {
        linear: linearForecast,
        movingAverage: movingAverageForecast,
        historical: aggregatedData
      };
    });

    return forecasts;
  }, [consumptionData, calculateLinearForecast, calculateMovingAverageForecast, forecastYears]);

  const [forecasts, setForecasts] = useState({ products: {}, locations: {} });

  useEffect(() => {
    setForecasts(generateAllForecasts());
  }, [forecastYears, generateAllForecasts]);

  const getFilteredData = () => {
    let filtered = consumptionData.filter(item => 
      (selectedLocation === 'All Locations' || item.locationId === selectedLocation) &&
      (item.productId.includes(searchTerm) || item.locationId.includes(searchTerm))
    );

    if (viewMode === 'product') {
      const uniqueProducts = [...new Set(filtered.map(item => item.productId))];
      filtered = uniqueProducts.map(productId => {
        const firstItem = filtered.find(item => item.productId === productId);
        return {
          ...firstItem,
          locationId: 'All Locations',
          data: aggregateDataByProduct(productId)
        };
      });
    } else if (viewMode === 'location') {
      const uniqueLocations = [...new Set(filtered.map(item => item.locationId))];
      filtered = uniqueLocations.map(locationId => {
        const firstItem = filtered.find(item => item.locationId === locationId);
        return {
          ...firstItem,
          productId: 'All Products',
          data: aggregateDataByLocation(locationId)
        };
      });
    }

    return filtered;
  };

  const filteredData = getFilteredData();

  const calculateSummary = () => {
    let totalConsumption = 0;
    let activeLocations = 0;
    let avgConsumption = 0;

    if (viewMode === 'both') {
      totalConsumption = filteredData.reduce((sum, item) => {
        const value = parseInt(item.data[currentYear]) || 0;
        return sum + value;
      }, 0);
      
      activeLocations = filteredData.filter(item => item.data[currentYear] !== '-').length;
      avgConsumption = activeLocations > 0 ? (totalConsumption / activeLocations).toFixed(1) : 0;
    } else if (viewMode === 'product') {
      totalConsumption = filteredData.reduce((sum, item) => {
        const value = parseInt(item.data[currentYear]) || 0;
        return sum + value;
      }, 0);
      
      activeLocations = filteredData.length;
      avgConsumption = activeLocations > 0 ? (totalConsumption / activeLocations).toFixed(1) : 0;
    } else if (viewMode === 'location') {
      totalConsumption = filteredData.reduce((sum, item) => {
        const value = parseInt(item.data[currentYear]) || 0;
        return sum + value;
      }, 0);
      
      activeLocations = filteredData.length;
      avgConsumption = activeLocations > 0 ? (totalConsumption / activeLocations).toFixed(1) : 0;
    }

    return { totalConsumption, activeLocations, avgConsumption };
  };

  const { totalConsumption, activeLocations, avgConsumption } = calculateSummary();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6 space-y-6">
      {/* Header Section */}
      <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-xl border border-white/60 p-8">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-gradient-to-br from-amber-500 to-orange-500 rounded-2xl shadow-lg">
              <ShoppingCart className="w-7 h-7 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 bg-clip-text text-transparent">
                Biscuit Consumption
              </h1>
              <p className="text-slate-600 mt-1">
                Monitor and analyze consumption data across locations
              </p>
            </div>
          </div>
          
          <div className="flex flex-wrap gap-3">
            <div className="relative group">
              <select
                value={currentYear}
                onChange={(e) => setCurrentYear(Number(e.target.value))}
                className="flex items-center gap-3 px-4 py-3 bg-white border border-slate-200 rounded-xl transition-all duration-200 text-slate-700 font-medium appearance-none pr-10 shadow-sm hover:shadow-md focus:ring-2 focus:ring-amber-500 focus:border-transparent group-hover:border-amber-300"
              >
                {years.map(year => (
                  <option key={year} value={year}>{year}</option>
                ))}
              </select>
              <Calendar className="w-4 h-4 absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-400 pointer-events-none" />
            </div>

            <div className="relative group">
              <select
                value={selectedLocation}
                onChange={(e) => setSelectedLocation(e.target.value)}
                className="flex items-center gap-3 px-4 py-3 bg-white border border-slate-200 rounded-xl transition-all duration-200 text-slate-700 font-medium appearance-none pr-10 shadow-sm hover:shadow-md focus:ring-2 focus:ring-amber-500 focus:border-transparent group-hover:border-amber-300"
              >
                {locations.map(location => (
                  <option key={location} value={location}>{location}</option>
                ))}
              </select>
              <MapPin className="w-4 h-4 absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-400 pointer-events-none" />
            </div>
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <SummaryCard
          title="Total Consumption"
          value={totalConsumption}
          subtitle={`in ${currentYear}`}
          icon={<ShoppingCart className="w-5 h-5" />}
          color="from-blue-500 to-blue-600"
          trend="+12%"
        />
        <SummaryCard
          title={viewMode === 'product' ? 'Total Products' : 'Active Locations'}
          value={activeLocations}
          subtitle={viewMode === 'both' ? 'With consumption data' : 'Active entries'}
          icon={<Users className="w-5 h-5" />}
          color="from-green-500 to-green-600"
          trend="+5%"
        />
        <SummaryCard
          title="Current Year"
          value={currentYear}
          subtitle="Selected period"
          icon={<Calendar className="w-5 h-5" />}
          color="from-purple-500 to-purple-600"
        />
        <SummaryCard
          title="Avg Consumption"
          value={avgConsumption}
          subtitle={viewMode === 'both' ? 'Per location' : viewMode === 'product' ? 'Per product' : 'Per location'}
          icon={<Activity className="w-5 h-5" />}
          color="from-orange-500 to-orange-600"
          trend="+8%"
        />
      </div>

      {/* Controls Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* View Mode Toggle */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-white/60 p-6">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">View Mode</h3>
          <div className="flex flex-col gap-3">
            <ViewModeButton
              mode="both"
              currentMode={viewMode}
              onClick={setViewMode}
              icon1={<Package className="w-4 h-4" />}
              icon2={<MapPin className="w-4 h-4" />}
              label="Both"
              color="amber"
            />
            <ViewModeButton
              mode="product"
              currentMode={viewMode}
              onClick={setViewMode}
              icon1={<Package className="w-4 h-4" />}
              label="Product Only"
              color="blue"
            />
            <ViewModeButton
              mode="location"
              currentMode={viewMode}
              onClick={setViewMode}
              icon1={<MapPin className="w-4 h-4" />}
              label="Location Only"
              color="green"
            />
          </div>
        </div>

        {/* Forecasting Controls */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-white/60 p-6">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">Forecasting</h3>
          <div className="space-y-4">
            <button
              onClick={() => setShowForecasting(!showForecasting)}
              className={`w-full px-4 py-3 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-all ${
                showForecasting 
                  ? 'bg-gradient-to-r from-purple-500 to-purple-600 text-white shadow-lg' 
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <TrendingUp className="w-4 h-4" />
              {showForecasting ? 'Hide Forecasting' : 'Show Forecasting'}
            </button>
            
            {showForecasting && (
              <div className="space-y-3">
                <div className="relative group">
                  <select
                    value={forecastYears}
                    onChange={(e) => setForecastYears(Number(e.target.value))}
                    className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-slate-700 font-medium appearance-none pr-10 shadow-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  >
                    <option value={1}>1 Year Forecast</option>
                    <option value={2}>2 Years Forecast</option>
                    <option value={3}>3 Years Forecast</option>
                    <option value={5}>5 Years Forecast</option>
                  </select>
                  <ChevronDown className="w-4 h-4 absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-400 pointer-events-none" />
                </div>

                <div className="relative group">
                  <select
                    value={selectedForecastType}
                    onChange={(e) => setSelectedForecastType(e.target.value)}
                    className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-slate-700 font-medium appearance-none pr-10 shadow-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  >
                    <option value="both">Both Products & Locations</option>
                    <option value="product">Products Only</option>
                    <option value="location">Locations Only</option>
                  </select>
                  <Target className="w-4 h-4 absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-400 pointer-events-none" />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-white/60 p-6">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">Quick Actions</h3>
          <div className="grid grid-cols-2 gap-3">
            <QuickAction 
              title="Export Data"
              icon={<Download className="w-4 h-4" />}
              onClick={handleExport}
              color="blue"
            />
            <QuickAction 
              title="Add Record"
              icon={<Plus className="w-4 h-4" />}
              onClick={handleAddRecord}
              color="green"
            />
            <QuickAction 
              title="Refresh"
              icon={<RefreshCw className="w-4 h-4" />}
              onClick={() => window.location.reload()}
              color="purple"
            />
            <QuickAction 
              title="Filter"
              icon={<Filter className="w-4 h-4" />}
              onClick={() => {}}
              color="orange"
            />
          </div>
        </div>
      </div>

      {/* Forecasting Section */}
      {showForecasting && (
        <div className="space-y-6">
          {/* Product Forecasting */}
          {(selectedForecastType === 'both' || selectedForecastType === 'product') && (
            <ProductForecasting 
              forecasts={forecasts.products} 
              forecastYears={forecastYears}
              currentYear={currentYear}
            />
          )}
          
          {/* Location Forecasting */}
          {(selectedForecastType === 'both' || selectedForecastType === 'location') && (
            <LocationForecasting 
              forecasts={forecasts.locations} 
              forecastYears={forecastYears}
              currentYear={currentYear}
            />
          )}
        </div>
      )}

      {/* Data Table Section */}
      <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/60 overflow-hidden">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 p-6 border-b border-slate-200/60">
          <h3 className="text-xl font-bold text-slate-900 flex items-center gap-3">
            <BarChart3 className="w-6 h-6 text-amber-600" />
            {viewMode === 'both' ? 'Consumption Data' : 
             viewMode === 'product' ? 'Product-wise Consumption' : 
             'Location-wise Consumption'}
          </h3>
          
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative group">
              <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 group-focus-within:text-amber-500" />
              <input
                type="text"
                placeholder={`Search ${viewMode === 'product' ? 'Product ID...' : viewMode === 'location' ? 'Location ID...' : 'Product ID or Location...'}`}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2.5 bg-white border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all duration-200"
              />
            </div>
          </div>
        </div>

        {/* Data Table */}
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200/60">
                {viewMode !== 'location' && (
                  <th className="text-left p-4 font-semibold text-slate-700">PRODUCT ID</th>
                )}
                {viewMode !== 'product' && (
                  <th className="text-left p-4 font-semibold text-slate-700">LOCATION ID</th>
                )}
                <th className="text-left p-4 font-semibold text-slate-700">KEY FIGURE</th>
                {years.map(year => (
                  <th key={year} className={`text-center p-4 font-semibold text-slate-700 ${
                    year === currentYear ? 'bg-amber-100/50' : ''
                  }`}>
                    {year}
                  </th>
                ))}
                <th className="text-center p-4 font-semibold text-slate-700">ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {filteredData.map((item, index) => (
                <tr key={index} className="border-b border-slate-100/60 hover:bg-slate-50/50 transition-colors">
                  {viewMode !== 'location' && (
                    <td className="p-4 text-slate-800 font-mono font-medium">{item.productId}</td>
                  )}
                  {viewMode !== 'product' && (
                    <td className="p-4 text-slate-800 font-mono font-medium">{item.locationId}</td>
                  )}
                  <td className="p-4 text-slate-600">{item.keyFigure}</td>
                  {years.map(year => (
                    <td key={year} className={`text-center p-4 font-mono ${
                      item.data[year] !== '-' ? 'text-green-600 font-semibold' : 'text-slate-400'
                    } ${year === currentYear ? 'bg-amber-50/30' : ''}`}>
                      {item.data[year]}
                    </td>
                  ))}
                  <td className="p-4">
                    <div className="flex justify-center gap-1">
                      <button 
                        onClick={() => handleEditRecord(item)}
                        className="p-2 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-lg transition-all duration-200"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => handleDeleteRecord(item.productId, item.locationId)}
                        className="p-2 text-red-600 hover:text-red-800 hover:bg-red-50 rounded-lg transition-all duration-200"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredData.length === 0 && (
          <div className="text-center py-12 text-slate-500">
            <Package className="w-12 h-12 mx-auto mb-4 text-slate-300" />
            <p className="text-lg font-medium">No consumption data found</p>
            <p className="text-sm mt-1">Try adjusting your filters or add new records</p>
          </div>
        )}
      </div>

      {/* Add/Edit Record Modal */}
      {showAddRecordModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="flex justify-between items-center p-6 border-b border-slate-200">
              <h3 className="text-xl font-bold text-slate-900 flex items-center gap-3">
                <Package className="w-6 h-6 text-blue-600" />
                {editingRecord ? 'Edit Record' : 'Add New Record'}
              </h3>
              <button 
                onClick={() => setShowAddRecordModal(false)}
                className="p-2 hover:bg-slate-100 rounded-xl transition-colors"
              >
                <X className="w-5 h-5 text-slate-600" />
              </button>
            </div>
            
            <div className="p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Product ID *
                  </label>
                  <input
                    type="text"
                    value={newRecord.productId}
                    onChange={(e) => setNewRecord(prev => ({ ...prev, productId: e.target.value }))}
                    className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                    placeholder="Enter Product ID"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Location ID *
                  </label>
                  <select
                    value={newRecord.locationId}
                    onChange={(e) => setNewRecord(prev => ({ ...prev, locationId: e.target.value }))}
                    className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                  >
                    <option value="">Select Location</option>
                    {locations.filter(loc => loc !== 'All Locations').map(location => (
                      <option key={location} value={location}>{location}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Key Figure
                </label>
                <select
                  value={newRecord.keyFigure}
                  onChange={(e) => setNewRecord(prev => ({ ...prev, keyFigure: e.target.value }))}
                  className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                >
                  <option value="Cons Net">Cons Net</option>
                  <option value="Cons Gross">Cons Gross</option>
                  <option value="Sales">Sales</option>
                </select>
              </div>

              <div>
                <h4 className="font-semibold text-slate-800 mb-4 text-lg">Yearly Data</h4>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {years.map(year => (
                    <div key={year} className="space-y-2">
                      <label className="block text-sm font-medium text-slate-700">
                        {year}
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={newRecord.data[year] === '-' ? '' : newRecord.data[year]}
                        onChange={(e) => handleYearDataChange(year, e.target.value)}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                        placeholder="Enter quantity"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
            
            <div className="flex justify-end gap-3 p-6 border-t border-slate-200">
              <button
                onClick={() => setShowAddRecordModal(false)}
                className="px-6 py-3 bg-slate-500 text-white rounded-xl hover:bg-slate-600 transition-colors font-medium"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveRecord}
                className="px-6 py-3 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-xl hover:from-green-600 hover:to-green-700 transition-all duration-200 font-medium flex items-center gap-2 shadow-lg"
              >
                <Save className="w-4 h-4" />
                {editingRecord ? 'Update Record' : 'Save Record'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Summary Card Component
const SummaryCard = ({ title, value, subtitle, icon, color, trend }) => {
  return (
    <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-white/60 p-6 hover:shadow-xl transition-all duration-300 hover:translate-y-[-2px]">
      <div className="flex items-center justify-between mb-4">
        <div className={`p-3 bg-gradient-to-br ${color} rounded-xl shadow-lg`}>
          {icon}
        </div>
        {trend && (
          <div className="text-sm font-semibold text-green-600 bg-green-50 px-2 py-1 rounded-lg">
            {trend}
          </div>
        )}
      </div>
      <div className="space-y-1">
        <div className="text-2xl font-bold text-slate-900">{value}</div>
        <div className="text-sm font-medium text-slate-700">{title}</div>
        <div className="text-xs text-slate-500">{subtitle}</div>
      </div>
    </div>
  );
};

// View Mode Button Component
const ViewModeButton = ({ mode, currentMode, onClick, icon1, icon2, label, color }) => {
  const isActive = currentMode === mode;
  const colorClasses = {
    amber: 'from-amber-500 to-amber-600',
    blue: 'from-blue-500 to-blue-600',
    green: 'from-green-500 to-green-600',
    purple: 'from-purple-500 to-purple-600'
  };

  return (
    <button
      onClick={() => onClick(mode)}
      className={`w-full px-4 py-3 rounded-xl font-semibold text-sm flex items-center gap-3 transition-all ${
        isActive 
          ? `bg-gradient-to-r ${colorClasses[color]} text-white shadow-lg` 
          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
      }`}
    >
      <div className="flex items-center gap-2">
        {icon1}
        {icon2 && icon2}
      </div>
      {label}
    </button>
  );
};

// Quick Action Component
const QuickAction = ({ title, icon, onClick, color }) => {
  const colorClasses = {
    blue: 'from-blue-500 to-blue-600',
    green: 'from-green-500 to-green-600',
    purple: 'from-purple-500 to-purple-600',
    orange: 'from-orange-500 to-orange-600'
  };

  return (
    <button
      onClick={onClick}
      className={`p-4 bg-gradient-to-br ${colorClasses[color]} text-white rounded-xl hover:shadow-lg transition-all duration-200 hover:translate-y-[-2px] flex flex-col items-center gap-2`}
    >
      {icon}
      <span className="text-xs font-medium">{title}</span>
    </button>
  );
};

// Product Forecasting Component
const ProductForecasting = ({ forecasts, forecastYears, currentYear }) => {
  const productsWithForecast = Object.entries(forecasts).filter(([_, data]) => 
    data.linear || data.movingAverage
  );

  return (
    <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-white/60 p-6">
      <h3 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-3">
        <Package className="w-6 h-6 text-purple-600" />
        Product-wise Consumption Forecast
        <span className="text-sm font-normal text-slate-500 ml-2">
          (Next {forecastYears} years)
        </span>
      </h3>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {productsWithForecast.map(([productId, data]) => (
          <ForecastCard
            key={productId}
            type="product"
            id={productId}
            data={data}
            forecastYears={forecastYears}
          />
        ))}
        
        {productsWithForecast.length === 0 && (
          <div className="col-span-2 text-center py-12 text-slate-500">
            <TrendingUp className="w-12 h-12 mx-auto mb-4 text-slate-300" />
            <p className="text-lg font-medium">No forecast data available</p>
            <p className="text-sm mt-1">Insufficient historical data for product forecasting</p>
          </div>
        )}
      </div>
    </div>
  );
};

// Location Forecasting Component
const LocationForecasting = ({ forecasts, forecastYears, currentYear }) => {
  const locationsWithForecast = Object.entries(forecasts).filter(([_, data]) => 
    data.linear || data.movingAverage
  );

  return (
    <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-white/60 p-6">
      <h3 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-3">
        <MapPin className="w-6 h-6 text-green-600" />
        Location-wise Consumption Forecast
        <span className="text-sm font-normal text-slate-500 ml-2">
          (Next {forecastYears} years)
        </span>
      </h3>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {locationsWithForecast.map(([locationId, data]) => (
          <ForecastCard
            key={locationId}
            type="location"
            id={locationId}
            data={data}
            forecastYears={forecastYears}
          />
        ))}
        
        {locationsWithForecast.length === 0 && (
          <div className="col-span-2 text-center py-12 text-slate-500">
            <TrendingUp className="w-12 h-12 mx-auto mb-4 text-slate-300" />
            <p className="text-lg font-medium">No forecast data available</p>
            <p className="text-sm mt-1">Insufficient historical data for location forecasting</p>
          </div>
        )}
      </div>
    </div>
  );
};

// Forecast Card Component
const ForecastCard = ({ type, id, data, forecastYears }) => {
  return (
    <div className="border border-slate-200 rounded-xl p-5 hover:shadow-lg transition-all duration-300 bg-white/50">
      <h4 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
        {type === 'product' ? (
          <Package className="w-4 h-4 text-blue-500" />
        ) : (
          <MapPin className="w-4 h-4 text-green-500" />
        )}
        {type === 'product' ? 'Product' : 'Location'}: {id}
      </h4>
      
      <div className="grid grid-cols-1 gap-4">
        {/* Linear Regression Forecast */}
        {data.linear && (
          <ForecastSection
            title="Linear Regression Forecast"
            data={data.linear}
            color="blue"
            icon={<TrendingUp className="w-4 h-4" />}
          />
        )}
        
        {/* Moving Average Forecast */}
        {data.movingAverage && (
          <ForecastSection
            title="Moving Average Forecast"
            data={data.movingAverage}
            color="green"
            icon={<Zap className="w-4 h-4" />}
          />
        )}
      </div>
      
      {/* Historical Data Summary */}
      <div className="mt-4 pt-4 border-t border-slate-200">
        <h6 className="font-medium text-slate-700 text-sm mb-2">Historical Data Summary</h6>
        <div className="flex justify-between text-xs text-slate-600">
          <span>Active Years: {Object.values(data.historical).filter(val => val !== '-').length}</span>
          <span>Total Consumption: {
            Object.values(data.historical)
              .filter(val => val !== '-')
              .reduce((sum, val) => sum + parseInt(val), 0)
          } units</span>
        </div>
      </div>
    </div>
  );
};

// Forecast Section Component
const ForecastSection = ({ title, data, color, icon }) => {
  const colorClasses = {
    blue: 'bg-blue-50 border-blue-200 text-blue-800',
    green: 'bg-green-50 border-green-200 text-green-800'
  };

  return (
    <div className={`rounded-lg p-3 border ${colorClasses[color]}`}>
      <h5 className="font-semibold mb-2 flex items-center gap-2 text-sm">
        {icon}
        {title}
      </h5>
      <div className="space-y-1">
        {Object.entries(data).map(([year, value]) => (
          <div key={year} className="flex justify-between text-sm">
            <span>{year}:</span>
            <span className="font-semibold">{value} units</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default BiscuitConsumptionPage;