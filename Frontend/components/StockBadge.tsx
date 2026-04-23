
import React from 'react';

interface StockBadgeProps {
  quantity: number;
}

export const StockBadge: React.FC<StockBadgeProps> = ({ quantity }) => {
  let text = 'In Stock';
  let bgColor = 'bg-green-100';
  let textColor = 'text-green-800';

  if (quantity <= 0) {
    text = 'Out of Stock';
    bgColor = 'bg-red-100';
    textColor = 'text-red-800';
  } else if (quantity < 10) {
    text = 'Low Stock';
    bgColor = 'bg-yellow-100';
    textColor = 'text-yellow-800';
  }

  return (
    <span className={`px-2 py-1 text-xs font-medium rounded-full ${bgColor} ${textColor}`}>
      {text}
    </span>
  );
};
