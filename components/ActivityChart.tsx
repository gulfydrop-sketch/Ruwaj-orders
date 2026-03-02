import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell
} from 'recharts';
import { ChartDataPoint } from '../types';

interface ActivityChartProps {
  data: ChartDataPoint[];
}

const ActivityChart: React.FC<ActivityChartProps> = ({ data }) => {
  return (
    <div className="bg-white p-6 rounded-[20px] shadow-sm border border-gray-100 mt-8">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-bold text-[#051650]">Weekly Order Activity (Total)</h3>
        <div className="flex items-center gap-2">
             <div className="w-3 h-3 rounded-full bg-[#051650]"></div>
             <span className="text-sm text-gray-500">Total Orders</span>
        </div>
      </div>

      <div className="w-full h-[350px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            margin={{
              top: 10,
              right: 10,
              left: -20,
              bottom: 0,
            }}
          >
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
            <XAxis 
                dataKey="day" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: '#64748b', fontSize: 12 }} 
                dy={10}
            />
            <YAxis 
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: '#64748b', fontSize: 12 }} 
            />
            <Tooltip
              cursor={{ fill: '#f8fafc' }}
              contentStyle={{
                backgroundColor: '#ffffff',
                border: 'none',
                boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                borderRadius: '12px',
                padding: '12px',
              }}
              labelStyle={{ color: '#64748b', marginBottom: '4px' }}
            />
            <Bar dataKey="totalOrders" radius={[6, 6, 0, 0]} barSize={40}>
                {data.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill="#051650" />
                ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default ActivityChart;