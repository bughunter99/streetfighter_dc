import { useState, useEffect, useRef, useCallback } from 'react';

const COMBO_SEQUENCE = ['s', 'd', 'j'] as const;
const COMBO_TIMEOUT = 800;

type KeyDisplay = { key: string; color: string };

const KEY_COLORS: Record<string, string> = {
  s: 'hsl(var(--secondary))',
  d: 'hsl(var(--secondary))',
  j: 'hsl(var(--accent))',
};

export default function Combat() {
  const [pressedKeys, setPressedKeys] = useState<string[]>([]);
  const [comboCount, setComboCount] = useState(0);
  const [showShockwave, setShowShockwave] = useState(false);
  const [showCyanFlash, setShowCyanFlash] = useState(false);
  const [shockwaveText, setShockwaveText] = useState(false);
  const [kazuoShake, setKazuoShake] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const inputBufferRef = useRef<string[]>([]);

  const resetInput = useCallback(() => {
    inputBufferRef.current = [];
    setPressedKeys([]);
  }, []);

  const triggerShockwave = useCallback(() => {
    setComboCount(prev => prev + 1);
    setKazuoShake(true);
    setShowShockwave(true);
    setShowCyanFlash(true);
    setShockwaveText(true);
    setTimeout(() => setKazuoShake(false), 400);
    setTimeout(() => setShowShockwave(false), 1200);
    setTimeout(() => setShowCyanFlash(false), 500);
    setTimeout(() => setShockwaveText(false), 1400);
    inputBufferRef.current = [];
    setPressedKeys([]);
  }, []);

  useEffect(() => {
    const ALLOWED = new Set(['s', 'd', 'j', 'a', 'w', 'k', 'n', 'm']);
    const onKey = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      if (!ALLOWED.has(key)) return;

      // Reset timer
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(resetInput, COMBO_TIMEOUT);

      // Update buffer (keep last 3)
      inputBufferRef.current = [...inputBufferRef.current, key].slice(-3);
      setPressedKeys([...inputBufferRef.current]);

      // Check combo
      const buf = inputBufferRef.current;
      if (buf.length >= 3) {
        const last3 = buf.slice(-3);
        if (last3[0] === 's' && last3[1] === 'd' && last3[2] === 'j') {
          triggerShockwave();
        }
      }
    };

    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [resetInput, triggerShockwave]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>

      {/* (A) Header */}
      <section>
        <h1 className="font-pixel glow-cyan" style={{
          color: 'hsl(var(--secondary))',
          fontSize: 'clamp(1rem, 3vw, 1.8rem)',
          letterSpacing: '0.12em',
          marginBottom: '0.75rem',
        }}>
          COMBAT SYSTEM
        </h1>
        <p style={{ color: 'hsl(var(--muted-foreground))', fontSize: '1rem', lineHeight: 1.7, maxWidth: '600px' }}>
          격투 게임의 진수를 4버튼 체계와 캔슬 기반의 콤보 시스템으로 풀어냅니다.
        </p>
      </section>

      {/* (B) 2-column: button layout + special commands */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem' }}>
        {/* 4-Button Layout */}
        <div style={{
          background: 'hsl(var(--card))',
          border: '4px solid hsl(var(--muted))',
          padding: '1.5rem',
        }}>
          <h2 className="font-pixel" style={{ color: 'hsl(var(--accent))', fontSize: '0.7rem', letterSpacing: '0.15em', marginBottom: '1.25rem' }}>
            4-BUTTON LAYOUT
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {[
              { code: 'LP', desc: '약펀치', key: 'J', color: '#3b82f6', dark: '#1d4ed8' },
              { code: 'HP', desc: '강펀치', key: 'K', color: '#1d4ed8', dark: '#1e3a8a' },
              { code: 'LK', desc: '약킥',   key: 'N', color: '#ef4444', dark: '#b91c1c' },
              { code: 'HK', desc: '강킥',   key: 'M', color: '#b91c1c', dark: '#7f1d1d' },
            ].map(btn => (
              <div key={btn.code} style={{
                display: 'flex', alignItems: 'center', gap: '1rem',
                background: 'hsl(220 20% 8%)',
                padding: '0.75rem 1rem',
                border: `2px solid ${btn.color}44`,
              }}>
                <span className="font-pixel" style={{ color: btn.color, fontSize: '0.65rem', minWidth: '30px' }}>{btn.code}</span>
                <span style={{ color: 'hsl(var(--muted-foreground))', fontSize: '0.85rem', flex: 1 }}>{btn.desc}</span>
                <span style={{
                  background: btn.color,
                  color: '#fff',
                  fontFamily: 'monospace',
                  fontWeight: 'bold',
                  fontSize: '0.9rem',
                  width: '32px', height: '32px',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  border: `2px solid ${btn.dark}`,
                  borderRadius: '4px',
                }}>
                  {btn.key}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Special Commands */}
        <div style={{
          background: 'hsl(var(--card))',
          border: '4px solid hsl(var(--muted))',
          padding: '1.5rem',
        }}>
          <h2 className="font-pixel" style={{ color: 'hsl(var(--accent))', fontSize: '0.7rem', letterSpacing: '0.15em', marginBottom: '0.5rem' }}>
            SPECIAL COMMANDS
          </h2>
          <p style={{ color: 'hsl(var(--muted-foreground))', fontSize: '0.75rem', marginBottom: '1.25rem' }}>
            순차 입력 800ms 이내
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {[
              { name: 'SHOCKWAVE', keys: ['S', 'D', 'J'], color: 'hsl(var(--secondary))' },
              { name: 'FLAME UPPER', keys: ['D', 'S', 'K'], color: 'hsl(var(--primary))' },
              { name: 'CYCLONE KICK', keys: ['S', 'A', 'M'], color: 'hsl(var(--accent))' },
            ].map(cmd => (
              <div key={cmd.name} style={{
                background: 'hsl(220 20% 8%)',
                padding: '0.75rem 1rem',
                borderLeft: `4px solid ${cmd.color}`,
              }}>
                <div className="font-pixel" style={{ color: cmd.color, fontSize: '0.6rem', marginBottom: '0.5rem', letterSpacing: '0.12em' }}>
                  {cmd.name}
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                  {cmd.keys.map((k, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <span style={{
                        background: cmd.color,
                        color: 'hsl(220 30% 5%)',
                        fontFamily: 'monospace',
                        fontWeight: 'bold',
                        fontSize: '1rem',
                        width: '36px', height: '36px',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        borderRadius: '4px',
                      }}>{k}</span>
                      {i < cmd.keys.length - 1 && (
                        <span style={{ color: 'hsl(var(--muted-foreground))', fontSize: '0.8rem' }}>→</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* (C) Command Trainer */}
      <div style={{
        background: 'hsl(var(--card))',
        border: '4px solid hsl(var(--secondary) / 0.5)',
        padding: '2rem',
        position: 'relative',
        overflow: 'hidden',
      }}>
        {/* Cyan flash overlay */}
        {showCyanFlash && (
          <div className="cyan-flash" style={{
            position: 'absolute', inset: 0,
            background: 'hsl(var(--secondary) / 0.3)',
            pointerEvents: 'none',
            zIndex: 10,
          }} />
        )}

        <h2 className="font-pixel" style={{ color: 'hsl(var(--secondary))', fontSize: '0.7rem', letterSpacing: '0.15em', marginBottom: '0.5rem' }}>
          COMMAND TRAINER
        </h2>
        <p style={{ color: 'hsl(var(--muted-foreground))', fontSize: '0.85rem', marginBottom: '1.5rem' }}>
          키보드로 <strong style={{ color: 'hsl(var(--secondary))' }}>S → D → J</strong> 를 800ms 이내에 입력하세요. SHOCKWAVE가 발동됩니다!
        </p>

        <div style={{ position: 'relative', minHeight: '200px' }}>
          {/* Kazuo portrait */}
          <div style={{
            position: 'absolute', left: '1rem', bottom: 0,
            width: '120px', height: '180px',
            transform: kazuoShake ? 'scale(1.1) rotate(3deg)' : 'scale(1)',
            transition: 'transform 0.1s',
          }}>
            <img
              src="/assets/characters/kazuo.png"
              alt="Kazuo"
              style={{ width: '100%', height: '100%', objectFit: 'contain', imageRendering: 'pixelated' }}
              onError={e => {
                const img = e.target as HTMLImageElement;
                img.style.display = 'none';
                (img.nextSibling as HTMLElement).style.display = 'flex';
              }}
            />
            <div style={{
              display: 'none', width: '100%', height: '100%',
              alignItems: 'center', justifyContent: 'center',
              background: 'hsl(220 20% 12%)',
              border: '2px solid hsl(var(--primary))',
            }}>
              <span className="font-pixel" style={{ color: 'hsl(var(--primary))', fontSize: '2rem' }}>K</span>
            </div>
          </div>

          {/* Energy ball */}
          {showShockwave && (
            <div className="energy-ball" style={{
              position: 'absolute',
              bottom: '60px',
              left: '30%',
              width: '40px', height: '40px',
              borderRadius: '50%',
              background: 'radial-gradient(circle, white, hsl(var(--secondary)))',
              boxShadow: '0 0 16px hsl(var(--secondary)), 0 0 32px hsl(var(--secondary) / 0.6)',
            }} />
          )}

          {/* SHOCKWAVE text */}
          {shockwaveText && (
            <div style={{
              position: 'absolute', top: '1rem', left: '50%',
              transform: 'translateX(-50%)',
              textAlign: 'center',
              animation: 'vsAppear 0.3s ease-out',
            }}>
              <span className="font-pixel glow-cyan" style={{
                color: 'hsl(var(--secondary))',
                fontSize: 'clamp(1rem, 3vw, 1.5rem)',
                letterSpacing: '0.15em',
                display: 'block',
              }}>
                SHOCKWAVE!
              </span>
            </div>
          )}

          {/* Combo counter */}
          {comboCount > 0 && (
            <div style={{
              position: 'absolute', top: '0', right: '0',
              textAlign: 'right',
              animation: 'pulse 0.5s ease-out',
            }}>
              <span className="font-pixel" style={{
                color: 'hsl(var(--accent))',
                fontSize: '1.5rem',
                display: 'block',
                filter: 'drop-shadow(0 0 8px hsl(var(--accent)))',
              }}>
                {comboCount} HITS!
              </span>
            </div>
          )}
        </div>

        {/* Key input display */}
        <div style={{
          marginTop: '1.5rem',
          padding: '1rem',
          background: 'hsl(220 20% 5%)',
          border: '2px solid hsl(var(--muted))',
          display: 'flex',
          gap: '0.75rem',
          alignItems: 'center',
          minHeight: '60px',
        }}>
          <span className="font-pixel" style={{ color: 'hsl(var(--muted-foreground))', fontSize: '0.5rem', marginRight: '0.5rem' }}>
            INPUT:
          </span>
          {pressedKeys.length === 0 ? (
            <span style={{ color: 'hsl(var(--muted-foreground))', fontSize: '0.8rem' }}>키보드를 눌러보세요...</span>
          ) : (
            pressedKeys.map((k, i) => {
              const isCombo = k === COMBO_SEQUENCE[i];
              return (
                <span key={i} style={{
                  background: isCombo ? 'hsl(var(--secondary))' : 'hsl(var(--muted))',
                  color: isCombo ? 'hsl(220 30% 5%)' : 'hsl(var(--foreground))',
                  fontFamily: 'monospace',
                  fontWeight: 'bold',
                  fontSize: '1.2rem',
                  width: '44px', height: '44px',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  border: isCombo ? '2px solid white' : '2px solid hsl(var(--muted))',
                  textTransform: 'uppercase',
                }}>
                  {k}
                </span>
              );
            })
          )}
        </div>

        <p style={{ marginTop: '0.75rem', color: 'hsl(var(--muted-foreground))', fontSize: '0.75rem' }}>
          현재 트레이닝 커맨드: <span className="font-pixel" style={{ color: 'hsl(var(--accent))' }}>S → D → J</span> (SHOCKWAVE)
        </p>
      </div>
    </div>
  );
}
