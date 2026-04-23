import { useState, useCallback } from 'react';
import { ROSTER } from '../data/roster';

// Maps character id to color accent for overview display
const CHAR_COLORS: Record<string, string> = {
  kazuo: '#ef4444', riku: '#f97316', 'mei-lin': '#ec4899',
  cole: '#22d3ee', volt: '#a3e635', boris: '#8b5cf6',
  ravi: '#fbbf24', goro: '#6b7280',
};

type MatchState = 'idle' | 'sliding' | 'vs' | 'fight';

export default function Overview() {
  const [matchState, setMatchState] = useState<MatchState>('idle');
  const [p1, setP1] = useState(ROSTER[0]);
  const [p2, setP2] = useState(ROSTER[1]);

  const startMatch = useCallback(() => {
    const shuffled = [...ROSTER].sort(() => Math.random() - 0.5);
    setP1(shuffled[0]);
    setP2(shuffled[1]);
    setMatchState('sliding');
    setTimeout(() => setMatchState('vs'), 500);
    setTimeout(() => setMatchState('fight'), 1200);
  }, []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '3rem' }}>

      {/* (A) Hero Section */}
      <section style={{
        position: 'relative', borderRadius: '0.75rem',
        border: '4px solid hsl(var(--primary) / 0.5)',
        overflow: 'hidden',
        aspectRatio: '21/9',
        minHeight: '280px',
        background: 'hsl(220 30% 8%)',
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
      }}>
        {/* Background stage image */}
        <img
          src="/assets/stages/japan.png"
          alt=""
          style={{
            position: 'absolute', inset: 0, width: '100%', height: '100%',
            objectFit: 'cover', opacity: 0.5, mixBlendMode: 'luminosity',
          }}
          onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }}
        />
        {/* Gradient overlay */}
        <div style={{
          position: 'absolute', inset: 0,
          background: 'linear-gradient(to top, hsl(220 30% 5%) 0%, transparent 50%, hsl(220 30% 5% / 0.3) 100%)',
        }} />

        {/* Title */}
        <div style={{ position: 'relative', textAlign: 'center', padding: '0 1rem' }}>
          <h1 className="font-pixel" style={{
            fontSize: 'clamp(1.5rem, 5vw, 4.5rem)',
            background: 'linear-gradient(to bottom, hsl(var(--accent)), hsl(var(--primary)))',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
            letterSpacing: '0.08em', margin: 0,
            filter: 'drop-shadow(0 0 20px hsl(var(--primary) / 0.6))',
          }}>
            STREET DUEL FIGHTER
          </h1>
          <p style={{
            color: 'hsl(var(--foreground) / 0.8)',
            fontSize: 'clamp(0.75rem, 1.5vw, 1rem)',
            maxWidth: '600px', margin: '1rem auto 0',
            lineHeight: 1.7,
          }}>
            대전 격투 게임의 장르를 확립하고 아케이드 시장의 르네상스를 이끌어낼 혁명적인 프로젝트.
            8명의 개성 넘치는 전사들이 최강의 자리를 놓고 격돌합니다.
          </p>
        </div>

        {/* Bottom character lineup */}
        <div style={{
          position: 'absolute', bottom: 0, left: 0, right: 0,
          display: 'flex', justifyContent: 'center', gap: '0',
          alignItems: 'flex-end', pointerEvents: 'none',
        }}>
          {(['kazuo', 'mei-lin', 'cole', 'riku'] as const).map((id, i) => (
            <div key={id} style={{
              width: '12%', maxWidth: '100px',
              transform: i === 1 ? 'scale(1.15)' : 'scale(1)',
              filter: i === 1 ? 'drop-shadow(0 0 12px hsl(var(--accent) / 0.5))' : 'none',
            }}>
              <CharacterSilhouette id={id} flip={i < 2} />
            </div>
          ))}
        </div>
      </section>

      {/* (B) Core USP */}
      <section>
        <h2 className="font-pixel" style={{ color: 'hsl(var(--secondary))', fontSize: '0.9rem', marginBottom: '1.5rem', letterSpacing: '0.15em' }}>
          CORE CONCEPT
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.5rem' }}>
          {[
            {
              num: '01', title: '4-BUTTON SYSTEM',
              body: '약/강 펀치와 약/강 킥, 단순하지만 깊이 있는 4버튼 체계로 누구나 쉽게 시작하고 깊이 있게 마스터할 수 있습니다.',
            },
            {
              num: '02', title: 'COMBO MECHANIC',
              body: '연속적인 공격이 히트하는 콤보 시스템을 통해 숙련도에 따른 확실한 보상과 화려한 연출을 자랑합니다.',
            },
            {
              num: '03', title: 'DIVERSE CAST',
              body: '각기 다른 체형, 스피드, 고유 필살기를 가진 8명의 매력적인 캐릭터로 전 세계 유저의 취향을 만족시킵니다.',
            },
          ].map(card => (
            <div key={card.num} style={{
              background: 'hsl(var(--card))',
              border: '4px solid hsl(var(--primary) / 0.3)',
              borderRadius: '0',
              padding: '1.5rem',
              position: 'relative',
              overflow: 'hidden',
            }}>
              <div className="font-pixel" style={{
                position: 'absolute', top: '-0.5rem', left: '1rem',
                fontSize: '4rem', color: 'hsl(var(--muted))', lineHeight: 1,
                userSelect: 'none',
              }}>{card.num}</div>
              <div style={{ position: 'relative' }}>
                <h3 className="font-pixel" style={{ color: 'hsl(var(--accent))', fontSize: '0.7rem', marginBottom: '0.75rem', letterSpacing: '0.1em' }}>
                  {card.title}
                </h3>
                <p style={{ color: 'hsl(var(--muted-foreground))', fontSize: '0.9rem', lineHeight: 1.7, margin: 0 }}>
                  {card.body}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* (C) Matchup Simulator */}
      <section style={{
        background: 'hsl(var(--card))',
        border: '4px solid hsl(var(--muted))',
        borderRadius: '0',
        padding: '2rem',
      }}>
        <h2 className="font-pixel" style={{ color: 'hsl(var(--accent))', fontSize: '0.8rem', textAlign: 'center', marginBottom: '1.5rem', letterSpacing: '0.15em' }}>
          MATCHUP SIMULATOR
        </h2>

        {matchState === 'idle' ? (
          <div style={{ textAlign: 'center' }}>
            <button
              onClick={startMatch}
              className="font-pixel pulse-glow"
              style={{
                background: 'hsl(var(--primary))',
                color: '#fff',
                border: '4px solid hsl(var(--accent))',
                padding: '1rem 2.5rem',
                fontSize: '0.8rem',
                cursor: 'pointer',
                letterSpacing: '0.2em',
              }}
            >
              INSERT COIN
            </button>
          </div>
        ) : (
          <div>
            <div style={{
              display: 'grid', gridTemplateColumns: '1fr auto 1fr',
              alignItems: 'center', gap: '1rem', minHeight: '160px',
            }}>
              {/* P1 */}
              <div className={matchState === 'sliding' ? 'slide-in-left' : ''} style={{ textAlign: 'center' }}>
                <FighterCard fighter={p1} side="P1" color={CHAR_COLORS[p1.id]} />
              </div>

              {/* VS / FIGHT */}
              <div style={{ textAlign: 'center' }}>
                {matchState === 'vs' && (
                  <span className="font-pixel vs-appear" style={{
                    fontSize: 'clamp(2rem, 5vw, 3.5rem)',
                    background: 'linear-gradient(to bottom, hsl(var(--accent)), hsl(var(--primary)))',
                    WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text',
                    display: 'block',
                  }}>VS</span>
                )}
                {matchState === 'fight' && (
                  <span className="font-pixel fight-bounce" style={{
                    fontSize: 'clamp(1.5rem, 4vw, 2.5rem)',
                    background: 'linear-gradient(to bottom, hsl(var(--accent)), hsl(var(--primary)))',
                    WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text',
                    display: 'block',
                  }}>FIGHT!</span>
                )}
              </div>

              {/* P2 */}
              <div className={matchState === 'sliding' ? 'slide-in-right' : ''} style={{ textAlign: 'center' }}>
                <FighterCard fighter={p2} side="P2" color={CHAR_COLORS[p2.id]} />
              </div>
            </div>

            {matchState === 'fight' && (
              <div style={{ textAlign: 'center', marginTop: '1.5rem' }}>
                <button
                  onClick={startMatch}
                  className="font-pixel"
                  style={{
                    background: 'transparent',
                    color: 'hsl(var(--secondary))',
                    border: '2px solid hsl(var(--secondary))',
                    padding: '0.5rem 1.5rem',
                    fontSize: '0.6rem',
                    cursor: 'pointer',
                    letterSpacing: '0.15em',
                  }}
                >
                  NEXT MATCH
                </button>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}

function FighterCard({ fighter, side, color }: { fighter: typeof ROSTER[number]; side: string; color: string }) {
  return (
    <div style={{ display: 'inline-block' }}>
      <div className="font-pixel" style={{ fontSize: '0.55rem', color: 'hsl(var(--muted-foreground))', marginBottom: '0.5rem', letterSpacing: '0.15em' }}>
        {side}
      </div>
      <div style={{
        width: '100px', height: '120px',
        background: 'hsl(220 20% 12%)',
        border: `3px solid ${color}`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        margin: '0 auto 0.5rem',
        position: 'relative', overflow: 'hidden',
      }}>
        <img
          src={`/assets/characters/${fighter.id}.png`}
          alt={fighter.name}
          style={{ height: '100%', width: 'auto', objectFit: 'contain', imageRendering: 'pixelated' }}
          onError={e => {
            const el = e.target as HTMLImageElement;
            el.style.display = 'none';
            (el.nextSibling as HTMLElement).style.display = 'flex';
          }}
        />
        <div style={{
          display: 'none', position: 'absolute', inset: 0,
          alignItems: 'center', justifyContent: 'center',
          background: `linear-gradient(135deg, ${color}22, ${color}44)`,
        }}>
          <span className="font-pixel" style={{ fontSize: '1.5rem', color }}>{fighter.name[0]}</span>
        </div>
      </div>
      <div className="font-pixel" style={{ fontSize: '0.6rem', color, letterSpacing: '0.12em' }}>{fighter.name}</div>
      <div style={{ fontSize: '0.7rem', color: 'hsl(var(--muted-foreground))' }}>{fighter.origin}</div>
    </div>
  );
}

function CharacterSilhouette({ id, flip }: { id: string; flip?: boolean }) {
  return (
    <div style={{ width: '100%', aspectRatio: '1/2', position: 'relative', overflow: 'hidden' }}>
      <img
        src={`/assets/characters/${id}.png`}
        alt={id}
        style={{
          width: '100%', height: '100%', objectFit: 'contain',
          transform: flip ? 'scaleX(-1)' : 'none',
          filter: 'drop-shadow(0 0 8px rgba(255,255,255,0.3))',
          imageRendering: 'pixelated',
        }}
        onError={e => { (e.target as HTMLImageElement).style.opacity = '0.5'; }}
      />
    </div>
  );
}
