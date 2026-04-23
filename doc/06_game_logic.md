# 06 — /demo 페이지 — 캔버스 게임 로직

## Canvas API란?

HTML5의 `<canvas>` 태그는 JavaScript로 **픽셀 단위 그림**을 그릴 수 있는 도화지입니다.
React의 상태 관리가 아닌, 매 프레임마다 직접 그리고 지우는 방식으로 게임을 구현합니다.

```
60fps 게임 루프:
  매 프레임(1/60초)마다
  → 캔버스 전체 지우기
  → 배경 그리기
  → 캐릭터 위치 업데이트
  → 캐릭터 그리기
  → 이펙트 그리기
  → 다음 프레임 예약 (requestAnimationFrame)
```

---

## 플레이어 데이터 구조

```ts
interface Player {
  x: number;        // 캔버스 내 X 좌표
  y: number;        // 캔버스 내 Y 좌표
  w: number;        // 너비 (100px)
  h: number;        // 높이 (180px)
  vy: number;       // Y축 속도 (중력 적용용, 점프하면 음수)
  hp: number;       // 체력 (0~100)
  state: PlayerState;  // 현재 동작 상태
  dir: 1 | -1;      // 방향 (1=오른쪽, -1=왼쪽)
  stateTimer: number;  // 현재 상태 지속 시간 (프레임 단위)
  imgObj: HTMLImageElement | null;  // 캐릭터 이미지
}
```

### 플레이어 상태(state) 목록

| 상태 | 설명 | 전환 조건 |
|------|------|-----------|
| `idle` | 가만히 서 있음 | 기본 상태 |
| `walk` | 걷는 중 | A 또는 D 키 입력 |
| `jump` | 점프 중 | W 키 입력 |
| `punch` | 펀치 동작 | J 키 입력 |
| `kick` | 킥 동작 | K 키 입력 |
| `guard` | 가드 | S 키 입력 |
| `hit` | 피격 중 | 상대 공격 맞았을 때 |
| `ko` | 쓰러짐 | HP가 0이 됐을 때 |

---

## 게임 루프 구조

```
useEffect(() => {
  function gameLoop(timestamp) {
    // 1. 타이머 감소 (1초마다)
    // 2. P1 입력 처리 → updatePlayer()
    // 3. P2 AI 처리 → updateAIPlayer()
    // 4. 방향 자동 설정 (항상 상대방을 향함)
    // 5. 중력 적용 & 바닥 충돌
    // 6. HP 0 또는 타이머 0 → KO 처리
    // 7. React 상태 업데이트 (HP 바, 타이머 표시용)
    // 8. drawScene() — 캔버스에 그리기
    // 9. requestAnimationFrame(gameLoop) — 다음 프레임 예약
  }
  requestAnimationFrame(gameLoop);
}, []);
```

> ⚠️ 게임 내부 데이터(`p1`, `p2`)는 `useRef`로 관리합니다.
> `useState`로 관리하면 상태 변경 시마다 React가 재렌더링되어 게임이 느려지기 때문입니다.
> HP 바와 타이머처럼 **화면에 표시**해야 하는 값만 `useState`로 동기화합니다.

---

## 물리 엔진

### 중력 & 점프
```
매 프레임:
  player.vy += GRAVITY (0.8)  ← 중력 가속도
  player.y  += player.vy      ← 위치 업데이트

점프 시:
  player.vy = JUMP_FORCE (-15) ← 위쪽 초기 속도

바닥 충돌 (GROUND_Y = 210):
  if (player.y >= 210) {
    player.y = 210
    player.vy = 0
    if (state === 'jump') state = 'idle'
  }
```

### 벽 충돌
```
player.x = clamp(player.x, 20, 800 - 20 - player.w)
// 캔버스 밖으로 나가지 못하게 좌우 경계 제한
```

---

## 공격 & 충돌 판정

```ts
function tryHit(attacker, defender, reach, dmg, effects) {
  // 거리 계산
  const dist = Math.abs(attacker.x - defender.x);
  if (dist > reach) return;  // 사거리 밖이면 무효

  // 방향 체크 — 뒤돌아서 공격 불가
  const sameDir = attacker.dir === (defender.x > attacker.x ? 1 : -1);
  if (!sameDir) return;

  // 가드 중이면 데미지 없음
  if (defender.state === 'guard') return;

  // 데미지 적용
  defender.hp -= dmg;

  // 넉백 (30px 뒤로)
  defender.x += (defender.x > attacker.x ? 30 : -30);

  // 피격 상태 진입 (24프레임 = 약 0.4초)
  defender.state = 'hit';
  defender.stateTimer = 24;

  // 히트 이펙트 (노랑 원) 생성
  effects.push({ x: ..., y: ..., r: 20~40, life: 8 });
}
```

### 공격 종류별 수치

| 공격 | 키 | 사거리 | 데미지 | 지속 프레임 |
|------|----|--------|--------|------------|
| 펀치 | J | 80px | 5 | 20 프레임 |
| 킥   | K | 100px | 8 | 24 프레임 |

---

## P2 AI 로직

```
매 프레임 P2 AI 실행:
  
  거리 계산 (P1과 P2 사이 X 거리)
  
  if 거리 > 120px:
    → P2가 P1 쪽으로 걸어옴 (SPEED * 0.7)
    → state = 'walk'
  
  else (근접):
    → 5% 확률로 펀치
    → 2% 확률로 킥
    → 나머지는 idle
```

단순 AI이지만 확률 기반으로 예측 불가능한 행동을 만들어냄.

---

## 캐릭터 그리기 (Canvas 변환)

각 상태별로 Canvas의 변환(transform)을 적용해서 모션감을 표현합니다.

```
ctx.save()                     ← 현재 변환 상태 저장
ctx.translate(baseX, baseY)   ← 캐릭터 발 위치로 이동
if (dir === -1) ctx.scale(-1, 1) ← 왼쪽 보는 방향이면 좌우 반전

switch(state):
  punch → rotate(0.1), scale(1.1, 0.95)    ← 앞으로 기울어짐
  kick  → rotate(-0.1), scale(1.2, 0.9)    ← 차는 자세
  guard → rotate(-0.1), scale(0.9, 1)      ← 움츠러드는 자세
  hit   → rotate(-0.2), translate(-10,-10) ← 뒤로 튕김
  ko    → rotate(-1.5), translate(-50, 50) ← 쓰러짐
  walk  → translateY(sin(time) * 5)        ← 위아래 보빙
  jump  → scale(0.9, 1.1)                  ← 점프 시 세로로 늘어남

ctx.drawImage(imgObj, -w, -h, drawW, drawH) ← 이미지 그리기
ctx.restore()                  ← 변환 상태 복원 (다음 캐릭터에 영향 없음)
```

### 이미지 없을 때 폴백
캐릭터 PNG를 로드하지 못했을 때 → 색상 직사각형 + 원(머리)으로 대체

---

## KO 판정 & 게임 종료

```
매 프레임 확인:
  if (p1.hp <= 0 || p2.hp <= 0 || timer === 0):
    → gameOver = true
    → winner 결정:
        p1.hp <= 0 → Player 2 wins
        p2.hp <= 0 → Player 1 wins
        timer = 0  → HP 더 많은 쪽이 승리

게임 종료 시:
  → React 상태 setGameOver(true) → KO 오버레이 표시
  → requestAnimationFrame 루프 중단
  → "INSERT COIN TO CONTINUE" 버튼 → window.location.reload()
```

---

## 히트 이펙트 시스템

```ts
interface HitEffect {
  x: number;  // 이펙트 X 위치
  y: number;  // 이펙트 Y 위치
  r: number;  // 원 반지름 (랜덤 20~40)
  life: number; // 남은 수명 (8 → 0)
}
```

매 프레임:
1. 이펙트 배열을 순회하며 그리기
2. `globalAlpha = life / 8` → 수명이 줄수록 투명해짐
3. `life--` 후 `life <= 0`이면 배열에서 제거

---

## 타이머 시스템

```ts
// timestamp는 requestAnimationFrame이 전달하는 실제 경과 시간 (ms)
if (timestamp - lastTimerTick > 1000) {
  timer = Math.max(0, timer - 1);
  lastTimerTick = timestamp;
  setTimer(timer); // React 화면 업데이트
}
```

프레임 카운트가 아닌 **실제 경과 시간**을 사용해 정확한 1초 카운트다운 보장
