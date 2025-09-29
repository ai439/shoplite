import React from 'react';
import { useState, useEffect } from 'react';
import ProductList from './pages/ProductList';

export default function App() {
  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Shoplite</h1>
      <ProductList />
    </div>
  );
}
