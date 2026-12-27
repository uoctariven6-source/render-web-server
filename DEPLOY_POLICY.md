# 배포·데이터 보존 정책 (DEPLOY_POLICY)

수다방(`render-web-server`)의 업데이트, 재배포, 테스트, 스키마 변경에 대한 원칙입니다.
**프로덕션 Neon Postgres의 기존 데이터는 어떤 배포·업데이트에서도 사라지면 안 됩니다.**

## 1. 절대 원칙 — 프로덕션 DB 데이터는 초기화·삭제하지 않는다

업데이트/재배포 시 프로덕션 DB(`public` 스키마)의 아래 테이블 데이터를 **절대 초기화(TRUNCATE·DELETE)하거나 삭제(DROP)하지 않는다.**

- `accounts` — 계정(아이디·비밀번호 해시·닉네임·아바타·권한·차단 여부)
- `sessions` — 로그인 세션(토큰 해시·만료 시각·로그인 상태 유지 여부)
- `rooms` — 자유채팅·팀 채팅방 설정(공지·배경·정원 등)
- `messages` — 대화 기록(답장·리액션·수정 시각 포함), `seq` 시퀀스 포함
- `account_rooms` — 계정별 참여 중인 팀 채팅방 목록
- `room_reads` — 방별 읽음 위치
- `friends` — 계정 친구 목록
- `cloud_avatars` — 계정 구름 공간 아바타
- `push_subscriptions` — 웹 푸시 구독
- `attachments` — 사진·파일 첨부(BYTEA)

금지되는 대표 행위:

- 배포 검증을 위해 `DELETE FROM accounts|sessions|rooms|messages|...`, `TRUNCATE ...`, `DROP TABLE|SCHEMA ... CASCADE` 를 프로덕션 DB에 실행하는 것
- "초기 상태로 되돌리는" 용도의 `chore: ... cleaned initial state` 류의 재배포 커밋·스크립트
- 라이브 서버에서 테스트 계정을 만들거나, 테스트 메시지·방·구독을 쓰는 것 (라이브 확인은 `/api/health`, `/api/auth/me`, 정적 파일 등 **읽기 요청만** 사용)
- 세션 만료 정리(`DELETE FROM sessions WHERE expires_at < NOW()`) 외의 세션 삭제. 계정 차단·로그아웃 등 기능이 요구하는 범위의 삭제만 허용

관리자 패널의 초기화 기능(`/api/admin/free/clear`, `/api/admin/rooms/:code/clear` 등)은 **사용자가 명시적으로 요청한 경우에만** 사용한다. 배포·검증 과정에서 자동으로 호출하지 않는다.

## 2. 테스트는 격리 스키마에서만 실행한다

- 모든 테스트는 `npm test` (`node test/run-isolated.mjs`)로 실행한다.
- `run-isolated.mjs`는 임시 스키마(`zz_isolated_test_<timestamp>`)를 만들고 연결 문자열의 `options=-c search_path=<schema>`로 테스트와 테스트가 띄우는 서버를 그 스키마에만 묶은 뒤, 끝나면 그 스키마만 `DROP SCHEMA ... CASCADE`한다.
- 테스트는 `public` 스키마의 계정·메시지·방 수를 실행 전후로 비교해(`public data unchanged`) 달라지면 실패한다.
- 테스트 데이터 정리(`DELETE FROM ...`)는 **격리 스키마 안에서만** 허용된다. 개별 테스트 파일을 직접 실행할 때도 반드시 `TEST_DATABASE_URL`(또는 `NEON_DATABASE_URL`)이 격리 스키마를 가리키게 한다. `DATABASE_URL`을 프로덕션 값 그대로 두고 테스트를 돌리지 않는다.
- 라이브 서비스(`https://sudabang-chat-i9y7.onrender.com`)를 대상으로 한 검증 스크립트는 읽기 전용 확인만 수행한다.

## 3. 스키마 변경은 무손실(additive)로만 작성한다

- `CREATE TABLE IF NOT EXISTS ...`
- `ALTER TABLE ... ADD COLUMN IF NOT EXISTS ...` (기존 행에는 안전한 기본값을 지정)
- `CREATE INDEX IF NOT EXISTS ...`
- 기존 컬럼·테이블 삭제(`DROP COLUMN`, `DROP TABLE`), 타입 변경, 데이터 변환이 필요한 변경은 **사용자의 명시적 승인 없이 하지 않는다.** 필요하면 별도 백업·검증 계획과 함께 제안한다.
- 서버 부팅 시 스키마 초기화(`initDatabase`)는 위의 `IF NOT EXISTS` 문만 순서대로 실행하며, 기존 데이터를 수정하지 않는다.

## 4. 로그인·세션 보존 규칙

- 세션 쿠키 `sudabang_sid`는 `HttpOnly; SameSite=Lax; Path=/` + 30일 `Max-Age`(로그인 상태 유지 ON)로 발급한다.
- 세션 만료까지 29일 미만이 남으면 다음 인증 요청에서 `sessions.expires_at`을 현재 시각 + 30일로 연장(슬라이딩)하고 쿠키도 함께 갱신한다.
- "로그인 상태 유지" 체크 ON으로 로그인·회원가입하면 세션 토큰을 `localStorage`(`sudabang-session-token`)에도 보관해, 모바일 브라우저·PWA·웹뷰에서 쿠키가 유실되어도 `Authorization: Bearer <token>`(또는 `X-Session-Token`)로 복원하고 `Set-Cookie`를 다시 내려준다. 명시적 로그아웃 시 서버 세션과 저장 토큰을 모두 삭제한다.
- "로그인 상태 유지" OFF면 `Max-Age` 없는 브라우저 세션 쿠키로만 발급하고 토큰을 저장하지 않는다.
- 계정·세션 데이터를 옮기거나 정리하는 마이그레이션이 필요하면 배포 정책과 별개로 사용자 승인을 받는다.

## 5. 배포 체크리스트

1. `npm test` (격리 스키마 전체 테스트) 통과 — `public data unchanged : true` 확인
2. 변경 사항을 `main`에 커밋·푸시 → Render 자동 배포
3. 라이브 `/api/health` 응답에서 새 `version`과 `db.connected: true` 확인 (읽기 전용)
4. `/api/auth/me`는 쿠키/토큰 없이 호출해 `{ ok: true, account: null }`인지만 확인 (라이브에 계정·메시지를 쓰지 않음)
5. 프로덕션 DB 데이터(계정·세션·방·메시지)는 배포 전후로 그대로 유지
