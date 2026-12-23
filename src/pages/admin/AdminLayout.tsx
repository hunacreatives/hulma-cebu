import { ReactNode, useEffect, useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { signOut, useSession } from './auth';
import Icon, { type IconName } from '../../components/Icon';
import { DEMO_BASE, isDemo, resetDemo } from './quotes/db';

const ICON = '/images/39c992fc-c8b4-46e8-8a17-1e16cdb8536c_Hulma-Icon-Brown.webp';

type Item = { to: string; label: string; icon: string; badge?: 'enquiries' };

const NAV: { label: string; items: Item[] }[] = [
  {
    label: 'Website',
    items: [
      { to: '/admin/projects', label: 'Projects', icon: 'building' },
      { to: '/admin/settings', label: 'Contact details', icon: 'contact' },
    ],
  },
  {
    label: 'Quotes',
    items: [
      { to: '/admin/quotes', label: 'Quotations', icon: 'wallet' },
      { to: '/admin/costing/actuals', label: 'Actual costs', icon: 'clipboard-check' },
      { to: '/admin/costing/materials', label: 'Materials & prices', icon: 'package' },
      { to: '/admin/costing/suppliers', label: 'Suppliers', icon: 'truck' },
      { to: '/admin/costing/profiles', label: 'Build profiles', icon: 'layers' },
      { to: '/admin/costing/settings', label: 'Quote settings', icon: 'ruler' },
    ],
  },
  {
    label: 'Inbox',
    items: [{ to: '/admin/enquiries', label: 'Enquiries', icon: 'inbox', badge: 'enquiries' }],
  },
];

/** The Quotes demo (/quotes-demo): only the Quotes screens, on sample data. */
const DEMO_NAV: { label: string; items: Item[] }[] = [
  {
    label: 'Quotes',
    items: [
      { to: `${DEMO_BASE}/quotes`, label: 'Quotations', icon: 'wallet' },
      { to: `${DEMO_BASE}/costing/actuals`, label: 'Actual costs', icon: 'clipboard-check' },
      { to: `${DEMO_BASE}/costing/materials`, label: 'Materials & prices', icon: 'package' },
      { to: `${DEMO_BASE}/costing/suppliers`, label: 'Suppliers', icon: 'truck' },
      { to: `${DEMO_BASE}/costing/profiles`, label: 'Build profiles', icon: 'layers' },
      { to: `${DEMO_BASE}/costing/settings`, label: 'Quote settings', icon: 'ruler' },
    ],
  },
];

/** Count of enquiries still marked new, for the sidebar badge. */
let newCountCache: number | null = null;
const countListeners = new Set<(n: number) => void>();
export function refreshNewEnquiryCount() {
  if (isDemo()) return;
  supabase
    .from('contact_submissions')
    .select('id', { count: 'exact', head: true })
    .eq('status', 'new')
    .then(({ count }) => {
      newCountCache = count ?? 0;
      countListeners.forEach((fn) => fn(newCountCache!));
    });
}
function useNewEnquiryCount() {
  const [n, setN] = useState(newCountCache ?? 0);
  useEffect(() => {
    countListeners.add(setN);
    if (newCountCache === null) refreshNewEnquiryCount();
    return () => {
      countListeners.delete(setN);
    };
  }, []);
  return n;
}

// Apple-style system font: SF on Apple devices, Inter (already loaded) elsewhere.
const FONT = '-apple-system, BlinkMacSystemFont, "SF Pro Text", "SF Pro Display", Inter, "Helvetica Neue", sans-serif';

function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const { session } = useSession();
  const navigate = useNavigate();
  const newCount = useNewEnquiryCount();
  const email = session?.user.email ?? '';
  const demo = isDemo();

  return (
    <aside className="flex h-full w-full flex-col border-r border-black/[0.06] bg-white/70 backdrop-blur-2xl lg:w-[260px]">
      <div className="flex h-[64px] items-center gap-3 px-5">
        <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center overflow-hidden rounded-[10px] bg-[#f5f5f7]">
          <img src={ICON} alt="Hulma" className="h-6 w-6 object-contain" />
        </div>
        <div className="min-w-0">
          <p className="truncate text-[15px] font-semibold leading-tight tracking-[-0.01em] text-[#1d1d1f]">Hulma Cebu</p>
          <p className="text-[12px] leading-tight text-[#86868b]">{demo ? 'Quotes demo' : 'Admin'}</p>
        </div>
      </div>

      <nav className="min-h-0 flex-1 overflow-y-auto px-3 pb-3">
        {(demo ? DEMO_NAV : NAV).map((group) => (
          <div key={group.label}>
            <p className="px-3 pb-1.5 pt-5 text-[12px] font-semibold text-[#86868b]">{group.label}</p>
            {group.items.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={onNavigate}
                className={({ isActive }) =>
                  `group flex items-center gap-3 rounded-[10px] px-3 py-[7px] text-[14px] transition-colors ${
                    isActive ? 'bg-black/[0.06] font-medium text-[#1d1d1f]' : 'text-[#424245] hover:bg-black/[0.03]'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon name={item.icon as IconName} className={`text-[17px] ${isActive ? 'text-[#3F443F]' : 'text-[#86868b]'}`} />
                    <span className="min-w-0 flex-1 truncate">{item.label}</span>
                    {item.badge === 'enquiries' && newCount > 0 && (
                      <span className="min-w-[20px] rounded-full bg-[#3F443F] px-1.5 py-0.5 text-center text-[11px] font-semibold leading-none text-white">
                        {newCount}
                      </span>
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>

      {/* Pinned to the bottom of the sidebar, above the account row. */}
      <div className="px-3 pb-2">
        <a
          href="/"
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-3 rounded-[10px] px-3 py-[7px] text-[14px] text-[#424245] hover:bg-black/[0.03]"
        >
          <Icon name="external-link" className="text-[17px] text-[#86868b]" />
          View website
        </a>
      </div>

      {demo ? (
        <div className="border-t border-black/[0.06] p-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
          <p className="text-[12px] leading-snug text-[#86868b]">Sample data, saved only in this browser. Not connected to Hulma’s system.</p>
          <button
            onClick={() => {
              if (!confirm('Put the sample data back? Anything added in the demo is cleared.')) return;
              resetDemo();
              window.location.href = `${DEMO_BASE}/quotes`;
            }}
            className="mt-2 text-[13px] font-medium text-[#3F443F] hover:underline"
          >
            Reset sample data
          </button>
        </div>
      ) : (
        <div className="flex min-w-0 items-center gap-2.5 border-t border-black/[0.06] p-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
          <span className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-[#3F443F] text-[12px] font-semibold text-white">
            {email[0]?.toUpperCase() ?? 'H'}
          </span>
          <p className="min-w-0 flex-1 truncate text-[13px] text-[#1d1d1f]">{email}</p>
          <button
            onClick={async () => {
              await signOut();
              navigate('/admin/login', { replace: true });
            }}
            title="Sign out"
            className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full text-[#86868b] hover:bg-black/[0.05] hover:text-red-500"
          >
            <Icon name="log-out" className="text-[17px]" />
          </button>
        </div>
      )}
    </aside>
  );
}

export default function AdminLayout({
  title,
  subtitle,
  back,
  actions,
  children,
}: {
  title: string;
  /** One line under the large title, in plain words. */
  subtitle?: string;
  /** Shows a back arrow to this path instead of the menu button on phones. */
  back?: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    document.title = `${title} · Hulma ${isDemo() ? 'Quotes demo' : 'Admin'}`;
  }, [title]);
  useEffect(() => setMobileOpen(false), [pathname]);

  return (
    <div className="relative flex h-screen overflow-hidden bg-[#f5f5f7] text-[#1d1d1f] antialiased" style={{ fontFamily: FONT }}>
      <div className="relative z-10 hidden lg:block">
        <Sidebar />
      </div>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="h-full w-[280px] flex-shrink-0 bg-[#fbfbfd] shadow-2xl">
            <Sidebar onNavigate={() => setMobileOpen(false)} />
          </div>
          <div className="flex-1 bg-black/25 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
        </div>
      )}

      <main
        className="relative min-w-0 flex-1 overflow-y-auto"
        onScroll={(e) => setScrolled((e.target as HTMLElement).scrollTop > 40)}
      >
        {/* Frosted bar: the small title fades in once the large one scrolls away. */}
        <header
          className={`sticky top-0 z-20 flex h-[56px] items-center gap-3 px-4 backdrop-blur-xl transition-colors md:px-8 ${
            scrolled ? 'border-b border-black/[0.06] bg-[#f5f5f7]/80' : 'border-b border-transparent bg-[#f5f5f7]/0'
          }`}
        >
          {back ? (
            <button
              onClick={() => navigate(back)}
              className="-ml-2 flex h-9 items-center gap-1 rounded-full px-2 text-[15px] text-[#3F443F] hover:bg-black/[0.04]"
              aria-label="Back"
            >
              <Icon name="chevron-left" className="text-[20px]" />
              <span className="hidden sm:inline">Back</span>
            </button>
          ) : (
            <button
              onClick={() => setMobileOpen(true)}
              className="-ml-2 flex h-9 w-9 items-center justify-center rounded-full text-[#1d1d1f] hover:bg-black/[0.04] lg:hidden"
              aria-label="Open menu"
            >
              <Icon name="menu" className="text-[20px]" />
            </button>
          )}
          <p
            className={`min-w-0 flex-1 truncate text-[15px] font-semibold transition-opacity duration-200 ${scrolled ? 'opacity-100' : 'opacity-0'}`}
            aria-hidden
          >
            {title}
          </p>
          {actions && <div className="flex flex-shrink-0 items-center gap-2">{actions}</div>}
        </header>

        <div className="mx-auto max-w-[1080px] px-5 pb-20 pt-2 md:px-10 md:pt-6">
          <h1 className="text-[30px] font-semibold leading-[1.1] tracking-[-0.025em] text-[#1d1d1f] md:text-[40px]">{title}</h1>
          {subtitle && <p className="mt-2 max-w-2xl text-[15px] leading-snug text-[#6e6e73] md:text-[17px]">{subtitle}</p>}
          <div className="mt-7 md:mt-9">{children}</div>
        </div>
      </main>
    </div>
  );
}
