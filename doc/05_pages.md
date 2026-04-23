# 05 — 각 페이지 상세 설명

## 1. Overview 페이지 (`/`)

### 구성 요소

```
┌──────────────────────────────────────────────┐
│  (A) 히어로 섹션                              │
│      배경: japan.png (opacity 50%)            │
│      제목: STREET DUEL FIGHTER (그라데이션)   │
│      부제: 한국어 설명                         │
│      하단: 캐릭터 4명 실루엣                  │
└──────────────────────────────────────────────┘
┌──────────────────────────────────────────────┐
│  (B) CORE CONCEPT — 3칸 그리드               │
│  01 — 4-BUTTON SYSTEM                        │
│  02 — COMBO MECHANIC                         │
│  03 — DIVERSE CAST                           │
└──────────────────────────────────────────────┘
┌──────────────────────────────────────────────┐
│  (C) MATCHUP SIMULATOR                       │
│  [INSERT COIN] → P1 vs P2 대결 연출          │
└──────────────────────────────────────────────┘
```

### 핵심 상태 변수

| 변수 | 타입 | 용도 |
|------|------|------|
| `matchState` | `'idle' \| 'sliding' \| 'vs' \| 'fight'` | 매치업 연출 단계 |
| `p1`, `p2` | ROSTER 캐릭터 객체 | 선택된 두 파이터 |

### 매치업 애니메이션 타이밍
```
클릭 → sliding (0ms) → vs (500ms) → fight (1200ms)
```
- `sliding`: 양쪽 캐릭터가 `slideInLeft` / `slideInRight` 애니메이션으로 등장
- `vs`: "VS" 텍스트 `vsAppear` 애니메이션
- `fight`: "FIGHT!" 텍스트 `fightBounce` 애니메이션

---

## 2. Characters 페이지 (`/characters`)

### 레이아웃

```
┌────────────────────────────────────────────────────────────┐
│  SELECT YOUR FIGHTER                                        │
│  세계를 무대로 싸울 8명의 전사...                           │
└────────────────────────────────────────────────────────────┘
┌─────────────────────┬──────────────────────────────────────┐
│  캐릭터 선택 그리드  │  선택된 캐릭터 디테일 카드           │
│  (7컬럼 / 4×2)      │  (5컬럼)                             │
│                     │                                        │
│  [K] [R] [M] [C]   │  큰 캐릭터 이미지                     │
│  [V] [B] [Ra][G]   │  이름 + 국적                          │
│                     │  HEIGHT / WEIGHT / STYLE / MOVE       │
│  (선택 → 강조)      │  HP/ATK/SPD/STUN/REACH 스탯바        │
└─────────────────────┴──────────────────────────────────────┘
```

### 핵심 상태 변수

| 변수 | 초기값 | 용도 |
|------|--------|------|
| `selected` | `null` | 현재 선택된 캐릭터 (없으면 "WAITING FOR PLAYER..." 표시) |

### 선택 카드 시각 효과
- **선택됨**: `border: 3px solid hsl(var(--accent))`, `scale(1.05)`, 흰 테두리 펄스
- **비선택**: `filter: grayscale(0.5)` (50% 흑백)

### 스탯바 렌더링
```tsx
// 스탯 값(0~10)을 % 너비로 변환
<div style={{ width: `${fighter.stats.hp * 10}%` }} />
// hp: 7 → width: 70%
```

---

## 3. Combat 페이지 (`/combat`)

### 레이아웃

```
┌──────────────────────────────────────────────┐
│  COMBAT SYSTEM (헤더)                         │
│  격투 게임의 진수를 4버튼 체계로...           │
└──────────────────────────────────────────────┘
┌──────────────────────┬───────────────────────┐
│  4-BUTTON LAYOUT     │  SPECIAL COMMANDS      │
│                      │                        │
│  LP 약펀치 → J       │  SHOCKWAVE: S→D→J     │
│  HP 강펀치 → K       │  FLAME UPPER: D→S→K   │
│  LK 약킥  → N       │  CYCLONE KICK: S→A→M  │
│  HK 강킥  → M       │                        │
└──────────────────────┴───────────────────────┘
┌──────────────────────────────────────────────┐
│  COMMAND TRAINER (실시간 인터랙티브)          │
│  키보드 S→D→J 입력 → SHOCKWAVE 발동 연출    │
└──────────────────────────────────────────────┘
```

### Command Trainer 작동 방식

#### 키보드 이벤트 처리
```tsx
useEffect(() => {
  const onKey = (e: KeyboardEvent) => {
    const key = e.key.toLowerCase();  // 's', 'd', 'j' 등

    // 타이머 리셋 (800ms 내에 다음 키 입력 없으면 버퍼 초기화)
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(resetInput, 800);

    // 버퍼에 최근 3개 키 보관
    inputBufferRef.current = [...inputBufferRef.current, key].slice(-3);

    // S→D→J 완성 여부 확인
    if (마지막3개가 ['s','d','j']) { triggerShockwave(); }
  };
  window.addEventListener('keydown', onKey);
  return () => window.removeEventListener('keydown', onKey);
}, []);
```

#### SHOCKWAVE 발동 시 연출 순서
```
1. setKazuoShake(true)    → Kazuo 이미지 scale + rotate 변형 (400ms)
2. setShowShockwave(true) → 시안 에너지볼 오른쪽으로 슬라이드 (1200ms)
3. setShowCyanFlash(true) → 화면 전체 시안 플래시 (500ms)
4. setShockwaveText(true) → "SHOCKWAVE!" 텍스트 등장 (1400ms)
5. setComboCount(n+1)     → 우상단 "N HITS!" 카운터 증가
```

#### useRef vs useState 사용 구분
- `inputBufferRef` → `useRef`: 키 버퍼는 렌더링 필요 없음, 빠른 접근용
- `pressedKeys` → `useState`: 화면에 보여야 하므로 상태로 관리

---

## 4. Demo 페이지 (`/demo`)

### 레이아웃 (풀스크린)

```
┌────────────────────────────────────────────────┐
│  HP UI 바 (상단)                               │
│  [KAZUO ████████░░ 80]  [99]  [80 ████████░░ RIKU] │
└────────────────────────────────────────────────┘
┌────────────────────────────────────────────────┐
│                                                │
│  Canvas (800×400 내부 해상도)                  │
│  - 배경 스테이지                               │
│  - P1 Kazuo (좌)                              │
│  - P2 Riku AI (우)                            │
│  - 히트 이펙트 (충돌 지점 노랑·흰색 원)       │
│                                                │
└────────────────────────────────────────────────┘
┌────────────────────────────────────────────────┐
│  컨트롤 가이드 (하단)                          │
│  [A] 이동(좌)  [D] 이동(우)  [W] 점프         │
│  [S] 가드      [J] 펀치      [K] 킥           │
└────────────────────────────────────────────────┘
```

### /demo 페이지만 특별한 점
- `layout.tsx`에서 `/demo`일 때 `max-width` 제거 → 풀스크린
- 푸터 숨김
- Canvas가 `height: calc(100vh - 64px)`로 뷰포트 전체 활용

자세한 게임 로직은 [06_game_logic.md](./06_game_logic.md) 참조
