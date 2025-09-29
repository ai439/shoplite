import React, { useEffect, useState } from 'react';
import { getProducts } from '../api';

export default function ProductList() {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    getProducts().then(setProducts);
  }, []);

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {products.map(p => (
        <div key={p.id} className="border p-2 rounded shadow">
          <img src={JSON.parse(p.images || '[]')[0] || 'https://via.placeholder.com/150'} alt={p.name} className="w-full h-32 object-cover mb-2" />
          <h2 className="font-semibold">{p.name}</h2>
          <p>{(p.priceCents/100).toFixed(2)} $</p>
        </div>
      ))}
    </div>
  );
}
