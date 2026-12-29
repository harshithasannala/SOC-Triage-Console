import { useEffect, useRef, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAnalysts, useHealth, useSetScenario } from '../api/queries';
import { Banner } from '../components/Banner';
import { Button } from '../components/Button';
import { Select } from '../components/Field';
import { scenarioLabels } from '../labels';
import { setCurrentAnalystId, useCurrentAnalystId } from './currentAnalyst';
import { ErrorBoundary } from './ErrorBoundary';
import { useShortcuts } from './shortcuts';
import { ShortcutsDialog } from './ShortcutsDialog';
import styles from './Layout.module.css';

const SCREENS = [
  { path: '/dashboard', label: 'Dashboard' },
  { path: '/alerts', label: 'Alert queue' },
  { path: '/cases', label: 'Cases' },
  { path: '/system', label: 'System' },
];

export function Layout() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const main = useRef<HTMLElement>(null);
  const isFirstScreen = useRef(true);
  const [showsShortcuts, setShowsShortcuts] = useState(false);
  /** The screen the phone menu was opened on, so going to another screen closes it. */
  const [menuOpenedOn, setMenuOpenedOn] = useState<string | null>(null);
  const isMenuOpen = menuOpenedOn === pathname;
  const closeMenu = () => setMenuOpenedOn(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const analystId = useCurrentAnalystId();
  const analysts = useAnalysts();
  const health = useHealth();
  const setScenario = useSetScenario();

  useShortcuts({
    ...Object.fromEntries(SCREENS.map((screen, index) => [String(index + 1), () => navigate(screen.path)])),
    '?': () => setShowsShortcuts(true),
  });

  // Move focus to the new screen, so keyboard and screen-reader users do not stay on the old link.
  // The queue puts focus back on the last alert by itself, and that is left alone.
  useEffect(() => {
    if (isFirstScreen.current) {
      isFirstScreen.current = false;
      return;
    }
    if (main.current?.contains(document.activeElement)) return;
    main.current?.focus();
    window.scrollTo(0, 0);
  }, [pathname]);

  const scenario = health.data?.scenario ?? 'normal';

  return (
    <>
      <a
        className={styles.skip}
        href="#main"
        onClick={(event) => {
          event.preventDefault();
          main.current?.focus();
        }}
      >
        Skip to content
      </a>
      <div
        className={styles.top}
        onKeyDown={(event) => {
          if (event.key !== 'Escape' || !isMenuOpen) return;
          closeMenu();
          menuButton.current?.focus();
        }}
        onBlur={(event) => {
          if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) closeMenu();
        }}
      >
        <p className={styles.product}>SOC triage</p>
        <Button
          ref={menuButton}
          className={styles.menuButton}
          aria-expanded={isMenuOpen}
          aria-controls="menu"
          onClick={() => setMenuOpenedOn(isMenuOpen ? null : pathname)}
        >
          <svg width="1rem" height="1rem" viewBox="0 0 16 16" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d={isMenuOpen ? 'M3 3l10 10M13 3L3 13' : 'M1 3h14M1 8h14M1 13h14'} />
          </svg>
          Menu
        </Button>
        <div id="menu" className={`${styles.menu} ${isMenuOpen ? styles.isOpen : ''}`}>
          <nav aria-label="Screens" className={styles.nav}>
            {SCREENS.map((screen, index) => (
              <NavLink
                key={screen.path}
                to={screen.path}
                onClick={closeMenu}
                aria-keyshortcuts={String(index + 1)}
                className={({ isActive }) => `${styles.link} ${isActive ? styles.current : ''}`}
              >
                {screen.label}
              </NavLink>
            ))}
          </nav>
          <Button
            variant="quiet"
            shortcut="?"
            onClick={() => {
              closeMenu();
              setShowsShortcuts(true);
            }}
          >
            Shortcuts
          </Button>
          {analysts.data && (
            <Select
              label="Working as"
              hideLabel
              title="Working as"
              value={analystId}
              onChange={(event) => setCurrentAnalystId(event.target.value)}
              options={analysts.data.map((analyst) => ({ value: analyst.id, label: analyst.name }))}
            />
          )}
        </div>
      </div>
      {isMenuOpen && <div className={styles.backdrop} onClick={closeMenu} />}

      {health.isError && <Banner tone="danger">Connection lost. The numbers on this page may be out of date.</Banner>}
      {scenario !== 'normal' && (
        <Banner
          tone="warning"
          action={<Button onClick={() => setScenario.mutate('normal')}>Return to normal</Button>}
        >
          Test scenario is on: {scenarioLabels[scenario]}.
        </Banner>
      )}

      <main id="main" ref={main} tabIndex={-1} className={styles.main}>
        <ErrorBoundary key={pathname}>
          <Outlet />
        </ErrorBoundary>
      </main>

      {showsShortcuts && <ShortcutsDialog onClose={() => setShowsShortcuts(false)} />}
    </>
  );
}
