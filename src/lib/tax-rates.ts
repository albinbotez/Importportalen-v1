import { ProductType } from '@/types/database';

// Norske særavgiftssatser 2026
export function calculateTax(
  productType: ProductType,
  alcoholPercentage: number,
  liters: number
): number {
  switch (productType) {
    case 'brennevin':
      // Brennevin (>22%): 9,23 kr/vol%/L
      return 9.23 * alcoholPercentage * liters;
    case 'vin_sterkol':
      // Vin/sterkøl (>4,7%): 5,41 kr/vol%/L
      return 5.41 * alcoholPercentage * liters;
    case 'svakol':
      // Svakøl 3,7–4,7%: 24,20 kr/L
      return 24.20 * liters;
    case 'lettol':
      // Lettøl 0,7–2,7%: 3,72 kr/L
      return 3.72 * liters;
    default:
      return 0;
  }
}

export const productTypeLabels: Record<ProductType, string> = {
  brennevin: 'Brennevin (>22%)',
  vin_sterkol: 'Vin/Sterkøl (>4,7%)',
  svakol: 'Svakøl (3,7–4,7%)',
  lettol: 'Lettøl (0,7–2,7%)',
};

export const productTypeOptions: { value: ProductType; label: string }[] = [
  { value: 'brennevin', label: 'Brennevin (>22%)' },
  { value: 'vin_sterkol', label: 'Vin/Sterkøl (>4,7%)' },
  { value: 'svakol', label: 'Svakøl (3,7–4,7%)' },
  { value: 'lettol', label: 'Lettøl (0,7–2,7%)' },
];
