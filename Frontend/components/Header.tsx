
import React from 'react';

export const Header: React.FC = () => {
  return (
    <header className="bg-white shadow-md sticky top-0 z-40">
      <div className="container mx-auto px-4 py-4">
        <h1 className="text-2xl md:text-3xl font-bold text-gray-800 tracking-wider">
          Notesbog <span className="text-blue-600">Wholesale</span>
        </h1>
      </div>
    </header>
  );
};
