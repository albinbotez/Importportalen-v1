'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

const tabs = [
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/products', label: 'Produkter' },
  { href: '/sales', label: 'Registrer Salg' },
  { href: '/reports', label: 'Månedlig Rapport' },
];

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/login');
  }

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="border-b border-border px-6 pt-6 pb-0">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-2xl font-bold text-text-dark">Vinimport & Avgiftskalkulator</h1>
              <p className="text-sm text-text-secondary">Administrasjonssystem for vinimport og særavgiftsberegning</p>
            </div>
            <button
              onClick={handleLogout}
              className="text-sm text-text-secondary hover:text-text-dark transition-colors"
            >
              Logg ut
            </button>
          </div>

          {/* Tab navigation */}
          <nav className="flex gap-8">
            {tabs.map((tab) => {
              const isActive = pathname === tab.href;
              return (
                <Link
                  key={tab.href}
                  href={tab.href}
                  className={`pb-3 text-sm font-medium border-b-2 transition-colors ${
                    isActive
                      ? 'border-brand text-brand'
                      : 'border-transparent text-text-secondary hover:text-text-dark'
                  }`}
                >
                  {tab.label}
                </Link>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-6xl mx-auto px-6 py-8">
        {children}
      </main>
    </div>
  );
}
