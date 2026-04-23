# 03 — 폴더 & 파일 구조

## 전체 폴더 트리

```
streetfighter_dc/               ← 프로젝트 루트
│
├── doc/                        ← 📄 이 문서 폴더
│
├── public/                     ← 빌드 후에도 그대로 복사되는 정적 파일
│   └── assets/
│       ├── characters/         ← 캐릭터 PNG 이미지 (kazuo.png 등 8장)
│       └── stages/             ← 스테이지 배경 PNG (japan.png 등 6장)
│
├── src/                        ← 실제 앱 소스코드
│   ├── main.tsx                ← ① 앱 진입점
│   ├── App.tsx                 ← ② 라우트 정의
│   ├── index.css               ← ③ 전역 스타일 (Tailwind + CRT 효과)
│   ├── App.css                 ← (비어있음 — 기본 템플릿 잔재)
│   │
│   ├── data/
│   │   └── roster.ts           ← 8명 캐릭터 데이터 (이름, 스탯, 필살기 등)
│   │
│   ├── components/
│   │   └── layout.tsx          ← 헤더 + 푸터 + 전체 화면 래퍼
│   │
│   └── pages/
│       ├── overview.tsx        ← / 페이지
│       ├── characters.tsx      ← /characters 페이지
│       ├── combat.tsx          ← /combat 페이지
│       └── demo.tsx            ← /demo 페이지 (게임)
│
├── index.html                  ← HTML 진입점 (React 앱이 마운트되는 곳)
├── package.json                ← 프로젝트 설정 & 라이브러리 목록
├── vite.config.ts              ← Vite 빌드 도구 설정
├── tsconfig.json               ← TypeScript 설정 (앱 + Node 설정 포함)
├── tsconfig.app.json           ← 앱 소스코드 TypeScript 설정
├── tsconfig.node.json          ← 빌드 스크립트 TypeScript 설정
└── eslint.config.js            ← 코드 품질 검사 설정
```

---

## 핵심 파일 역할 상세

### `index.html`
```html
<div id="root"></div>
<script type="module" src="/src/main.tsx"></script>
```
- 브라우저가 처음 받는 HTML 파일
- `<div id="root">` — React 앱이 이 안에 삽입됨
- main.tsx를 불러오는 `<script>` 태그가 전부

### `src/main.tsx` — 앱 시작점
```tsx
import { createRoot } from 'react-dom/client'
import './index.css'             // 전역 CSS 로드
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
)
```
- `createRoot`: React를 `#root` div에 연결
- `StrictMode`: 개발 모드에서 잠재적 문제 감지 (2번 렌더링해서 부작용 확인)
- 오직 이 파일만 직접 HTML에서 호출됨

### `src/App.tsx` — 라우터
```tsx
<Layout>
  <Switch>
    <Route path="/"           component={Overview} />
    <Route path="/characters" component={Characters} />
    <Route path="/combat"     component={Combat} />
    <Route path="/demo"       component={Demo} />
  </Switch>
</Layout>
```
- 모든 페이지를 `<Layout>`으로 감쌈 → 헤더/푸터가 공통으로 적용
- URL이 바뀌면 `<Switch>`가 맞는 `<Route>` 하나만 렌더링

### `src/index.css` — 전역 스타일
- `@import "tailwindcss"` — Tailwind 클래스 활성화
- Google Fonts 로드 (Press Start 2P 픽셀폰트 + Inter)
- CSS 변수 정의 (`--primary`, `--accent` 등 색상 시스템)
- CRT 스캔라인 / 비네트 효과 클래스
- 커스텀 애니메이션 (`blink`, `slideInLeft`, `fightBounce` 등)

### `src/data/roster.ts` — 캐릭터 데이터
- 8명의 캐릭터 정보를 배열로 관리
- `as const` — 값이 변경되지 않는 읽기 전용 상수
- 여러 페이지(overview, characters, demo)에서 import해서 사용

### `src/components/layout.tsx` — 공통 레이아웃
- **헤더**: SDF 로고 + OVERVIEW / ROSTER / COMBAT / PLAY 네비게이션
- **푸터**: INSERT COIN 텍스트 + CRT 컬러바 + 저작권
- **분기**: `/demo` 경로일 때는 max-width 해제 (풀스크린 게임)
- `useLocation()` 으로 현재 경로를 읽어 활성 탭 스타일 적용

### `public/assets/` — 이미지 파일 위치
```
public/assets/characters/
  kazuo.png    ← 일본 가라테 전사
  riku.png     ← 미국 가라테
  mei-lin.png  ← 중국 무술가
  cole.png     ← 미국 군인
  volt.png     ← 브라질 야수형
  boris.png    ← 소련 레슬러
  ravi.png     ← 인도 요가 마스터
  goro.png     ← 일본 스모

public/assets/stages/
  japan.png    ← 일본 신사 황혼
  china.png    ← 중국 시장
  india.png    ← 인도 사원
  russia.png   ← 소련 공장
  usa.png      ← 미국 군사기지
  brazil.png   ← 브라질 정글
```
> ⚠️ 이미지 파일은 별도로 AI 이미지 생성 도구(Midjourney, DALL-E 등)로 만들어 저장해야 합니다.
> 없어도 앱은 동작하며, 이니셜 플레이스홀더로 대체됩니다.
