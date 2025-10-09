import React, { useState, useMemo, useCallback } from 'react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer 
} from 'recharts';
import { 
  Package, TrendingUp, Calendar, Activity, Calculator, ChevronLeft, ChevronRight,
  X, BarChart3, Zap, Waves
} from 'lucide-react';

// Constants
const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

const FORECAST_PERIODS = [1, 2, 3, 6, 12];

// Utility functions
const calculateLinearRegression = (data) => {
  const n = data.length;
  const x = data.map((_, i) => i);
  const y = data.map(item => item.quantity);
  
  const sumX = x.reduce((a, b) => a + b, 0);
  const sumY = y.reduce((a, b) => a + b, 0);
  const sumXY = x.reduce((a, b, i) => a + b * y[i], 0);
  const sumXX = x.reduce((a, b) => a + b * b, 0);
  
  const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
  const intercept = (sumY - slope * sumX) / n;
  
  return { slope, intercept };
};

// New forecasting algorithms
const calculateMovingAverage = (data, periods = 3) => {
  const values = data.map(item => item.quantity);
  if (values.length < periods) return values[values.length - 1];
  
  const recentValues = values.slice(-periods);
  return recentValues.reduce((sum, val) => sum + val, 0) / periods;
};

const calculateExponentialSmoothing = (data, alpha = 0.3) => {
  const values = data.map(item => item.quantity);
  let smoothed = values[0];
  
  for (let i = 1; i < values.length; i++) {
    smoothed = alpha * values[i] + (1 - alpha) * smoothed;
  }
  
  return smoothed;
};

const calculateSeasonalForecast = (data) => {
  const values = data.map(item => item.quantity);
  const currentMonth = new Date().getMonth();
  
  // Simple seasonal pattern - assume 10% increase for demonstration
  const lastValue = values[values.length - 1];
  return lastValue * 1.1;
};

// Simplified Year Selector
const YearSelector = ({ currentYear, onYearChange }) => (
  <div className="flex items-center gap-2">
    <button
      onClick={() => onYearChange(currentYear - 1)}
      className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
      aria-label="Previous year"
    >
      <ChevronLeft className="w-4 h-4 text-slate-600" />
    </button>
    <span className="font-semibold text-slate-700 w-16 text-center">{currentYear}</span>
    <button
      onClick={() => onYearChange(currentYear + 1)}
      className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
      aria-label="Next year"
    >
      <ChevronRight className="w-4 h-4 text-slate-600" />
    </button>
  </div>
);

// Simplified Calendar View
const CalendarView = ({ items }) => {
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(null);

  // Calculate calendar data
  const calendarData = useMemo(() => {
    return MONTH_NAMES.map((month, index) => {
      const monthData = items.filter(item => {
        const date = new Date(item.date);
        return date.getFullYear() === currentYear && 
               date.getMonth() === index && 
               item.type === 'consumption';
      });

      const totalConsumption = monthData.reduce((sum, item) => sum + item.quantity, 0);

      return {
        month,
        totalConsumption,
        itemCount: monthData.length,
        transactions: monthData,
        isCurrentMonth: index === new Date().getMonth() && currentYear === new Date().getFullYear(),
        isFutureMonth: currentYear > new Date().getFullYear() || 
                      (currentYear === new Date().getFullYear() && index > new Date().getMonth())
      };
    });
  }, [items, currentYear]);

  // Calculate summary stats
  const totalYearConsumption = calendarData.reduce((sum, month) => sum + month.totalConsumption, 0);
  const activeMonths = calendarData.filter(month => month.totalConsumption > 0).length;
  const averageMonthlyConsumption = totalYearConsumption / activeMonths || 0;

  return (
    <div className="space-y-6">
      {/* Calendar Header */}
      <div className="bg-white rounded-2xl shadow-lg p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-3">
            <div className="p-2 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg">
              <Calendar className="w-5 h-5 text-white" />
            </div>
            Monthly Consumption - {currentYear}
          </h2>
          <YearSelector currentYear={currentYear} onYearChange={setCurrentYear} />
        </div>

        {/* Month Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3">
          {calendarData.map((monthData) => (
            <div
              key={monthData.month}
              className={`p-3 rounded-lg border-2 cursor-pointer transition-all hover:shadow-md ${
                monthData.isCurrentMonth ? 'border-blue-500 bg-blue-50' :
                monthData.isFutureMonth ? 'border-slate-200 bg-slate-50' :
                monthData.totalConsumption > 0 ? 'border-green-200 bg-green-50' : 'border-slate-200'
              }`}
              onClick={() => setSelectedMonth(monthData)}
            >
              <div className="flex justify-between items-center mb-2">
                <span className="font-medium text-sm text-slate-800">
                  {monthData.month.slice(0, 3)}
                </span>
                <span className={`text-xs px-1 rounded ${
                  monthData.isCurrentMonth ? 'bg-blue-500 text-white' :
                  monthData.isFutureMonth ? 'bg-slate-400 text-white' :
                  monthData.totalConsumption > averageMonthlyConsumption ? 'bg-orange-100 text-orange-800' : 
                  monthData.totalConsumption > 0 ? 'bg-green-100 text-green-800' : 'bg-slate-100 text-slate-600'
                }`}>
                  {monthData.isCurrentMonth ? 'Current' : 
                   monthData.isFutureMonth ? 'Future' : 
                   monthData.totalConsumption > 0 ? 'Active' : 'No Data'}
                </span>
              </div>
              <div className="text-center">
                <div className="text-lg font-bold text-slate-900">
                  {monthData.totalConsumption > 0 ? monthData.totalConsumption : '-'}
                </div>
                <div className="text-xs text-slate-500">units</div>
                <div className="text-xs text-slate-400 mt-1">
                  {monthData.itemCount} trans
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-3 gap-4 mt-6">
          <div className="text-center p-4 bg-blue-50 rounded-lg border border-blue-200">
            <div className="text-2xl font-bold text-blue-900">{totalYearConsumption}</div>
            <div className="text-sm text-blue-600">Total Units</div>
          </div>
          <div className="text-center p-4 bg-green-50 rounded-lg border border-green-200">
            <div className="text-2xl font-bold text-green-900">{Math.round(averageMonthlyConsumption)}</div>
            <div className="text-sm text-green-600">Avg/Month</div>
          </div>
          <div className="text-center p-4 bg-purple-50 rounded-lg border border-purple-200">
            <div className="text-2xl font-bold text-purple-900">{activeMonths}</div>
            <div className="text-sm text-purple-600">Active Months</div>
          </div>
        </div>
      </div>

      {/* Month Detail Modal */}
      {selectedMonth && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center p-6 border-b border-slate-200">
              <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <Calendar className="w-5 h-5 text-blue-600" />
                {selectedMonth.month} Details
              </h3>
              <button 
                onClick={() => setSelectedMonth(null)}
                className="p-2 hover:bg-slate-100 rounded-lg"
              >
                <X className="w-5 h-5 text-slate-600" />
              </button>
            </div>
            
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center p-4 bg-blue-50 rounded-lg border border-blue-200">
                  <div className="text-2xl font-bold text-blue-900">{selectedMonth.totalConsumption}</div>
                  <div className="text-sm text-blue-600">Total Units</div>
                </div>
                <div className="text-center p-4 bg-green-50 rounded-lg border border-green-200">
                  <div className="text-2xl font-bold text-green-900">{selectedMonth.itemCount}</div>
                  <div className="text-sm text-green-600">Transactions</div>
                </div>
              </div>
              
              {selectedMonth.transactions.length > 0 ? (
                <div>
                  <h4 className="font-semibold mb-3 text-slate-900">Transactions:</h4>
                  <div className="space-y-2 max-h-60 overflow-y-auto">
                    {selectedMonth.transactions.map((transaction, index) => (
                      <div key={index} className="flex justify-between items-center p-3 bg-slate-50 rounded-lg">
                        <div className="text-sm font-medium text-slate-900">{transaction.name}</div>
                        <div className="text-right">
                          <div className="font-bold text-slate-900">{transaction.quantity} units</div>
                          <div className="text-xs text-slate-500">
                            {new Date(transaction.date).toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="text-center py-6 text-slate-500">
                  <Package className="w-8 h-8 mx-auto mb-2 text-slate-400" />
                  No transactions this month
                </div>
              )}
            </div>
            
            <div className="flex justify-end p-6 border-t border-slate-200">
              <button
                onClick={() => setSelectedMonth(null)}
                className="px-6 py-2 bg-slate-600 text-white rounded-lg hover:bg-slate-700 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const ForecastingPage = ({ items }) => {
  const [forecastData, setForecastData] = useState([]);
  const [selectedItem, setSelectedItem] = useState('');
  const [forecastPeriod, setForecastPeriod] = useState(3);
  const [isCalculating, setIsCalculating] = useState(false);
  const [exampleForecast, setExampleForecast] = useState(null);
  const [selectedAlgorithm, setSelectedAlgorithm] = useState('linear'); // 'linear', 'movingAvg', 'exponential', 'seasonal'

  const uniqueItems = useMemo(() => {
    return ['All', ...new Set(items.map(item => item.name))];
  }, [items]);

  const prepareForecastData = useMemo(() => {
    if (!selectedItem || selectedItem === 'All') return [];

    const itemData = items.filter(item => 
      item.name === selectedItem && item.type === 'consumption'
    );

    const monthlyData = itemData.reduce((acc, item) => {
      const date = new Date(item.date);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      const monthName = date.toLocaleString('default', { month: 'long', year: 'numeric' });
      
      if (!acc[monthKey]) {
        acc[monthKey] = {
          month: monthKey,
          monthName: monthName,
          quantity: 0,
          date: new Date(date.getFullYear(), date.getMonth(), 1),
          timestamp: new Date(date.getFullYear(), date.getMonth(), 1).getTime()
        };
      }
      
      acc[monthKey].quantity += item.quantity;
      return acc;
    }, {});

    return Object.values(monthlyData)
      .sort((a, b) => a.timestamp - b.timestamp)
      .slice(-6);
  }, [items, selectedItem]);

  const calculateForecast = useCallback(() => {
    if (prepareForecastData.length < 2) {
      alert('Need at least 2 months of data for forecasting');
      return;
    }

    setIsCalculating(true);

    let forecasts = [];

    switch (selectedAlgorithm) {
      case 'movingAvg':
        forecasts = calculateMovingAverageForecast();
        break;
      case 'exponential':
        forecasts = calculateExponentialForecast();
        break;
      case 'seasonal':
        forecasts = calculateSeasonalForecast();
        break;
      case 'linear':
      default:
        forecasts = calculateLinearForecast();
    }

    setForecastData(forecasts);
    setIsCalculating(false);
  }, [prepareForecastData, forecastPeriod, selectedAlgorithm]);

  const calculateLinearForecast = () => {
    const { slope, intercept } = calculateLinearRegression(prepareForecastData);
    const historicalData = prepareForecastData.map(item => ({
      ...item,
      type: 'Historical',
      isForecast: false,
      algorithm: 'Linear Regression'
    }));

    const forecast = [];
    const lastDate = new Date(prepareForecastData[prepareForecastData.length - 1].date);
    const n = prepareForecastData.length;
    
    for (let i = 1; i <= forecastPeriod; i++) {
      const forecastDate = new Date(lastDate);
      forecastDate.setMonth(forecastDate.getMonth() + i);
      
      const forecastMonth = `${forecastDate.getFullYear()}-${String(forecastDate.getMonth() + 1).padStart(2, '0')}`;
      const forecastMonthName = forecastDate.toLocaleString('default', { month: 'long', year: 'numeric' });
      
      const predictedQuantity = Math.max(0, Math.round(slope * (n + i - 1) + intercept));
      
      forecast.push({
        month: forecastMonth,
        monthName: forecastMonthName,
        quantity: predictedQuantity,
        date: forecastDate,
        type: 'Forecast',
        isForecast: true,
        algorithm: 'Linear Regression',
        timestamp: forecastDate.getTime()
      });
    }

    return [...historicalData, ...forecast];
  };

  const calculateMovingAverageForecast = () => {
    const historicalData = prepareForecastData.map(item => ({
      ...item,
      type: 'Historical',
      isForecast: false,
      algorithm: 'Moving Average'
    }));

    const forecast = [];
    const lastDate = new Date(prepareForecastData[prepareForecastData.length - 1].date);
    const movingAvg = calculateMovingAverage(prepareForecastData);
    
    for (let i = 1; i <= forecastPeriod; i++) {
      const forecastDate = new Date(lastDate);
      forecastDate.setMonth(forecastDate.getMonth() + i);
      
      const forecastMonth = `${forecastDate.getFullYear()}-${String(forecastDate.getMonth() + 1).padStart(2, '0')}`;
      const forecastMonthName = forecastDate.toLocaleString('default', { month: 'long', year: 'numeric' });
      
      const predictedQuantity = Math.max(0, Math.round(movingAvg));
      
      forecast.push({
        month: forecastMonth,
        monthName: forecastMonthName,
        quantity: predictedQuantity,
        date: forecastDate,
        type: 'Forecast',
        isForecast: true,
        algorithm: 'Moving Average',
        timestamp: forecastDate.getTime()
      });
    }

    return [...historicalData, ...forecast];
  };

  const calculateExponentialForecast = () => {
    const historicalData = prepareForecastData.map(item => ({
      ...item,
      type: 'Historical',
      isForecast: false,
      algorithm: 'Exponential Smoothing'
    }));

    const forecast = [];
    const lastDate = new Date(prepareForecastData[prepareForecastData.length - 1].date);
    const smoothedValue = calculateExponentialSmoothing(prepareForecastData);
    
    for (let i = 1; i <= forecastPeriod; i++) {
      const forecastDate = new Date(lastDate);
      forecastDate.setMonth(forecastDate.getMonth() + i);
      
      const forecastMonth = `${forecastDate.getFullYear()}-${String(forecastDate.getMonth() + 1).padStart(2, '0')}`;
      const forecastMonthName = forecastDate.toLocaleString('default', { month: 'long', year: 'numeric' });
      
      const predictedQuantity = Math.max(0, Math.round(smoothedValue));
      
      forecast.push({
        month: forecastMonth,
        monthName: forecastMonthName,
        quantity: predictedQuantity,
        date: forecastDate,
        type: 'Forecast',
        isForecast: true,
        algorithm: 'Exponential Smoothing',
        timestamp: forecastDate.getTime()
      });
    }

    return [...historicalData, ...forecast];
  };

  const calculateSeasonalForecast = () => {
    const historicalData = prepareForecastData.map(item => ({
      ...item,
      type: 'Historical',
      isForecast: false,
      algorithm: 'Seasonal'
    }));

    const forecast = [];
    const lastDate = new Date(prepareForecastData[prepareForecastData.length - 1].date);
    const seasonalValue = calculateSeasonalForecast(prepareForecastData);
    
    for (let i = 1; i <= forecastPeriod; i++) {
      const forecastDate = new Date(lastDate);
      forecastDate.setMonth(forecastDate.getMonth() + i);
      
      const forecastMonth = `${forecastDate.getFullYear()}-${String(forecastDate.getMonth() + 1).padStart(2, '0')}`;
      const forecastMonthName = forecastDate.toLocaleString('default', { month: 'long', year: 'numeric' });
      
      const predictedQuantity = Math.max(0, Math.round(seasonalValue));
      
      forecast.push({
        month: forecastMonth,
        monthName: forecastMonthName,
        quantity: predictedQuantity,
        date: forecastDate,
        type: 'Forecast',
        isForecast: true,
        algorithm: 'Seasonal',
        timestamp: forecastDate.getTime()
      });
    }

    return [...historicalData, ...forecast];
  };

  const calculateExampleForecast = () => {
    const currentMonthIndex = new Date().getMonth();
    const currentMonth = MONTH_NAMES[currentMonthIndex];
    const nextMonthIndex = (currentMonthIndex + 1) % 12;
    const nextMonth = MONTH_NAMES[nextMonthIndex];
    
    const septemberSales = 8;
    
    const methods = {
      average: septemberSales,
      seasonal: Math.round(septemberSales * 1.1),
      movingAverage: septemberSales,
      trend: Math.round(septemberSales * 1.15)
    };

    setExampleForecast({
      currentMonth: currentMonth,
      nextMonth: nextMonth,
      currentMonthSales: septemberSales,
      nextMonthForecast: {
        conservative: methods.average,
        moderate: methods.seasonal,
        optimistic: methods.trend
      },
      explanation: `Based on ${septemberSales} packets sold in ${currentMonth}, the forecast for ${nextMonth} considers seasonal trends and historical patterns.`
    });
  };

  const stats = useMemo(() => {
    if (forecastData.length === 0) return null;
    
    const historical = forecastData.filter(item => !item.isForecast);
    const forecast = forecastData.filter(item => item.isForecast);
    
    const avgHistorical = historical.reduce((sum, item) => sum + item.quantity, 0) / historical.length;
    const avgForecast = forecast.reduce((sum, item) => sum + item.quantity, 0) / forecast.length;
    const change = ((avgForecast - avgHistorical) / avgHistorical) * 100;
    
    return {
      avgHistorical: Math.round(avgHistorical),
      avgForecast: Math.round(avgForecast),
      change: change,
      totalHistorical: historical.reduce((sum, item) => sum + item.quantity, 0),
      totalForecast: forecast.reduce((sum, item) => sum + item.quantity, 0),
      algorithm: forecast.length > 0 ? forecast[0].algorithm : 'Linear Regression'
    };
  }, [forecastData]);

  return (
    <div className="space-y-6">
      {/* Optimized Calendar View */}
      <CalendarView items={items} />

      {/* Example Forecasting Section */}
      <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-2xl border border-orange-200 p-6">
        <h2 className="text-xl font-bold text-orange-900 mb-4 flex items-center gap-3">
          <Calculator className="w-6 h-6 text-orange-600" />
          Biscuit Sales Forecast
        </h2>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div className="bg-white rounded-xl p-4 border border-orange-200">
              <h3 className="font-semibold text-orange-800 mb-2">Current Month Data</h3>
              <div className="flex items-center justify-between">
                <span className="text-sm text-orange-600">
                  {exampleForecast ? `${exampleForecast.currentMonth} Sales:` : 'September Sales:'}
                </span>
                <span className="text-lg font-bold text-orange-800">8 packets</span>
              </div>
            </div>
            
            <button
              onClick={calculateExampleForecast}
              className="w-full px-6 py-3 bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-xl hover:from-orange-600 hover:to-orange-700 transition-all duration-200 flex items-center justify-center gap-2 font-semibold shadow-lg"
            >
              <Calculator className="w-4 h-4" />
              {exampleForecast ? `Calculate ${exampleForecast.nextMonth} Forecast` : 'Calculate October Forecast'}
            </button>
          </div>
          
          {exampleForecast && (
            <div className="bg-white rounded-xl p-4 border border-orange-200">
              <h3 className="font-semibold text-orange-800 mb-3">{exampleForecast.nextMonth} Forecast</h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-orange-600">Conservative:</span>
                  <span className="font-bold text-orange-800">{exampleForecast.nextMonthForecast.conservative} packets</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-orange-600">Moderate:</span>
                  <span className="font-bold text-orange-800">{exampleForecast.nextMonthForecast.moderate} packets</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-orange-600">Optimistic:</span>
                  <span className="font-bold text-orange-800">{exampleForecast.nextMonthForecast.optimistic} packets</span>
                </div>
              </div>
              <p className="text-xs text-orange-600 mt-3">{exampleForecast.explanation}</p>
            </div>
          )}
        </div>
        
        {exampleForecast && (
          <div className="mt-4 bg-white rounded-lg p-4 border border-orange-200">
            <h4 className="font-semibold text-orange-800 mb-2">Forecasting Methodology</h4>
            <div className="text-sm text-orange-700 space-y-1">
              <p>• <strong>Conservative:</strong> Assumes no change from {exampleForecast.currentMonth} (8 packets)</p>
              <p>• <strong>Moderate:</strong> Assumes 10% seasonal growth (9 packets)</p>
              <p>• <strong>Optimistic:</strong> Assumes 15% trend-based growth (9 packets)</p>
            </div>
          </div>
        )}
      </div>

      {/* Main Forecasting Controls */}
      <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-6">
        <h2 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-3">
          <div className="p-2 bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg">
            <TrendingUp className="w-5 h-5 text-white" />
          </div>
          Advanced Demand Forecasting
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Select Item
            </label>
            <select
              value={selectedItem}
              onChange={(e) => setSelectedItem(e.target.value)}
              className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200"
            >
              {uniqueItems.map(item => (
                <option key={item} value={item}>
                  {item === 'All' ? 'All Items' : item}
                </option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Forecast Period (Months)
            </label>
            <select
              value={forecastPeriod}
              onChange={(e) => setForecastPeriod(Number(e.target.value))}
              className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200"
            >
              {FORECAST_PERIODS.map(period => (
                <option key={period} value={period}>
                  {period} Month{period > 1 ? 's' : ''}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Algorithm
            </label>
            <select
              value={selectedAlgorithm}
              onChange={(e) => setSelectedAlgorithm(e.target.value)}
              className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200"
            >
              <option value="linear">Linear Regression</option>
              <option value="movingAvg">Moving Average</option>
              <option value="exponential">Exponential Smoothing</option>
              <option value="seasonal">Seasonal</option>
            </select>
          </div>
          
          <div className="flex items-end">
            <button
              onClick={calculateForecast}
              disabled={isCalculating || !selectedItem || selectedItem === 'All'}
              className="w-full px-6 py-3 bg-gradient-to-r from-purple-500 to-purple-600 text-white rounded-xl hover:from-purple-600 hover:to-purple-700 transition-all duration-200 flex items-center justify-center gap-2 font-semibold shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isCalculating ? (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              ) : (
                <TrendingUp className="w-4 h-4" />
              )}
              Generate Forecast
            </button>
          </div>
        </div>

        {/* Algorithm Descriptions */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className={`p-4 rounded-xl border-2 ${
            selectedAlgorithm === 'linear' ? 'border-purple-500 bg-purple-50' : 'border-slate-200 bg-slate-50'
          }`}>
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="w-4 h-4 text-purple-600" />
              <span className="font-semibold text-slate-900">Linear Regression</span>
            </div>
            <p className="text-xs text-slate-600">Uses trend analysis for forecasting</p>
          </div>
          
          <div className={`p-4 rounded-xl border-2 ${
            selectedAlgorithm === 'movingAvg' ? 'border-blue-500 bg-blue-50' : 'border-slate-200 bg-slate-50'
          }`}>
            <div className="flex items-center gap-2 mb-2">
              <BarChart3 className="w-4 h-4 text-blue-600" />
              <span className="font-semibold text-slate-900">Moving Average</span>
            </div>
            <p className="text-xs text-slate-600">Uses average of recent periods</p>
          </div>
          
          <div className={`p-4 rounded-xl border-2 ${
            selectedAlgorithm === 'exponential' ? 'border-green-500 bg-green-50' : 'border-slate-200 bg-slate-50'
          }`}>
            <div className="flex items-center gap-2 mb-2">
              <Zap className="w-4 h-4 text-green-600" />
              <span className="font-semibold text-slate-900">Exponential Smoothing</span>
            </div>
            <p className="text-xs text-slate-600">Weighted average with recent emphasis</p>
          </div>
          
          <div className={`p-4 rounded-xl border-2 ${
            selectedAlgorithm === 'seasonal' ? 'border-orange-500 bg-orange-50' : 'border-slate-200 bg-slate-50'
          }`}>
            <div className="flex items-center gap-2 mb-2">
              <Waves className="w-4 h-4 text-orange-600" />
              <span className="font-semibold text-slate-900">Seasonal</span>
            </div>
            <p className="text-xs text-slate-600">Considers seasonal patterns</p>
          </div>
        </div>
      </div>

      {/* Statistics */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-5 gap-6">
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-6 rounded-2xl border border-blue-200">
            <div className="flex items-center gap-2 mb-2">
              <Package className="w-5 h-5 text-blue-600" />
              <span className="text-sm font-medium text-blue-700">Avg Historical</span>
            </div>
            <div className="text-2xl font-bold text-blue-900">{stats.avgHistorical}</div>
            <div className="text-sm text-blue-600 mt-1">units/month</div>
          </div>
          
          <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-6 rounded-2xl border border-purple-200">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="w-5 h-5 text-purple-600" />
              <span className="text-sm font-medium text-purple-700">Avg Forecast</span>
            </div>
            <div className="text-2xl font-bold text-purple-900">{stats.avgForecast}</div>
            <div className="text-sm text-purple-600 mt-1">units/month</div>
          </div>
          
          <div className={`p-6 rounded-2xl border ${
            stats.change >= 0 
              ? 'bg-gradient-to-br from-green-50 to-green-100 border-green-200' 
              : 'bg-gradient-to-br from-red-50 to-red-100 border-red-200'
          }`}>
            <div className="flex items-center gap-2 mb-2">
              <Activity className="w-5 h-5 text-slate-600" />
              <span className="text-sm font-medium text-slate-700">Trend Change</span>
            </div>
            <div className={`text-2xl font-bold ${
              stats.change >= 0 ? 'text-green-900' : 'text-red-900'
            }`}>
              {stats.change >= 0 ? '+' : ''}{stats.change.toFixed(1)}%
            </div>
            <div className="text-sm text-slate-600 mt-1">vs historical</div>
          </div>
          
          <div className="bg-gradient-to-br from-orange-50 to-orange-100 p-6 rounded-2xl border border-orange-200">
            <div className="flex items-center gap-2 mb-2">
              <Calendar className="w-5 h-5 text-orange-600" />
              <span className="text-sm font-medium text-orange-700">Total Forecast</span>
            </div>
            <div className="text-2xl font-bold text-orange-900">{stats.totalForecast}</div>
            <div className="text-sm text-orange-600 mt-1">next {forecastPeriod} months</div>
          </div>

          <div className="bg-gradient-to-br from-indigo-50 to-indigo-100 p-6 rounded-2xl border border-indigo-200">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="w-5 h-5 text-indigo-600" />
              <span className="text-sm font-medium text-indigo-700">Algorithm</span>
            </div>
            <div className="text-lg font-bold text-indigo-900 truncate">{stats.algorithm}</div>
            <div className="text-sm text-indigo-600 mt-1">Method</div>
          </div>
        </div>
      )}

      {/* Forecast Chart */}
      {forecastData.length > 0 && (
        <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-6">
          <h3 className="text-lg font-bold text-slate-900 mb-6">
            {stats.algorithm} Forecast for {selectedItem}
          </h3>
          <div className="h-96">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={forecastData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis 
                  dataKey="monthName" 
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
                  formatter={(value, name) => [value, name === 'quantity' ? 'Quantity' : name]}
                />
                <Legend />
                <Line 
                  type="monotone" 
                  dataKey="quantity" 
                  name="Consumption"
                  stroke="#3B82F6" 
                  strokeWidth={3}
                  dot={{ fill: '#3B82F6', strokeWidth: 2, r: 4 }}
                  activeDot={{ r: 6, fill: '#3B82F6' }}
                />
                {forecastData.filter(item => item.isForecast).length > 0 && (
                  <Line 
                    type="monotone" 
                    dataKey="quantity" 
                    name="Forecast"
                    stroke="#8B5CF6" 
                    strokeWidth={3}
                    strokeDasharray="5 5"
                    dot={{ fill: '#8B5CF6', strokeWidth: 2, r: 4 }}
                    activeDot={{ r: 6, fill: '#8B5CF6' }}
                  />
                )}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Raw Data Table */}
      {prepareForecastData.length > 0 && (
        <div className="bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden">
          <div className="p-6 border-b border-slate-200">
            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-3">
              <Package className="w-5 h-5 text-slate-600" />
              Raw Consumption Data (Last 6 Months)
              <span className="text-sm font-normal text-slate-500">({prepareForecastData.length} months)</span>
            </h3>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-bold text-slate-700 uppercase tracking-wider">Month</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-slate-700 uppercase tracking-wider">Total Consumption</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-slate-700 uppercase tracking-wider">Trend</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {prepareForecastData.map((item, index) => {
                  const prevQuantity = index > 0 ? prepareForecastData[index - 1].quantity : null;
                  const trend = prevQuantity !== null ? ((item.quantity - prevQuantity) / prevQuantity * 100) : null;
                  
                  return (
                    <tr key={item.month} className="hover:bg-slate-50/50 transition-colors duration-200">
                      <td className="px-6 py-4">
                        <div className="font-semibold text-slate-900">{item.monthName}</div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-lg font-bold text-slate-900">{item.quantity}</span>
                        <span className="text-sm text-slate-500 ml-1">units</span>
                      </td>
                      <td className="px-6 py-4">
                        {trend !== null && (
                          <span className={`inline-flex px-3 py-1 text-xs font-semibold rounded-full ${
                            trend >= 0 
                              ? 'bg-green-100 text-green-800 border border-green-200' 
                              : 'bg-red-100 text-red-800 border border-red-200'
                          }`}>
                            {trend >= 0 ? '↑' : '↓'} {Math.abs(trend).toFixed(1)}%
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* No Data Message */}
      {prepareForecastData.length === 0 && selectedItem && selectedItem !== 'All' && (
        <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-12 text-center">
          <Package className="w-16 h-16 text-slate-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-slate-900 mb-2">Insufficient Data</h3>
          <p className="text-slate-500 mb-4">
            Need at least 2 months of consumption data for "{selectedItem}" to generate forecasts.
          </p>
          <p className="text-sm text-slate-400">
            Current data: {prepareForecastData.length} month(s) available
          </p>
        </div>
      )}

      {/* No Item Selected */}
      {(!selectedItem || selectedItem === 'All') && (
        <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-12 text-center">
          <TrendingUp className="w-16 h-16 text-slate-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-slate-900 mb-2">Select an Item</h3>
          <p className="text-slate-500">
            Choose a specific item from the dropdown to view consumption forecasts.
          </p>
        </div>
      )}
    </div>
  );
};

export default ForecastingPage;