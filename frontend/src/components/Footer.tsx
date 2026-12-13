import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-8 text-sm text-slate-500 sm:flex-row sm:px-6">
        <div className="flex items-center gap-2 font-semibold text-slate-800">
          <ShoppingBag className="h-5 w-5 text-indigo-600" />
          <span>AxleroMart — Multi-Vendor E-Commerce Platform</span>
        </div>
        <div className="flex items-center gap-6">
          <Link to="/products" className="hover:text-indigo-600">Browse Products</Link>
          <Link to="/register" className="hover:text-indigo-600">Become a Vendor</Link>
          <a href="/api-docs" target="_blank" rel="noreferrer" className="hover:text-indigo-600">
            Swagger API Docs
          </a>
        </div>
      </div>
    </footer>
  );
};
