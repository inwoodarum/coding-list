# Coding List

> 퍼블리싱 작업물을 한눈에 관리하는 코딩 리스트 시스템

HTML/CSS 퍼블리싱 결과물을 페이지 단위로 등록하고, 진행 상태 추적 · 실시간 미리보기 · 검색/필터를 제공하는 내부 관리 도구입니다.  
`src/pages/` 폴더에 HTML 파일을 추가하면 자동으로 목록에 반영되며, 별도 서버나 데이터베이스 없이 정적 파일만으로 동작합니다.

---

## 주요 기능

| 기능 | 설명 |
|---|---|
| **페이지 목록** | 카테고리별 그룹화, 상태 배지(완료/진행중/검수중/수정중/대기) 표시 |
| **실시간 검색** | 페이지명 기준 200ms 디바운스 검색 |
| **상태 필터** | 완료/진행중/검수중/수정중/대기 중 선택 필터링 |
| **카테고리 필터** | pages.json에서 자동 수집된 카테고리 목록으로 필터링 |
| **iframe 미리보기** | 사이드바에서 페이지 선택 시 우측 영역에 즉시 렌더링 |
| **상세 정보** | 페이지명 · 파일명 · URL · 상태 · 작업일 · 담당자 · 비고 표시 |
| **URL 복사** | 클립보드에 절대 URL 복사, 토스트 피드백 |
| **새 탭 열기** | 선택된 페이지를 새 탭에서 열기 |
| **페이지 이동** | 선택된 페이지로 직접 이동 |
| **최근 본 페이지** | localStorage 기반, 최대 5개 · 새로고침 후에도 유지 |
| **진행률 통계** | 완료 페이지 비율 프로그레스 바 및 상태별 카운트 헤더 표시 |
| **반응형 레이아웃** | 태블릿(1024px) · 모바일(768px) · 소형(480px) 대응 |
| **자동 페이지 스캔** | `src/pages/*.html` 변경 감지 → pages.json 자동 재생성 |

---

## 기술 스택

| 구분 | 기술 |
|---|---|
| **번들러** | Vite 8, Rolldown (빌드), LightningCSS (CSS 압축) |
| **언어** | Vanilla JavaScript (ES Modules), HTML5, CSS3 |
| **상태 관리** | 순수 JS 스토어 패턴 (프레임워크 없음) |
| **영속성** | localStorage (최근 본 페이지) |
| **런타임** | Node.js v22+ |

---

## 폴더 구조

```
coding-list-test/
├── index.html                        # 앱 진입점 (Coding List UI)
├── package.json
├── vite.config.js                    # Vite 설정 + pageScanPlugin
│
├── public/                           # 정적 파일 (dist 로 그대로 복사)
│   ├── favicon.svg
│   ├── icons.svg
│   └── data/
│       └── pages.json                # ✦ 자동 생성 — 직접 수정 금지
│
├── src/
│   ├── assets/                       # Vite 초기 스캐폴딩 잔재 (미사용)
│   │   ├── hero.png
│   │   ├── javascript.svg
│   │   └── vite.svg
│   │
│   ├── pages/                        # 퍼블리싱 HTML 파일 (현재 29개)
│   │   ├── main.html
│   │   ├── login.html
│   │   ├── join.html
│   │   └── ...
│   │
│   └── coding-list/
│       ├── js/
│       │   ├── main.js               # 초기화 진입점
│       │   ├── store.js              # 상태 · 데이터 · localStorage 관리
│       │   ├── render.js             # DOM 렌더링 (페이지 목록, 상세, 최근 본 페이지)
│       │   ├── filter.js             # 검색/필터 이벤트 바인딩
│       │   └── preview.js            # URL 복사 · 새 탭 열기 · 페이지 이동
│       └── css/
│           ├── reset.css             # CSS 초기화
│           ├── variables.css         # CSS 커스텀 프로퍼티 (색상, 간격, 반경)
│           ├── layout.css            # 헤더 · 사이드바 · 메인 영역 레이아웃
│           ├── components.css        # 버튼 · 배지 · 토스트 컴포넌트
│           └── responsive.css        # 미디어 쿼리 (1024px / 768px / 480px)
│
├── scripts/
│   ├── generate-pages.mjs            # src/pages → public/data/pages.json 생성
│   ├── copy-pages.mjs                # 빌드 시 dist/pages/ 로 복사
│   ├── custom-build.mjs              # 커스텀 빌드 스크립트 (Rolldown + LightningCSS)
│   └── migrate-meta.mjs             # pages.json → HTML meta 태그 일괄 이전 (1회용)
│
└── dist/                             # 빌드 결과물 (git 제외 권장)
    ├── index.html
    ├── assets/
    │   ├── index-[hash].js
    │   └── index-[hash].css
    ├── data/
    │   └── pages.json
    └── pages/
        └── *.html
```

---

## 설치 및 실행 방법

### 요구 사항

- Node.js `v22.12.0` 이상 (권장: v22 LTS)
- npm

### 의존성 설치

```bash
npm install
```

---

## 개발 서버 실행

```bash
npm run dev
```

- 기본 주소: `http://localhost:5173`
- `src/pages/` 안의 HTML 파일 추가/수정/삭제 시 pages.json 자동 재생성 후 브라우저 자동 새로고침
- 개발 중에는 `src/coding-list/css/` CSS 파일도 HMR로 즉시 반영

---

## 빌드

```bash
npm run build
```

내부적으로 두 단계를 순서대로 실행합니다.

```
1. node scripts/custom-build.mjs   # JS 번들링 + CSS 압축 + index.html 생성
2. node scripts/copy-pages.mjs     # src/pages/*.html → dist/pages/ 복사
```

**빌드 과정 상세:**

| 단계 | 처리 내용 |
|---|---|
| pages.json 생성 | `src/pages/` 스캔 → `public/data/pages.json` 재생성 |
| JS 번들링 | Rolldown으로 `src/coding-list/js/main.js` 번들 · 압축 → `dist/assets/index-[hash].js` |
| CSS 번들링 | 5개 CSS 파일 연결 후 LightningCSS로 압축 → `dist/assets/index-[hash].css` |
| HTML 생성 | `index.html`에서 개발용 링크 제거 → 해시 기반 asset 경로로 교체 |
| 정적 파일 복사 | `public/` → `dist/` (favicon, icons, pages.json) |
| 페이지 복사 | `src/pages/*.html` → `dist/pages/` |

> **참고 — 빌드 환경 이슈**  
> Vite 8의 기본 번들러인 Rolldown의 native binary(`rolldown-binding.win32-x64-msvc.node`)가  
> **Windows 10 + Node.js v24** 환경에서 `STATUS_STACK_BUFFER_OVERRUN` 크래시를 일으킵니다.  
> 이 문제를 우회하기 위해 `scripts/custom-build.mjs`가 `vite build` 대신 사용됩니다.  
> Node.js v22 LTS 환경에서는 `vite build`를 그대로 사용해도 됩니다.

---

## Preview 확인

빌드 결과물을 로컬에서 서빙합니다.

```bash
npm run preview
```

- 기본 주소: `http://localhost:4173`
- `dist/` 폴더를 그대로 서빙하므로 실제 배포 환경과 동일한 동작을 확인할 수 있습니다.

---

## 페이지 등록 방법

### 1. HTML 파일 추가

`src/pages/` 폴더에 HTML 파일을 생성합니다.

```html
<!-- src/pages/my-page.html -->
<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8" />
  <!-- 코딩리스트 메타 정보 -->
  <meta name="category" content="Layout">
  <meta name="name"     content="내 페이지">
  <meta name="status"   content="진행중">
  <meta name="author"   content="홍길동">
  <meta name="note"     content="작업 메모">
  <meta name="date"     content="2025-06-01">
  ...
</head>
```

| meta name | 값 예시 | 설명 |
|---|---|---|
| `category` | `Layout`, `Auth`, `Mypage`, `Component`, `Board`, `Popup` | 사이드바 그룹 구분 |
| `name` | `로그인` | 사이드바에 표시될 페이지명 |
| `status` | `대기` / `진행중` / `검수중` / `수정중` / `완료` | 상태 배지 색상 결정 |
| `author` | `홍길동` | 담당자 |
| `note` | `작업 메모` | 비고 |
| `date` | `2025-06-01` | 작업일 |

### 2. 데이터 자동 반영

- **개발 중**: 파일 저장 즉시 pages.json 재생성 + 브라우저 자동 새로고침
- **수동 재생성**: `npm run scan`
- **기존 JSON → meta 태그 일괄 이전**: `npm run migrate` (최초 1회)

---

## pages.json 데이터 구조

`public/data/pages.json` 은 `scripts/generate-pages.mjs` 가 자동 관리합니다.  
직접 수정해도 되지만, HTML 파일에 meta 태그가 있으면 다음 스캔 시 meta 태그 값이 우선 적용됩니다.

```json
{
  "project": "Sample Project v1.0",
  "pages": [
    {
      "id": 1,
      "category": "Layout",
      "name": "메인",
      "filename": "main.html",
      "url": "/pages/main.html",
      "status": "완료",
      "date": "2025-05-01",
      "author": "홍길동",
      "note": "초기 메인 페이지"
    }
  ]
}
```

| 필드 | 타입 | 설명 |
|---|---|---|
| `id` | `number` | 자동 증가 고유 식별자, 삭제해도 재사용하지 않음 |
| `category` | `string` | 사이드바 그룹명 (HTML meta 태그 또는 기존 JSON 값) |
| `name` | `string` | 표시명 |
| `filename` | `string` | `src/pages/` 기준 파일명 |
| `url` | `string` | 앱 내 접근 경로 (`/pages/파일명`) |
| `status` | `string` | `대기` / `진행중` / `검수중` / `수정중` / `완료` |
| `date` | `string` | `YYYY-MM-DD` 형식, 신규 파일은 mtime 자동 기록 |
| `author` | `string` | 담당자 (빈값 허용) |
| `note` | `string` | 비고 (빈값 허용) |

---

## 최근 본 페이지 기능

### 동작 방식

사이드바 필터 아래, 전체 페이지 목록 위에 별도 섹션으로 표시됩니다.

```
[검색창]
[상태 필터 / 카테고리 필터]
─────────────────
[최근 본 페이지]      ← 이 섹션
─────────────────
[전체 페이지 목록]
```

페이지를 클릭할 때마다 localStorage에 저장하며, 아래 규칙을 따릅니다.

1. **자동 저장** — 페이지 선택 시 즉시 저장
2. **최상단 이동** — 이미 저장된 페이지를 다시 클릭하면 맨 위로 이동
3. **최대 5개** — 5개 초과 시 가장 오래된 항목 자동 제거
4. **새로고침 유지** — localStorage에 저장되므로 브라우저를 닫아도 유지
5. **유효성 검사** — pages.json에 없는 id(삭제된 페이지 등)는 자동으로 목록에서 제외
6. **예외 처리** — localStorage 읽기/쓰기 실패 시 콘솔 경고 후 무시

### localStorage 저장 형식

```
키: "coding-list:recent-pages"
값: JSON 배열 (page.id 정수 배열, 최신순)

예시: [29, 11, 1]
       ↑           ↑
     최근 본     오래된 순
```

### 관련 파일

| 파일 | 역할 |
|---|---|
| `src/coding-list/js/store.js` | `saveRecentPage(id)`, `getRecentPages()` |
| `src/coding-list/js/render.js` | `renderRecentPages()`, `selectPage()` |
| `src/coding-list/css/layout.css` | `.recent-section`, `.recent-header`, `.recent-list`, `.recent-empty` |
| `index.html` | `<section id="recentSection">` |

---

## JS 모듈 구조

```
main.js
  ├── store.js        store (공유 상태 객체),
  │                   fetchData, getFilteredPages, getCategories,
  │                   getPageById, getStats,
  │                   saveRecentPage, getRecentPages       ← localStorage
  │
  ├── render.js       renderStats, renderCategoryFilter,
  │                   renderPageNav, renderRecentPages,
  │                   renderDetail, selectPage
  │
  ├── filter.js       bindFilters (검색/상태/카테고리 이벤트)
  │
  └── preview.js      bindPreviewActions (URL복사/새탭/페이지이동)
```

---

## 프로젝트 특징

- **프레임워크 없음** — Vanilla JS + ES Modules. React/Vue 없이 순수 DOM 조작
- **빌드 없이도 개발 가능** — `vite dev`의 네이티브 ESM 서빙 활용
- **데이터 소스가 HTML 파일** — pages.json을 수동 관리할 필요 없이 HTML meta 태그가 정보의 단일 출처
- **콘텐츠 해시 기반 캐시 무효화** — 빌드 시 JS/CSS 파일명에 SHA-256 앞 8자리 삽입
- **접근성 고려** — 페이지 목록 아이템에 `role="button"`, `tabindex="0"`, 키보드(Enter/Space) 지원

---

## npm 스크립트

```bash
npm run dev       # 개발 서버 (포트 5173, HMR + 자동 페이지 스캔)
npm run build     # 프로덕션 빌드 → dist/
npm run preview   # 빌드 결과물 미리보기 서버 (포트 4173)
npm run scan      # pages.json 수동 재생성
npm run migrate   # 기존 pages.json → HTML meta 태그 일괄 이전 (1회용)
```

---

## 향후 개선 사항

- **pages.json 직접 편집 UI** — 이름·상태·담당자를 앱 내에서 수정 후 저장
- **다크 모드** — `prefers-color-scheme` 기반 CSS 변수 전환
- **페이지 정렬** — 이름순 · 날짜순 · 상태순 정렬 옵션
- **즐겨찾기** — 최근 본 페이지와 별개의 북마크 기능
- **링크 공유** — 선택된 페이지 id를 URL 쿼리 파라미터로 공유 (`?id=12`)
- **Node.js v24 빌드 정상화** — Rolldown native binary 업데이트 후 `vite build` 복구
- **진행 현황 내보내기** — CSV/JSON 다운로드 버튼
