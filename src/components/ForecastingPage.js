import React, { useState, useMemo } from 'react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer 
} from 'recharts';
import { 
  Package, TrendingUp, Calendar, Activity, Calculator, ChevronLeft, ChevronRight 
} from 'lucide-react';

const ForecastingPage = ({ items }) => {
  const [forecastData, setForecastData] = useState([]);
  const [selectedItem, setSelectedItem] = useState('');
  const [forecastPeriod, setForecastPeriod] = useState(3);
  const [isCalculating, setIsCalculating] = useState(false);
  const [exampleForecast, setExampleForecast] = useState(null);
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());

  // Month names array
  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const uniqueItems = useMemo(() => {
    return ['All', ...new Set(items.map(item => item.name))];
  }, [items]);

  // Calendar data for the current year
  const calendarData = useMemo(() => {
    return monthNames.map((month, index) => {
      const monthData = items.filter(item => {
        const date = new Date(item.date);
        return date.getFullYear() === currentYear && 
               date.getMonth() === index && 
               item.type === 'consumption';
      });

      const totalConsumption = monthData.reduce((sum, item) => sum + item.quantity, 0);
      const itemCount = monthData.length;

      return {
        month: month,
        monthIndex: index,
        year: currentYear,
        totalConsumption,
        itemCount,
        transactions: monthData,
        isCurrentMonth: index === new Date().getMonth() && currentYear === new Date().getFullYear(),
        isFutureMonth: currentYear > new Date().getFullYear() || 
                      (currentYear === new Date().getFullYear() && index > new Date().getMonth())
      };
    });
  }, [items, currentYear]);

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

  const calculateForecast = () => {
    if (prepareForecastData.length < 2) {
      alert('Need at least 2 months of data for forecasting');
      return;
    }

    setIsCalculating(true);

    const n = prepareForecastData.length;
    const x = prepareForecastData.map((_, i) => i);
    const y = prepareForecastData.map(item => item.quantity);
    
    const sumX = x.reduce((a, b) => a + b, 0);
    const sumY = y.reduce((a, b) => a + b, 0);
    const sumXY = x.reduce((a, b, i) => a + b * y[i], 0);
    const sumXX = x.reduce((a, b) => a + b * b, 0);
    
    const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
    const intercept = (sumY - slope * sumX) / n;

    const historicalData = prepareForecastData.map(item => ({
      ...item,
      type: 'Historical',
      isForecast: false
    }));

    const forecast = [];
    const lastDate = new Date(prepareForecastData[prepareForecastData.length - 1].date);
    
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
        timestamp: forecastDate.getTime()
      });
    }

    setForecastData([...historicalData, ...forecast]);
    setIsCalculating(false);
  };

  const calculateExampleForecast = () => {
    const currentMonthIndex = new Date().getMonth();
    const currentMonth = monthNames[currentMonthIndex];
    const nextMonthIndex = (currentMonthIndex + 1) % 12;
    const nextMonth = monthNames[nextMonthIndex];
    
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
      totalForecast: forecast.reduce((sum, item) => sum + item.quantity, 0)
    };
  }, [forecastData]);

  const totalYearConsumption = calendarData.reduce((sum, month) => sum + month.totalConsumption, 0);
  const averageMonthlyConsumption = totalYearConsumption / calendarData.filter(month => month.totalConsumption > 0).length;

  return (
    <div className="space-y-6">
      {/* Complete Calendar View */}
      <div className="bg-white rounded-2xl shadow-lg border border-slate-200/60 p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-3">
            <div className="p-2 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg">
              <Calendar className="w-5 h-5 text-white" />
            </div>
            Monthly Consumption Calendar - {currentYear}
          </h2>
          <div className="flex items-center gap-4">
            <button
              onClick={() => setCurrentYear(currentYear - 1)}
              className="p-2 hover:bg-slate-100 rounded-lg transition-colors duration-200"
            >
              <ChevronLeft className="w-5 h-5 text-slate-600" />
            </button>
            <span className="text-lg font-semibold text-slate-700">{currentYear}</span>
            <button
              onClick={() => setCurrentYear(currentYear + 1)}
              className="p-2 hover:bg-slate-100 rounded-lg transition-colors duration-200"
            >
              <ChevronRight className="w-5 h-5 text-slate-600" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {calendarData.map((monthData) => (
            <div
              key={monthData.month}
              className={`p-4 rounded-xl border-2 transition-all duration-200 cursor-pointer hover:shadow-md ${
                monthData.isCurrentMonth
                  ? 'border-blue-500 bg-blue-50'
                  : monthData.isFutureMonth
                  ? 'border-slate-200 bg-slate-50'
                  : monthData.totalConsumption > 0
                  ? 'border-green-200 bg-green-50 hover:border-green-300'
                  : 'border-slate-200 bg-white'
              }`}
              onClick={() => setSelectedMonth(monthData.monthIndex)}
            >
              <div className="flex justify-between items-start mb-3">
                <h3 className={`font-semibold ${
                  monthData.isCurrentMonth ? 'text-blue-800' : 'text-slate-800'
                }`}>
                  {monthData.month}
                </h3>
                {monthData.isCurrentMonth && (
                  <span className="px-2 py-1 text-xs bg-blue-500 text-white rounded-full">Current</span>
                )}
                {monthData.isFutureMonth && (
                  <span className="px-2 py-1 text-xs bg-slate-400 text-white rounded-full">Future</span>
                )}
              </div>
              
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-slate-600">Consumption:</span>
                  <span className={`font-bold ${
                    monthData.totalConsumption > 0 
                      ? 'text-green-600' 
                      : monthData.isFutureMonth
                      ? 'text-slate-400'
                      : 'text-slate-400'
                  }`}>
                    {monthData.totalConsumption > 0 ? monthData.totalConsumption : monthData.isFutureMonth ? '-' : '0'} units
                  </span>
                </div>
                
                <div className="flex justify-between items-center">
                  <span className="text-sm text-slate-600">Transactions:</span>
                  <span className="text-sm font-medium text-slate-700">
                    {monthData.itemCount}
                  </span>
                </div>
                
                {monthData.totalConsumption > 0 && (
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-slate-600">Status:</span>
                    <span className={`text-xs font-medium px-2 py-1 rounded-full ${
                      monthData.totalConsumption > averageMonthlyConsumption
                        ? 'bg-orange-100 text-orange-800 border border-orange-200'
                        : 'bg-green-100 text-green-800 border border-green-200'
                    }`}>
                      {monthData.totalConsumption > averageMonthlyConsumption ? 'High' : 'Normal'}
                    </span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Calendar Summary */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-4 rounded-xl border border-blue-200">
            <div className="flex items-center gap-2 mb-2">
              <Package className="w-4 h-4 text-blue-600" />
              <span className="text-sm font-medium text-blue-700">Total Year Consumption</span>
            </div>
            <div className="text-2xl font-bold text-blue-900">{totalYearConsumption}</div>
            <div className="text-sm text-blue-600">units in {currentYear}</div>
          </div>
          
          <div className="bg-gradient-to-br from-green-50 to-green-100 p-4 rounded-xl border border-green-200">
            <div className="flex items-center gap-2 mb-2">
              <Activity className="w-4 h-4 text-green-600" />
              <span className="text-sm font-medium text-green-700">Average Monthly</span>
            </div>
            <div className="text-2xl font-bold text-green-900">
              {Math.round(averageMonthlyConsumption || 0)}
            </div>
            <div className="text-sm text-green-600">units per month</div>
          </div>
          
          <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-4 rounded-xl border border-purple-200">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="w-4 h-4 text-purple-600" />
              <span className="text-sm font-medium text-purple-700">Active Months</span>
            </div>
            <div className="text-2xl font-bold text-purple-900">
              {calendarData.filter(month => month.totalConsumption > 0).length}
            </div>
            <div className="text-sm text-purple-600">months with data</div>
          </div>
        </div>
      </div>

      {/* Example Forecasting Section */}
      <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-2xl border border-orange-200/60 p-6">
        <h2 className="text-xl font-bold text-orange-900 mb-4 flex items-center gap-3">
          <Calculator className="w-6 h-6 text-orange-600" />
          Example: Biscuit Sales Forecast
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
      <div className="bg-white rounded-2xl shadow-lg border border-slate-200/60 p-6">
        <h2 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-3">
          <div className="p-2 bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg">
            <TrendingUp className="w-5 h-5 text-white" />
          </div>
          Advanced Demand Forecasting
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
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
              {[1, 2, 3, 6, 12].map(period => (
                <option key={period} value={period}>
                  {period} Month{period > 1 ? 's' : ''}
                </option>
              ))}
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
      </div>

      {/* Statistics */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-6 rounded-2xl border border-blue-200/50">
            <div className="flex items-center gap-2 mb-2">
              <Package className="w-5 h-5 text-blue-600" />
              <span className="text-sm font-medium text-blue-700">Avg Historical</span>
            </div>
            <div className="text-2xl font-bold text-blue-900">{stats.avgHistorical}</div>
            <div className="text-sm text-blue-600 mt-1">units/month</div>
          </div>
          
          <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-6 rounded-2xl border border-purple-200/50">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="w-5 h-5 text-purple-600" />
              <span className="text-sm font-medium text-purple-700">Avg Forecast</span>
            </div>
            <div className="text-2xl font-bold text-purple-900">{stats.avgForecast}</div>
            <div className="text-sm text-purple-600 mt-1">units/month</div>
          </div>
          
          <div className={`p-6 rounded-2xl border ${
            stats.change >= 0 
              ? 'bg-gradient-to-br from-green-50 to-green-100 border-green-200/50' 
              : 'bg-gradient-to-br from-red-50 to-red-100 border-red-200/50'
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
          
          <div className="bg-gradient-to-br from-orange-50 to-orange-100 p-6 rounded-2xl border border-orange-200/50">
            <div className="flex items-center gap-2 mb-2">
              <Calendar className="w-5 h-5 text-orange-600" />
              <span className="text-sm font-medium text-orange-700">Total Forecast</span>
            </div>
            <div className="text-2xl font-bold text-orange-900">{stats.totalForecast}</div>
            <div className="text-sm text-orange-600 mt-1">next {forecastPeriod} months</div>
          </div>
        </div>
      )}

      {/* Forecast Chart */}
      {forecastData.length > 0 && (
        <div className="bg-white rounded-2xl shadow-lg border border-slate-200/60 p-6">
          <h3 className="text-lg font-bold text-slate-900 mb-6">
            Consumption Forecast for {selectedItem}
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
        <div className="bg-white rounded-2xl shadow-lg border border-slate-200/60 overflow-hidden">
          <div className="p-6 border-b border-slate-200/60">
            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-3">
              <Package className="w-5 h-5 text-slate-600" />
              Raw Consumption Data (Last 6 Months)
              <span className="text-sm font-normal text-slate-500">({prepareForecastData.length} months)</span>
            </h3>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-200/60">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-bold text-slate-700 uppercase tracking-wider">Month</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-slate-700 uppercase tracking-wider">Total Consumption</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-slate-700 uppercase tracking-wider">Trend</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/60">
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
        <div className="bg-white rounded-2xl shadow-lg border border-slate-200/60 p-12 text-center">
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
        <div className="bg-white rounded-2xl shadow-lg border border-slate-200/60 p-12 text-center">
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