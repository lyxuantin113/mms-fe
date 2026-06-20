import React from 'react';
import useDashboard from '../hooks/useDashboard';
import { DollarSign, BarChart3, Activity, Clock, Award } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, PieChart, Pie, Cell } from 'recharts';
import Spinner from '../components/ui/Spinner';
import Alert from '../components/ui/Alert';
import Card from '../components/ui/Card';
import PageHeader from '../components/ui/PageHeader';
import Button from '../components/ui/Button';

const COLORS = ['#8b5cf6', '#6366f1', '#3b82f6', '#10b981', '#f59e0b'];

export const Dashboard: React.FC = () => {
  const { data, loading, error, refresh } = useDashboard();

  if (loading) {
    return <Spinner label="Loading metrics..." fullPage={false} />;
  }

  if (error || !data) {
    return (
      <div className="flex-1 p-6 bg-dark-950">
        <Alert
          type="error"
          variant="block"
          message={error || 'Something went wrong.'}
          action={
            <Button variant="danger" size="sm" onClick={refresh}>
              Retry Loading
            </Button>
          }
        />
      </div>
    );
  }

  const { totalRevenue, topProducts, materialConsumption, workOrderEfficiency } = data;

  return (
    <div className="flex-1 p-6 bg-dark-950 space-y-6 overflow-y-auto max-h-[calc(100vh-64px)]">
      
      {/* Page Header */}
      <PageHeader
        title="System Dashboard"
        subtitle="Real-time production, inventory transactions and sales insights"
        actions={
          <Button variant="secondary" size="md" onClick={refresh}>
            Refresh Data
          </Button>
        }
      />

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        
        {/* Total Revenue */}
        <Card
          glowColor="brand"
          title="TOTAL REVENUE"
          value={`$${totalRevenue.toLocaleString()}`}
          icon={<DollarSign className="w-6 h-6" />}
          iconBgColor="bg-brand-900/30 border-brand-500/20 text-brand-500"
        />

        {/* Work Order Count */}
        <Card
          glowColor="indigo"
          title="TOTAL WORK ORDERS"
          value={workOrderEfficiency.totalOrders}
          icon={<Activity className="w-6 h-6" />}
          iconBgColor="bg-indigo-900/30 border-indigo-500/20 text-indigo-500"
        />

        {/* Production Efficiency */}
        <Card
          glowColor="emerald"
          title="COMPLETION RATE"
          value={`${workOrderEfficiency.efficiencyRate}%`}
          icon={<Award className="w-6 h-6" />}
          iconBgColor="bg-emerald-900/30 border-emerald-500/20 text-emerald-500"
        />

        {/* Avg Duration */}
        <Card
          glowColor="amber"
          title="AVG LEAD TIME"
          value={workOrderEfficiency.avgDurationMinutes > 0 ? `${workOrderEfficiency.avgDurationMinutes} mins` : 'N/A'}
          icon={<Clock className="w-6 h-6" />}
          iconBgColor="bg-amber-900/30 border-amber-500/20 text-amber-500"
        />

      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Top 5 Fast Moving SKUs */}
        <Card>
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-semibold text-white flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-brand-500" />
              Top 5 Fast-Moving SKUs
            </h3>
            <span className="text-xs text-dark-500">By Shipped Qty</span>
          </div>
          <div className="h-80 w-full">
            {topProducts.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={topProducts} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <XAxis dataKey="sku" stroke="#4b5563" fontSize={11} tickLine={false} />
                  <YAxis stroke="#4b5563" fontSize={11} tickLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#111827', borderColor: '#374151', borderRadius: '12px' }}
                    labelStyle={{ color: '#f3f4f6', fontWeight: 'bold' }}
                    itemStyle={{ color: '#8b5cf6' }}
                  />
                  <Bar dataKey="totalQuantity" fill="#8b5cf6" radius={[6, 6, 0, 0]} name="Qty Shipped" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-dark-500">
                No sales order shipments processed yet.
              </div>
            )}
          </div>
        </Card>

        {/* Material Consumption Chart */}
        <Card>
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-semibold text-white flex items-center gap-2">
              <Activity className="w-5 h-5 text-indigo-500" />
              Raw Material Consumption
            </h3>
            <span className="text-xs text-dark-500">By Production Units</span>
          </div>
          <div className="h-80 w-full flex flex-col md:flex-row items-center justify-center">
            {materialConsumption.length > 0 ? (
              <>
                <div className="h-64 w-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={materialConsumption}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="totalQuantity"
                      >
                        {materialConsumption.map((_, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#111827', borderColor: '#374151', borderRadius: '12px' }}
                        itemStyle={{ color: '#fff' }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex flex-col gap-2 mt-4 md:mt-0 md:pl-6 text-xs w-full md:w-auto">
                  {materialConsumption.map((item, index) => (
                    <div key={item.productId} className="flex items-center justify-between gap-4">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }}></div>
                        <span className="text-dark-300 font-medium">{item.productName} ({item.sku})</span>
                      </div>
                      <span className="font-bold text-white">{item.totalQuantity} units</span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-dark-500">
                No materials consumed in production yet.
              </div>
            )}
          </div>
        </Card>

      </div>

    </div>
  );
};

export default Dashboard;
