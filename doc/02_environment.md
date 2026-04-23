# 02 — 개발 환경 & 라이브러리 상세

## 필수 설치 도구

### Node.js (v24.x)
- JavaScript를 브라우저 밖(컴퓨터)에서 실행할 수 있게 해주는 런타임
- npm(패키지 관리자)이 함께 설치됨
- 확인: `node --version` → `v24.x.x`

### npm (v11.x)
- Node Package Manager — 외부 라이브러리를 설치·관리하는 도구
- `npm install` 명령으로 `package.json`에 명시된 라이브러리를 모두 설치
- 확인: `npm --version` → `11.x.x`

---

## package.json 설명

```json
{
  "name": "streetfighter_dc",
  "type": "module",          // ESModule 방식 사용 (import/export)
  "scripts": {
    "dev": "vite",           // 개발 서버 실행 (npm run dev)
    "build": "tsc -b && vite build",  // 배포용 파일 생성
    "preview": "vite preview"         // 빌드 결과 미리보기
  }
}
```

---

## 의존성(dependencies) — 실제 앱에 포함되는 라이브러리

### react (v19.2.5)
- **역할**: UI를 컴포넌트 단위로 나눠서 만들고, 데이터가 바뀌면 자동으로 화면을 업데이트
- **핵심 개념**:
  - `Component`: 독립적인 UI 부품 (예: 헤더, 캐릭터 카드)
  - `useState`: 변수가 바뀌면 화면도 자동 재렌더링
  - `useEffect`: 컴포넌트가 화면에 나타날 때 / 사라질 때 실행되는 코드
  - `useRef`: 리렌더링 없이 값이나 DOM 요소를 보관
- **예시**:
  ```tsx
  const [hp, setHp] = useState(100);
  // setHp(80) 호출 → 화면의 HP바가 즉시 80으로 변함
  ```

### react-dom (v19.2.5)
- React를 실제 HTML DOM에 연결하는 라이브러리
- `main.tsx`에서 `createRoot(document.getElementById('root')).render(<App />)` 를 담당

### wouter (v3.3.5)
- **역할**: URL에 따라 다른 컴포넌트를 보여주는 클라이언트 사이드 라우터
- React Router보다 훨씬 가볍고 단순함 (번들 크기 ~2KB)
- **사용 패턴**:
  ```tsx
  // App.tsx
  <Switch>
    <Route path="/"           component={Overview} />
    <Route path="/characters" component={Characters} />
    <Route path="/demo"       component={Demo} />
  </Switch>

  // 링크 이동
  <Link href="/characters">ROSTER</Link>

  // 현재 경로 확인
  const [location] = useLocation(); // "/characters"
  ```

### lucide-react (v0.468.0)
- **역할**: 깔끔한 SVG 아이콘들을 React 컴포넌트로 제공
- 현재 프로젝트에서는 필요시 확장용으로 설치됨
- **사용 예시**: `<Sword size={24} color="red" />`

---

## 개발 의존성(devDependencies) — 개발할 때만 사용, 최종 앱에 미포함

### vite (v8.0.10)
- **역할**: 초고속 개발 서버 + 빌드 도구
- 저장하면 0.1초 이내로 브라우저가 업데이트됨 (HMR: Hot Module Replacement)
- **명령어**:
  ```
  npm run dev      → 개발 서버 시작 (http://localhost:5173)
  npm run build    → dist/ 폴더에 배포용 파일 생성
  npm run preview  → 빌드된 파일 로컬 미리보기
  ```

### @vitejs/plugin-react (v6.0.1)
- Vite가 `.tsx` / `.jsx` 파일을 이해하도록 해주는 플러그인
- JSX 문법(`<div>...</div>`)을 JavaScript로 변환

### tailwindcss (v4.0.0) + @tailwindcss/vite (v4.0.0)
- **역할**: CSS를 클래스 이름으로 작성하는 유틸리티 프레임워크
- v4는 `postcss.config.js` 없이 Vite 플러그인만으로 작동
- **사용 예시**:
  ```tsx
  // 기존 CSS 방식
  <div style={{ display: 'flex', gap: '1rem', color: 'white' }}>

  // Tailwind 방식 (클래스로 대체)
  <div className="flex gap-4 text-white">
  ```
- 이 프로젝트에서는 Tailwind 클래스 + 인라인 style을 **혼용**함
  (CSS 변수 기반 색상은 인라인 style로, 나머지는 Tailwind로)

### typescript (~6.0.2)
- **역할**: JavaScript에 타입 시스템을 추가한 언어
- `.ts`, `.tsx` 파일을 작성할 수 있게 함
- 실행 전 컴파일 단계에서 타입 오류를 잡아줌
- **예시**:
  ```ts
  // JavaScript: 아무 값이나 넣어도 오류 없음
  let hp = 100;
  hp = "만피";  // 가능

  // TypeScript: 타입 불일치 시 컴파일 오류
  let hp: number = 100;
  hp = "만피";  // ❌ 오류: string을 number에 할당 불가
  ```

### @types/react, @types/react-dom
- React 라이브러리의 타입 정의 파일
- TypeScript가 React 함수들의 타입을 알 수 있게 해줌

### eslint + eslint-plugin-react-hooks + eslint-plugin-react-refresh
- **역할**: 코드 품질 검사 도구 (잠재적 버그, 잘못된 패턴 경고)
- `npm run lint` 로 실행

---

## 환경 설정 파일들

| 파일 | 역할 |
|------|------|
| `vite.config.ts` | Vite 설정 (React 플러그인, Tailwind 플러그인 등록) |
| `tsconfig.json` | TypeScript 전체 설정 (tsconfig.app.json, tsconfig.node.json 참조) |
| `tsconfig.app.json` | 앱 소스코드(src/)의 TypeScript 설정 |
| `tsconfig.node.json` | vite.config.ts 등 Node.js 환경 코드의 TypeScript 설정 |
| `eslint.config.js` | ESLint 규칙 설정 |
| `.gitignore` | Git에 포함하지 않을 파일 목록 (node_modules, dist 등) |

### vite.config.ts 내용
```ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [
    react(),        // JSX/TSX 변환
    tailwindcss(),  // Tailwind CSS 처리
  ],
})
```
