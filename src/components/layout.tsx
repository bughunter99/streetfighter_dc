import { ReactNode } from 'react';
import { Link, useLocation } from 'wouter';

const NAV_ITEMS = [
  { label: 'OVERVIEW', path: '/' },
  { label: 'ROSTER', path: '/characters' },
  { label: 'COMBAT', path: '/combat' },
  { label: 'PLAY', path: '/demo' },
];

export default function Layout({ children }: { children: ReactNode }) {
  const [loc] = useLocation();
  const isDemo = loc === '/demo';

  return (
    <div style={{ minHeight: '100vh', background: 'hsl(var(--background))' }}>
      {/* CRT effects */}
      <div className="crt-overlay" />
      <div className="crt-vignette" />

      {/* Header */}
      <header style={{
        position: 'sticky', top: 0, zIndex: 50,
        background: 'hsl(220 30% 3% / 0.95)',
        borderBottom: '2px solid hsl(var(--primary) / 0.4)',
        backdropFilter: 'blur(8px)',
      }}>
        <div style={{
          maxWidth: isDemo ? '100%' : '80rem',
          margin: '0 auto',
          padding: '0 1.5rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          height: '64px',
        }}>
          {/* Logo */}
          <Link href="/">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer' }}>
              <span className="font-pixel glow-red" style={{
                fontSize: '1.75rem',
                color: 'hsl(var(--primary))',
                letterSpacing: '0.1em',
              }}>SDF</span>
              <div style={{ lineHeight: 1.2 }}>
                <div className="font-pixel" style={{ fontSize: '0.55rem', color: 'hsl(var(--foreground))', letterSpacing: '0.15em' }}>
                  STREET DUEL FIGHTER
                </div>
                <div style={{ fontSize: '0.65rem', color: 'hsl(var(--muted-foreground))', fontFamily: 'Inter, sans-serif' }}>
                  DESIGN DOCUMENT
                </div>
              </div>
            </div>
          </Link>

          {/* Nav */}
          <nav style={{ display: 'flex', gap: '0.25rem' }}>
            {NAV_ITEMS.map(item => {
              const active = item.path === '/' ? loc === '/' : loc.startsWith(item.path);
              return (
                <Link key={item.path} href={item.path}>
                  <span className="font-pixel" style={{
                    fontSize: '0.6rem',
                    padding: '0.5rem 0.75rem',
                    cursor: 'pointer',
                    color: active ? 'hsl(var(--secondary))' : 'hsl(var(--muted-foreground))',
                    borderBottom: active ? '2px solid hsl(var(--secondary))' : '2px solid transparent',
                    filter: active ? 'drop-shadow(0 0 6px hsl(var(--secondary)))' : 'none',
                    transition: 'all 0.2s',
                    letterSpacing: '0.12em',
                    display: 'block',
                  }}>
                    {item.label}
                  </span>
                </Link>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Main content */}
      <main style={isDemo ? {} : { maxWidth: '80rem', margin: '0 auto', padding: '1.5rem' }}>
        {children}
      </main>

      {/* Footer */}
      {!isDemo && (
        <footer style={{
          borderTop: '2px solid hsl(var(--muted))',
          padding: '1.5rem',
          marginTop: '3rem',
          textAlign: 'center',
          background: 'hsl(220 30% 3%)',
        }}>
          <div className="font-pixel blink" style={{
            color: 'hsl(var(--primary))',
            fontSize: '0.75rem',
            marginBottom: '1rem',
            letterSpacing: '0.2em',
          }}>
            INSERT COIN
          </div>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
            <div style={{ width: '40px', height: '6px', background: '#3b82f6', borderRadius: '2px' }} />
            <div style={{ width: '40px', height: '6px', background: '#eab308', borderRadius: '2px' }} />
            <div style={{ width: '40px', height: '6px', background: '#ef4444', borderRadius: '2px' }} />
          </div>
          <p style={{ fontSize: '0.65rem', color: 'hsl(var(--muted-foreground))', fontFamily: 'Inter, sans-serif' }}>
            © KOMBAT FORGE STUDIOS — A FAN-MADE TRIBUTE · GAME DESIGN DOCUMENT V1.0
          </p>
        </footer>
      )}
    </div>
  );
}
