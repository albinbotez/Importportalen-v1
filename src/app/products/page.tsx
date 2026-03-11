'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Product, ProductType } from '@/types/database';
import { productTypeOptions } from '@/lib/tax-rates';
import AppShell from '@/components/AppShell';

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [barId, setBarId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [name, setName] = useState('');
  const [productType, setProductType] = useState<ProductType>('brennevin');
  const [alcoholPercentage, setAlcoholPercentage] = useState('');
  const [salePrice, setSalePrice] = useState('');
  const [purchasePrice, setPurchasePrice] = useState('');
  const [country, setCountry] = useState('');

  useEffect(() => { fetchProducts(); }, []);

  async function fetchProducts() {
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { setError('Ikke innlogget'); setLoading(false); return; }

      const { data: profile } = await supabase
        .from('profiles').select('bar_id').eq('id', user.id).single();

      if (!profile?.bar_id) { setError('Kunne ikke laste profil.'); setLoading(false); return; }
      setBarId(profile.bar_id);

      const { data } = await supabase
        .from('products').select('*').eq('bar_id', profile.bar_id).order('name');

      setProducts(data || []);
    } catch {
      setError('Noe gikk galt.');
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!barId) return;

    const supabase = createClient();
    await supabase.from('products').insert({
      bar_id: barId,
      name,
      product_type: productType,
      alcohol_percentage: parseFloat(alcoholPercentage),
      sale_price: salePrice ? parseFloat(salePrice) : null,
      purchase_price: purchasePrice ? parseFloat(purchasePrice) : null,
      country: country || '',
    });

    setName(''); setAlcoholPercentage(''); setSalePrice(''); setPurchasePrice(''); setCountry('');
    fetchProducts();
  }

  async function handleDelete(id: string) {
    if (!confirm('Er du sikker på at du vil slette dette produktet?')) return;
    const supabase = createClient();
    await supabase.from('products').delete().eq('id', id);
    fetchProducts();
  }

  function getCategoryLabel(type: ProductType): string {
    const labels: Record<ProductType, string> = {
      brennevin: 'Brennevin (>22%)',
      vin_sterkol: 'Vin/Sterkøl (>4.7%)',
      svakol: 'Svak (3.7-4.7%)',
      lettol: 'Lett (0.7-2.7%)',
    };
    return labels[type];
  }

  function getCategoryColor(type: ProductType): string {
    const colors: Record<ProductType, string> = {
      brennevin: 'bg-red-50 text-red-700 border border-red-200',
      vin_sterkol: 'bg-purple-50 text-purple-700 border border-purple-200',
      svakol: 'bg-green-50 text-green-700 border border-green-200',
      lettol: 'bg-blue-50 text-blue-700 border border-blue-200',
    };
    return colors[type];
  }

  return (
    <AppShell>
      <h2 className="text-xl font-bold text-text-dark mb-6">Produktregister</h2>

      {error && (
        <div className="bg-red-50 border border-red-200 text-danger rounded-md p-4 mb-6 text-sm">{error}</div>
      )}

      {/* Inline form */}
      <form onSubmit={handleSubmit} className="mb-10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-sm text-text-secondary mb-1">Produktnavn *</label>
            <input value={name} onChange={(e) => setName(e.target.value)} required />
          </div>
          <div>
            <label className="block text-sm text-text-secondary mb-1">Land</label>
            <input value={country} onChange={(e) => setCountry(e.target.value)} />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-sm text-text-secondary mb-1">Produkttype *</label>
            <select value={productType} onChange={(e) => setProductType(e.target.value as ProductType)}>
              {productTypeOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm text-text-secondary mb-1">Alkoholprosent (vol%) *</label>
            <input type="number" step="0.1" min="0" max="100" value={alcoholPercentage} onChange={(e) => setAlcoholPercentage(e.target.value)} required />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div>
            <label className="block text-sm text-text-secondary mb-1">Innkjøpspris (kr)</label>
            <input type="number" step="0.01" min="0" value={purchasePrice} onChange={(e) => setPurchasePrice(e.target.value)} />
          </div>
          <div>
            <label className="block text-sm text-text-secondary mb-1">Salgspris (kr)</label>
            <input type="number" step="0.01" min="0" value={salePrice} onChange={(e) => setSalePrice(e.target.value)} />
          </div>
        </div>
        <button type="submit" className="bg-brand hover:bg-brand-hover text-white px-6 py-2.5 rounded-md text-sm font-medium transition-colors">
          Legg til produkt
        </button>
      </form>

      {/* Products table */}
      <h3 className="text-lg font-bold text-text-dark mb-4">Registrerte produkter</h3>
      {loading ? (
        <p className="text-text-secondary text-sm">Laster...</p>
      ) : (
        <div className="bg-white border border-border rounded-lg overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-bg-table-head text-text-secondary text-xs uppercase tracking-wider">
                <th className="text-left p-4 font-semibold">Navn</th>
                <th className="text-left p-4 font-semibold">Land</th>
                <th className="text-left p-4 font-semibold">Alkohol%</th>
                <th className="text-left p-4 font-semibold">Innkjøp</th>
                <th className="text-left p-4 font-semibold">Salg</th>
                <th className="text-left p-4 font-semibold">Kategori</th>
                <th className="text-right p-4 font-semibold"></th>
              </tr>
            </thead>
            <tbody>
              {products.length === 0 ? (
                <tr><td colSpan={7} className="p-8 text-text-muted text-center">Ingen produkter registrert ennå</td></tr>
              ) : (
                products.map((p) => (
                  <tr key={p.id} className="border-t border-border">
                    <td className="p-4 font-medium">{p.name}</td>
                    <td className="p-4">{p.country || '—'}</td>
                    <td className="p-4">{p.alcohol_percentage}%</td>
                    <td className="p-4">{p.purchase_price ? `${p.purchase_price.toFixed(2)} kr` : '—'}</td>
                    <td className="p-4">{p.sale_price ? `${p.sale_price.toFixed(2)} kr` : '—'}</td>
                    <td className="p-4">
                      <span className={`text-xs px-2 py-1 rounded-full ${getCategoryColor(p.product_type)}`}>
                        {getCategoryLabel(p.product_type)}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <button onClick={() => handleDelete(p.id)} className="text-text-muted hover:text-danger text-xs transition-colors">Slett</button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </AppShell>
  );
}
