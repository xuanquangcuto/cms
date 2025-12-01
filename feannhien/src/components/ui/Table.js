'use client';

export default function Table({ children, className = '' }) {
  return (
    <div className="overflow-x-auto">
      <table className={`w-full ${className}`}>{children}</table>
    </div>
  );
}

export function TableHead({ children }) {
  return (
    <thead className="bg-gray-50 border-b border-gray-200">
      {children}
    </thead>
  );
}

export function TableBody({ children }) {
  return <tbody className="divide-y divide-gray-200">{children}</tbody>;
}

export function TableRow({ children, className = '', onClick }) {
  return (
    <tr
      className={`hover:bg-gray-50 transition-colors ${onClick ? 'cursor-pointer' : ''} ${className}`}
      onClick={onClick}
    >
      {children}
    </tr>
  );
}

export function TableCell({ children, className = '', isHeader = false }) {
  const Tag = isHeader ? 'th' : 'td';
  return (
    <Tag
      className={`px-6 py-4 text-sm ${
        isHeader
          ? 'font-semibold text-gray-700 text-left'
          : 'text-gray-600'
      } ${className}`}
    >
      {children}
    </Tag>
  );
}
