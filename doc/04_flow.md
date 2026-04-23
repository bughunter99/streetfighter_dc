# 04 — 앱 실행 흐름 & 라우팅

## 브라우저에서 앱이 실행되는 전체 흐름

```
┌─────────────────────────────────────────────────────────────┐
│  사용자가 http://localhost:5173/ 를 브라우저에 입력          │
└──────────────────────────┬──────────────────────────────────┘
                           ↓
┌──────────────────────────────────────────────────────────────┐
│  Vite 개발 서버가 index.html 반환                             │
│  <div id="root"></div>                                        │
│  <script src="/src/main.tsx">                                 │
└──────────────────────────┬───────────────────────────────────┘
                           ↓
┌──────────────────────────────────────────────────────────────┐
│  main.tsx 실행                                                │
│  1. index.css 로드 (전역 스타일 적용)                        │
│  2. createRoot(#root).render(<App />) — React 시작           │
└──────────────────────────┬───────────────────────────────────┘
                           ↓
┌──────────────────────────────────────────────────────────────┐
│  App.tsx 렌더링                                               │
│  <Layout>                                                     │
│    현재 URL에 맞는 페이지 컴포넌트 렌더링                     │
│  </Layout>                                                    │
└──────────────────────────┬───────────────────────────────────┘
                           ↓
┌──────────────────────────────────────────────────────────────┐
│  Layout 렌더링                                                │
│  - CRT 오버레이 (position: fixed, 항상 화면 위에 표시)       │
│  - 헤더 (sticky — 스크롤해도 상단 고정)                      │
│  - children — 현재 페이지 내용                               │
│  - 푸터 (/demo에서는 숨김)                                   │
└──────────────────────────────────────────────────────────────┘
```

---

## 라우팅(URL → 페이지) 동작 방식

### SPA(Single Page Application)란?
- 전통적인 웹사이트: 링크 클릭 → 서버에 새 HTML 요청 → 페이지 전체 새로고침
- SPA 방식: 링크 클릭 → **서버 요청 없음** → JavaScript가 화면만 교체
- 속도가 훨씬 빠르고 부드러움

### Wouter 라우터 동작 원리

```
사용자가 네비의 "ROSTER" 클릭
           ↓
<Link href="/characters"> 실행
           ↓
브라우저 URL이 /characters 로 변경
(서버 요청 없음 — History API 사용)
           ↓
Wouter의 <Switch>가 URL 감지
           ↓
<Route path="/characters"> 매칭!
           ↓
<Characters /> 컴포넌트만 렌더링
(나머지 Route는 화면에서 제거됨)
```

### useLocation 훅 — 현재 경로 읽기
```tsx
// components/layout.tsx 에서 사용
const [loc] = useLocation();

// loc 값 예시:
// "/"           → Overview 페이지
// "/characters" → Characters 페이지
// "/demo"       → Demo 페이지

// 활성 탭 스타일 적용
const active = item.path === '/' ? loc === '/' : loc.startsWith(item.path);
// active가 true면 시안 밑줄 표시
```

---

## React 상태(State) 흐름 예시

### Overview 페이지 — 매치업 시뮬레이터

```
사용자가 "INSERT COIN" 클릭
           ↓
startMatch() 함수 실행
  1. ROSTER에서 랜덤 두 명 선택 → setP1, setP2
  2. setMatchState('sliding') → 양쪽에서 캐릭터 슬라이드 인
           ↓
setTimeout 500ms 후
  3. setMatchState('vs') → "VS" 텍스트 등장
           ↓
setTimeout 1200ms 후
  4. setMatchState('fight') → "FIGHT!" 텍스트 바운스
  5. "NEXT MATCH" 버튼 표시
```

상태(`matchState`)가 바뀔 때마다 React가 자동으로 화면을 다시 그립니다.

---

## 컴포넌트 렌더링 트리 (전체)

```
<App>
  └── <Layout>
        ├── <div class="crt-overlay" />    (전체화면 스캔라인)
        ├── <div class="crt-vignette" />   (전체화면 비네트)
        ├── <header>                       (상단 고정 네비)
        │     ├── SDF 로고
        │     └── 네비 링크 4개
        ├── <main>
        │     └── [현재 경로에 따라 하나만 렌더링]
        │           ├── <Overview />        → /
        │           ├── <Characters />      → /characters
        │           ├── <Combat />          → /combat
        │           └── <Demo />            → /demo
        └── <footer>                        (/demo에서는 없음)
              ├── "INSERT COIN" 깜빡임
              ├── CRT 컬러바
              └── 저작권 텍스트
```

---

## 데이터 흐름 — roster.ts에서 각 페이지로

```
src/data/roster.ts
  const ROSTER = [kazuo, riku, mei-lin, ...]

       ↓ import
  
  overview.tsx   → 매치업 시뮬레이터에서 랜덤 선택
  characters.tsx → 8명 그리드 표시 + 선택된 캐릭터 스탯 카드
  demo.tsx       → Kazuo(P1), Riku(P2) 이미지 경로 참조
```

같은 데이터를 여러 페이지에서 가져다 쓰기 때문에 수정할 때 `roster.ts` 한 곳만 고치면 됩니다.
