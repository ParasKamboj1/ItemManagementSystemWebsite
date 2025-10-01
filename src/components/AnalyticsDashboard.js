import React from 'react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, 
  BarChart, Bar, PieChart, Pie, Cell, AreaChart, Area 
} from 'recharts';
import { BarChart3, TrendingUp, Calendar, User, Package } from 'lucide-react';

const AnalyticsDashboard = ({
  activePage,
  activeChart,
  setActiveChart,
  selectedMonth,
  onMonthClick,
  chartData,
  monthlyData,
  brandData,
  buyerData,
  pieColors,
  getChartData
}) => {
  const chartConfigs = [
    { id: 'trend', label: 'Daily Trends', icon: TrendingUp },
    { id: 'month', label: 'Monthly View', icon: Calendar },
    { id: 'brand', label: 'Brands', icon: BarChart3 },
    { id: 'people', label: 'People', icon: User },
    { id: 'distribution', label: 'Distribution', icon: Package }
  ];

  const renderChart = () => {
    switch (activeChart) {
      case 'trend':
        return (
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
        );

      case 'month':
        return (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2 mb-4">
              <button
                onClick={() => {
                  onMonthClick(null);
                }}
                className={`px-3 py-1 rounded-lg text-sm font-medium transition-all duration-200 ${
                  selectedMonth === null 
                    ? 'bg-blue-500 text-white shadow-lg' 
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                All Months
              </button>
              {monthlyData.map(month => (
                <button
                  key={month.month}
                  onClick={() => onMonthClick(month.month)}
                  className={`px-3 py-1 rounded-lg text-sm font-medium transition-all duration-200 ${
                    selectedMonth === month.month 
                      ? 'bg-blue-500 text-white shadow-lg' 
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  {month.monthName}
                </button>
              ))}
            </div>

            <div className="text-center">
              <h4 className="text-lg font-semibold text-slate-700">
                {selectedMonth 
                  ? `Daily Data for ${monthlyData.find(m => m.month === selectedMonth)?.monthName}`
                  : 'Monthly Overview'
                }
              </h4>
            </div>

            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                {selectedMonth ? (
                  <LineChart data={getChartData()}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis 
                      dataKey="date" 
                      stroke="#64748b"
                      fontSize={12}
                      tickFormatter={(value) => new Date(value).getDate()}
                    />
                    <YAxis stroke="#64748b" fontSize={12} />
                    <Tooltip 
                      contentStyle={{
                        backgroundColor: 'white',
                        border: '1px solid #e2e8f0',
                        borderRadius: '12px',
                        boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
                      }}
                      labelFormatter={(value) => `Date: ${new Date(value).toLocaleDateString()}`}
                    />
                    <Legend />
                    <Line 
                      type="monotone" 
                      dataKey="quantity" 
                      stroke="#3B82F6" 
                      strokeWidth={3}
                      dot={{ fill: '#3B82F6', strokeWidth: 2, r: 4 }}
                      activeDot={{ r: 6, fill: '#3B82F6' }}
                      name="Daily Quantity"
                    />
                    {activePage === 'buyer' && (
                      <Line 
                        type="monotone" 
                        dataKey="cost" 
                        stroke="#10B981" 
                        strokeWidth={3}
                        dot={{ fill: '#10B981', strokeWidth: 2, r: 4 }}
                        activeDot={{ r: 6, fill: '#10B981' }}
                        name="Daily Cost (₹)"
                      />
                    )}
                  </LineChart>
                ) : (
                  <BarChart data={getChartData()}>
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
                      formatter={(value) => [value, activePage === 'buyer' ? 'Quantity' : 'Units']}
                    />
                    <Legend />
                    <Bar 
                      dataKey="quantity" 
                      name="Total Quantity" 
                      fill="#3B82F6" 
                      radius={[4, 4, 0, 0]}
                    />
                    {activePage === 'buyer' && (
                      <Bar 
                        dataKey="cost" 
                        name="Total Cost (₹)" 
                        fill="#10B981" 
                        radius={[4, 4, 0, 0]}
                      />
                    )}
                  </BarChart>
                )}
              </ResponsiveContainer>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
              <div className="bg-blue-50 p-3 rounded-lg border border-blue-200">
                <div className="text-sm text-blue-600 font-medium">Total Records</div>
                <div className="text-lg font-bold text-blue-800">
                  {getChartData().reduce((sum, item) => sum + item.items, 0)}
                </div>
              </div>
              <div className="bg-green-50 p-3 rounded-lg border border-green-200">
                <div className="text-sm text-green-600 font-medium">Total Quantity</div>
                <div className="text-lg font-bold text-green-800">
                  {getChartData().reduce((sum, item) => sum + item.quantity, 0)}
                </div>
              </div>
              {activePage === 'buyer' && (
                <div className="bg-purple-50 p-3 rounded-lg border border-purple-200">
                  <div className="text-sm text-purple-600 font-medium">Total Cost</div>
                  <div className="text-lg font-bold text-purple-800">
                    ₹{getChartData().reduce((sum, item) => sum + item.cost, 0).toFixed(2)}
                  </div>
                </div>
              )}
              <div className="bg-orange-50 p-3 rounded-lg border border-orange-200">
                <div className="text-sm text-orange-600 font-medium">
                  {selectedMonth ? 'Days' : 'Months'}
                </div>
                <div className="text-lg font-bold text-orange-800">
                  {getChartData().length}
                </div>
              </div>
            </div>
          </div>
        );

      case 'brand':
        return (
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
        );

      case 'people':
        return (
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
        );

      case 'distribution':
        return (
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
        );

      default:
        return null;
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg border border-slate-200/60 p-6">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6">
        <h3 className="text-xl font-bold text-slate-900 flex items-center gap-3">
          <BarChart3 className="w-5 h-5 text-slate-600" />
          Analytics Dashboard
        </h3>
        
        <div className="flex gap-2 flex-wrap">
          {chartConfigs.map(chart => (
            <button
              key={chart.id}
              onClick={() => {
                setActiveChart(chart.id);
                if (chart.id !== 'month') {
                  onMonthClick(null);
                }
              }}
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
        {renderChart()}
      </div>
    </div>
  );
};

export default AnalyticsDashboard;