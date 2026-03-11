'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Sale } from '@/types/database';
import { getMonthOptions, getMonthDateRange } from '@/lib/date-utils';
import AppShell from '@/components/AppShell';

export default function ReportsPage() {
  const [sales, setSales] = useState<Sale[]>([]);
  const [barId, setBarId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const monthOptions = getMonthOptions(12);
  const [selectedMonth, setSelectedMonth] = useState(monthOptions[0]?.value || '');

  useEffect(() => {
    async function init() {
      try {
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) { setError('Ikke innlogget'); setLoading(false); return; }

        const { data: profile } = await supabase
          .from('profiles').select('bar_id').eq('id', user.id).single();

        if (!profile?.bar_id) { setError('Kunne ikke laste profil.'); setLoading(false); return; }
        setBarId(profile.bar_id);
      } catch {
        setError('Noe gikk galt.');
      } finally {
        setLoading(false);
      }
    }
    init();
  }, []);

  useEffect(() => {
    if (barId) fetchReport();
  }, [selectedMonth, barId]);

  async function fetchReport() {
    if (!barId || !selectedMonth) return;
    const [yearStr, monthStr] = selectedMonth.split('-');
    const { startDate, endDate } = getMonthDateRange(parseInt(yearStr), parseInt(monthStr));

    const supabase = createClient();
    const { data } = await supabase
      .from('sales')
      .select('*, product:products(*)')
      .eq('bar_id', barId)
      .gte('sale_date', startDate)
      .lte('sale_date', endDate)
      .order('sale_date');

    setSales(data || []);
  }

  const totalLiters = sales.reduce((sum, s) => sum + s.liters, 0);
  const totalTax = sales.reduce((sum, s) => sum + s.calculated_tax, 0);
  const totalMva = totalTax * 0.25;

  function getTaxRate(sale: Sale): string {
    if (!sale.product) return '—';
    const type = sale.product.product_type;
    const alc = sale.product.alcohol_percentage;
    if (type === 'brennevin') return `${(9.23 * alc).toFixed(2)} kr/L`;
    if (type === 'vin_sterkol') return `${(5.41 * alc).toFixed(2)} kr/L`;
    if (type === 'svakol') return '24.20 kr/L';
    if (type === 'lettol') return '3.72 kr/L';
    return '—';
  }

  return (
    <AppShell>
      <h2 className="text-xl font-bold text-text-dark mb-6">Månedlig Avgiftsrapport</h2>

      {error && (
        <div className="bg-red-50 border border-red-200 text-danger rounded-md p-4 mb-6 text-sm">{error}</div>
      )}

      <div className="mb-8 no-print">
        <label className="block text-sm text-text-secondary mb-1">Velg måned</label>
        <select value={selectedMonth} onChange={(e) => setSelectedMonth(e.target.value)} className="max-w-xs">
          {monthOptions.map((opt) => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <p className="text-text-secondary text-sm">Laster...</p>
      ) : (
        <>
          {/* Summary cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
            <div className="bg-white border border-border rounded-lg p-5 border-l-4 border-l-accent-red">
              <p className="text-xs font-semibold uppercase tracking-wider text-text-secondary mb-2">Totalt solgt (liter)</p>
              <p className="text-3xl font-bold text-text-dark">{totalLiters.toFixed(2)}</p>
            </div>
            <div className="bg-white border border-border rounded-lg p-5 border-l-4 border-l-accent-teal">
              <p className="text-xs font-semibold uppercase tracking-wider text-text-secondary mb-2">Særavgift til Skatteetaten</p>
              <p className="text-3xl font-bold text-text-dark">{totalTax.toFixed(2)} kr</p>
            </div>
            <div className="bg-white border border-border rounded-lg p-5 border-l-4 border-l-accent-orange">
              <p className="text-xs font-semibold uppercase tracking-wider text-text-secondary mb-2">MVA (25% av avgift)</p>
              <p className="text-3xl font-bold text-text-dark">{totalMva.toFixed(2)} kr</p>
            </div>
          </div>

          <h3 className="text-lg font-bold text-text-dark mb-4">Detaljert oversikt</h3>
          <div className="bg-white border border-border rounded-lg overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-bg-table-head text-text-secondary text-xs uppercase tracking-wider">
                  <th className="text-left p-4 font-semibold">Dato</th>
                  <th className="text-left p-4 font-semibold">Produkt</th>
                  <th className="text-left p-4 font-semibold">Alkohol%</th>
                  <th className="text-left p-4 font-semibold">Liter</th>
                  <th className="text-left p-4 font-semibold">Sats</th>
                  <th className="text-left p-4 font-semibold">Avgift (kr)</th>
                </tr>
              </thead>
              <tbody>
                {sales.length === 0 ? (
                  <tr><td colSpan={6} className="p-8 text-text-muted text-center">Ingen salg registrert for denne måneden</td></tr>
                ) : (
                  sales.map((sale) => (
                    <tr key={sale.id} className="border-t border-border">
                      <td className="p-4">{new Date(sale.sale_date).toLocaleDateString('nb-NO')}</td>
                      <td className="p-4">{sale.product?.name || '—'}</td>
                      <td className="p-4">{sale.product?.alcohol_percentage}%</td>
                      <td className="p-4">{sale.liters} L</td>
                      <td className="p-4">{getTaxRate(sale)}</td>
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
