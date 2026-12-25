# render-web-server · 수다방 💬

비밀번호만 알면 누구나 들어와 실시간으로 이야기할 수 있는 채팅 사이트입니다.
Render의 **Free Web Service**에 Node.js + Express + `ws`(WebSocket)로 배포합니다.

## 기능

- `GET /` — 비밀번호 입장 화면 + 실시간 채팅 UI (한국어, 모바일 친화적)
- `GET /api/health` — 헬스 체크 (`{ "ok": true }`, 200)
- `GET /api/status` — 접속 인원·보관된 메시지 수 등 서버 상태 JSON
- `WS /ws` — 실시간 채팅 WebSocket
  - `{ type: "join", password, nickname }` 으로 입장
  - 비밀번호가 다르면 `{ type: "join-error", message: "비밀번호가 올바르지 않습니다." }` 후 연결 종료
  - `{ type: "message", text }` 로 메시지 전송
  - 같은 방의 모든 사람에게 실시간 브로드캐스트, 입·퇴장 시스템 알림, 접속 인원 표시
  - 최근 메시지 50개를 메모리에 보관해 늦게 들어온 사람에게도 전달

### 비밀번호

- 기본 비밀번호는 `1234` 이며, Render 환경 변수 `CHAT_PASSWORD` 로 바꿀 수 있습니다.
  (`process.env.CHAT_PASSWORD || '1234'`)
- 비밀번호는 서버에서 SHA-256 해시로 변환해 상수 시간 비교(`timingSafeEqual`)로 확인하며,
  방 키(room key)도 SHA-256 해시에서 파생됩니다. 원문 비밀번호는 로그나 API 응답에 남지 않습니다.

> 메시지는 서버 메모리에만 저장되므로 인스턴스가 재시작되면 초기화됩니다.
> Render 무료 인스턴스는 일정 시간 요청이 없으면 잠들었다가 다시 깨어납니다.

## 로컬 실행

```bash
npm install
npm start
# http://localhost:3000  (비밀번호: 1234)
# 다른 비밀번호를 쓰려면: CHAT_PASSWORD=내비밀번호 npm start
```

## Render 설정

| 항목 | 값 |
| --- | --- |
| Runtime | Node |
| Build Command | `npm install` |
| Start Command | `npm start` |
| Instance Type | Free |
| Environment Variable | `PORT` (Render가 자동 주입), `CHAT_PASSWORD` (선택, 기본 `1234`) |
