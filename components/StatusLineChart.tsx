import React from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';
import { ChartDataPoint, StatConfig, StatKey } from '../types';
import { CHART_COLORS } from '../constants';

interface StatusLineChartProps {
  data: ChartDataPoint[];
  configs: StatConfig[];
  activeKeys: StatKey[];
}

const StatusLineChart: React.FC<StatusLineChartProps> = ({ data, configs, activeKeys }) => {
  // Filter configs based on active keys for the chart lines
  const activeConfigs = configs.filter(config => activeKeys.includes(config.key));

  return (
    <div className="bg-white p-4 md:p-6 rounded-[20px] shadow-sm border border-gray-100 mb-6 md:mb-8">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-base md:text-lg font-bold text-[#051650]">Overall Order Trends</h3>
      </div>
      <p className="text-[10px] md:text-xs text-gray-400 mb-4 md:mb-6">
        Click on cards below to toggle graph lines.
      </p>

      {/* Chart Container */}
      <div className="w-full h-[250px] md:h-[300px]">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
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
                hide={true}
            />
            <YAxis 
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: '#64748b', fontSize: 10 }} 
                width={30}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#ffffff',
                border: 'none',
                boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                borderRadius: '12px',
                padding: '8px',
              }}
              itemStyle={{ fontSize: '12px', padding: 0 }}
              labelStyle={{ color: '#64748b', marginBottom: '4px', fontWeight: 'bold', fontSize: '12px' }}
            />
            
            {activeConfigs.map((config) => (
                  <Line
                    key={config.key}
                    type="monotone"
                    dataKey={config.key}
                    name={config.label}
                    stroke={CHART_COLORS[config.key]}
                    strokeWidth={2.5}
                    dot={{ r: 2, strokeWidth: 0, fill: CHART_COLORS[config.key] }}
                    activeDot={{ r: 5, strokeWidth: 0 }}
                    animationDuration={1000}
                  />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* External Legend - Rendered as standard HTML flow to prevent overlap */}
      <div className="flex flex-wrap justify-center gap-x-3 gap-y-2 mt-4 pt-4 border-t border-gray-50">
        {activeConfigs.map((config) => (
          <div key={config.key} className="flex items-center">
            <div 
              className="w-2.5 h-2.5 rounded-full mr-1.5 shrink-0" 
              style={{ backgroundColor: CHART_COLORS[config.key] }}
            />
            <span className="text-[10px] sm:text-xs font-medium text-gray-600 leading-tight">
              {config.label}
            </span>
          </div>
        ))}
        
        {activeConfigs.length === 0 && (
          <span className="text-xs text-gray-400 italic">Select metrics below to see trends</span>
        )}
      </div>
    </div>
  );
};

export default StatusLineChart;