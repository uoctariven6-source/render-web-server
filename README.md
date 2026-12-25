# render-web-server

Render의 **Free Web Service**로 배포하는 Node.js + Express 웹 서버 스타터 프로젝트입니다.

## 기능

- `GET /` — 반응형 한국어/영어 UI (서버 상태 대시보드 + 방명록)
- `GET /api/health` — 헬스 체크
- `GET /api/status` — 가동 시간, 요청 수, 메모 수 등 서버 상태 JSON
- `GET /api/notes` — 방명록 메모 목록
- `POST /api/notes` — 새 메모 저장 (`{ "author": "이름", "text": "내용" }`)
- `DELETE /api/notes/:id` — 메모 삭제

> 메모는 서버 메모리에만 저장되므로 인스턴스가 재시작되면 초기화됩니다.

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
