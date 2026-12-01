import React, { useState } from 'react';
import { Search, Plus, X, UploadCloud } from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import type { Product, ProductCategory } from '../data/types';

const CATEGORIES: Array<'All' | ProductCategory> = [
  'All',
  'Purifiers',
  'Dispensers',
  'Pumps',
  'Filters',
  'Spares',
];

export const CatalogPage: React.FC = () => {
  const { products, saveProduct, seedCatalogToFirestore } = useAdmin();
  const [category, setCategory] = useState<'All' | ProductCategory>('All');
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState<Product | null>(null);

  const filtered = products.filter((p) => {
    if (category !== 'All' && p.category !== category) return false;
    if (query.trim()) {
      const q = query.toLowerCase();
      return (
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.subCategory.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleNew = () => {
    setEditing({
      id: `clf-custom-${Date.now()}`,
      sku: `CLF-NEW-${Math.floor(100 + Math.random() * 899)}`,
      name: '',
      category: 'Purifiers',
      subCategory: 'Wall-Mounted RO',
      mrp: 15999,
      retailPrice: 11999,
      wholesalePrice: 8400,
      moq: 5,
      stock: 50,
      rating: 4.8,
      reviewCount: 1,
      imageFile: 'purifier-wall-white.jpg',
      imageUrl: '/products/purifier-wall-white.jpg',
      shortDescription: '',
      description: '',
      specs: { Warranty: '1 Year' },
      warranty: '1 Year Comprehensive',
    });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">
            Product Catalog ({products.length} SKUs)
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Retail MRP & Dealer Wholesale pricing synced live to the Android app.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={seedCatalogToFirestore}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <UploadCloud className="w-4 h-4 text-brand-500" /> Sync to Firestore
          </button>
          <button
            onClick={handleNew}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold shadow-md shadow-brand-600/20"
          >
            <Plus className="w-4 h-4" /> Add Product
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by product name, SKU or subcategory..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm outline-none focus:ring-2 focus:ring-brand-500"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={`px-3 py-2 rounded-xl text-xs font-semibold transition ${
                category === c
                  ? 'bg-brand-600 text-white'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filtered.map((p) => (
          <div
            key={p.id}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm flex flex-col"
          >
            <div className="aspect-square bg-slate-100 dark:bg-slate-800 relative overflow-hidden">
              <img
                src={p.imageUrl || `/products/${p.imageFile}`}
                alt={p.name}
                className="w-full h-full object-cover"
              />
              <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-md text-[10px] font-bold bg-white/90 dark:bg-slate-900/90 text-slate-800 dark:text-slate-100">
                {p.category}
              </span>
              <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-md text-[10px] font-mono font-bold bg-slate-900/75 text-white">
                Stock: {p.stock}
              </span>
            </div>
            <div className="p-4 flex-1 flex flex-col justify-between gap-3">
              <div>
                <div className="text-[11px] font-mono text-slate-400">{p.sku}</div>
                <h3 className="font-bold text-sm leading-snug line-clamp-2 mt-0.5">
                  {p.name}
                </h3>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500">Customer Price</span>
                  <span className="font-bold text-slate-900 dark:text-white">
                    ₹{p.retailPrice.toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-purple-600 dark:text-purple-400 font-medium">
                    Dealer Wholesale (MOQ {p.moq})
                  </span>
                  <span className="font-bold text-purple-700 dark:text-purple-300">
                    ₹{p.wholesalePrice.toLocaleString('en-IN')}
                  </span>
                </div>
                <button
                  onClick={() => setEditing(p)}
                  className="w-full py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                >
                  Edit Pricing & Stock
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-lg">Edit Product</h3>
              <button
                onClick={() => setEditing(null)}
                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-3 text-sm">
              <div>
                <label className="text-xs font-semibold text-slate-500">Name</label>
                <input
                  value={editing.name}
                  onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                  className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-500">
                    Retail (₹)
                  </label>
                  <input
                    type="number"
                    value={editing.retailPrice}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        retailPrice: Number(e.target.value),
                      })
                    }
                    className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-500">
                    Wholesale (₹)
                  </label>
                  <input
                    type="number"
                    value={editing.wholesalePrice}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        wholesalePrice: Number(e.target.value),
                      })
                    }
                    className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-500">
                    Stock
                  </label>
                  <input
                    type="number"
                    value={editing.stock}
                    onChange={(e) =>
                      setEditing({ ...editing, stock: Number(e.target.value) })
                    }
                    className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-500">
                  Short Description
                </label>
                <textarea
                  rows={2}
                  value={editing.shortDescription}
                  onChange={(e) =>
                    setEditing({ ...editing, shortDescription: e.target.value })
                  }
                  className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setEditing(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={async () => {
                  if (!editing.name.trim()) return;
                  await saveProduct(editing);
                  setEditing(null);
                }}
                className="px-5 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
