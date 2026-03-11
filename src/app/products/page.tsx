'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Product, ProductType } from '@/types/database';
import { productTypeLabels, productTypeOptions } from '@/lib/tax-rates';
import { Plus, Pencil, Trash2 } from 'lucide-react';

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [barId, setBarId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [name, setName] = useState('');
  const [productType, setProductType] = useState<ProductType>('brennevin');
  const [alcoholPercentage, setAlcoholPercentage] = useState('');

  useEffect(() => {
    fetchProducts();
  }, []);

  async function fetchProducts() {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data: profile } = await supabase
      .from('profiles')
      .select('bar_id')
      .eq('id', user.id)
      .single();

    if (!profile?.bar_id) return;
    setBarId(profile.bar_id);

    const { data } = await supabase
      .from('products')
      .select('*')
      .eq('bar_id', profile.bar_id)
      .order('name');

    setProducts(data || []);
    setLoading(false);
  }

  function openForm(product?: Product) {
    if (product) {
      setEditingProduct(product);
      setName(product.name);
      setProductType(product.product_type);
      setAlcoholPercentage(product.alcohol_percentage.toString());
    } else {
      setEditingProduct(null);
      setName('');
      setProductType('brennevin');
      setAlcoholPercentage('');
    }
    setShowForm(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!barId) return;

    const supabase = createClient();
    const productData = {
      bar_id: barId,
      name,
      product_type: productType,
      alcohol_percentage: parseFloat(alcoholPercentage),
    };

    if (editingProduct) {
      await supabase.from('products').update(productData).eq('id', editingProduct.id);
    } else {
      await supabase.from('products').insert(productData);
    }

    setShowForm(false);
    fetchProducts();
  }

  async function handleDelete(id: string) {
    if (!confirm('Er du sikker på at du vil slette dette produktet?')) return;
    const supabase = createClient();
    await supabase.from('products').delete().eq('id', id);
    fetchProducts();
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold">Produktregister</h1>
        <button
          onClick={() => openForm()}
          className="bg-accent hover:bg-accent-hover text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Nytt produkt
        </button>
      </div>

      {/* Form modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-bg-card border border-border rounded-xl p-6 w-full max-w-md">
            <h2 className="text-lg font-semibold mb-4">
              {editingProduct ? 'Rediger produkt' : 'Nytt produkt'}
            </h2>
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-sm text-text-secondary mb-1">Navn</label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  placeholder="F.eks. Dahls Pils"
                />
              </div>
              <div>
                <label className="block text-sm text-text-secondary mb-1">Produkttype</label>
                <select
                  value={productType}
                  onChange={(e) => setProductType(e.target.value as ProductType)}
                >
                  {productTypeOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm text-text-secondary mb-1">Alkoholprosent (%)</label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="100"
                  value={alcoholPercentage}
                  onChange={(e) => setAlcoholPercentage(e.target.value)}
                  required
                  placeholder="F.eks. 4.7"
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  className="flex-1 bg-accent hover:bg-accent-hover text-white py-2.5 rounded-lg text-sm font-medium transition-colors"
                >
                  {editingProduct ? 'Lagre endringer' : 'Legg til'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="flex-1 bg-bg-hover text-text-primary py-2.5 rounded-lg text-sm font-medium transition-colors"
                >
                  Avbryt
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Product list */}
      {loading ? (
        <p className="text-text-secondary">Laster...</p>
      ) : products.length === 0 ? (
        <div className="bg-bg-card border border-border rounded-xl p-8 text-center">
          <p className="text-text-secondary">Ingen produkter registrert ennå.</p>
          <button
            onClick={() => openForm()}
            className="text-accent hover:text-accent-hover text-sm mt-2 transition-colors"
          >
            Legg til ditt første produkt
          </button>
        </div>
      ) : (
        <div className="bg-bg-card border border-border rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-text-secondary">
                <th className="text-left p-4">Navn</th>
                <th className="text-left p-4">Produkttype</th>
                <th className="text-right p-4">Alkohol %</th>
                <th className="text-right p-4">Handlinger</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product.id} className="border-b border-border last:border-0 hover:bg-bg-hover">
                  <td className="p-4">{product.name}</td>
                  <td className="p-4 text-text-secondary">
                    {productTypeLabels[product.product_type]}
                  </td>
                  <td className="p-4 text-right">{product.alcohol_percentage}%</td>
                  <td className="p-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => openForm(product)}
                        className="p-1.5 hover:bg-bg-hover rounded text-text-secondary hover:text-text-primary transition-colors"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(product.id)}
                        className="p-1.5 hover:bg-bg-hover rounded text-text-secondary hover:text-danger transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
