import React from 'react';

interface StatCardProps {
  title: string;
  value: number | string;
  icon: React.ReactNode;
}

const StatCard: React.FC<StatCardProps> = ({ title, value, icon }) => {
  return (
    <div className="bg-oxford-blue/60 border border-steel-blue/20 p-4 rounded-2xl shadow-lg flex flex-col justify-between min-h-[100px] active:bg-oxford-blue transition-colors">
      <div className="flex justify-between items-start">
        <span className="text-xl">{icon}</span>
        <p className="text-[10px] text-silver-lake font-bold uppercase tracking-wider">{title}</p>
      </div>
      <p className="text-2xl font-black text-platinum">{value}</p>
    </div>
  );
};

export default StatCard;