'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { getCurrentWeek, getWeekDateRange } from '@/lib/week-utils';
import { productTypeLabels } from '@/lib/tax-rates';
import { Sale, ProductType } from '@/types/database';
import { AlertTriangle, TrendingUp, TrendingDown } from 'lucide-react';

interface WeekSummary {
  productType: ProductType;
  totalLiters: number;
  totalTax: number;
}

export default function DashboardPage() {
  const [currentWeekSales, setCurrentWeekSales] = useState<Sale[]>([]);
  const [previousWeekSales, setPreviousWeekSales] = useState<Sale[]>([]);
  const [loading, setLoading] = useState(true);
  const [barName, setBarName] = useState('');
  const { week, year } = getCurrentWeek();

  useEffect(() => {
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

      const { data: bar } = await supabase
        .from('bars')
        .select('name')
        .eq('id', profile.bar_id)
        .single();

      if (bar) setBarName(bar.name);

      const [currentRes, prevRes] = await Promise.all([
        supabase
          .from('sales')
          .select('*, product:products(*)')
          .eq('bar_id', profile.bar_id)
          .eq('week_number', week)
          .eq('year', year),
        supabase
          .from('sales')
          .select('*, product:products(*)')
          .eq('bar_id', profile.bar_id)
          .eq('week_number', week - 1 > 0 ? week - 1 : 52)
          .eq('year', week - 1 > 0 ? year : year - 1),
      ]);

      setCurrentWeekSales(currentRes.data || []);
      setPreviousWeekSales(prevRes.data || []);
      setLoading(false);
    }

    fetchData();
  }, [week, year]);

  function summarize(sales: Sale[]): WeekSummary[] {
    const map = new Map<ProductType, WeekSummary>();
    for (const sale of sales) {
      const type = sale.product?.product_type;
      if (!type) continue;
      const existing = map.get(type) || { productType: type, totalLiters: 0, totalTax: 0 };
      existing.totalLiters += sale.liters;
      existing.totalTax += sale.calculated_tax;
      map.set(type, existing);
    }
    return Array.from(map.values());
  }

  const currentSummary = summarize(currentWeekSales);
  const previousSummary = summarize(previousWeekSales);
  const totalTaxCurrent = currentSummary.reduce((sum, s) => sum + s.totalTax, 0);
  const totalTaxPrevious = previousSummary.reduce((sum, s) => sum + s.totalTax, 0);
  const noSalesThisWeek = currentWeekSales.length === 0 && !loading;

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold">{barName || 'Dashboard'}</h1>
        <p className="text-text-secondary text-sm mt-1">
          Uke {week}, {year} — {getWeekDateRange(week, year)}
        </p>
      </div>

      {noSalesThisWeek && (
        <div className="bg-warning/10 border border-warning/30 text-warning rounded-lg p-4 mb-6 flex items-center gap-3">
          <AlertTriangle className="w-5 h-5 flex-shrink-0" />
          <span className="text-sm">Ingen salg er registrert for denne uken ennå.</span>
        </div>
      )}

      {/* Total tax summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="bg-bg-card border border-border rounded-xl p-6">
          <p className="text-text-secondary text-sm mb-1">Total avgift denne uken</p>
          <p className="text-3xl font-bold">
            {totalTaxCurrent.toLocaleString('nb-NO', { minimumFractionDigits: 2 })} kr
          </p>
        </div>
        <div className="bg-bg-card border border-border rounded-xl p-6">
          <p className="text-text-secondary text-sm mb-1">Forrige uke</p>
          <p className="text-3xl font-bold">
            {totalTaxPrevious.toLocaleString('nb-NO', { minimumFractionDigits: 2 })} kr
          </p>
          {totalTaxPrevious > 0 && (
            <div className="flex items-center gap-1 mt-2 text-sm">
              {totalTaxCurrent >= totalTaxPrevious ? (
                <>
                  <TrendingUp className="w-4 h-4 text-success" />
                  <span className="text-success">
                    +{((totalTaxCurrent / totalTaxPrevious - 1) * 100).toFixed(1)}%
                  </span>
                </>
              ) : (
                <>
                  <TrendingDown className="w-4 h-4 text-danger" />
                  <span className="text-danger">
                    {((totalTaxCurrent / totalTaxPrevious - 1) * 100).toFixed(1)}%
                  </span>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Per product type */}
      <h2 className="text-lg font-semibold mb-4">Per produkttype</h2>
      {loading ? (
        <p className="text-text-secondary">Laster...</p>
      ) : (
        <div className="bg-bg-card border border-border rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-text-secondary">
                <th className="text-left p-4">Produkttype</th>
                <th className="text-right p-4">Liter</th>
                <th className="text-right p-4">Avgift</th>
                <th className="text-right p-4">Forrige uke</th>
              </tr>
            </thead>
            <tbody>
              {currentSummary.length === 0 ? (
                <tr>
                  <td colSpan={4} className="p-4 text-text-muted text-center">
                    Ingen salgsdata ennå
                  </td>
                </tr>
              ) : (
                currentSummary.map((s) => {
                  const prev = previousSummary.find((p) => p.productType === s.productType);
                  return (
                    <tr key={s.productType} className="border-b border-border last:border-0">
                      <td className="p-4">{productTypeLabels[s.productType]}</td>
                      <td className="p-4 text-right">
                        {s.totalLiters.toLocaleString('nb-NO', { minimumFractionDigits: 2 })} L
                      </td>
                      <td className="p-4 text-right">
                        {s.totalTax.toLocaleString('nb-NO', { minimumFractionDigits: 2 })} kr
                      </td>
                      <td className="p-4 text-right text-text-secondary">
                        {prev
                          ? `${prev.totalTax.toLocaleString('nb-NO', { minimumFractionDigits: 2 })} kr`
                          : '—'}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
