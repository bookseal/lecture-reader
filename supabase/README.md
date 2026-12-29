# 읽기 기록 동기화 미리보기

기본값은 기존 Access와 D1이다. 별도 개발 프로젝트에서만 먼저 시험한다.
기존 테이블을 덮어쓰거나 데이터를 이동하지 않는다.

1. [Supabase Google 로그인](https://supabase.com/docs/guides/auth/social-login/auth-google)을 설정하고 허용 목록에 미리보기의 정확한 루트 URL을 등록한다. URL에 포함되는 강의 경로와 앵커는 현재 탭에 보관한다.
2. `reader.sql`을 빈 개발 프로젝트에 한 번 실행한다. [RLS](https://supabase.com/docs/guides/database/postgres/row-level-security) 정책과 권한을 확인한다. `reader_progress_v2`는 공개 강의의 개인 읽기 기록만 저장한다. 점수 증명에는 쓸 수 없다.
3. Pages 빌드에 `npm ci && npm run build:reader`를 등록한다. 번들이 없는 배포에서는 계정 기능을 사용할 수 없다.
4. Pages Functions 환경에 `READER_SUPABASE_URL`과 `READER_SUPABASE_PUBLISHABLE_KEY`를 설정한다. 서버 비밀 키는 사용하지 않는다. 런타임은 sb_publishable_ 접두사의 브라우저용 키만 받는다.
5. 게스트 상태에서 오답을 선택한 뒤 로그인해 목록에서 브라우저 기록을 가져온다. 두 브라우저에서 같은 계정으로 저장한 뒤 서로 다른 계정으로 바꿔 이전 답이 나타나지 않는지 확인한다. 충돌한 위치는 서버의 최신 값을 유지한다. 동기화 오류 시 다른 계정으로 전환하기 전 확인한다.
6. 기존 Access 기록은 Google 로그인 뒤 기존 계정 확인을 거쳐 별도의 복사 버튼으로 가져온다. D1 조회는 기존 Access JWT와 계정 헤더를 확인한다. Google 계정은 Postgres에서 사용자별로 분리한다. 이메일로 연결하거나 원본을 삭제하지 않는다. 다른 계정에서 다시 복사하고 싶지 않다면 기존 Access 세션도 종료한다.

배포 중지 시 두 환경 변수를 해제하고 Pages를 다시 빌드하면 Access 경로로 돌아간다. Supabase의 기록은 D1으로 자동 복제되지 않는다.
