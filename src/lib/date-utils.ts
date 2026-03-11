import { format, startOfMonth, endOfMonth, subMonths, eachDayOfInterval, subDays } from 'date-fns';
import { nb } from 'date-fns/locale';

export function getToday(): string {
  return format(new Date(), 'yyyy-MM-dd');
}

export function formatDate(dateStr: string): string {
  return format(new Date(dateStr), 'd. MMM yyyy', { locale: nb });
}

export function formatDateShort(dateStr: string): string {
  return format(new Date(dateStr), 'd. MMM', { locale: nb });
}

export function getDayOptions(count: number = 30): { value: string; label: string }[] {
  const options = [];
  const now = new Date();
  for (let i = 0; i < count; i++) {
    const date = subDays(now, i);
    const value = format(date, 'yyyy-MM-dd');
    const label = format(date, 'EEEE d. MMMM yyyy', { locale: nb });
    options.push({ value, label: label.charAt(0).toUpperCase() + label.slice(1) });
  }
  return options;
}

export function getMonthOptions(count: number = 12): { value: string; year: number; month: number; label: string; startDate: string; endDate: string }[] {
  const options = [];
  const now = new Date();
  for (let i = 0; i < count; i++) {
    const date = subMonths(now, i);
    const start = startOfMonth(date);
    const end = endOfMonth(date);
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    options.push({
      value: `${year}-${String(month).padStart(2, '0')}`,
      year,
      month,
      label: format(date, 'MMMM yyyy', { locale: nb }).replace(/^./, (c) => c.toUpperCase()),
      startDate: format(start, 'yyyy-MM-dd'),
      endDate: format(end, 'yyyy-MM-dd'),
    });
  }
  return options;
}

export function getMonthDateRange(year: number, month: number): { startDate: string; endDate: string; label: string } {
  const date = new Date(year, month - 1, 1);
  const start = startOfMonth(date);
  const end = endOfMonth(date);
  return {
    startDate: format(start, 'yyyy-MM-dd'),
    endDate: format(end, 'yyyy-MM-dd'),
    label: `${format(start, 'd. MMM', { locale: nb })} – ${format(end, 'd. MMM yyyy', { locale: nb })}`,
  };
}
