import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useProjects, useProjectCategories } from '../../../lib/cms';
import SearchModal from '../../../components/feature/SearchModal';
import Icon from '../../../components/Icon';

const productMenuData = {
  materialLook: [
    'Natural Stone Look',
    'Terrazzo Look',
    'Organic',
    'Hybrid',
  ],
  series: [
    'Earth Series',
    'Ocean Series',
    'Marble Series',
    'Volcanic Series',
  ],
  colors: [
    'Beige',
    'Black',
    'Grey',
    'Green',
    'White',
    'Brown',
  ],
};


const ABOUT_LINKS = [
  { href: '/about', label: 'About Us', desc: 'Our story, founder and principles', icon: 'users' },
  { href: '/fiberglass', label: 'About Fiberglass', desc: 'Why fiberglass, and what we make', icon: 'layers' },
] as const;

type MenuKey = 'inspired' | 'about';
type DropdownType = MenuKey | null;

// Menu timing. Opening waits a beat so a cursor passing over the bar doesn't
// flash the panel; once it is open, moving between menus is instant. Closing
// waits a little longer so the cursor can cross gaps without a flicker.
const OPEN_DELAY = 90;
const CLOSE_DELAY = 220;
const EASE = 'cubic-bezier(0.32, 0.72, 0, 1)';
// Height of the header area the pill bar sits in (pt-4 + h-16). The dropdown
// sheet starts behind it and its content begins just below.
const BAR_H = 80;

/** Fade-and-drop for the items inside the panel, one after another. */
function reveal(on: boolean, i: number): React.CSSProperties {
  const delay = 80 + i * 35;
  return {
    opacity: on ? 1 : 0,
    transform: on ? 'translateY(0)' : 'translateY(-6px)',
    transition: on
      ? `opacity 380ms ease-out ${delay}ms, transform 560ms ${EASE} ${delay}ms`
      : 'opacity 140ms ease-in, transform 140ms ease-in',
  };
}

const mouseOnly = (fn: () => void) => (e: React.PointerEvent) => {
  if (e.pointerType === 'mouse') fn();
};

export default function Header({ forceDark = false }: { forceDark?: boolean }) {
  const inspiredCategories = useProjectCategories();
  const [pastHero, setPastHero] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<DropdownType>(null);
  // The menu the panel shows. It stays set while the panel fades out, so the
  // content doesn't vanish mid-close.
  const [shownMenu, setShownMenu] = useState<MenuKey>('inspired');
  const [paneHeights, setPaneHeights] = useState<Record<MenuKey, number>>({ inspired: 0, about: 0 });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSubmenu, setMobileSubmenu] = useState<'products' | 'inspired' | 'about' | null>(null);
  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const lastScrollY = useRef(0);
  const activeRef = useRef<DropdownType>(null);
  const openTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const inspiredPane = useRef<HTMLDivElement>(null);
  const aboutPane = useRef<HTMLDivElement>(null);
  const homeLink = useRef<HTMLAnchorElement>(null);
  // Width of the About menu's first column, measured so "Work with us" starts
  // right under the Home link (the nav moves with the screen width).
  const [aboutColW, setAboutColW] = useState<number | null>(null);
  const navigate = useNavigate();
  const location = useLocation();

  const clearTimers = useCallback(() => {
    if (openTimer.current) clearTimeout(openTimer.current);
    if (closeTimer.current) clearTimeout(closeTimer.current);
    openTimer.current = null;
    closeTimer.current = null;
  }, []);

  const setMenu = useCallback((key: DropdownType) => {
    activeRef.current = key;
    setActiveDropdown(key);
    if (key) setShownMenu(key);
  }, []);

  const openMenu = useCallback((key: MenuKey) => {
    clearTimers();
    if (activeRef.current) {
      if (activeRef.current !== key) setMenu(key);
      return;
    }
    openTimer.current = setTimeout(() => setMenu(key), OPEN_DELAY);
  }, [clearTimers, setMenu]);

  const scheduleClose = useCallback(() => {
    if (openTimer.current) clearTimeout(openTimer.current);
    openTimer.current = null;
    if (!activeRef.current || closeTimer.current) return;
    closeTimer.current = setTimeout(() => {
      closeTimer.current = null;
      setMenu(null);
    }, CLOSE_DELAY);
  }, [setMenu]);

  const cancelClose = useCallback(() => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = null;
  }, []);

  const closeNow = useCallback(() => {
    clearTimers();
    setMenu(null);
  }, [clearTimers, setMenu]);

  useEffect(() => clearTimers, [clearTimers]);

  // Close on any page change (back/forward included).
  useEffect(() => {
    closeNow();
  }, [location.pathname, location.search, closeNow]);

  useEffect(() => {
    const measure = () => {
      const home = homeLink.current?.getBoundingClientRect();
      const start = aboutPane.current?.querySelector('[data-about-start]')?.getBoundingClientRect();
      if (home?.width && start) setAboutColW(Math.max(0, Math.round(home.left - start.left)));
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [activeDropdown]);

  // Each menu's natural height, so the panel can glide to it as content loads or menus switch.
  useEffect(() => {
    const measure = () =>
      setPaneHeights({
        inspired: inspiredPane.current?.offsetHeight ?? 0,
        about: aboutPane.current?.offsetHeight ?? 0,
      });
    const ro = new ResizeObserver(measure);
    if (inspiredPane.current) ro.observe(inspiredPane.current);
    if (aboutPane.current) ro.observe(aboutPane.current);
    measure();
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      const currentY = window.scrollY;
      const heroHeight = window.innerHeight;

      // The bar always stays on screen; scrolling down only closes an open dropdown.
      if (currentY > lastScrollY.current && currentY > 100 && activeRef.current) {
        closeNow();
      }

      setPastHero(currentY > heroHeight * 0.6);
      lastScrollY.current = currentY;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [closeNow]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeNow();
        setMobileMenuOpen(false);
        setMobileSubmenu(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [closeNow]);

  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [mobileMenuOpen]);

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, path: string, hash?: string) => {
    e.preventDefault();
    closeNow();
    setMobileMenuOpen(false);
    setMobileSubmenu(null);
    
    if (hash && location.pathname === '/') {
      const element = document.querySelector(hash);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      }
    } else if (hash) {
      navigate('/');
      setTimeout(() => {
        const element = document.querySelector(hash);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth' });
        }
      }, 100);
    } else {
      navigate(path);
    }
  };

  const handleSearchClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    setSearchModalOpen(true);
  };

  const isOpen = activeDropdown !== null;

  const showSolidBg = forceDark || pastHero || isOpen;

  // While a menu is open the pill keeps its shape but lets go of its shadow and
  // takes the sheet's white, so bar and menu read as one surface (like apple.com).
  const navBarStyle = isOpen
    ? {
        background: 'rgba(255, 255, 255, 0.55)',
        backdropFilter: 'blur(24px)',
        WebkitBackdropFilter: 'blur(24px)',
        border: '1px solid rgba(118, 108, 98, 0.08)',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0)',
      }
    : showSolidBg
    ? {
        background: 'rgba(255, 255, 255, 0.75)',
        backdropFilter: 'blur(24px)',
        WebkitBackdropFilter: 'blur(24px)',
        border: '1px solid rgba(255, 255, 255, 0.5)',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.06)',
      }
    : {
        background: 'rgba(255, 255, 255, 0.15)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        border: '1px solid rgba(255, 255, 255, 0.25)',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.08)',
      };

  const textColor = showSolidBg ? 'text-hulma-green' : 'text-white/90';
  const textHover = showSolidBg ? 'hover:text-hulma-orange' : 'hover:text-white';
  const contactBg = showSolidBg
    ? { background: '#766C62', border: '1px solid #766C62', color: '#FFFFFF' }
    : { background: 'rgba(255, 255, 255, 0.2)', border: '1px solid rgba(255, 255, 255, 0.3)', color: 'white' };
  const contactHoverBg = showSolidBg ? '#3F443F' : 'rgba(255, 255, 255, 0.35)';

  const logoSrc = showSolidBg 
    ? '/images/hulma-logo-brown.webp'
    : '/images/f80f0ad8019cef13d6a90e36f07c49f1.webp';

  const activeTextClass = (dropdown: DropdownType) =>
    activeDropdown === dropdown ? (showSolidBg ? 'text-hulma-orange' : 'text-white') : '';

  return (
    <>
      <header
        className="fixed top-0 left-0 right-0 z-50"
        onPointerLeave={mouseOnly(scheduleClose)}
        onPointerOver={(e) => {
          // Hovering any other link or button in the bar closes the open menu;
          // empty space, the menu triggers and the panel itself keep it open.
          if (e.pointerType !== 'mouse') return;
          const t = e.target as Element;
          if (t.closest('[data-menu-trigger], [data-menu-panel]')) return;
          if (t.closest('a, button')) scheduleClose();
        }}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) scheduleClose();
        }}
      >
        <div className="relative z-10 mx-auto px-4 pt-4 max-w-7xl">
          <div
            className="flex items-center justify-between h-16 px-6 rounded-full transition-all duration-500"
            style={mobileMenuOpen ? {
              background: 'rgba(255, 255, 255, 0.75)',
              backdropFilter: 'blur(24px)',
              WebkitBackdropFilter: 'blur(24px)',
              border: '1px solid rgba(255, 255, 255, 0.5)',
              boxShadow: '0 8px 32px rgba(0, 0, 0, 0.06)',
            } : navBarStyle}
          >
            {/* Logo */}
            <div className="flex-shrink-0">
              <a 
                href="/" 
                onClick={(e) => handleNavClick(e, '/')}
                className="cursor-pointer"
              >
                <h1>
                  <img
                    src={mobileMenuOpen ? '/images/hulma-logo-brown.webp' : logoSrc}
                    alt="HULMA"
                    className="h-12 w-auto transition-all duration-500"
                  />
                </h1>
              </a>
            </div>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center space-x-10">
              <a
                ref={homeLink}
                href="/"
                onClick={(e) => handleNavClick(e, '/')}
                className={`text-xs font-normal ${textColor} ${textHover} transition-colors whitespace-nowrap cursor-pointer`}
              >
                Home
              </a>

              {/* Products (its dropdown is off for now; ProductsDropdown below is kept) */}
              <a
                href="/coming-soon"
                onClick={(e) => handleNavClick(e, '/coming-soon')}
                className={`text-xs font-normal ${textColor} ${textHover} transition-colors whitespace-nowrap cursor-pointer`}
              >
                Products
              </a>

              {/* Get Inspired */}
              <div
                className="relative"
                data-menu-trigger
                onPointerEnter={mouseOnly(() => openMenu('inspired'))}
              >
                <a
                  href="/projects"
                  onClick={(e) => handleNavClick(e, '/projects')}
                  onFocus={() => openMenu('inspired')}
                  aria-haspopup="true"
                  aria-expanded={activeDropdown === 'inspired'}
                  className={`text-xs font-normal ${textColor} ${textHover} ${activeTextClass('inspired')} transition-colors whitespace-nowrap cursor-pointer flex items-center gap-0.5`}
                >
                  Get Inspired
                  <span className={`w-3.5 h-3.5 flex items-center justify-center transition-transform duration-300 ${activeDropdown === 'inspired' ? 'rotate-180' : ''}`}>
                    <Icon name="chevron-down" className="text-[10px]" />
                  </span>
                </a>
              </div>

              {/* About: opens the shared panel with About Us and About Fiberglass */}
              <div
                className="relative"
                data-menu-trigger
                onPointerEnter={mouseOnly(() => openMenu('about'))}
              >
                <a
                  href="/about"
                  onClick={(e) => handleNavClick(e, '/about')}
                  onFocus={() => openMenu('about')}
                  aria-haspopup="true"
                  aria-expanded={activeDropdown === 'about'}
                  className={`text-xs font-normal ${textColor} ${textHover} ${activeTextClass('about')} transition-colors whitespace-nowrap cursor-pointer flex items-center gap-0.5`}
                >
                  About
                  <span className={`w-3.5 h-3.5 flex items-center justify-center transition-transform duration-300 ${activeDropdown === 'about' ? 'rotate-180' : ''}`}>
                    <Icon name="chevron-down" className="text-[10px]" />
                  </span>
                </a>
              </div>

              <a
                href="/faqs"
                onClick={(e) => handleNavClick(e, '/faqs')}
                className={`text-xs font-normal ${textColor} ${textHover} transition-colors whitespace-nowrap cursor-pointer flex items-center gap-0.5`}
              >
                FAQs
              </a>

              <a
                href="/blog"
                onClick={(e) => handleNavClick(e, '/blog')}
                className={`text-xs font-normal ${textColor} ${textHover} transition-colors whitespace-nowrap cursor-pointer flex items-center gap-0.5`}
              >
                Blog
              </a>
            </nav>

            {/* Right Side */}
            <div className="flex items-center gap-3">
              <a
                href="#"
                onClick={handleSearchClick}
                className={`hidden md:flex w-4 h-4 items-center justify-center ${textColor} ${textHover} transition-colors cursor-pointer`}
              >
                <Icon name="search" className="text-sm" />
              </a>
              <a
                href="/contact"
                onClick={(e) => handleNavClick(e, '/contact')}
                className="group/contact press hidden md:inline-flex px-4 py-1.5 rounded-full text-xs font-normal whitespace-nowrap cursor-pointer transition-all"
                style={contactBg}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = contactHoverBg;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = contactBg.background;
                }}
              >
                Contact
                <span className="ml-1 inline-flex w-4 h-4 items-center justify-center">
                  <Icon name="arrow-up-right" className="text-xs transition-transform duration-500 group-hover/contact:translate-x-0.5 group-hover/contact:-translate-y-0.5" />
                </span>
              </a>

              {/* Mobile Hamburger */}
              <button
                className={`md:hidden w-10 h-10 flex items-center justify-center ${mobileMenuOpen ? 'text-hulma-green' : textColor} cursor-pointer`}
                onClick={() => { setMobileMenuOpen(!mobileMenuOpen); setMobileSubmenu(null); }}
                aria-label="Toggle menu"
              >
                <Icon name={mobileMenuOpen ? 'x' : 'menu'} className="text-2xl" />
              </button>
            </div>
          </div>
        </div>

        {/* Dropdown sheet (desktop), like apple.com: one frosted sheet, edge to
            edge, shared by every menu. It starts behind the pill bar (which sits
            on top, unchanged) and unfolds downward to the open menu's height,
            glides between menus, and folds back up on close. The content keeps
            the bar's width so it lines up with the logo. */}
        <div
          data-menu-panel
          className={`absolute inset-x-0 top-0 z-0 hidden md:block overflow-hidden ${isOpen ? '' : 'pointer-events-none'}`}
          onPointerEnter={cancelClose}
          style={{
            height: isOpen ? BAR_H + paneHeights[shownMenu] : BAR_H,
            opacity: isOpen ? 1 : 0,
            background: 'rgba(255, 255, 255, 0.9)',
            backdropFilter: 'blur(28px) saturate(180%)',
            WebkitBackdropFilter: 'blur(28px) saturate(180%)',
            boxShadow: isOpen ? '0 24px 48px -24px rgba(0, 0, 0, 0.18)' : 'none',
            transition: isOpen
              ? `height 520ms ${EASE}, opacity 240ms ease-out, box-shadow 520ms ${EASE}`
              : `height 380ms ${EASE}, opacity 260ms ease-in 80ms, box-shadow 300ms ease-in`,
          }}
        >
          <div className="relative mx-auto max-w-7xl px-4" style={{ marginTop: BAR_H }}>
            <div
              ref={inspiredPane}
              inert={!(isOpen && shownMenu === 'inspired')}
              className="absolute inset-x-4 top-0"
            >
              <InspiredDropdown
                on={isOpen && shownMenu === 'inspired'}
                navigate={navigate}
                onClose={closeNow}
              />
            </div>
            <div
              ref={aboutPane}
              inert={!(isOpen && shownMenu === 'about')}
              className="absolute inset-x-4 top-0"
            >
              <AboutDropdown on={isOpen && shownMenu === 'about'} onNavigate={handleNavClick} firstColWidth={aboutColW} />
            </div>
          </div>
        </div>
      </header>

      {/* Search Modal */}
      <SearchModal isOpen={searchModalOpen} onClose={() => setSearchModalOpen(false)} />

      {/* Mobile Menu Overlay */}
      <div
        className={`fixed inset-0 z-40 md:hidden transition-all duration-400 ${
          mobileMenuOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      >
        <div
          className="absolute inset-0 bg-black/25 backdrop-blur-md"
          onClick={() => { setMobileMenuOpen(false); setMobileSubmenu(null); }}
        />
        <div
          className={`absolute top-[88px] left-4 right-4 bg-white rounded-2xl shadow-2xl overflow-hidden transition-all duration-400 ${
            mobileMenuOpen ? 'translate-y-0 opacity-100' : '-translate-y-4 opacity-0'
          }`}
          style={{ maxHeight: 'calc(100vh - 110px)', overflowY: 'auto', border: '1px solid #E8E5E0' }}
        >
          <nav className="py-4">
            <a
              href="/"
              onClick={(e) => handleNavClick(e, '/')}
              className="flex items-center px-6 py-3.5 text-sm font-normal text-hulma-green hover:bg-hulma-ghost transition-colors cursor-pointer"
            >
              Home
            </a>

            {/* Products (its submenu is off for now) */}
            <a
              href="/coming-soon"
              onClick={(e) => handleNavClick(e, '/coming-soon')}
              className="flex items-center px-6 py-3.5 text-sm font-normal text-hulma-green hover:bg-hulma-ghost transition-colors cursor-pointer"
            >
              Products
            </a>

            {/* Get Inspired with submenu */}
            <div>
              <div className="flex items-center justify-between hover:bg-hulma-ghost transition-colors">
                <a
                  href="/projects"
                  onClick={(e) => handleNavClick(e, '/projects')}
                  className="flex-1 px-6 py-3.5 text-sm font-normal text-hulma-green cursor-pointer"
                >
                  Get Inspired
                </a>
                <button
                  className="px-4 py-3.5 text-hulma-green cursor-pointer"
                  onClick={() => setMobileSubmenu(mobileSubmenu === 'inspired' ? null : 'inspired')}
                  aria-label="Toggle inspired submenu"
                >
                  <span className={`w-5 h-5 flex items-center justify-center transition-transform duration-300 ${mobileSubmenu === 'inspired' ? 'rotate-180' : ''}`}>
                    <Icon name="chevron-down" className="text-sm" />
                  </span>
                </button>
              </div>
              <div
                className="grid"
                style={{
                  gridTemplateRows: mobileSubmenu === 'inspired' ? '1fr' : '0fr',
                  opacity: mobileSubmenu === 'inspired' ? 1 : 0,
                  transition: `grid-template-rows 420ms ${EASE}, opacity 300ms ease-out`,
                }}
                inert={mobileSubmenu !== 'inspired'}
              >
                <div className="overflow-hidden min-h-0">
                <div className="bg-hulma-ghost/50 py-2 px-6">
                  <p className="text-xs font-normal text-hulma-brown/60 mb-2 mt-1">By category</p>
                  {inspiredCategories.map((cat) => (
                    <a
                      key={cat}
                      href={`/projects?category=${encodeURIComponent(cat)}`}
                      onClick={(e) => {
                        e.preventDefault();
                        setMobileMenuOpen(false);
                        setMobileSubmenu(null);
                        navigate(`/projects?category=${encodeURIComponent(cat)}`);
                      }}
                      className="block py-2 text-sm text-hulma-green/80 hover:text-hulma-orange transition-colors cursor-pointer"
                    >
                      {cat}
                    </a>
                  ))}
                </div>
                </div>
              </div>
            </div>

            {/* About with submenu */}
            <div>
              <div className="flex items-center justify-between hover:bg-hulma-ghost transition-colors">
                <a
                  href="/about"
                  onClick={(e) => handleNavClick(e, '/about')}
                  className="flex-1 px-6 py-3.5 text-sm font-normal text-hulma-green cursor-pointer"
                >
                  About
                </a>
                <button
                  className="px-4 py-3.5 text-hulma-green cursor-pointer"
                  onClick={() => setMobileSubmenu(mobileSubmenu === 'about' ? null : 'about')}
                  aria-label="Toggle about submenu"
                >
                  <span className={`w-5 h-5 flex items-center justify-center transition-transform duration-300 ${mobileSubmenu === 'about' ? 'rotate-180' : ''}`}>
                    <Icon name="chevron-down" className="text-sm" />
                  </span>
                </button>
              </div>
              <div
                className="grid"
                style={{
                  gridTemplateRows: mobileSubmenu === 'about' ? '1fr' : '0fr',
                  opacity: mobileSubmenu === 'about' ? 1 : 0,
                  transition: `grid-template-rows 420ms ${EASE}, opacity 300ms ease-out`,
                }}
                inert={mobileSubmenu !== 'about'}
              >
                <div className="overflow-hidden min-h-0">
                  <div className="bg-hulma-ghost/50 py-2 px-6">
                    {ABOUT_LINKS.map((l) => (
                      <a
                        key={l.href}
                        href={l.href}
                        onClick={(e) => { setMobileSubmenu(null); handleNavClick(e, l.href); }}
                        className="block py-2 text-sm text-hulma-green/80 hover:text-hulma-orange transition-colors cursor-pointer"
                      >
                        {l.label}
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <a
              href="/faqs"
              onClick={(e) => handleNavClick(e, '/faqs')}
              className="flex items-center px-6 py-3.5 text-sm font-normal text-hulma-green hover:bg-hulma-ghost transition-colors cursor-pointer"
            >
              FAQs
            </a>

            <a
              href="/blog"
              onClick={(e) => handleNavClick(e, '/blog')}
              className="flex items-center px-6 py-3.5 text-sm font-normal text-hulma-green hover:bg-hulma-ghost transition-colors cursor-pointer"
            >
              Blog
            </a>

            {/* Mobile Contact Button */}
            <div className="px-6 pt-2 pb-4">
              <a
                href="/contact"
                onClick={(e) => handleNavClick(e, '/contact')}
                className="flex items-center justify-center w-full py-3 rounded-full text-sm font-normal text-white whitespace-nowrap cursor-pointer transition-all"
                style={{ background: '#766C62' }}
              >
                Contact
              </a>
            </div>
          </nav>
        </div>
      </div>

      {/* Desktop backdrop: softly blurs and dims the page behind an open menu */}
      <div
        className="fixed inset-0 z-40 hidden md:block"
        style={{
          opacity: isOpen ? 1 : 0,
          pointerEvents: isOpen ? 'auto' : 'none',
          background: 'rgba(30, 27, 24, 0.14)',
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter: 'blur(12px)',
          transition: `opacity ${isOpen ? 420 : 320}ms ${EASE}`,
        }}
        onClick={closeNow}
      />
    </>
  );
}

function ProductsDropdown({ navigate, onClose }: { navigate: ReturnType<typeof useNavigate>; onClose: () => void }) {
  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    e.preventDefault();
    onClose();
    navigate('/coming-soon');
  };

  const handleColorClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    onClose();
    navigate('/coming-soon');
  };

  return (
    <div className="flex">
      {/* Menu Columns */}
      <div className="flex-1 p-8 pb-5">
        <div className="grid grid-cols-4 gap-0">
          {/* Material Look */}
          <div className="flex flex-col">
            <h4 className="text-xs font-semibold uppercase tracking-widest text-hulma-brown mb-4">
              <a
                href="/coming-soon"
                onClick={(e) => handleClick(e, '/coming-soon')}
                className="cursor-pointer hover:text-hulma-orange transition-colors"
              >
                By Material Look
              </a>
            </h4>
            <ul className="space-y-2.5 flex-1">
              {productMenuData.materialLook.map((item) => (
                <li key={item}>
                  <a
                    href="/coming-soon"
                    onClick={(e) => handleClick(e, '/coming-soon')}
                    className="text-sm text-hulma-green/80 hover:text-hulma-orange transition-colors cursor-pointer"
                  >
                    {item}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Series */}
          <div className="flex flex-col">
            <h4 className="text-xs font-semibold uppercase tracking-widest text-hulma-brown mb-4">
              <a
                href="/coming-soon"
                onClick={(e) => handleClick(e, '/coming-soon')}
                className="cursor-pointer hover:text-hulma-orange transition-colors"
              >
                By Series
              </a>
            </h4>
            <ul className="space-y-2.5 flex-1">
              {productMenuData.series.map((item) => (
                <li key={item}>
                  <a
                    href="/coming-soon"
                    onClick={(e) => handleClick(e, '/coming-soon')}
                    className="text-sm text-hulma-green/80 hover:text-hulma-orange transition-colors cursor-pointer"
                  >
                    {item}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Colors */}
          <div className="flex flex-col">
            <h4 className="text-xs font-semibold uppercase tracking-widest text-hulma-brown mb-4">
              <a
                href="/coming-soon"
                onClick={handleColorClick}
                className="cursor-pointer hover:text-hulma-orange transition-colors"
              >
                By Color
              </a>
            </h4>
            <ul className="space-y-2.5 flex-1">
              {productMenuData.colors.map((item) => (
                <li key={item}>
                  <a
                    href="/coming-soon"
                    onClick={handleColorClick}
                    className="text-sm text-hulma-green/80 hover:text-hulma-orange transition-colors cursor-pointer"
                  >
                    {item}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* All Products */}
          <div className="flex flex-col">
            <h4 className="text-xs font-semibold uppercase tracking-widest text-hulma-brown mb-4">
              <a
                href="/coming-soon"
                onClick={handleColorClick}
                className="cursor-pointer hover:text-hulma-orange transition-colors"
              >
                View All Products
              </a>
            </h4>
            <div className="flex-1">
              <a
                href="/coming-soon"
                onClick={(e) => handleClick(e, '/coming-soon')}
                className="group flex items-center gap-2 mt-2 text-sm text-hulma-green/80 hover:text-hulma-orange transition-colors cursor-pointer"
              >
                Browse Everything
                <span className="w-4 h-4 flex items-center justify-center group-hover:translate-x-1 transition-transform">
                  <Icon name="arrow-right" className="text-sm" />
                </span>
              </a>
            </div>
          </div>
        </div>

        {/* Bottom "View All" row — uniform across all 4 columns */}
        <div className="grid grid-cols-4 gap-0 mt-6 pt-5 border-t border-hulma-brown/10">
          <a
            href="/coming-soon"
            onClick={(e) => handleClick(e, '/coming-soon')}
            className="text-xs font-semibold uppercase tracking-wider text-hulma-orange hover:text-hulma-brown transition-colors cursor-pointer"
          >
            View All Materials
          </a>
          <a
            href="/coming-soon"
            onClick={(e) => handleClick(e, '/coming-soon')}
            className="text-xs font-semibold uppercase tracking-wider text-hulma-orange hover:text-hulma-brown transition-colors cursor-pointer"
          >
            View All Series
          </a>
          <a
            href="/coming-soon"
            onClick={handleColorClick}
            className="text-xs font-semibold uppercase tracking-wider text-hulma-orange hover:text-hulma-brown transition-colors cursor-pointer"
          >
            View All Colors
          </a>
          <div />
        </div>
      </div>

      {/* Featured Image */}
      <div className="w-64 p-4 flex-shrink-0">
        <div className="relative w-full h-full rounded-xl overflow-hidden min-h-[220px]">
          <img
            src="/images/9bcb8ecbc7371b9a0570cc7d81344810.webp"
            alt="Featured product"
            className="w-full h-full object-cover object-top"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent"></div>
          <div className="absolute bottom-4 left-4">
            <span className="text-white text-sm font-medium">Featured</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// apple.com-style columns: a grey heading over big main links, then a smaller
// link column beside it.
const ABOUT_COLUMNS = [
  { heading: 'Work with us', links: [
    { href: '/contact', label: 'Contact us' },
    { href: '/book-presentation', label: 'Book a presentation' },
  ] },
] as const;

function AboutDropdown({
  on,
  onNavigate,
  firstColWidth,
}: {
  on: boolean;
  onNavigate: (e: React.MouseEvent<HTMLAnchorElement>, path: string) => void;
  /** Lines the "Work with us" column up under the Home link. */
  firstColWidth: number | null;
}) {
  return (
    <div className="px-6 pt-8 pb-12">
      <div className="flex">
        <div data-about-start className="flex-shrink-0 pr-6" style={{ ...reveal(on, 0), width: firstColWidth || 288 }}>
          <h4 className="text-xs font-normal text-hulma-brown/60 mb-3.5">About Hulma</h4>
          <ul className="space-y-2">
            {ABOUT_LINKS.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  onClick={(e) => onNavigate(e, l.href)}
                  className="text-xl font-semibold tracking-tight text-hulma-green hover:text-hulma-orange transition-colors cursor-pointer"
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
        {ABOUT_COLUMNS.map((col, i) => (
          <div key={col.heading} className="min-w-[10rem]" style={reveal(on, i + 1)}>
            <h4 className="text-xs font-normal text-hulma-brown/60 mb-3.5">{col.heading}</h4>
            <ul className="space-y-2">
              {col.links.map((l) => (
                <li key={l.href}>
                  <a
                    href={l.href}
                    onClick={(e) => onNavigate(e, l.href)}
                    className="text-[13px] font-normal text-hulma-green hover:text-hulma-orange transition-colors cursor-pointer"
                  >
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}

function InspiredDropdown({
  on,
  navigate,
  onClose,
}: {
  on: boolean;
  navigate: ReturnType<typeof useNavigate>;
  onClose: () => void;
}) {
  const { projects } = useProjects();
  const inspiredCategories = useProjectCategories();
  const featured = projects.filter((p) => p.featured);
  const featuredProjects = (featured.length ? featured : projects).slice(0, 4);

  const handleProjectClick = (e: React.MouseEvent<HTMLAnchorElement>, projectSlug: string) => {
    e.preventDefault();
    onClose();
    navigate(`/project/${projectSlug}`);
  };

  const handleInspirationClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    onClose();
    navigate('/projects');
  };

  const handleCategoryClick = (e: React.MouseEvent<HTMLAnchorElement>, category: string) => {
    e.preventDefault();
    onClose();
    navigate(`/projects?category=${encodeURIComponent(category)}`);
  };

  return (
    // One grid with three rows (headings, list/photos, links/names), so "View
    // all projects" always sits on the same line as the project names. Each
    // card spans the last two rows through a subgrid.
    <div className="px-6 pt-8 pb-12">
      <div className="grid grid-cols-[13rem_repeat(4,minmax(0,1fr))] gap-x-4">
        {/* Categories column */}
        <h4 className="col-start-1 row-start-1 mr-4 text-xs font-normal text-hulma-brown/60 mb-3.5" style={reveal(on, 0)}>
          <a
            href="/projects"
            onClick={handleInspirationClick}
            className="cursor-pointer hover:text-hulma-orange transition-colors"
          >
            By category
          </a>
        </h4>
        <ul className="col-start-1 row-start-2 mr-4 space-y-2" style={reveal(on, 0)}>
          {inspiredCategories.map((cat) => (
            <li key={cat}>
              <a
                href={`/projects?category=${encodeURIComponent(cat)}`}
                onClick={(e) => handleCategoryClick(e, cat)}
                className="text-[13px] font-normal text-hulma-green hover:text-hulma-orange transition-colors cursor-pointer"
              >
                {cat}
              </a>
            </li>
          ))}
        </ul>
        <div className="col-start-1 row-start-3 mr-4 mt-2 text-xs" style={reveal(on, 0)}>
          <a
            href="/projects"
            onClick={handleInspirationClick}
            className="text-xs font-medium text-hulma-orange hover:text-hulma-brown transition-colors cursor-pointer"
          >
            View all projects
          </a>
        </div>

        {/* Featured projects */}
        <h4 className="col-start-2 col-span-4 row-start-1 text-xs font-normal text-hulma-brown/60 mb-3.5" style={reveal(on, 1)}>
          Featured projects
        </h4>
        {featuredProjects.map((project, i) => (
          <a
            key={project.id}
            href={`/project/${project.slug}`}
            onClick={(e) => handleProjectClick(e, project.slug)}
            className="group cursor-pointer grid grid-rows-subgrid row-start-2 row-span-2"
            style={{ ...reveal(on, i + 2), gridColumnStart: i + 2 }}
          >
            <div className="self-start relative aspect-[4/3] w-full rounded-lg overflow-hidden">
              <img
                src={project.image}
                alt={project.name}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                style={{ objectPosition: project.imagePosition || 'top' }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            </div>
            <div className="mt-2">
              <p className="text-xs font-medium text-hulma-green group-hover:text-hulma-orange transition-colors">
                {project.name}
              </p>
              <p className="text-[11px] text-hulma-brown/70">{project.location}</p>
            </div>
          </a>
        ))}
      </div>
    </div>
  );
}
