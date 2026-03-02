import React from 'react';
import { StatConfig, StatKey } from '../types';

interface StatCardProps {
  config: StatConfig;
  value: number;
  isActive: boolean;
  onClick: () => void;
}

const StatCard: React.FC<StatCardProps> = ({ config, value, isActive, onClick }) => {

  return (
    <div 
      onClick={onClick}
      className={`
        relative p-4 md:p-6 rounded-[20px] transition-all duration-300 cursor-pointer hover:-translate-y-1
        ${config.colorBg}
        ${isActive ? 'shadow-sm opacity-100 ring-2 ring-opacity-50 ring-offset-1' : 'opacity-40 grayscale-[0.5] shadow-none hover:opacity-70'}
      `}
      style={{
        boxShadow: isActive ? '0 4px 6px -1px rgba(0, 0, 0, 0.05)' : 'none'
      }}
    >
      {/* Active Indicator Dot */}
      {isActive && (
        <div className={`absolute top-3 right-3 w-2 h-2 rounded-full ${config.colorText.replace('text-', 'bg-')}`}></div>
      )}

      <div className="flex flex-col md:flex-row md:items-center justify-between mb-2 md:mb-4 gap-2">
        <h3 className={`text-[10px] md:text-sm font-bold uppercase tracking-wide opacity-80 ${config.colorText} break-words`}>
          {config.label}
        </h3>
        <div className={`hidden md:block self-start md:self-center p-1.5 md:p-2 rounded-full bg-white bg-opacity-60 ${config.colorText}`}>
          {config.icon}
        </div>
      </div>
      
      <div className="relative">
          <div className={`text-2xl md:text-4xl font-bold ${config.colorText} break-all`}>
            {value.toLocaleString()}
          </div>
      </div>
    </div>
  );
};

export default StatCard;