'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Product, Sale } from '@/types/database';
import { calculateTax } from '@/lib/tax-rates';
import { getToday } from '@/lib/date-utils';
import AppShell from '@/components/AppShell';

export default function SalesPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [barId, setBarId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [selectedProduct, setSelectedProduct] = useState('');
  const [selectedDate, setSelectedDate] = useState(getToday());
  const [liters, setLiters] = useState('');

  useEffect(() => { fetchData(); }, []);
  useEffect(() => { if (barId) fetchSales(); }, [barId]);

  async function fetchData() {
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { setError('Ikke innlogget'); setLoading(false); return; }

      const { data: profile } = await supabase
        .from('profiles').select('bar_id').eq('id', user.id).single();

      if (!profile?.bar_id) { setError('Kunne ikke laste profil.'); setLoading(false); return; }
      setBarId(profile.bar_id);

      const { data: prods } = await supabase
        .from('products').select('*').eq('bar_id', profile.bar_id).order('name');

      setProducts(prods || []);
      if (prods && prods.length > 0) setSelectedProduct(prods[0].id);
    } catch {
      setError('Noe gikk galt.');
    } finally {
      setLoading(false);
    }
  }

  async function fetchSales() {
    if (!barId) return;
    const supabase = createClient();
    const { data } = await supabase
      .from('sales')
      .select('*, product:products(*)')
      .eq('bar_id', barId)
      .order('sale_date', { ascending: false })
      .limit(50);
    setSales(data || []);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!barId) return;

    const product = products.find((p) => p.id === selectedProduct);
    if (!product) return;

    const litersVal = parseFloat(liters);
    const tax = calculateTax(product.product_type, product.alcohol_percentage, litersVal);

    const supabase = createClient();
    await supabase.from('sales').insert({
      bar_id: barId,
      product_id: selectedProduct,
      sale_date: selectedDate,
      liters: litersVal,
      calculated_tax: Math.round(tax * 100) / 100,
    });

    setLiters('');
    fetchSales();
  }

  async function handleDelete(id: string) {
    if (!confirm('Er du sikker på at du vil slette dette salget?')) return;
    const supabase = createClient();
    await supabase.from('sales').delete().eq('id', id);
    fetchSales();
  }

  return (
    <AppShell>
      <h2 className="text-xl font-bold text-text-dark mb-6">Registrer Salg</h2>

      {error && (
        <div className="bg-red-50 border border-red-200 text-danger rounded-md p-4 mb-6 text-sm">{error}</div>
      )}

      <form onSubmit={handleSubmit} className="mb-10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-sm text-text-secondary mb-1">Velg produkt *</label>
            <select value={selectedProduct} onChange={(e) => setSelectedProduct(e.target.value)} required>
              {products.map((p) => (
                <option key={p.id} value={p.id}>{p.name} ({p.alcohol_percentage}%)</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm text-text-secondary mb-1">Dato *</label>
            <input type="date" value={selectedDate} onChange={(e) => setSelectedDate(e.target.value)} required />
          </div>
        </div>
        <div className="mb-6">
          <label className="block text-sm text-text-secondary mb-1">Antall liter *</label>
          <input type="number" step="0.01" min="0" value={liters} onChange={(e) => setLiters(e.target.value)} required />
        </div>
        <button type="submit" disabled={products.length === 0} className="bg-brand hover:bg-brand-hover text-white px-6 py-2.5 rounded-md text-sm font-medium transition-colors disabled:opacity-50">
          Registrer salg
        </button>
      </form>

      <h3 className="text-lg font-bold text-text-dark mb-4">Registrert salg</h3>
      {loading ? (
        <p className="text-text-secondary text-sm">Laster...</p>
      ) : (
        <div className="bg-white border border-border rounded-lg overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-bg-table-head text-text-secondary text-xs uppercase tracking-wider">
                <th className="text-left p-4 font-semibold">Dato</th>
                <th className="text-left p-4 font-semibold">Produkt</th>
                <th className="text-left p-4 font-semibold">Alkohol%</th>
                <th className="text-left p-4 font-semibold">Liter</th>
                <th className="text-left p-4 font-semibold">Avgift (kr)</th>
                <th className="text-right p-4 font-semibold"></th>
              </tr>
            </thead>
            <tbody>
              {sales.length === 0 ? (
                <tr><td colSpan={6} className="p-8 text-text-muted text-center">Ingen salg registrert ennå</td></tr>
              ) : (
                sales.map((sale) => (
                  <tr key={sale.id} className="border-t border-border">
                    <td className="p-4">{new Date(sale.sale_date).toLocaleDateString('nb-NO')}</td>
                    <td className="p-4">{sale.product?.name || '—'}</td>
                    <td className="p-4">{sale.product?.alcohol_percentage}%</td>
                    <td className="p-4">{sale.liters} L</td>
                    <td className="p-4">{sale.calculated_tax.toFixed(2)} kr</td>
                    <td className="p-4 text-right">
                      <button onClick={() => handleDelete(sale.id)} className="text-text-muted hover:text-danger text-xs transition-colors">Slett</button>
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
