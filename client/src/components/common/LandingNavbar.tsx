import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import AuthThemeToggle from '@/components/common/AuthThemeToggle';
import BrandLogo from '@/components/common/BrandLogo';
import { useAuth } from '@/contexts/useAuth';
import { useTheme } from '@/contexts/useTheme';

const navItems = [
  { id: 'reflection', label: 'Reflection' },
  { id: 'energy', label: 'Energy' },
  { id: 'guidance', label: 'Guidance' },
  { id: 'about', label: 'About' },
] as const;

export default function LandingNavbar() {
  const { isAuthenticated } = useAuth();
  const { isDarkMode } = useTheme();
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState<(typeof navItems)[number]['id']>('reflection');
  const primaryCtaPath = useMemo(() => (isAuthenticated ? '/dashboard' : '/register'), [isAuthenticated]);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    let sectionObserver: IntersectionObserver | undefined;
    const mutationObserver = new MutationObserver(() => observeSections());
    const observeSections = () => {
      if (sectionObserver) return;
      const sections = navItems
        .map(({ id }) => document.getElementById(id))
        .filter((section): section is HTMLElement => section !== null);
      if (!sections.length) return;

      sectionObserver = new IntersectionObserver((entries) => {
        const visibleEntry = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visibleEntry?.target.id) {
          setActiveSection(visibleEntry.target.id as (typeof navItems)[number]['id']);
        }
      }, { rootMargin: '-20% 0px -55% 0px', threshold: [0.2, 0.35, 0.5, 0.7] });

      sections.forEach((section) => sectionObserver?.observe(section));
      mutationObserver.disconnect();
    };

    observeSections();
    mutationObserver.observe(document.body, { childList: true, subtree: true });
    return () => {
      mutationObserver.disconnect();
      sectionObserver?.disconnect();
    };
  }, []);

  return (
    <nav className={`fixed left-0 top-0 z-50 w-full border-b border-primary/10 bg-white/30 backdrop-blur-sm transition-all duration-300 dark:border-white/10 dark:bg-[#15201a]/70 ${isScrolled ? 'py-2 shadow-sm dark:shadow-black/20' : 'py-4'}`}>
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-16">
        <Link className="shrink-0" to="/">
          <BrandLogo
            className="gap-2"
            iconClassName="h-8 w-8 md:h-9 md:w-9"
            titleClassName="text-xl md:text-2xl"
            tone={isDarkMode ? 'light' : 'brand'}
            withWordmark
          />
        </Link>

        <div className="hidden flex-1 items-center justify-center md:flex">
          <div className="flex items-center gap-8 lg:gap-10">
            {navItems.map(({ id, label }) => {
              const isActive = activeSection === id;
              return (
                <a
                  key={id}
                  className={`border-b-2 pb-1 font-body-md text-body-md transition-colors duration-300 ${
                    isActive
                      ? 'border-primary font-bold text-primary dark:border-primary-fixed dark:text-primary-fixed'
                      : 'border-transparent font-medium text-on-surface-variant hover:text-primary dark:text-outline-variant dark:hover:text-primary-fixed'
                  }`}
                  href={`#${id}`}
                  onClick={() => setActiveSection(id)}
                >
                  {label}
                </a>
              );
            })}
          </div>
        </div>

        <div className="flex items-center justify-between gap-3">
          <AuthThemeToggle className="shrink-0" showLabel={false} />
          <Link
            className="hidden rounded-full bg-primary-container px-6 py-2 font-label-md text-label-md text-on-primary-container transition-all duration-200 hover:opacity-80 sm:inline-flex"
            to={primaryCtaPath}
          >
            Start now
          </Link>
        </div>
      </div>
    </nav>
  );
}
