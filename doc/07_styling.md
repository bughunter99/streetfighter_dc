# 07 — CSS 디자인 시스템 & 스타일링

## 색상 시스템 (CSS 변수)

`index.css`의 `:root`에 정의된 HSL 색상 변수들입니다.

```css
:root {
  --background:         220 30%  5%;   /* 깊은 검정-블루 (메인 배경) */
  --foreground:           0  0% 95%;   /* 거의 흰색 (본문 텍스트) */
  --primary:              0 80% 55%;   /* 강렬한 빨강 (로고, 강조) */
  --primary-foreground:   0  0% 100%;  /* 흰색 (빨강 위의 텍스트) */
  --secondary:          200 90% 50%;   /* 시안 (활성 탭, 기술 강조) */
  --accent:              50 100% 55%;  /* 형광 노랑 (스코어, 특수 강조) */
  --muted:              220 10% 25%;   /* 회색 (비활성 요소) */
  --muted-foreground:   220 10% 65%;   /* 연회색 (보조 텍스트) */
  --card:               220 20% 10%;   /* 다크 카드 배경 */
  --destructive:          0 100% 50%;  /* 순수 빨강 (경고용) */
}
```

### HSL이란?
- **H**ue(색조): 0=빨강, 120=녹색, 240=파랑
- **S**aturation(채도): 0%=무채색, 100%=순색
- **L**ightness(밝기): 0%=검정, 50%=보통, 100%=흰색

### 사용 방법
```tsx
// CSS에서
color: hsl(var(--primary));          // 변수 그대로 사용
color: hsl(var(--primary) / 0.5);   // 50% 투명도

// 인라인 스타일에서
style={{ color: 'hsl(var(--primary))' }}
style={{ background: 'hsl(var(--card))' }}
```

---

## 폰트 시스템

### Press Start 2P (픽셀 폰트)
- 출처: Google Fonts
- 용도: 버튼, 타이틀, 시스템 레이블
- 아케이드 게임의 비트맵 폰트 느낌
- 클래스: `.font-pixel`

```css
.font-pixel {
  font-family: 'Press Start 2P', monospace !important;
  letter-spacing: 0.05em;
}
```

### Inter (본문 폰트)
- 출처: Google Fonts
- 용도: 한국어 설명 텍스트, 일반 본문
- 클래스: `.font-sans` (또는 기본 body 폰트)

---

## CRT (브라운관) 효과

옛날 아케이드 모니터 느낌을 내기 위한 CSS 기법입니다.

### 1. 스캔라인 (Scanlines)

```css
.crt-overlay {
  position: fixed;        /* 항상 화면 전체에 고정 */
  inset: 0;              /* top/right/bottom/left = 0 */
  pointer-events: none;  /* 마우스 클릭 통과 */
  z-index: 100;          /* 가장 위에 올라옴 */
  background: repeating-linear-gradient(
    0deg,
    rgba(0,0,0,.15) 0px,     /* 0.15 불투명 검정선 */
    rgba(0,0,0,.15) 1px,
    transparent 1px,          /* 투명 */
    transparent 3px           /* 3px마다 반복 */
  );
  mix-blend-mode: multiply;  /* 아래 콘텐츠와 곱하기 합성 */
}
```

결과: 가로 검정 줄이 3px 간격으로 반복되어 브라운관 느낌

### 2. 비네트 (Vignette)

```css
.crt-vignette {
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 99;
  background: radial-gradient(
    ellipse at center,
    transparent 50%,          /* 중앙은 투명 */
    rgba(0,0,0,.6) 100%       /* 가장자리는 60% 검정 */
  );
}
```

결과: 화면 가장자리가 어두워지는 효과 (오래된 모니터 빛 번짐)

---

## 애니메이션 목록

| 클래스 | 키프레임 | 설명 |
|--------|----------|------|
| `.blink` | `blink` | opacity가 0.3 ↔ 1 왕복 (1.5초) — "INSERT COIN" |
| `.slide-in-left` | `slideInLeft` | 왼쪽에서 슬라이드 등장 |
| `.slide-in-right` | `slideInRight` | 오른쪽에서 슬라이드 등장 |
| `.vs-appear` | `vsAppear` | 0→1 scale + rotate 등장 |
| `.fight-bounce` | `fightBounce` | 크게 튀어나오다 정착 |
| `.pulse-glow` | `pulse-glow` | 빨간 테두리 글로우가 강해졌다 약해짐 |
| `.energy-ball` | `energyBall` | 에너지볼이 오른쪽으로 날아감 |
| `.cyan-flash` | `cyanFlash` | 순간 시안 플래시 후 사라짐 |

### 예시: blink 키프레임
```css
@keyframes blink {
  0%,  50%, 100% { opacity: 1; }   /* 완전 보임 */
  25%, 75%       { opacity: .3; }  /* 거의 안 보임 */
}
/* 0% → 25% → 50% → 75% → 100% 로 반복되며 깜빡임 */
```

---

## 글로우 효과

```css
.glow-red    { filter: drop-shadow(0 0 8px hsl(var(--primary))); }
.glow-cyan   { filter: drop-shadow(0 0 8px hsl(var(--secondary))); }
.glow-yellow { filter: drop-shadow(0 0 8px hsl(var(--accent))); }
```

`drop-shadow` filter: 요소(이미지 포함) 외곽에 빛이 퍼지는 효과

---

## 스탯바 컴포넌트

```css
.stat-bar {
  height: 8px;
  background: hsl(var(--muted));  /* 회색 배경 */
}

.stat-bar-fill {
  height: 100%;
  background: linear-gradient(
    to right,
    hsl(var(--primary)),   /* 빨강 */
    hsl(var(--accent))     /* 노랑 */
  );
  transition: width 0.5s ease;  /* 0.5초 부드럽게 변화 */
}
```

---

## Tailwind CSS v4 사용법

이 프로젝트는 **Tailwind 클래스** + **인라인 style** 혼용 방식입니다.

### Tailwind 클래스 (주로 레이아웃)
```tsx
// flex 정렬
className="flex items-center gap-4"

// 텍스트
className="text-center font-pixel"

// 애니메이션 (Tailwind 내장)
className="animate-pulse"
```

### 인라인 style (주로 색상 & 커스텀 값)
```tsx
// CSS 변수 색상은 인라인으로
style={{ color: 'hsl(var(--primary))' }}

// 정밀한 수치 제어
style={{ width: `${value * 10}%`, transition: 'width 0.3s' }}
```

> Tailwind의 색상 클래스(`text-red-500` 등)보다 CSS 변수(`hsl(var(--primary))`)를 사용하면
> 나중에 테마(색상 세트)를 한 번에 바꾸기 쉽습니다.
