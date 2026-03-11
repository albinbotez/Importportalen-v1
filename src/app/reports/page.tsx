'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Sale } from '@/types/database';
import { productTypeLabels } from '@/lib/tax-rates';
import { getWeekOptions, getWeekDateRange } from '@/lib/week-utils';
import { Download, Printer } from 'lucide-react';

export default function ReportsPage() {
  const [sales, setSales] = useState<Sale[]>([]);
  const [barId, setBarId] = useState<string | null>(null);
  const [barName, setBarName] = useState('');
  const [loading, setLoading] = useState(true);

  const weekOptions = getWeekOptions(12);
  const [selectedWeek, setSelectedWeek] = useState(
    weekOptions.length > 0 ? `${weekOptions[0].week}-${weekOptions[0].year}` : ''
  );

  useEffect(() => {
    async function init() {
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

      const { data: bar } = await supabase
        .from('bars')
        .select('name')
        .eq('id', profile.bar_id)
        .single();

      if (bar) setBarName(bar.name);
      setLoading(false);
    }
    init();
  }, []);

  useEffect(() => {
    if (barId) fetchReport();
  }, [selectedWeek, barId]);

  async function fetchReport() {
    if (!barId || !selectedWeek) return;
    const [weekNum, yearNum] = selectedWeek.split('-').map(Number);

    const supabase = createClient();
    const { data } = await supabase
      .from('sales')
      .select('*, product:products(*)')
      .eq('bar_id', barId)
      .eq('week_number', weekNum)
      .eq('year', yearNum)
      .order('created_at');

    setSales(data || []);
  }

  const [weekNum, yearNum] = selectedWeek.split('-').map(Number);
  const totalLiters = sales.reduce((sum, s) => sum + s.liters, 0);
  const totalTax = sales.reduce((sum, s) => sum + s.calculated_tax, 0);

  function exportCSV() {
    const headers = ['Produkt', 'Produkttype', 'Alkoholprosent', 'Liter', 'Avgift (kr)'];
    const rows = sales.map((s) => [
      s.product?.name || '',
      s.product ? productTypeLabels[s.product.product_type] : '',
      s.product?.alcohol_percentage.toString() || '',
      s.liters.toFixed(2),
      s.calculated_tax.toFixed(2),
    ]);
    rows.push(['', '', '', totalLiters.toFixed(2), totalTax.toFixed(2)]);

    const csv = [headers, ...rows].map((row) => row.join(';')).join('\n');
    const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `avgiftsrapport-uke${weekNum}-${yearNum}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8 no-print">
        <h1 className="text-2xl font-bold">Ukesrapport</h1>
        <div className="flex items-center gap-3">
          <button
            onClick={exportCSV}
            disabled={sales.length === 0}
            className="bg-accent hover:bg-accent-hover text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors disabled:opacity-50"
          >
            <Download className="w-4 h-4" />
            Eksporter CSV
          </button>
          <button
            onClick={() => window.print()}
            className="bg-bg-hover text-text-primary px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors"
          >
            <Printer className="w-4 h-4" />
            Skriv ut
          </button>
        </div>
      </div>

      {/* Week selector */}
      <div className="mb-6 no-print">
        <label className="block text-sm text-text-secondary mb-1">Velg uke</label>
        <select
          value={selectedWeek}
          onChange={(e) => setSelectedWeek(e.target.value)}
          className="max-w-md"
        >
          {weekOptions.map((opt) => (
            <option key={`${opt.week}-${opt.year}`} value={`${opt.week}-${opt.year}`}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      {/* Report header (visible in print) */}
      <div className="mb-6">
        <h2 className="text-lg font-semibold">{barName}</h2>
        <p className="text-text-secondary text-sm">
          Uke {weekNum}, {yearNum} — {getWeekDateRange(weekNum, yearNum)}
        </p>
      </div>

      {/* Report table */}
      {loading ? (
        <p className="text-text-secondary">Laster...</p>
      ) : (
        <div className="bg-bg-card border border-border rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-text-secondary">
                <th className="text-left p-4">Produkt</th>
                <th className="text-left p-4">Produkttype</th>
                <th className="text-right p-4">Alkohol %</th>
                <th className="text-right p-4">Liter</th>
                <th className="text-right p-4">Avgift (kr)</th>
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
                <>
                  {sales.map((sale) => (
                    <tr key={sale.id} className="border-b border-border">
                      <td className="p-4">{sale.product?.name}</td>
                      <td className="p-4 text-text-secondary">
                        {sale.product ? productTypeLabels[sale.product.product_type] : ''}
                      </td>
                      <td className="p-4 text-right">{sale.product?.alcohol_percentage}%</td>
                      <td className="p-4 text-right">
                        {sale.liters.toLocaleString('nb-NO', { minimumFractionDigits: 2 })}
                      </td>
                      <td className="p-4 text-right">
                        {sale.calculated_tax.toLocaleString('nb-NO', { minimumFractionDigits: 2 })}
                      </td>
                    </tr>
                  ))}
                  <tr className="font-semibold bg-bg-secondary">
                    <td className="p-4" colSpan={3}>
                      Totalt
                    </td>
                    <td className="p-4 text-right">
                      {totalLiters.toLocaleString('nb-NO', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="p-4 text-right">
                      {totalTax.toLocaleString('nb-NO', { minimumFractionDigits: 2 })}
                    </td>
                  </tr>
                </>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
