"use client";

import React, { useState, useMemo } from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const COLORS = {
  Libros: '#3b82f6', // blue-500
  Equipos: '#f59e0b', // amber-500
  Insumos: '#f97316', // orange-500
};

export function InventoryDonutChart({ data }) {
  
  const [activeItems, setActiveItems] = useState({
    Libros: true,
    Equipos: true,
    Insumos: true
  });

  const handleLegendClick = (dataKey) => {
    setActiveItems(prev => ({
      ...prev,
      [dataKey]: !prev[dataKey]
    }));
  };

  const chartData = useMemo(() => {
    const rawData = [
      { name: 'Libros', value: data.libros || 0, color: COLORS.Libros },
      { name: 'Equipos', value: data.equipos || 0, color: COLORS.Equipos },
      { name: 'Insumos', value: data.insumos || 0, color: COLORS.Insumos }
    ];

    return rawData.filter(item => activeItems[item.name]);
  }, [data, activeItems]);

  const totalActivos = chartData.reduce((acc, curr) => acc + curr.value, 0);

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      const percentage = totalActivos > 0 ? ((data.value / totalActivos) * 100).toFixed(1) : 0;
      return (
        <div className="bg-white p-3 rounded-lg shadow-lg border border-gray-100">
          <p className="font-bold text-gray-800" style={{ color: data.color }}>{data.name}</p>
          <p className="text-gray-600 font-medium">Total: {data.value}</p>
          <p className="text-gray-400 text-xs mt-1">{percentage}% del gráfico actual</p>
        </div>
      );
    }
    return null;
  };

  const renderLegend = (props) => {
    const { payload } = props;
    
    return (
      <ul className="flex justify-center gap-4 mt-4 flex-wrap">
        {[
          { name: 'Libros', color: COLORS.Libros, originalValue: data.libros },
          { name: 'Equipos', color: COLORS.Equipos, originalValue: data.equipos },
          { name: 'Insumos', color: COLORS.Insumos, originalValue: data.insumos }
        ].map((entry, index) => {
          const isActive = activeItems[entry.name];
          return (
            <li 
              key={`item-${index}`}
              className={`flex items-center gap-2 cursor-pointer transition-all ${isActive ? 'opacity-100' : 'opacity-40 grayscale'}`}
              onClick={() => handleLegendClick(entry.name)}
            >
              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: entry.color }}></div>
              <span className="font-bold text-sm text-gray-700">{entry.name} ({entry.originalValue})</span>
            </li>
          );
        })}
      </ul>
    );
  };

  if (totalActivos === 0 && Object.values(activeItems).some(Boolean)) {
      // Si todos los valores son 0 pero están activos
      return (
          <div className="w-full h-[300px] flex items-center justify-center text-gray-400 italic">
              Sin datos de inventario
          </div>
      )
  }

  return (
    <div className="w-full h-[350px] flex flex-col items-center outline-none">
      <style jsx global>{`
        .recharts-surface:focus {
          outline: none;
        }
        .recharts-pie-sector:focus {
          outline: none;
        }
      `}</style>
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={chartData}
            cx="50%"
            cy="45%"
            innerRadius={80}
            outerRadius={110}
            paddingAngle={2}
            dataKey="value"
            animationDuration={800}
            animationBegin={0}
            stroke="none"
            activeShape={{ stroke: 'none', outline: 'none' }}
            style={{ outline: 'none' }}
          >
            {chartData.map((entry, index) => (
              <Cell 
                key={`cell-${index}`} 
                fill={entry.color} 
                stroke="none"
                style={{ outline: 'none' }}
              />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
          <Legend content={renderLegend} verticalAlign="bottom" />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
