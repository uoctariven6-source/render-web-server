# render-web-server · 수다방 💬

누구나 들어오는 **자유채팅**과 6자리 코드로 초대하는 **팀 채팅**을 제공하는 실시간 채팅 사이트입니다.
Render의 **Free Web Service**에 Node.js + Express + `ws`(WebSocket)로 배포합니다.

## 기능

- **비밀번호 없음** — 예전 `1234` 비밀번호 잠금은 완전히 제거되었습니다.
- **홈 화면**
  - 닉네임(선택, 비워 두면 `손님####`)과 **프로필 사진** 설정
  - **자유채팅**: 누구나 바로 입장하는 공개 채팅방
  - **팀 코드로 입장**: 6자리 팀 코드로 특정 팀 채팅방에 입장
  - **팀 채팅 생성**: 채팅명·소개글·배경화면·세부 사항을 설정하고 전용 6자리 코드 발급
- **팀 채팅**
  - 코드는 영문 대문자(`A-Z`)와 숫자(`0-9`) 6자리, 중복 없이 서버에서 무작위 생성
  - 채팅방마다 이름·소개글·배경화면·공지·최대 인원·방 성격이 독립적으로 관리
  - 배경화면: 기본 화이트, 따뜻한 미색, 소프트 민트, 스카이 블루, 다크 슬레이트, 은은한 도트, 은은한 격자 + 사용자 지정 색 + 배경 이미지 URL
  - 여러 팀 채팅방이 동시에 존재하며, 방끼리 완전히 격리됨
  - **나가기** 후에는 팀 코드를 다시 입력해야 들어올 수 있음 (joined 상태·코드를 브라우저 저장소에 저장하지 않음)
- **이모티콘**
  - 입력창 옆 😊 버튼으로 표정 · 손짓·반응 · 하트·기호 · 카오모지 선택
  - 누르면 입력창 커서 위치에 추가, 고른 이모티콘은 **바로 보내기**로 단독 전송
- **프로필 사진**
  - 기본 아바타 12종 · 이름 이니셜 기본 아바타 · 사진 직접 업로드(정사각형 96×96, 40KB 이하 data URL) · https 이미지 URL · 기본으로 초기화
  - 홈 화면과 채팅방 안(헤더의 내 프로필 버튼)에서 변경 가능
  - 메시지 옆 아바타와 참여자 목록에 표시, 채팅방 안에서 변경하면 실시간으로 다른 참여자에게 반영

## API

- `GET /api/health` — 헬스 체크 (`{ "ok": true }`, 200)
- `GET /api/status` — 접속 인원·방 수·메시지 수 등 서버 상태 JSON (팀 코드는 노출하지 않음)
- `POST /api/rooms` — 팀 채팅방 생성
  - body: `{ name, description?, wallpaper?, notice?, showJoinLeave?, maxMembers?, tag? }`
  - `wallpaper`: `{ "kind": "preset", "value": "white|cream|mint|sky|dark|dots|grid" }`,
    `{ "kind": "color", "value": "#RRGGBB" }`, `{ "kind": "image", "value": "https://..." }`
  - 응답: `201 { ok: true, room: { code, name, description, wallpaper, notice, showJoinLeave, maxMembers, tag, ... } }`
  - 코드는 `[A-Z0-9]{6}` 중복 없이 생성, IP당 분당 15회로 제한
- `GET /api/rooms/:code` — 팀 코드로 공개 방 정보 조회 (없으면 404 `room_not_found`)
- `WS /ws` — 실시간 채팅 WebSocket
  - `{ type: "join", room: "free" | "6자리 코드", nickname?, avatar? }`
  - `{ type: "message", text }` — 최대 500자, 5초에 10개까지
  - `{ type: "profile", avatar }` — 아바타 변경 (`{ type: "preset", id }`, `{ type: "image", value: "data:image/(png|jpeg|webp);base64,..." }` 또는 `https://...`, `null` = 기본)
  - `{ type: "leave" }` — 나가기
  - 응답: `joined`, `message`, `system`, `presence`, `profile-update`, `join-error`, `error`

### 아바타 검증

- 기본 아바타: `cat, dog, fox, bear, rabbit, panda, lion, frog, star, coffee, game, book`
- 업로드 이미지: `data:image/(png|jpeg|webp);base64,...` 형식, 최대 40KB
- 이미지 URL: `https://`만 허용 (최대 500자)
- WebSocket 최대 페이로드: 64KB (`MAX_PAYLOAD_BYTES`)

> 메시지와 팀 채팅방은 서버 메모리에만 저장되므로 인스턴스가 재시작되면 초기화됩니다.
> Render 무료 인스턴스는 일정 시간 요청이 없으면 잠들었다가 다시 깨어납니다.

## 로컬 실행

```bash
npm install
npm start
# http://localhost:3000
```

## Render 설정

| 항목 | 값 |
| --- | --- |
| Runtime | Node |
| Build Command | `npm install` |
| Start Command | `npm start` |
| Instance Type | Free |
| Environment Variable | `PORT` (Render가 자동 주입) |

## 버전

- 2.0.0 — 비밀번호 잠금 제거, 자유채팅·팀 채팅(6자리 코드), 이모티콘, 프로필 사진 추가 및 라이트 테마 개편
