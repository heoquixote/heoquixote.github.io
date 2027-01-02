# CLAUDE.md

데이터 러너즈(Data Learners) 홈페이지 저장소. GitHub Pages 사용자 사이트이며 커스텀 도메인 https://www.data-learners.com 으로 서빙된다. 빌드 단계 없음: main에 머지되면 그대로 배포된다.

## 작업 규칙

- main에 직접 push 금지. `claude/<작업명>` 브랜치에서 작업하고 PR을 연다. 머지는 소유자가 직접 한다.
- PR 하나에 기능 하나. 제목은 `<영역>: <변경 요약>` 형식 (예: `Learners Quest: 보스 HP 표시 개선`).
- 사용자에게 보이는 문구는 모두 한국어. em dash(—)는 쓰지 않는다.
- 외부 라이브러리는 CDN으로만 불러온다. 번들러·패키지 매니저를 추가하지 않는다.
- `CNAME`, `.nojekyll`은 건드리지 않는다.

## 디렉터리 구조

| 경로 | 내용 | 공개 범위 | 백엔드 |
|---|---|---|---|
| `index.html` | 메인 랜딩 페이지 (약 250KB 단일 파일, HTML·CSS·JS 인라인) | 공개 | 없음 |
| `analytics.js`, `hero3d.js` | 메인 페이지용 분석 스크립트, 히어로 3D 효과 | 공개 | 없음 |
| `interview-log/` | 튜터용 면담 로그 앱 | 튜터 전용 | n8n `Data Learners 면담 로그 앱` |
| `quest/` | Learners Quest 자기육성 루틴 (PWA, `sw.js`, `manifest.webmanifest`) | 소유자·친구 | n8n `[Data Learners] 자기육성 퀘스트 API` (`dl/quest`) 등, 데이터는 Supabase Postgres (`supabase/`) |
| `supabase/` | Learners Quest DB 마이그레이션 SQL (Supabase SQL Editor에서 순서대로 실행) | 저장소만 | 없음 |
| `kti/` | 한반도 긴장도 지수 수집 코드·데이터 (페이지는 2026-12-11 내림) | 저장소만 (`kti/data/`는 URL로 접근 가능) | GitHub Actions 수집 |
| `monitor.js`, `tests/smoke/` | 방문자 에러 수집기, Playwright 스모크 테스트 | 공개 / 저장소만 | n8n `[Data Learners] 사이트 에러 모니터` (`dl/site-error`) |
| `privacy/` | 개인정보처리방침 | 공개 | 없음 |
| `assets/` | 이미지, 로고, 도서 표지, 기업소개서 PDF | 공개 | 없음 |
| `llms.txt`, `sitemap.xml`, `robots.txt` | 검색·LLM 크롤러용 메타 | 공개 | 없음 |

n8n API 기본 주소: `https://hote.app.n8n.cloud/webhook/dl/` (각 앱 HTML 안에 상수로 들어 있음).

## 영역별 주의사항

### kti/
- 대시보드 페이지(`kti/index.html`)는 2026-12-11 사이트에서 내렸다. 메뉴·스모크 테스트에서도 뺐고, 이 페이지를 탭으로 보여 주던 웹 대시보드(`dashboard/index.html`)도 이후 내렸다. 다시 올리려면 git 히스토리에서 `kti/index.html`을 복구하고 이 연결들을 되살린다.
- `kti/data/kti.json`은 `.github/workflows/kti-collect.yml`이 매일 07:17 KST에 `kti/collector/collect.py`로 갱신해 커밋한다. 손으로 수정하지 않는다.
- 사람이 편집하는 파일은 `kti/data/events.csv`, `kti/data/schedule.csv`뿐이다. 이 두 파일이나 `kti/collector/**`가 main에 반영되면 수집 워크플로우가 자동 실행된다.

### quest/
- 서비스워커(`sw.js`)가 캐시를 잡으므로 정적 파일을 바꾸면 `sw.js`의 `VERSION` 상수도 함께 올린다. 안 올리면 설치된 앱에 이전 파일이 계속 뜬다.
- 로그인(패스키), 푸시 알림, 친구 기능은 n8n API와 짝을 이룬다. 요청·응답 형식을 바꿀 때는 PR 본문에 n8n 워크플로우 쪽 수정이 필요한지 명시한다.

### 사이트 모니터링
- PR마다 `사이트 스모크 테스트` 워크플로우가 돈다. 실패하면 머지하지 않는다. 테스트 기준(`tests/smoke/pages.mjs`)을 느슨하게 바꿔서 통과시키지 않는다.
- 섹션 구조를 바꾸면 `tests/smoke/pages.mjs`의 `expect`와 각 페이지 `monitor.js` 태그의 `data-expect`를 같이 고친다.
- 새 공개 페이지에는 `<head>`의 CSP meta 바로 아래에 `<script src="/monitor.js?v=1" data-expect="핵심 선택자"></script>`를 넣고 `pages.mjs`에 추가한다. `monitor.js`를 바꾸면 모든 페이지의 `?v=`를 올린다.
- 이슈 라벨: `bug:site-error`(모든 사이트 에러), `source:smoke`/`source:visitor`(출처), `claude-fix`(붙이면 Claude 자동 수정 실행).

### 개인 데이터
- 소유자 전용 앱의 실제 데이터는 n8n data table(면담 기록, 세션·패스키)과 Supabase(Learners Quest 기록·소셜)에만 있다. 저장소에 데이터, 토큰, DB 비밀번호, 테스트용 실데이터를 커밋하지 않는다.
- Learners Quest 스키마를 바꿀 때는 `supabase/migrations/`에 새 SQL 파일을 추가하고(기존 파일 수정 금지), n8n 쿼리도 같이 고친다. 자세한 규칙은 `supabase/README.md`.

## 새 페이지를 추가할 때

1. 하위 폴더에 `index.html` 생성 (`<title>`은 `<페이지명> | 데이터 러너즈` 형식), `monitor.js` 태그 추가
2. 메인 `index.html` 상단 바로가기 메뉴에 링크 추가 (공개 페이지인 경우)
3. 공개 페이지면 `sitemap.xml` 갱신
4. `README.md`의 연결된 사이트 표에 한 줄 추가
5. `tests/smoke/pages.mjs`에 페이지와 기대 요소 추가

## 관련 저장소

- `heoquixote/runners-buildup`, `heoquixote/kdt-monitoring`: 같은 도메인 하위 경로로 서빙되는 별도 프로젝트 사이트 (이 저장소에서 수정하지 않음)
