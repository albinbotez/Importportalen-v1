'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Product, Sale } from '@/types/database';
import { calculateTax, productTypeLabels } from '@/lib/tax-rates';
import { getWeekOptions } from '@/lib/week-utils';
import { Plus, Pencil, Trash2 } from 'lucide-react';

export default function SalesPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [barId, setBarId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const [showForm, setShowForm] = useState(false);
  const [editingSale, setEditingSale] = useState<Sale | null>(null);
  const [selectedProduct, setSelectedProduct] = useState('');
  const [selectedWeek, setSelectedWeek] = useState('');
  const [liters, setLiters] = useState('');

  const weekOptions = getWeekOptions(12);
  const [filterWeek, setFilterWeek] = useState(
    weekOptions.length > 0 ? `${weekOptions[0].week}-${weekOptions[0].year}` : ''
  );

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (barId) fetchSales();
  }, [filterWeek, barId]);

  async function fetchData() {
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

    const { data: prods } = await supabase
      .from('products')
      .select('*')
      .eq('bar_id', profile.bar_id)
      .order('name');

    setProducts(prods || []);
    setLoading(false);
  }

  async function fetchSales() {
    if (!barId || !filterWeek) return;
    const [weekNum, yearNum] = filterWeek.split('-').map(Number);

    const supabase = createClient();
    const { data } = await supabase
      .from('sales')
      .select('*, product:products(*)')
      .eq('bar_id', barId)
      .eq('week_number', weekNum)
      .eq('year', yearNum)
      .order('created_at', { ascending: false });

    setSales(data || []);
  }

  function openForm(sale?: Sale) {
    if (sale) {
      setEditingSale(sale);
      setSelectedProduct(sale.product_id);
      setSelectedWeek(`${sale.week_number}-${sale.year}`);
      setLiters(sale.liters.toString());
    } else {
      setEditingSale(null);
      setSelectedProduct(products[0]?.id || '');
      setSelectedWeek(filterWeek);
      setLiters('');
    }
    setShowForm(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!barId) return;

    const product = products.find((p) => p.id === selectedProduct);
    if (!product) return;

    const [weekNum, yearNum] = selectedWeek.split('-').map(Number);
    const litersVal = parseFloat(liters);
    const tax = calculateTax(product.product_type, product.alcohol_percentage, litersVal);

    const supabase = createClient();
    const saleData = {
      bar_id: barId,
      product_id: selectedProduct,
      week_number: weekNum,
      year: yearNum,
      liters: litersVal,
      calculated_tax: Math.round(tax * 100) / 100,
    };

    if (editingSale) {
      await supabase.from('sales').update(saleData).eq('id', editingSale.id);
    } else {
      await supabase.from('sales').insert(saleData);
    }

    setShowForm(false);
    fetchSales();
  }

  async function handleDelete(id: string) {
    if (!confirm('Er du sikker på at du vil slette dette salget?')) return;
    const supabase = createClient();
    await supabase.from('sales').delete().eq('id', id);
    fetchSales();
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold">Salgsregistrering</h1>
        <button
          onClick={() => openForm()}
          disabled={products.length === 0}
          className="bg-accent hover:bg-accent-hover text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors disabled:opacity-50"
        >
          <Plus className="w-4 h-4" />
          Registrer salg
        </button>
      </div>

      {products.length === 0 && !loading && (
        <div className="bg-warning/10 border border-warning/30 text-warning rounded-lg p-4 mb-6 text-sm">
          Du må legge til produkter før du kan registrere salg.
        </div>
      )}

      {/* Week filter */}
      <div className="mb-6">
        <label className="block text-sm text-text-secondary mb-1">Vis uke</label>
        <select
          value={filterWeek}
          onChange={(e) => setFilterWeek(e.target.value)}
          className="max-w-md"
        >
          {weekOptions.map((opt) => (
            <option key={`${opt.week}-${opt.year}`} value={`${opt.week}-${opt.year}`}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      {/* Form modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-bg-card border border-border rounded-xl p-6 w-full max-w-md">
            <h2 className="text-lg font-semibold mb-4">
              {editingSale ? 'Rediger salg' : 'Registrer salg'}
            </h2>
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-sm text-text-secondary mb-1">Produkt</label>
                <select
                  value={selectedProduct}
                  onChange={(e) => setSelectedProduct(e.target.value)}
                  required
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({productTypeLabels[p.product_type]})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm text-text-secondary mb-1">Uke</label>
                <select
                  value={selectedWeek}
                  onChange={(e) => setSelectedWeek(e.target.value)}
                  required
                >
                  {weekOptions.map((opt) => (
                    <option key={`${opt.week}-${opt.year}`} value={`${opt.week}-${opt.year}`}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm text-text-secondary mb-1">Antall liter</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={liters}
                  onChange={(e) => setLiters(e.target.value)}
                  required
                  placeholder="F.eks. 150.5"
                />
              </div>

              {selectedProduct && liters && (
                <div className="bg-bg-secondary rounded-lg p-3 text-sm">
                  <span className="text-text-secondary">Beregnet avgift: </span>
                  <span className="font-medium">
                    {(() => {
                      const product = products.find((p) => p.id === selectedProduct);
                      if (!product) return '0,00';
                      const tax = calculateTax(product.product_type, product.alcohol_percentage, parseFloat(liters) || 0);
                      return tax.toLocaleString('nb-NO', { minimumFractionDigits: 2 });
                    })()}{' '}
                    kr
                  </span>
                </div>
              )}

              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  className="flex-1 bg-accent hover:bg-accent-hover text-white py-2.5 rounded-lg text-sm font-medium transition-colors"
                >
                  {editingSale ? 'Lagre endringer' : 'Registrer'}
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

      {/* Sales table */}
      {loading ? (
        <p className="text-text-secondary">Laster...</p>
      ) : (
        <div className="bg-bg-card border border-border rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-text-secondary">
                <th className="text-left p-4">Produkt</th>
                <th className="text-left p-4">Type</th>
                <th className="text-right p-4">Liter</th>
                <th className="text-right p-4">Avgift</th>
                <th className="text-right p-4">Handlinger</th>
              </tr>
            </thead>
            <tbody>
              {sales.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-4 text-text-muted text-center">
                    Ingen salg registrert for denne uken
                  </td>
                </tr>
              ) : (
                sales.map((sale) => (
                  <tr key={sale.id} className="border-b border-border last:border-0 hover:bg-bg-hover">
                    <td className="p-4">{sale.product?.name}</td>
                    <td className="p-4 text-text-secondary">
                      {sale.product ? productTypeLabels[sale.product.product_type] : ''}
                    </td>
                    <td className="p-4 text-right">
                      {sale.liters.toLocaleString('nb-NO', { minimumFractionDigits: 2 })} L
                    </td>
                    <td className="p-4 text-right">
                      {sale.calculated_tax.toLocaleString('nb-NO', { minimumFractionDigits: 2 })} kr
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => openForm(sale)}
                          className="p-1.5 hover:bg-bg-hover rounded text-text-secondary hover:text-text-primary transition-colors"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(sale.id)}
                          className="p-1.5 hover:bg-bg-hover rounded text-text-secondary hover:text-danger transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
