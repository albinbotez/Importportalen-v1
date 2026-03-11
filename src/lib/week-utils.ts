import { getISOWeek, getISOWeekYear, startOfISOWeek, endOfISOWeek, format } from 'date-fns';
import { nb } from 'date-fns/locale';

export function getCurrentWeek(): { week: number; year: number } {
  const now = new Date();
  return {
    week: getISOWeek(now),
    year: getISOWeekYear(now),
  };
}

export function getWeekDateRange(week: number, year: number): string {
  const date = new Date(year, 0, 4 + (week - 1) * 7);
  const start = startOfISOWeek(date);
  const end = endOfISOWeek(date);
  return `${format(start, 'd. MMM', { locale: nb })} – ${format(end, 'd. MMM yyyy', { locale: nb })}`;
}

export function getWeekOptions(count: number = 12): { week: number; year: number; label: string }[] {
  const options = [];
  const now = new Date();
  for (let i = 0; i < count; i++) {
    const date = new Date(now);
    date.setDate(date.getDate() - i * 7);
    const week = getISOWeek(date);
    const year = getISOWeekYear(date);
    options.push({
      week,
      year,
      label: `Uke ${week}, ${year} (${getWeekDateRange(week, year)})`,
    });
  }
  return options;
}
