'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Users, LogOut, Wine, Shield } from 'lucide-react';

export default function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/login');
  }

  const isActive = pathname === '/admin';

  return (
    <aside className="w-64 bg-bg-secondary border-r border-border min-h-screen flex flex-col">
      <div className="p-6 border-b border-border">
        <Link href="/admin" className="flex items-center gap-2">
          <Wine className="w-6 h-6 text-accent" />
          <span className="text-lg font-bold">Avgiftsportalen</span>
        </Link>
        <div className="flex items-center gap-1 mt-2 text-xs text-warning">
          <Shield className="w-3 h-3" />
          Superadmin
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-1">
        <Link
          href="/admin"
          className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
            isActive
              ? 'bg-accent text-white'
              : 'text-text-secondary hover:bg-bg-hover hover:text-text-primary'
          }`}
        >
          <Users className="w-4 h-4" />
          Barer
        </Link>
      </nav>

      <div className="p-4 border-t border-border">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-text-secondary hover:bg-bg-hover hover:text-text-primary w-full transition-colors"
        >
          <LogOut className="w-4 h-4" />
          Logg ut
        </button>
      </div>
    </aside>
  );
}
