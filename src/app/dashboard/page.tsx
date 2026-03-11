'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { getMonthOptions, getMonthDateRange } from '@/lib/date-utils';
import { Sale } from '@/types/database';
import AppShell from '@/components/AppShell';

export default function DashboardPage() {
  const [sales, setSales] = useState<Sale[]>([]);
  const [productCount, setProductCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const monthOptions = getMonthOptions(12);
  const currentMonth = monthOptions[0];

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { setError('Ikke innlogget'); setLoading(false); return; }

      const { data: profile } = await supabase
        .from('profiles').select('bar_id').eq('id', user.id).single();

      if (!profile?.bar_id) { setError('Kunne ikke laste profil.'); setLoading(false); return; }

      const range = getMonthDateRange(currentMonth.year, currentMonth.month);

      const [salesRes, productsRes] = await Promise.all([
        supabase
          .from('sales')
          .select('*, product:products(*)')
          .eq('bar_id', profile.bar_id)
          .gte('sale_date', range.startDate)
          .lte('sale_date', range.endDate)
          .order('sale_date', { ascending: false }),
        supabase
          .from('products')
          .select('id', { count: 'exact' })
          .eq('bar_id', profile.bar_id),
      ]);

      setSales(salesRes.data || []);
      setProductCount(productsRes.count || 0);
    } catch {
      setError('Noe gikk galt.');
    } finally {
      setLoading(false);
    }
  }

  const totalLiters = sales.reduce((sum, s) => sum + s.liters, 0);
  const totalTax = sales.reduce((sum, s) => sum + s.calculated_tax, 0);

  return (
    <AppShell>
      <h2 className="text-xl font-bold text-text-dark mb-6">Oversikt</h2>

      {error && (
        <div className="bg-red-50 border border-red-200 text-danger rounded-md p-4 mb-6 text-sm">
          {error}
        </div>
      )}

      {loading ? (
        <p className="text-text-secondary text-sm">Laster...</p>
      ) : (
        <>
          {/* KPI Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
            <div className="bg-white border border-border rounded-lg p-5 border-l-4 border-l-accent-brown">
              <p className="text-xs font-semibold uppercase tracking-wider text-text-secondary mb-2">Totalt antall produkter</p>
              <p className="text-3xl font-bold text-text-dark">{productCount}</p>
            </div>
            <div className="bg-white border border-border rounded-lg p-5 border-l-4 border-l-accent-teal">
              <p className="text-xs font-semibold uppercase tracking-wider text-text-secondary mb-2">Salg denne måneden (liter)</p>
              <p className="text-3xl font-bold text-text-dark">{totalLiters.toFixed(2)}</p>
            </div>
            <div className="bg-white border border-border rounded-lg p-5 border-l-4 border-l-accent-orange">
              <p className="text-xs font-semibold uppercase tracking-wider text-text-secondary mb-2">Beregnet avgift denne måneden</p>
              <p className="text-3xl font-bold text-text-dark">{totalTax.toFixed(2)} kr</p>
            </div>
          </div>

          {/* Recent sales */}
          <h3 className="text-lg font-bold text-text-dark mb-4">Siste salg</h3>
          <div className="bg-white border border-border rounded-lg overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-bg-table-head text-text-secondary text-xs uppercase tracking-wider">
                  <th className="text-left p-4 font-semibold">Dato</th>
                  <th className="text-left p-4 font-semibold">Produkt</th>
                  <th className="text-left p-4 font-semibold">Liter</th>
                  <th className="text-left p-4 font-semibold">Avgift</th>
                </tr>
              </thead>
              <tbody>
                {sales.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="p-8 text-text-muted text-center">
                      Ingen salg registrert denne måneden
                    </td>
                  </tr>
                ) : (
                  sales.slice(0, 10).map((sale) => (
                    <tr key={sale.id} className="border-t border-border">
                      <td className="p-4">{new Date(sale.sale_date).toLocaleDateString('nb-NO')}</td>
                      <td className="p-4">{sale.product?.name || '—'}</td>
                      <td className="p-4">{sale.liters} L</td>
                      <td className="p-4">{sale.calculated_tax.toFixed(2)} kr</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </AppShell>
  );
}
