import { useEffect, useRef, useState } from 'react';

const CANVAS_W = 800;
const CANVAS_H = 400;
const GRAVITY = 0.8;
const JUMP_FORCE = -15;
const SPEED = 5;
const GROUND_Y = 210;

type PlayerState = 'idle' | 'walk' | 'jump' | 'punch' | 'kick' | 'guard' | 'hit' | 'ko';

interface Player {
  x: number;
  y: number;
  w: number;
  h: number;
  vy: number;
  hp: number;
  state: PlayerState;
  dir: 1 | -1;
  stateTimer: number;
  imgObj: HTMLImageElement | null;
}

interface HitEffect {
  x: number;
  y: number;
  r: number;
  life: number;
}

function makePlayer(x: number, imgSrc: string): Player {
  const img = new Image();
  img.src = imgSrc;
  return { x, y: GROUND_Y, w: 100, h: 180, vy: 0, hp: 100, state: 'idle', dir: 1, stateTimer: 0, imgObj: img };
}

export default function Demo() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef({
    p1: makePlayer(150, '/assets/characters/kazuo.png'),
    p2: makePlayer(600, '/assets/characters/riku.png'),
    effects: [] as HitEffect[],
    keys: new Set<string>(),
    time: 0,
    timer: 99,
    lastTimerTick: 0,
    gameOver: false,
    winner: 0,
    bgImg: null as HTMLImageElement | null,
  });
  const rafRef = useRef<number>(0);
  const [gameOver, setGameOver] = useState(false);
  const [winner, setWinner] = useState(0);
  const [hp1, setHp1] = useState(100);
  const [hp2, setHp2] = useState(100);
  const [timer, setTimer] = useState(99);

  useEffect(() => {
    const bg = new Image();
    bg.src = '/assets/stages/japan.png';
    stateRef.current.bgImg = bg;

    const onKey = (e: KeyboardEvent) => stateRef.current.keys.add(e.key.toLowerCase());
    const onKeyUp = (e: KeyboardEvent) => stateRef.current.keys.delete(e.key.toLowerCase());
    window.addEventListener('keydown', onKey);
    window.addEventListener('keyup', onKeyUp);

    function gameLoop(ts: number) {
      const s = stateRef.current;
      if (s.gameOver) return;
      s.time++;

      // Timer
      if (ts - s.lastTimerTick > 1000) {
        s.timer = Math.max(0, s.timer - 1);
        s.lastTimerTick = ts;
        setTimer(s.timer);
      }

      const canvas = canvasRef.current;
      if (!canvas) { rafRef.current = requestAnimationFrame(gameLoop); return; }
      const ctx = canvas.getContext('2d')!;

      // Input
      const { p1, p2 } = s;
      updatePlayer(p1, p2, s.keys, 'p1', s.time, s.effects);
      updateAIPlayer(p2, p1, s.time, s.effects);

      // Face direction
      p1.dir = p2.x > p1.x ? 1 : -1;
      p2.dir = p1.x > p2.x ? 1 : -1;

      // Gravity & clamp
      for (const p of [p1, p2]) {
        p.vy += GRAVITY;
        p.y += p.vy;
        if (p.y >= GROUND_Y) { p.y = GROUND_Y; p.vy = 0; if (p.state === 'jump') p.state = 'idle'; }
        p.x = Math.max(20, Math.min(CANVAS_W - 20 - p.w, p.x));
      }

      // Check KO
      if ((p1.hp <= 0 || p2.hp <= 0) || s.timer === 0) {
        s.gameOver = true;
        const w = p1.hp <= 0 ? 2 : p2.hp <= 0 ? 1 : (p1.hp >= p2.hp ? 1 : 2);
        s.winner = w;
        setGameOver(true);
        setWinner(w);
        if (p1.hp <= 0) { p1.state = 'ko'; }
        if (p2.hp <= 0) { p2.state = 'ko'; }
      }

      setHp1(Math.max(0, p1.hp));
      setHp2(Math.max(0, p2.hp));

      // Draw
      drawScene(ctx, s.bgImg, p1, p2, s.effects, s.time);

      // Decay effects
      s.effects = s.effects.filter(e => e.life > 0).map(e => ({ ...e, life: e.life - 1 }));

      rafRef.current = requestAnimationFrame(gameLoop);
    }

    rafRef.current = requestAnimationFrame(gameLoop);
    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  const restart = () => window.location.reload();

  return (
    <div style={{
      background: '#000',
      height: 'calc(100vh - 64px)',
      display: 'flex', flexDirection: 'column',
      overflow: 'hidden',
      userSelect: 'none',
    }}>
      {/* HP Bar UI */}
      <div style={{
        padding: '0.75rem 1rem',
        display: 'grid',
        gridTemplateColumns: '1fr auto 1fr',
        alignItems: 'center',
        gap: '0.75rem',
        background: 'hsl(220 30% 3%)',
        borderBottom: '2px solid hsl(var(--primary) / 0.3)',
        flexShrink: 0,
      }}>
        {/* P1 */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
            <span className="font-pixel" style={{ color: 'hsl(var(--foreground))', fontSize: '0.6rem' }}>KAZUO</span>
            <span className="font-pixel" style={{ color: 'hsl(var(--primary))', fontSize: '0.6rem' }}>{hp1}</span>
          </div>
          <div style={{ height: '16px', background: 'hsl(var(--muted))', position: 'relative', border: '2px solid hsl(var(--muted))' }}>
            <div style={{
              height: '100%',
              width: `${hp1}%`,
              background: hp1 > 50 ? 'linear-gradient(to right, hsl(0 80% 40%), hsl(120 80% 40%))' : hp1 > 25 ? 'hsl(50 100% 50%)' : 'hsl(0 80% 55%)',
              transition: 'width 0.1s, background 0.3s',
            }} />
          </div>
        </div>

        {/* Timer */}
        <div style={{ textAlign: 'center' }}>
          <span className={`font-pixel ${timer <= 10 ? 'blink' : ''}`} style={{
            color: 'hsl(var(--accent))',
            fontSize: '2rem',
            letterSpacing: '0.1em',
            filter: 'drop-shadow(0 0 8px hsl(var(--accent)))',
          }}>{String(timer).padStart(2, '0')}</span>
        </div>

        {/* P2 */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
            <span className="font-pixel" style={{ color: 'hsl(var(--primary))', fontSize: '0.6rem' }}>{hp2}</span>
            <span className="font-pixel" style={{ color: 'hsl(var(--foreground))', fontSize: '0.6rem' }}>RIKU</span>
          </div>
          <div style={{ height: '16px', background: 'hsl(var(--muted))', position: 'relative', border: '2px solid hsl(var(--muted))' }}>
            <div style={{
              position: 'absolute', right: 0, top: 0,
              height: '100%',
              width: `${hp2}%`,
              background: hp2 > 50 ? 'linear-gradient(to left, hsl(0 80% 40%), hsl(120 80% 40%))' : hp2 > 25 ? 'hsl(50 100% 50%)' : 'hsl(0 80% 55%)',
              transition: 'width 0.1s, background 0.3s',
            }} />
          </div>
        </div>
      </div>

      {/* Canvas */}
      <div style={{ flex: 1, position: 'relative', overflow: 'hidden' }}>
        <canvas
          ref={canvasRef}
          width={CANVAS_W}
          height={CANVAS_H}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'contain',
            display: 'block',
            imageRendering: 'pixelated',
          }}
        />

        {/* KO Overlay */}
        {gameOver && (
          <div style={{
            position: 'absolute', inset: 0,
            display: 'flex', flexDirection: 'column',
            alignItems: 'center', justifyContent: 'center',
            background: 'rgba(0,0,0,0.7)',
          }}>
            <div className="font-pixel fight-bounce" style={{
              fontSize: 'clamp(2rem, 8vw, 5rem)',
              color: 'hsl(var(--primary))',
              filter: 'drop-shadow(0 0 24px hsl(var(--primary)))',
              letterSpacing: '0.2em',
              marginBottom: '0.5rem',
            }}>
              K.O.
            </div>
            <div className="font-pixel" style={{
              color: 'hsl(var(--accent))',
              fontSize: 'clamp(0.7rem, 2vw, 1.2rem)',
              letterSpacing: '0.15em',
              marginBottom: '2rem',
            }}>
              PLAYER {winner} WINS
            </div>
            <button
              onClick={restart}
              className="font-pixel pulse-glow"
              style={{
                background: 'hsl(var(--primary))',
                color: '#fff',
                border: '4px solid hsl(var(--accent))',
                padding: '0.75rem 2rem',
                fontSize: '0.65rem',
                cursor: 'pointer',
                letterSpacing: '0.2em',
              }}
            >
              INSERT COIN TO CONTINUE
            </button>
          </div>
        )}
      </div>

      {/* Controls guide */}
      <div style={{
        padding: '0.5rem 1rem',
        display: 'flex', gap: '1.5rem', justifyContent: 'center',
        background: 'hsl(220 30% 3%)',
        borderTop: '2px solid hsl(var(--muted))',
        flexShrink: 0, flexWrap: 'wrap',
      }}>
        {[
          { key: 'A', desc: '이동 (좌)' }, { key: 'D', desc: '이동 (우)' },
          { key: 'W', desc: '점프' }, { key: 'S', desc: '가드' },
          { key: 'J', desc: '펀치' }, { key: 'K', desc: '킥' },
        ].map(item => (
          <div key={item.key} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <span style={{
              background: 'hsl(var(--muted))',
              border: '2px solid hsl(var(--muted-foreground))',
              borderRadius: '4px',
              padding: '0.1rem 0.5rem',
              fontFamily: 'monospace',
              fontWeight: 'bold',
              fontSize: '0.9rem',
              color: 'white',
            }}>{item.key}</span>
            <span style={{ fontSize: '0.7rem', color: 'hsl(var(--muted-foreground))' }}>{item.desc}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// --- Game Logic ---

function updatePlayer(p: Player, opp: Player, keys: Set<string>, _role: string, time: number, effects: HitEffect[]) {
  if (p.state === 'ko') return;
  if (p.state === 'hit') {
    p.stateTimer--;
    if (p.stateTimer <= 0) p.state = 'idle';
    return;
  }

  const onGround = p.y >= GROUND_Y;

  // Attacks
  if (keys.has('j') && p.state !== 'punch' && p.state !== 'kick') {
    p.state = 'punch';
    p.stateTimer = 20;
    tryHit(p, opp, 80, 5, effects);
  } else if (keys.has('k') && p.state !== 'kick' && p.state !== 'punch') {
    p.state = 'kick';
    p.stateTimer = 24;
    tryHit(p, opp, 100, 8, effects);
  } else if (p.state === 'punch' || p.state === 'kick') {
    p.stateTimer--;
    if (p.stateTimer <= 0) p.state = 'idle';
    return;
  }

  // Guard
  if (keys.has('s') && onGround && p.state !== 'punch' && p.state !== 'kick') {
    p.state = 'guard';
    return;
  }

  // Movement & jump
  if (onGround) {
    let moving = false;
    if (keys.has('a')) { p.x -= SPEED; moving = true; }
    if (keys.has('d')) { p.x += SPEED; moving = true; }
    if (keys.has('w')) { p.vy = JUMP_FORCE; p.state = 'jump'; return; }
    if (moving && p.state !== 'punch' && p.state !== 'kick') p.state = 'walk';
    else if (!moving && p.state !== 'punch' && p.state !== 'kick') p.state = 'idle';
  }
  void time;
}

function updateAIPlayer(p: Player, opp: Player, _time: number, effects: HitEffect[]) {
  if (p.state === 'ko' || p.state === 'hit') {
    if (p.state === 'hit') { p.stateTimer--; if (p.stateTimer <= 0) p.state = 'idle'; }
    return;
  }
  if (p.state === 'punch' || p.state === 'kick') {
    p.stateTimer--;
    if (p.stateTimer <= 0) p.state = 'idle';
    return;
  }

  const dist = Math.abs(p.x - opp.x);

  if (dist > 120) {
    // Approach
    p.x += p.dir * SPEED * 0.7;
    p.state = 'walk';
  } else {
    // Attack
    if (Math.random() < 0.05) {
      p.state = 'punch';
      p.stateTimer = 20;
      tryHit(p, opp, 80, 5, effects);
    } else if (Math.random() < 0.02) {
      p.state = 'kick';
      p.stateTimer = 24;
      tryHit(p, opp, 100, 8, effects);
    } else {
      p.state = 'idle';
    }
  }
}

function tryHit(attacker: Player, defender: Player, reach: number, dmg: number, effects: HitEffect[]) {
  const dist = Math.abs(attacker.x - defender.x);
  if (dist > reach) return;
  // direction check
  const sameDir = attacker.dir === (defender.x > attacker.x ? 1 : -1);
  if (!sameDir) return;
  // Guard check
  if (defender.state === 'guard') return;
  if (defender.state === 'ko' || defender.state === 'hit') return;

  defender.hp -= dmg;
  const nx = defender.x + (defender.x > attacker.x ? 30 : -30);
  defender.x = nx;
  defender.state = 'hit';
  defender.stateTimer = 24;

  // Hit effect
  const ex = (attacker.x + defender.x) / 2;
  const ey = attacker.y - attacker.h * 0.6;
  effects.push({ x: ex, y: ey, r: 20 + Math.random() * 20, life: 8 });
}

// --- Canvas Drawing ---

function drawScene(
  ctx: CanvasRenderingContext2D,
  bg: HTMLImageElement | null,
  p1: Player,
  p2: Player,
  effects: HitEffect[],
  time: number
) {
  ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

  // Background
  if (bg && bg.complete && bg.naturalWidth > 0) {
    ctx.drawImage(bg, 0, 0, CANVAS_W, CANVAS_H);
  } else {
    // Fallback gradient background
    const grad = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
    grad.addColorStop(0, '#0a0612');
    grad.addColorStop(0.6, '#1a0a22');
    grad.addColorStop(1, '#0d1a33');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    // ground
    ctx.fillStyle = '#1a1230';
    ctx.fillRect(0, GROUND_Y + 180, CANVAS_W, CANVAS_H);
    ctx.strokeStyle = '#ff4444';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y + 180);
    ctx.lineTo(CANVAS_W, GROUND_Y + 180);
    ctx.stroke();
  }

  // Shadows
  for (const p of [p1, p2]) {
    const shadowY = GROUND_Y + p.h;
    ctx.save();
    ctx.globalAlpha = 0.4;
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.ellipse(p.x + p.w / 2, shadowY + 5, p.w * 0.6, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Players
  drawPlayer(ctx, p1, time);
  drawPlayer(ctx, p2, time);

  // Hit effects
  for (const ef of effects) {
    if (ef.life <= 0) continue;
    ctx.save();
    ctx.globalAlpha = ef.life / 8;
    ctx.beginPath();
    ctx.arc(ef.x, ef.y, ef.r, 0, Math.PI * 2);
    ctx.fillStyle = '#ffff88';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(ef.x, ef.y, ef.r * 0.5, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.restore();
  }
}

function drawPlayer(ctx: CanvasRenderingContext2D, p: Player, time: number) {
  const drawW = p.w * 2;
  const drawH = p.h * 1.5;
  const baseX = p.x + p.w / 2;
  const baseY = p.y + p.h;

  ctx.save();
  ctx.translate(baseX, baseY);

  // Flip for direction
  if (p.dir === -1) {
    ctx.scale(-1, 1);
  }

  // State transforms + filters
  switch (p.state) {
    case 'punch':
      ctx.rotate(0.1);
      ctx.scale(1.1, 0.95);
      break;
    case 'kick':
      ctx.rotate(-0.1);
      ctx.scale(1.2, 0.9);
      break;
    case 'guard':
      ctx.rotate(-0.1);
      ctx.scale(0.9, 1);
      break;
    case 'hit':
      ctx.rotate(-0.2);
      ctx.translate(-10, -10);
      break;
    case 'ko':
      ctx.rotate(-1.5);
      ctx.translate(-50, 50);
      break;
    case 'walk':
      ctx.translate(0, Math.sin(time / 100 * Math.PI * 2) * 5);
      break;
    case 'jump':
      ctx.scale(0.9, 1.1);
      break;
    default:
      break;
  }

  if (p.imgObj && p.imgObj.complete && p.imgObj.naturalWidth > 0) {
    // Hit flash
    if (p.state === 'hit') {
      ctx.filter = 'brightness(200%) hue-rotate(90deg)';
    }
    ctx.drawImage(p.imgObj, -drawW / 2, -drawH, drawW, drawH);
    ctx.filter = 'none';
  } else {
    // Fallback: colored rectangle fighter
    const fillColor = p.state === 'hit' ? '#ffffff' : (p.dir === 1 ? '#ef4444' : '#22d3ee');
    ctx.fillStyle = fillColor;
    ctx.fillRect(-drawW / 2, -drawH, drawW, drawH);
    // Simple head
    ctx.beginPath();
    ctx.arc(0, -drawH - 20, 20, 0, Math.PI * 2);
    ctx.fillStyle = fillColor;
    ctx.fill();
  }

  ctx.restore();
}
