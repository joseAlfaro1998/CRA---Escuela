import React from 'react';

// INTENCIÓN: Componente de esqueleto para las tablas, previniendo CLS (Cumulative Layout Shift)
// POR QUÉ: Mejora la UX al dar feedback inmediato de carga, sin parpadeos visuales ni saltos de contenido.
export const TableSkeleton = ({ rows = 5 }) => {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden animate-pulse">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-100 border-b border-gray-200">
              <th className="px-6 py-4"><div className="h-4 bg-gray-300 rounded w-24"></div></th>
              <th className="px-6 py-4"><div className="h-4 bg-gray-300 rounded w-32"></div></th>
              <th className="px-6 py-4"><div className="h-4 bg-gray-300 rounded w-20"></div></th>
              <th className="px-6 py-4"><div className="h-4 bg-gray-300 rounded w-16"></div></th>
              <th className="px-6 py-4"><div className="h-4 bg-gray-300 rounded w-28"></div></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {Array.from({ length: rows }).map((_, i) => (
              <tr key={i}>
                <td className="px-6 py-4"><div className="h-4 bg-gray-200 rounded w-3/4"></div></td>
                <td className="px-6 py-4"><div className="h-4 bg-gray-200 rounded w-1/2"></div></td>
                <td className="px-6 py-4"><div className="h-4 bg-gray-200 rounded w-5/6"></div></td>
                <td className="px-6 py-4"><div className="h-6 bg-gray-200 rounded-full w-20"></div></td>
                <td className="px-6 py-4 text-center"><div className="h-10 bg-gray-200 rounded w-32 mx-auto"></div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
