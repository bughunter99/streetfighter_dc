import { useState } from 'react';
import { ROSTER } from '../data/roster';

const STAT_LABELS = {
  hp: 'HP', atk: 'ATTACK', spd: 'SPEED', stun: 'STUN', reach: 'REACH',
} as const;

export default function Characters() {
  const [selected, setSelected] = useState<typeof ROSTER[number] | null>(null);

  return (
    <div>
      {/* Page title */}
      <div style={{ marginBottom: '2rem' }}>
        <h1 className="font-pixel" style={{
          color: 'hsl(var(--primary))',
          fontSize: 'clamp(0.9rem, 2.5vw, 1.5rem)',
          letterSpacing: '0.12em',
          marginBottom: '0.5rem',
        }}>
          SELECT YOUR FIGHTER
        </h1>
        <div style={{
          height: '3px',
          background: 'linear-gradient(to right, hsl(var(--accent)), transparent)',
          width: '300px', maxWidth: '100%',
          marginBottom: '1rem',
        }} />
        <p style={{ color: 'hsl(var(--muted-foreground))', fontSize: '0.95rem', lineHeight: 1.7, maxWidth: '600px' }}>
          세계를 무대로 싸울 8명의 전사. 각각의 고유한 격투 스타일과 필살기를 마스터하여 최강의 자리에 오르십시오.
        </p>
      </div>

      {/* 12-column grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(12, 1fr)',
        gap: '1.5rem',
      }}>
        {/* Left 7 cols — fighter grid */}
        <div style={{ gridColumn: 'span 7' }}>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: '0.75rem',
          }}>
            {ROSTER.map(fighter => {
              const isSelected = selected?.id === fighter.id;
              return (
                <button
                  key={fighter.id}
                  onClick={() => setSelected(fighter)}
                  style={{
                    background: isSelected ? 'hsl(220 20% 15%)' : 'hsl(var(--card))',
                    border: isSelected
                      ? '3px solid hsl(var(--accent))'
                      : '3px solid hsl(var(--muted))',
                    cursor: 'pointer',
                    padding: '0',
                    overflow: 'hidden',
                    transform: isSelected ? 'scale(1.05)' : 'scale(1)',
                    transition: 'all 0.2s',
                    boxShadow: isSelected
                      ? '0 0 16px hsl(var(--accent) / 0.6), inset 0 0 20px hsl(var(--accent) / 0.1)'
                      : 'none',
                    filter: isSelected ? 'none' : 'grayscale(0.5)',
                    outline: 'none',
                  }}
                >
                  <div style={{ aspectRatio: '3/4', position: 'relative', overflow: 'hidden', background: 'hsl(220 20% 8%)' }}>
                    <img
                      src={`/assets/characters/${fighter.id}.png`}
                      alt={fighter.name}
                      style={{
                        width: '100%', height: '100%', objectFit: 'cover',
                        imageRendering: 'pixelated',
                      }}
                      onError={e => {
                        const img = e.target as HTMLImageElement;
                        img.style.display = 'none';
                        (img.nextSibling as HTMLElement).style.display = 'flex';
                      }}
                    />
                    {/* Fallback placeholder */}
                    <div style={{
                      display: 'none', position: 'absolute', inset: 0,
                      alignItems: 'center', justifyContent: 'center',
                      background: `hsl(220 20% 12%)`,
                      flexDirection: 'column', gap: '0.5rem',
                    }}>
                      <span className="font-pixel" style={{
                        fontSize: '1.5rem',
                        color: fighter.id === 'kazuo' ? '#ef4444' :
                               fighter.id === 'riku' ? '#f97316' :
                               fighter.id === 'mei-lin' ? '#ec4899' :
                               fighter.id === 'cole' ? '#22d3ee' :
                               fighter.id === 'volt' ? '#a3e635' :
                               fighter.id === 'boris' ? '#8b5cf6' :
                               fighter.id === 'ravi' ? '#fbbf24' : '#6b7280',
                      }}>
                        {fighter.name[0]}
                      </span>
                    </div>
                    {/* Selected pulse border overlay */}
                    {isSelected && (
                      <div style={{
                        position: 'absolute', inset: 0,
                        border: '2px solid white',
                        animation: 'pulse 1.5s infinite',
                        pointerEvents: 'none',
                      }} />
                    )}
                  </div>
                  <div style={{
                    padding: '0.4rem',
                    background: isSelected ? 'hsl(var(--accent) / 0.15)' : 'hsl(220 20% 8%)',
                  }}>
                    <span className="font-pixel" style={{
                      fontSize: '0.45rem',
                      color: isSelected ? 'hsl(var(--accent))' : 'hsl(var(--foreground))',
                      letterSpacing: '0.1em',
                      display: 'block',
                    }}>
                      {fighter.name}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right 5 cols — detail card */}
        <div style={{ gridColumn: 'span 5' }}>
          {!selected ? (
            <div style={{
              border: '2px dashed hsl(var(--muted))',
              borderRadius: '0',
              height: '100%',
              minHeight: '300px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
              <span className="font-pixel blink" style={{
                color: 'hsl(var(--muted-foreground))',
                fontSize: '0.6rem',
                letterSpacing: '0.15em',
              }}>
                WAITING FOR PLAYER...
              </span>
            </div>
          ) : (
            <DetailCard fighter={selected} />
          )}
        </div>
      </div>
    </div>
  );
}

function DetailCard({ fighter }: { fighter: typeof ROSTER[number] }) {
  return (
    <div style={{
      background: 'hsl(var(--card))',
      border: '4px solid hsl(var(--primary) / 0.5)',
      height: '100%',
      display: 'flex', flexDirection: 'column',
    }}>
      {/* Character image with origin watermark */}
      <div style={{
        position: 'relative',
        height: '260px',
        overflow: 'hidden',
        background: 'hsl(220 20% 8%)',
        flexShrink: 0,
      }}>
        {/* Rotated origin text background */}
        <div style={{
          position: 'absolute', inset: 0,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          overflow: 'hidden',
        }}>
          <span className="font-pixel" style={{
            fontSize: '3rem',
            color: 'hsl(var(--muted) / 0.3)',
            transform: 'rotate(-15deg)',
            whiteSpace: 'nowrap',
            userSelect: 'none',
          }}>
            {fighter.origin}
          </span>
        </div>
        <img
          src={`/assets/characters/${fighter.id}.png`}
          alt={fighter.name}
          style={{
            position: 'absolute', inset: 0,
            width: '100%', height: '100%',
            objectFit: 'contain',
            imageRendering: 'pixelated',
          }}
          onError={e => {
            const img = e.target as HTMLImageElement;
            img.style.display = 'none';
            (img.nextSibling as HTMLElement).style.display = 'flex';
          }}
        />
        <div style={{
          display: 'none', position: 'absolute', inset: 0,
          alignItems: 'center', justifyContent: 'center',
        }}>
          <span className="font-pixel" style={{ fontSize: '5rem', color: 'hsl(var(--primary))' }}>
            {fighter.name[0]}
          </span>
        </div>
      </div>

      {/* Info */}
      <div style={{ padding: '1.25rem', flex: 1 }}>
        <div style={{ marginBottom: '1rem' }}>
          <h2 className="font-pixel" style={{
            fontSize: '1.1rem',
            color: 'hsl(var(--primary))',
            textShadow: '0 0 12px hsl(var(--primary))',
            letterSpacing: '0.12em',
            margin: '0 0 0.25rem',
          }}>
            {fighter.name}
          </h2>
          <span style={{ fontSize: '0.8rem', color: 'hsl(var(--muted-foreground))' }}>{fighter.origin}</span>
        </div>

        {/* Data grid */}
        <div style={{
          display: 'grid', gridTemplateColumns: '1fr 1fr',
          gap: '0.5rem', marginBottom: '1.25rem',
          fontSize: '0.75rem',
        }}>
          {[
            { label: 'HEIGHT', value: fighter.height },
            { label: 'WEIGHT', value: fighter.weight },
            { label: 'STYLE', value: fighter.style },
            { label: 'SIGNATURE MOVE', value: fighter.move },
          ].map(item => (
            <div key={item.label} style={{
              background: 'hsl(220 20% 8%)',
              padding: '0.5rem 0.75rem',
              borderLeft: '3px solid hsl(var(--primary) / 0.5)',
            }}>
              <div className="font-pixel" style={{ fontSize: '0.45rem', color: 'hsl(var(--muted-foreground))', marginBottom: '0.25rem', letterSpacing: '0.1em' }}>
                {item.label}
              </div>
              <div style={{ color: 'hsl(var(--foreground))', fontWeight: 600, fontSize: '0.8rem' }}>
                {item.value}
              </div>
            </div>
          ))}
        </div>

        {/* Stats */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
          {(Object.entries(STAT_LABELS) as [keyof typeof STAT_LABELS, string][]).map(([key, label]) => (
            <div key={key}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.2rem' }}>
                <span className="font-pixel" style={{ fontSize: '0.45rem', color: 'hsl(var(--muted-foreground))', letterSpacing: '0.1em' }}>
                  {label}
                </span>
                <span className="font-pixel" style={{ fontSize: '0.45rem', color: 'hsl(var(--accent))' }}>
                  {fighter.stats[key]}/10
                </span>
              </div>
              <div className="stat-bar">
                <div
                  className="stat-bar-fill"
                  style={{ width: `${fighter.stats[key] * 10}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
