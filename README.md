# render-web-server · 수다방 💬

누구나 들어오는 **자유채팅**과 6자리 코드로 초대하는 **팀 채팅**, **아이디·비밀번호 계정(회원가입/로그인)**과 **관리자 모드**, 그리고 사람들이 둥둥 떠다니며 입체 아바타로 대화하는 **구름 공간(Cloud Space · 3D 5층 구름 도시)**을 제공하는 실시간 채팅 사이트입니다.
Render의 **Free Web Service**에 Node.js + Express + `ws`(WebSocket)로 배포하며, 채팅방·대화 기록·계정·세션·구름 아바타·친구는 **Neon Postgres**(무료 플랜, `pg` 드라이버)에 영구 저장됩니다.
서버가 잠들거나 재시작·재배포되어도 방 설정·대화 기록·계정이 그대로 유지됩니다.

## 기능

- **v4.3.0 — 2층 이상 무기 매장 · 자유 전투 · 시급 1만원 · 현실 한국 물가 · 자연 기운 회복**
  - **시급 10,000원 · 효율 개선된 일터**: 실제 10초 = 게임 1시간(그대로), 1층 기본 시급 **10,000원/시간**(구름 오피스 10,000원 · 물류센터 12,000원) × 층 배율(`1.0 / 1.5 / 2.2 / 3.0 / 4.2`). 시간당 기운 소모를 `8~22`에서 **`2~5`**(1층 오피스 2 · 물류센터 3 · 상위 층 3~5)로 대폭 낮췄고, **근무 중이 아닐 때는 5초마다 기운 +1**이 서버 권위로 자연 회복됩니다(최대 100 · 근무 중에는 정지, 끝나면 이어서 회복 · DB `energy_regen_at` · `cloud-energy` WS 푸시로 HUD 기운 바가 새로고침 없이 갱신).
  - **현실 한국 가격 전면 적용**: 식당 수프/국밥 8,000 · 버거 세트 9,500 · 파스타 16,000 · 스테이크 35,000원, 카페 아메리카노 4,500 · 라떼 5,500 · 케이크 7,000 · 디저트 세트 14,000원, 마트 간식 2,500 · 에너지 드링크 3,000 · 피크닉 세트 15,000 · 클로버 20,000 · 선물 30,000원, 악세서리 15,000~350,000원(왕관 150,000 · 헤일로 220,000 · 날개 350,000), 자동차 300,000 / 800,000 / 2,500,000 / 5,000,000원, 집 350,000 / 900,000 / 2,200,000 / 4,500,000 / 10,000,000원. 승급 누적 수익 기준 `100,000 / 400,000 / 1,500,000 / 5,000,000원`(시급 1만원 기준 10시간=100초 근무 또는 도박으로 2층 진입), 도박장 판돈 프리셋 `1,000 / 5,000 / 10,000 / 50,000원`.
  - **2층 이상 전용 「무기 매장」 (19번째 장소)**: 공원 블록을 나눠 `무기 매장`(2630,1425 · 520×640 · 공중 장소명 `무기 매장 (2F+)` · 미니맵 짧은 이름 `무기`)을 추가했고 미니맵 19블록 · 확장 도시 지도 21곳 · 2D 폴백 지도에 반영됩니다. 내부 3D 진열대 5개에 전술 단검·권총·돌격 소총·수류탄·구름 전투기 축소 모형이 진열됩니다. **1층에서는 이용·구매·장착·사용 모두 무효**: 1층 프롬프트/패널에 "2층 이상에서만 이용할 수 있어요" 잠금 안내와 비활성 버튼, 서버도 `POST /api/cloud/shop/buy`·`/api/cloud/equip`·`cloud-attack` 을 `floor_restricted` 로 거부합니다.
    - **전술 단검** 35,000원 · 근접 베기(사거리 160 · 데미지 25 · 쿨타임 550ms) · 손에 3D 칼 장착 + 근접 섬광
    - **권총** 120,000원 · 원거리 사격(520 · 30 · 700ms) · 3D 권총 + 총알 궤적
    - **돌격 소총** 280,000원 · 고위력 원거리(650 · 38 · 600ms) · 3D 소총 + 발사 궤적
    - **수류탄** 65,000원 · 투척 폭발(420 · 범위 150 안 모두 45 · 1,200ms) · 폭발 구체·링 이펙트
    - **구름 전투기** 1,500,000원 · 2층 이상에서 탑승/출격(이동 속도 190 → **620** · 2.2초면 도보의 3배 이상) · 미사일/기관포(850 · 55 · 950ms) · 3D 전투기 탑승 + 미사일 궤적·폭발
  - **2층 이상 어디서나 자유 전투 · 1층은 결투장 무대 안만**: 2층 이상에서는 도시 어느 곳(광장·도로·건물 앞 등)에서나 장착 무기 또는 맨손으로 싸울 수 있고, 전투 HUD(`#cloud-fight-hud`)가 장착 무기 이름·공격력·사거리와 함께 상시 표시됩니다(일터 근무 중·도박장 착석 중에는 공격 불가 · 착석 중인 상대도 대상 제외). 1층은 기존처럼 **구름 결투장 무대 안에서만 맨손 전투**(무대 밖 `outside_arena`, 무기 `floor_restricted`)이고, 1층으로 내려오면 무기·전투기·HUD 가 자동 비활성화됩니다. KO 3초 자동/다시 일어나기 회복, `cloud-attack`(weapon·weaponKind·hits[])·`cloud-ko`·`cloud-hp` 동기화는 그대로입니다.
  - **세부 수정**: 결투장 남쪽 입구 아치 `결투장 입구` 표지를 가까이서도 과하게 크지 않게 축소(`scaleH 14 · 168×40`), 내 아바타(3D)는 `pointer-events: none` + 클릭 핸들러 제거로 클릭해도 `내 아바타 꾸미기` 모달이 열리지 않으며 꾸미기는 상단 전용 버튼(`#cloud-avatar-btn`)으로만 열립니다 · 3D 피킹은 의자·시설을 우선(42px). `APP_VERSION` · `package.json` · `sw.js` · `cloud-3d.js` `VERSION` · 테스트 버전 단언을 `4.3.0`으로 올렸습니다.
  - `cloud_citizens` 에 `energy_regen_at TIMESTAMPTZ` 컬럼을 **무손실로 추가**(`ALTER TABLE ... ADD COLUMN IF NOT EXISTS`).
- **v4.2.0 — 구름 결투장 · 결투장 전용 전투 시스템**
  - **전용 공간 「구름 결투장」**: 1~5층 모든 층에 18번째 도시 블록 **`구름 결투장`**(호텔 블록을 나눠 `5560,3340` · 590×700)을 추가했습니다. 사각 링 무대(380×380 · 경계 페인트 라인·중앙 원형 마크)·코너 기둥 4개·3단 로프 4면·남쪽 입구 아치(`결투장 입구`)·관람석 벤치 6개·가로등 2개와 크고 선명한 공중 장소명 `addAirSign('sign-arena', '구름 결투장')`으로 모델링했고, 미니맵(18블록 · 짧은 이름 `결투`)·확장 도시 지도(20곳 = 18개 장소 + 광장 + 엘리베이터 · 설명 `결투장 · 이곳에서만 대결 가능`)·2D 폴백 지도에도 모두 반영됩니다.
  - **결투장 밖 전투 절대 불가**: 서버는 공격자와 피격자가 **모두 결투장 경계(`CLOUD_ARENA`: `5560,3340 ±190`) 안**에 있을 때만 공격을 성립시키고, 밖에서 보낸 `cloud-attack` 은 `cloud-error` 코드 `outside_arena` 로 거부하며 HP 를 전혀 깎지 않습니다(피격자만 밖이어도 거부). 클라이언트도 무대 밖에서는 전투 HUD 와 공격 버튼을 숨기고 F 키·버튼을 비활성화합니다.
  - **결투장 안 전투**: 모든 플레이어는 **HP 100/100** 을 갖고, 무대 안에 들어가면 하단 전투 HUD(체력 바 `100/100` + **`공격` 버튼 · 단축키 `F`**)와 아바타 머리 위 체력 바가 나타납니다. 공격은 가까운 상대(근접 사거리 **140**)를 자동으로 노려 **-15** 피해, **650ms 쿨타임**, 살짝 **밀려남(+14)** 판정을 적용하고, 같은 층 접속자 모두에게 `cloud-attack` 으로 실시간 동기화됩니다. 3D 아바타는 오른팔 주먹 스윙 모션, 피격 시 뒤로 젖혀지는 모션과 황금빛 충격 이펙트, 머리 위 **`-15` 데미지 표시**가 동작합니다.
  - **KO · 승패 선언 · 회복**: HP 가 0 이 되면 `cloud-ko` 로 **`A님이 B님을 쓰러뜨렸어요!`** 를 선언(화면 중앙 배너 + 토스트)하고 상대는 **쓰러짐 포즈(ko)** 로 눕습니다. KO 중에는 이동·공격·착석이 막히며, **3초 뒤 자동 회복**되거나 HUD 의 **다시 일어나기** 버튼(`cloud-respawn`)으로 즉시 HP 100 으로 돌아옵니다. 무대를 벗어나거나 층을 옮기면 HP 가 100 으로 초기화됩니다.
  - 기존 일터 근무·돌림판 도박장·상점·계급·엘리베이터 시스템은 그대로 유지됩니다. `APP_VERSION` · `package.json` · `sw.js` · `cloud-3d.js` `VERSION` · 테스트 버전 단언을 `4.2.0`으로 올렸습니다.
- **v4.1.0 — 원화 물가 · 앉아서 하는 근무 · 2인 이상 돌림판 도박장**
  - **한국 돈(원) 화폐 · 시간 기준**: UI·메시지의 `코인`을 전부 **`원`**(`1,000원`, `0원`)으로 바꿨습니다(DB 컬럼 `coins`·`total_earned`는 무손실 호환을 위해 이름 유지). **실제 10초 = 게임 1시간**(`CLOUD_GAME_HOUR_MS = 10000`)이 기준이고, HUD에 게임 시각(`게임 07:00`)이 표시됩니다.
  - **원화 물가·계급 재조정**: 1층 시급 1,000원(구름 오피스 1,000 / 물류센터 1,200) × 층 배율(1.0 / 1.6 / 2.4 / 3.4 / 4.8). 음식·카페 600~4,500원, 마트 600~4,000원, 악세서리 3,000~28,000원, 자동차 15,000~200,000원, 집 12,000~400,000원, 승급 기준 누적 수익 `15,000 / 55,000 / 160,000 / 400,000`. 운(Luck) 보너스도 `+100 / +300 / +1,000 / +2,500`(×층 배율)로 스케일을 맞췄습니다.
  - **앉아서 근무하는 일터**: 일터마다 책상·모니터·**업무용 의자 6석**(`work0-chair-00…` / `work1-chair-00…`)이 있고, 버튼 한 번으로 돈을 받는 대신 **의자에 걸어가 앉아 근무를 시작**합니다. 근무 시간은 **1시간(10초) / 2시간(20초) / 3시간(30초)** 중 선택하며, 서버가 근무 세션(`startedAt`, `endsAt`, `hours`, `jobId`, `seatId`)을 관리하는 `POST /api/cloud/work/start` · `/work/finish` · `/work/cancel` · `GET /api/cloud/work/status` API를 추가했습니다. 근무 중에는 3D 아바타가 앉아서 **타이핑 모션**을 하고 머리 위에 **`업무 중 00:07`** 상태 배지가 뜨며, HUD에 실시간 진행 바·남은 시간이 보입니다. 완료 시 `시급 × 근무시간 × 층 배율 × 운(Luck) × 음식/부적 버프 + 보너스`를 정산해 지급하고, **중간에 일어나거나 자리를 옮기면 취소되어 미지급**됩니다. 에너지는 시간당 직업별 8~22 소모.
  - **구름 도박장(돌림판 라운지)**: 17번째 장소 **`구름 도박장`**을 1~5층 모든 층에 추가했습니다(3D 홀 + 중앙 원형 돌림판 테이블 + 회전하는 3D 돌림판 휠 + **도박 의자 6석** `casino-seat-0…5`, 공중 장소명 `addAirSign`, 2D 폴백 지도·미니맵·확장 도시 지도 포함, 주차장은 옆으로 재배치). 같은 층 테이블 의자에 **2명 이상 앉아** 각자 보유 원 범위에서 판돈(100 / 500 / 1,000 / 5,000원 프리셋 + 직접 입력)을 걸고 **베팅 확정**하면, 건 금액 비율로 돌림판 섹터(당첨 확률)가 정해집니다(A 1,000 + B 3,000 → 25% / 75%). 2명 이상 확정 시 **`돌림판 돌리기`**가 활성화되고, 서버가 `crypto.randomInt` 가중 추첨으로 승자와 정지 각도를 정해 같은 층에 실시간 브로드캐스트(`cloud-casino-state/spin/end`), 베팅 확정 시 판돈을 차감하고 승자에게 **팟 전체**(다른 사람이 건 돈 포함)를 원자적으로 지급·DB 저장합니다. 패널에는 부드럽게 감속 회전하는 원형 돌림판(참가자 이름·색·금액·확률)이 돌아가고 3D 테이블 위 돌림판도 함께 회전하며, 결과 알림 토스트·승자 말풍선이 뜹니다. 베팅 확정 전 자리를 뜨면 환불됩니다.
  - `APP_VERSION` · `package.json` · `sw.js` (`SW_VERSION`) · `cloud-3d.js` `VERSION` · 테스트 버전 단언을 `4.1.0`으로 올렸습니다.
- **v4.0.2 — 미니맵 · 확장 도시 지도 · 장소명 가독성 강화**
  - **실시간 미니맵**: 구름 도시 HUD(좌상단 통계 바 바로 아래)에 현재 층의 도로·중앙 광장/엘리베이터·16개 장소 블록을 층 테마 색으로 그리는 미니맵(`#cloud-minimap`)을 추가했습니다. 내 위치는 빨간 점 + 맥동 링, 같은 층 다른 접속자는 초록 점으로 표시되고, 16개 장소의 짧은 이름(일터는 층별 직업명: `구름 오피스`→`테크 랩` 등)이 표시됩니다. 데스크톱 200px · 모바일 390×844에서 110px 컴팩트 크기로 HUD·층 바·입력창과 겹치지 않게 자동 배치됩니다.
  - **현재 위치(가장 가까운 장소)**: 미니맵 아래 푸터에 직접 그린 SVG 핀 아이콘 + 현재 구역/가장 가까운 장소명(예: `중앙 광장`, `구름 식당`)을 실시간으로 보여 주고, 확장 지도 목록에도 `지금 여기` 배지를 표시합니다.
  - **확장 도시 지도 (`도시 지도`)**: 미니맵을 탭하면 16개 장소 + 중앙 광장·엘리베이터의 전체 이름·위치·간단한 설명(식사·장보기·일터·휴식 등)과 내 위치가 한눈에 보이는 오버레이가 열립니다. 지도 블록이나 오른쪽/아래 목록에서 장소를 탭하면 그 장소 앞/안으로 자동으로 걸어가고(목적지 마커 표시, 도착 시 토스트), 이동키를 누르면 취소됩니다.
  - **3D 장소명 가독성 대폭 강화**: `makeLabelSprite`를 2x DPI 캔버스 · 굵은 폰트(900) · 불투명 배경/두꺼운 테두리/그림자로 다시 그리고, 16개 전 장소 + 중앙 광장·엘리베이터에 `scaleH 64~76`의 큰 공중 장소명 표지판(지붕 위 `roofY + 88` 등, `depthTest: false`)을 달았습니다. 2D 폴백 지도(`#cloud-places`)의 장소명 라벨도 폰트·테두리·대비를 키웠습니다.
  - `APP_VERSION` · `package.json` · `sw.js` (`SW_VERSION`) · `cloud-3d.js` `VERSION` · 테스트 버전 단언을 `4.0.2`로 올렸습니다.
- **v4.0.1 — 3D 로딩·모바일 WebGL 안정화 (2D 강제 폴백·장소 사라짐 수정)**
  - **모듈 로딩 타임아웃 제거**: `<head>`에 `three.module.min.js`·`cloud-kit.js`·`cloud-avatar.js`·`cloud-city.js`·`cloud-3d.js` `<link rel="modulepreload">` 병렬 프리로드, `cloudGet3DModule()` 타임아웃 2.2초 → **15초** (`CLOUD3D_LOAD_TIMEOUT_MS`), `script[src^="/cloud-3d.js"]` `error` 이벤트 시에만 즉시 실패 처리.
  - **늦은 도착 자동 3D 승격**: 타임아웃 뒤에도 `sudabang:cloud3d-ready`가 도착하고 구름 공간이 열린 2D 상태(`!mode3d`)면 즉시 `ensureCloud3D()`로 3D 승격(`cloudPromoteTo3D`).
  - **모바일 WebGL2 안전화**: `getContext('webgl2', attrs)`를 여러 속성 조합으로 재시도(`antialias:false`·`powerPreference:'default'` 등), 모바일(≤900px·터치)은 처음부터 **antialias:false · pixelRatio≤1.5 · 그림자 512** 안전 프로파일, 지원 확인용 컨텍스트의 강제 `loseContext()` 제거(프로브 컨텍스트를 첫 월드에 재사용).
  - **'3D로 다시 시도' 버튼**: `cloudFallbackTo2D()`·WebGL 불가 시 화면 상단에 재시도 버튼(`#cloud-3d-retry`) → `refreshAvailability()` + 3D 재진입.
  - **2D 폴백 지도**: WebGL을 정말 쓸 수 없어도 16개 장소(광장·식당·카페·마트·악세서리 상점·일터 2·자동차 전시장·주거 단지·공원·운동장·도서관·타워·정원·농장·주차장·호텔)와 중앙 광장·엘리베이터를 3D와 같은 좌표·이름·층 테마로 표시해 장소가 사라지지 않습니다.
  - `APP_VERSION` · `package.json` · `sw.js` (`SW_VERSION`) · `cloud-3d.js` `VERSION` · 테스트 버전 단언을 `4.0.1`로 올렸습니다.
- **v4.0.0 — 5층 구름 도시 대개편 (6000×3800 · 걷기 190/차량 440 · 사람형 3D 아바타 · 실제로 앉는 의자 · 경제·직업·운 · 상점·차량·주택 · 5층 계급)**
  - **자연스러운 걷기 & 사람형 3D 아바타**: 도보 이동 속도를 600 → **190**으로 낮춰 실제 사람 걷기 속도감을 만들고, 차량 탑승 시 **440**으로 빠르게 주행합니다. 아바타는 머리·목·몸통(의상)·양팔(어깨 관절)·양다리(무릎 관절)·발·구름 받침대로 비율을 잡은 **휴머노이드 3D 모델**(걷기 팔·다리 스윙, **의자 앉기 무릎 굽힘**, 운전 자세)로 다시 만들었습니다. 기존 `cloud_avatars` 7개 옵션(체형 4·테마 8·눈 6·헤어 5·액세서리 8·받침대 5·오라 4)과 100% 호환되며, 상점 악세서리(모자·비니·선글라스·헤드폰·리본·꽃·왕관·후광·날개)가 아바타에 바로 장착됩니다.
  - **초대형 5층 구름 도시 (6000×3800)**: 대로(가로 3·세로 3)·사거리·횡단보도 24·가로등·신호등·가로수·가로수길·16개 구역 블록으로 구획화해 수백 명이 동시에 들어와도 붐비지 않습니다. 모든 사용자는 **1층(새내기)**에서 시작해 일하고 돈을 모아 **2층(1,000) → 3층(4,000) → 4층(12,000) → 5층(30,000)**으로 승급하며, 층마다 테마 색감(1층 하늘 구름 광장 · 2층 민트 가든 · 3층 노을 애비뉴 · 4층 로즈 타운 · 5층 별빛 스카이)·고도·보상 배율(×1.0/1.6/2.4/3.4/4.8)·상점·일터·주택 등급이 달라집니다. **출입 규칙은 `1 ≤ 요청 층 ≤ 나의 tier`** — 서버가 HTTP(`POST /api/cloud/floor`)·WebSocket(`cloud-join`/`cloud-floor`/`cloud-move`) 모두에서 검증하고, 엘리베이터 UI도 미해금 층을 잠금 표시합니다. 성능을 위해 **현재 층만 풀 3D**로 그리고 위·아래 층은 Batcher 실루엣으로 수직 입체감을 표현하며, WebSocket 브로드캐스트도 **같은 층 인원끼리만** 오갑니다.
  - **높은 천장 오픈형 건물 & 실제로 사용하는 시설 17곳**: 기둥 높이 200~262, 큰 유리 지붕·트러스·컷어웨이 구조의 대형 홀 8개 + 주거 단지 5채 + 타워·호텔·정원·농장·주차장.
    - **중앙 구름 광장 · 엘리베이터 타워**(5색 층 링·도시 안내판·분수대·벤치 4) — 엘리베이터 패널/상단 층 바에서 1~5층 이동
    - **구름 식당** — 12테이블×4의자 48석, 주문 패널에서 구름 수프·버거·파스타·황금 스테이크 구매/식사(기운 회복·일터 버프 ×1.4 3회)
    - **구름 카페** — 6테이블·바스툴·테라스 좌석, 아메리카노·라떼·케이크·디저트 세트
    - **구름 마트** — 진열대·냉장고·계산대, 에너지 드링크·간식 상자·피크닉 세트·행운의 클로버(일터 행운 +)·선물
    - **악세서리 상점** — 쇼케이스·마네킹 3, 모자·비니·선글라스·헤드폰·리본·꽃·왕관·후광·날개 9종 구매 → 즉시 장착(최대 4개)
    - **구름 일터 2곳**(층별 오피스/물류센터 → 금융/부티크 → 테크/디자인 → 갤러리/법무 → 시의회/벤처) — 일하기 버튼 한 번에 기본 일당 + **운(Luck) 6단계**(아차 실수 ×0.65 · 평범 ×1.0 · 기분 좋은 성과 ×1.25+10 · 대성공 ×1.6+30 · 잭팟 ×2.5+120 · 피버 타임 ×3.5+300)를 실시간 결과 카드로 보여 주고, 기운 8~22 소모·0.8초 쿨다운·기운 부족 시 식사/휴식으로 회복합니다
    - **자동차 전시장** — 소형차 1,200·세단 3,000·스포츠카 8,000(3층+)·구름 오픈카 15,000(4층+), 구매 후 탑승/하차 토글, 탑승 중 3D 차량과 함께 440 속도로 도로 주행
    - **주거 단지(내 집)** — 원룸 800·연립 2,500·빌라 6,000·타운하우스 12,000·펜트하우스 30,000, 내 집 휴식으로 기운 완충(30초 쿨다운)
    - **구름 공원 · 운동장 · 도서관 · 정원 · 농장 · 주차장 · 타워 · 호텔** — 공원(연못·다리·정자·벤치), 운동장(트랙·잔디구장·골대 2·농구대 2·관중석 12석·조명탑), 도서관(16석+소파), 정원·농장·주차장(차량 8대 진열)
  - **실제로 앉는 의자**: 식당·카페·도서관·관중석·광장/공원/정원/농장/주거/일터의 모든 좌석(144석)에 `{ id, x, y(좌석 높이), z, yaw }` 메타데이터를 두고, 가까이 가면 나타나는 **앉기** 프롬프트나 의자 클릭으로 캐릭터가 의자 방향에 맞춰 무릎을 굽히고 앉습니다. 이동 입력 시 자동 기립, 앉은 모습은 `cloud-pose`로 같은 층 사람들에게 실시간 공유됩니다.
  - **경제·인벤토리 서버 영속화**: Neon Postgres에 `cloud_citizens` 테이블을 `CREATE TABLE IF NOT EXISTS`로 무손실 추가(`account_id` PK, `coins`, `total_earned`, `tier`, `current_floor`, `energy`, `owned_items_json`, `equipped_json`, `updated_at`). 게스트는 구경·걷기·대화·앉기가 가능하고 경제 활동은 로그인 계정에서만 저장됩니다.
  - **구조 분리 & 최적화**: `public/cloud-kit.js`(Three 재export·지오메트리 캐시·배처), `public/cloud-avatar.js`(휴머노이드 아바타·차량), `public/cloud-city.js`(5층 도시 빌더·좌석/시설 메타), `public/cloud-3d.js`(월드 렌더러) 4개 로컬 ES 모듈(CDN 없음). 쿠션·등받이·기둥·들보·구름·가구를 `InstancedMesh`로 배칭해 드로우콜을 크게 줄였고, 저사양에서는 해상도·그림자 자동 저하와 컨텍스트 손실 복구를 유지합니다.
  - `APP_VERSION` · `package.json` · `sw.js` (`SW_VERSION`) · `cloud-3d.js` `VERSION` · 테스트 버전 단언을 `4.0.0`으로 올렸습니다. (v4.0.1에서 3D 로딩·모바일 WebGL 안정화)
- **v3.9.0 — 구름 마을 확장 & 실사용 장소 구현 (3200×2000 · 아바타 0.58배 축소 · 오픈형 카페·운동장·공원·식당)**
  - **월드 2배 확장 + 캐릭터 축소**: `CLOUD_WORLD`를 1600×1000 → **3200×2000**으로 확장(`server.js` · `public/app.js` · `public/cloud-3d.js` · `styles.css` 2D 폴백 일관), 3D 아바타는 **0.58배**(`AVATAR_SCALE`, 키 112→65)로 줄여 마을·건물·내부 공간이 거대하고 시원하게 느껴집니다. 이동 속도 330→600, 청취 반경 520→**780**(가까움 120→170), 카메라 기본 거리 590/660→**900/1020**·줌 380~1950, 안개·하늘돔·별·구름 바다·열기구·새·그림자 범위도 확장 스케일에 맞췄습니다.
  - **실제로 들어가 걸어 다니는 오픈형 장소 8곳** (모두 지붕 없이 들보·기둥·부분 차양만 있는 반오픈/오픈 구조라 Orbit 시점에서도 내부가 다 보이고 아바타가 안을 걸어 다닙니다 — 데크·홀·코트·정자 바닥 높이에 맞춰
 아바타가 부드럽게 올라섭니다):
    - **중앙 구름 광장**: 원형 타일 광장(3겹 파스텔 링) · 대형 분수대 · 소원 나무 · 벤치 6 · 7개 장소 방향 이정표 · 환영 간판 · 가로등 8 · 화단 8.
    - **구름 카페 (NW)**: 340×300 나무 데크 · 기둥 6+들보 오픈 펄고라(뒤쪽 줄무늬 차양) · 바 카운터 · 에스프레소 머신 · 디저트 진열대 · 선반/병/간판 · 2인 테이블 4 · 4인 테이블 2 · 야외 파라솔 좌석 2세트(총 테이블 8·의자 20) · 전구 줄.
    - **구름 운동장 (NE)**: 474×304 트랙 + 418×248 잔디 필드(하프라인·센터서클·페널티 박스) · 축구 골대 2골(골망 포함) · 축구공 · 농구 하프코트(150×74)와 농구대·골망 · 관중석 3단 스탠드(좌석 패드) · 코너 깃발 · 조명탑 4개.
    - **구름 공원 (SW)**: Catmull-Rom 굽이진 산책로(디딤돌 97) · 연못(수련잎·돌)과 아치형 나무 다리 · 원두막 정자(파고라, 조명·벤치) · 구름 나무 14 · 꽃밭 5 · 벤치 4 · 가로등 6.
    - **구름 식당 (SE)**: 380×250 오픈 홀(낮은 벽·기둥 8·들보 트러스·주방쪽 차양) · 오픈 주방 카운터·스토브·냄비·싱크·선반(접시/병) · 긴 식탁(세로 150) · 4인 테이블 2 · 2인 테이블 2 · 식기/음식 소품 · 따뜻한 펜던트 7 · 메뉴판 · 큰 간판.
    - **전망대 풍차 섬 · 우체국 섬 · 별빛 집 섬**: 확장 스케일(풍차 1.55배·오두막 1.15~1.25배)로 리모델링, 망원경·우체통·연못·별빛 랜턴과 넓은 구름 다리 7개(별빛 집 다리는 가장자리 가로등 포함).
  - **자연스러운 마감 · 성능**: 라이트/다크 모드에서 식당·카페 실내등·공원·운동장 야간 조명·하늘·별·안개가 함께 전환. 나무·랜턴·가구·식기·꽃잎·울타리·구름을 `InstancedMesh`로 배칭(재질별 병합), 그림자 맵·키 라이트가 플레이어를 따라가 넓은 월드 어디서나 그림자 유지, 저사양 GPU에서는 해상도(0.8→0.6배)와 그림자 해상도(768→512)를 자동으로 낮춥니다. 시작 시 전체 셰이더를 미리 컴파일하고, 컨텍스트 손실 시 `restoreContext()` 요청 → 자동 복구 대기 → 월드 재구성(최대 5회) → 2D 폴백 순으로 안전하게 내려갑니다. 3D 아바타 꾸미기 미리보기는 축소 전 원래 크기(카메라 거리 유지)로 보여줍니다. 기존 이름표·말풍선·혼잣말·입체 사운드·프로필 팝오버·친구·1:1 초대·대화 로그·2D 폴백은 그대로입니다.
  - `APP_VERSION` · `package.json` · `sw.js` (`SW_VERSION`) · `cloud-3d.js` `VERSION` · 테스트 버전 단언을 `3.9.0`으로 올렸습니다.
- **v3.8.1 — 로그인 전용 자동 푸시 · 화면 꺼짐 알림 수정**
  - **로그인 계정 전용 푸시**: `POST /api/push/subscribe`는 로그인한 계정 세션에서만 허용(비로그인 `401 login_required`)하고, `account_id = acct:<username>` 구독에만 메시지 푸시를 발송합니다(레거시 게스트 구독 행은 발송 대상에서 제외). `POST /api/push/test`도 로그인한 본인 계정 구독에서만 동작합니다(비로그인 `401`, 타인 endpoint `403 not_owner`). 설정의 푸시 카드는 게스트에게 "로그인하면 자동으로 켜져요" 안내만 표시하고 토글을 비활성화합니다.
  - **시작·로그인 시 자동 권한 요청·구독**: 로그인된 상태로 앱을 열거나 로그인/회원가입을 마치면(사용자 제스처 직후) 사용자가 설정에서 직접 끈 적(`localStorage: sudabang-push-user-disabled`)이 없는 한 자동으로 `Notification.requestPermission()` → `enablePush({ silent: true })`로 구독을 등록·동기화합니다. 브라우저가 사용자 제스처 없는 자동 팝업을 막아 권한이 `default`로 남으면, 로그인 사용자 화면 상단에 1회성·닫기 가능한 **알림 허용 배너**(`#push-permission-banner`: "새 메시지 알림을 받으려면 알림 권한을 허용해 주세요" + `[알림 허용]`)를 띄워 한 번 누르면 구독이 끝납니다.
  - **화면 꺼짐/백그라운드 즉시 푸시**: 클라이언트가 `visibilitychange`·`pagehide`·`pageshow`·`blur`·`focus`를 감지해 현재 WebSocket으로 `{ type: 'presence', active }`를 보내고, 서버는 소켓별 `client.active`를 갱신합니다. `dispatchPushForMessage`는 `active !== false`이고 열려 있는(`readyState === 1`) 소켓만 "방을 보고 있음"으로 세므로, 채팅방을 열어 둔 채 화면을 끄거나 다른 앱으로 전환하면 즉시 웹 푸시가 발송됩니다. 서버 WebSocket 하트비트도 20초 주기 `ping/pong`으로 조정해 비정상 종료된 모바일 소켓을 빠르게 정리합니다.
  - **로그아웃 시 구독 해제**: `POST /api/auth/logout`이 요청에 담긴 이 브라우저의 `endpoint`(본인 계정 소유일 때) 구독을 삭제하고, endpoint가 없으면 해당 계정의 모든 푸시 구독을 제거합니다. 클라이언트 로그아웃도 현재 endpoint를 함께 보내고 오프라인이면 `/api/push/unsubscribe`로 한 번 더 정리합니다. 로그아웃 상태에서는 푸시가 오지 않습니다.
  - `APP_VERSION` · `package.json` · `sw.js` (`SW_VERSION`) · 테스트 버전 단언을 `3.8.1`로 올렸습니다.
- **v3.8.0 — 구름 마을 3D 모델링 개편 (Three.js WebGL · 진짜 3D 구름 섬 마을 · 3D 아바타)**
  - **Three.js WebGL 3D 씬 (`public/cloud-3d.js` + `public/vendor/three.module.min.js`, r169 MIT 벤더링 — CDN 의존 없음)**: `#cloud-viewport` 안에 원근 카메라(45°), 3점 조명(키·필·림) + 반구광, 부드러운 그림자(PCF 1024/768, 몇 프레임마다 갱신), 안개(`Fog`)와 3색 하늘 그라데이션 스카이 돔. `html.dark`에 맞춰 낮/밤의 하늘·안개·조명·별빛·달·가로등·창문 발광·구름 색감이 부드럽게 전환됩니다.
  - **3D 구름 마을**: 중앙 **구름 광장 섬**(분수대·물줄기·반짝이는 소원 나무·벤치 4개·4방향 표지판·랜턴·화단·울타리), 구름 다리(징검다리 구름)로 이어진 4개 섬 — **카페 섬**(오두막 카페·차양·야외 테이블·컵), **전망대 풍차 섬**(도는 풍차·망원경), **우체국 섬**(빨간 우체통·오두막), **별빛 집 섬**(연못·망원경·별빛 랜턴) + 작은 구름 섬 6개. 파스텔 지붕 오두막 3채(따뜻한 창문 불빛 12개), 복실복실한 구름 나무 10그루, 랜턴 12개, 떠다니는 열기구 3개, 천천히 나는 새 7마리, 반짝이는 별 900개, 구름 바다·먼 구름 뱅크로 다층 원근감을 만듭니다.
  - **3D 조작**: 마우스/터치 드래그 = Orbit 카메라 회전, 휠/핀치 = 줌(260~1150), 바닥·구름 섬 클릭/탭 = `Raycaster`로 3D 지면 좌표를 집어 이동, WASD/방향키 이동, `내 위치` 버튼 = 기본 시점으로 부드러운 복귀. 아바타는 이동 방향으로 자연스럽게 회전하고 둥둥 부유(bob·기울기)하며 발밑에 구름 그림자를 드리웁니다. 입장 시 5개 섬 위 랜덤 스폰(서버 `CLOUD_SPAWN_ZONES`).
  - **3D 아바타 & 3D 회전 미리보기**: 기존 `cloud_avatars` 옵션(체형 4 · 테마 8 · 눈 6 · 헤어 5 · 액세서리 8 · 받침대 5 · 오라 4)을 구·캡슐·원뿔·토러스·별 돌출체 등 실제 3D 지오메트리로 조립합니다(구름 요정 날개, 별구름 Extrude 별, 달구름 초승달, 선글라스·헤드폰·왕관·구름 모자·후광, 무지개/별빛/고리 구름 받침대, 빛·반짝별·궤도 오라). `내 아바타 꾸미기` 모달의 미리보기도 실제 Three.js 3D 회전 캔버스(좌우로 천천히 회전, 드래그 자유 회전)로 업그레이드했습니다.
  - **기존 구름 공간 기능 100% 유지**: 이름표·일반 대화 말풍선·혼잣말 생각 풍선은 3D 좌표를 화면으로 투영(Project)한 HTML 오버레이로 표시하고, 거리 기반 크기·투명도·블러·`StereoPannerNode` 팝 사운드, 프로필 팝오버(친구 추가·채팅방 만들기/초대), 대화 로그, 온라인 수, 일반/혼잣말 토글은 그대로입니다. WebGL이 없는 환경(jsdom 등)에서는 자동으로 기존 2D DOM 월드로 폴백합니다. 저사양 GPU에서는 해상도를 자동으로 낮추고(`adaptLevel`), WebGL 컨텍스트 손실·복구도 처리합니다.
- **v3.7.0 — 업데이트에도 로그인·데이터 유지 (슬라이딩 세션 · 로그인 상태 유지 · 토큰 복원 · 콜드 스타트 재시도)**
  - **슬라이딩 세션**: 인증 요청(`/api/auth/me`·계정/친구/구름/관리자 API·WebSocket) 시 세션 만료까지 29일 미만이 남았으면 `sessions.expires_at`을 현재 시각 + 30일로 연장하고 `sudabang_sid` 쿠키(Max-Age 30일)도 함께 갱신합니다. 29일 이상 남았으면 아무것도 바꾸지 않습니다.
  - **로그인 상태 유지 체크박스**: 로그인·회원가입 모달에 기본 체크 ON인 `로그인 상태 유지` 체크박스 추가. ON이면 30일 지속 쿠키 + 세션 토큰을 응답으로 받아 `localStorage`(`sudabang-session-token`)에도 보관하고, OFF면 `Max-Age` 없는 브라우저 세션 쿠키만 발급해 브라우저를 닫으면 로그아웃됩니다.
  - **쿠키 유실 후 토큰 복원**: 모바일 브라우저·PWA·웹뷰에서 쿠키가 사라져도 모든 `/api/*` 요청과 `/api/auth/me`가 `Authorization: Bearer <token>`(또는 `X-Session-Token`) 헤더로 세션을 복원하고, 서버는 `Set-Cookie`를 다시 내려줘 이어지는 WebSocket 연결까지 계정 상태로 인증합니다. 복원 직후 게스트로 열려 있던 방·구름·알림 소켓은 계정 상태로 다시 연결됩니다. 명시적 로그아웃 시 서버 세션과 저장 토큰을 즉시 삭제합니다.
  - **Render 무료 콜드 스타트 재시도**: `/api/auth/me`가 502/503/504/네트워크 오류로 실패하면 바로 게스트로 포기하지 않고 짧게 간격을 늘려가며 재시도(총 약 1분)해 로그인 상태를 복원하고, 탭으로 돌아오거나 온라인이 되면 한 번 더 시도합니다.
  - **데이터 보존 정책**: `DEPLOY_POLICY.md` — 업데이트·재배포 시 프로덕션 DB 테이블을 절대 초기화/삭제하지 않으며, 테스트는 격리 스키마(`npm test`), 스키마 변경은 무손실(`IF NOT EXISTS`)로만 작성합니다.
- **v3.6.0 — PWA · 웹 푸시(VAPID) 상단 알림**
  - **홈 화면 앱(PWA)**: `public/manifest.webmanifest` (`name`/`short_name` `수다방`, `display: standalone`, `start_url: /`, `theme_color: #3B5BDB`, `background_color: #F7F8FA`, 192×192 · 512×512 PNG + maskable + SVG 아이콘), `public/icons/*` (직접 그린 말풍선 아이콘 — 192/512/maskable-512/apple-touch-180/badge-72), `index.html`에 manifest 링크 · `theme-color` · Apple/Android 메타 태그. Chrome·Safari에서 홈 화면에 설치해 네이티브 앱처럼 실행됩니다.
  - **서비스 워커** (`public/sw.js`): `install` → `skipWaiting`, `activate` → `clients.claim()`, `push` 이벤트에서 `showNotification(title, { body, icon, badge, tag, renotify: true, vibrate, data: { roomId, url } })`, `notificationclick` 시 열린 같은 출처 탭에 `sudabang-open-room` 메시지를 보내 포커스 + 해당 방으로 바로 이동(없으면 `/?room=...` 새 창), installable 조건을 위한 경량 `fetch` 리스너. `/sw.js`는 `Cache-Control: no-cache` · `Service-Worker-Allowed: /`로 제공.
  - **백엔드 Web Push** (`web-push` + Neon `push_subscriptions`): VAPID 키는 환경 변수 `VAPID_PUBLIC_KEY` · `VAPID_PRIVATE_KEY` · `VAPID_SUBJECT`로만 읽으며 코드/저장소에 커밋하지 않습니다. 키가 없으면 앱은 그대로 동작하고 설정에 “서버에 웹 푸시가 설정되지 않았어요”라고 표시됩니다.
  - **발송 규칙**: 자유채팅·팀 채팅에 새 메시지(첨부 포함)가 저장되면, 그 방을 구독 중이면서 **지금 그 방을 열어두고 있지 않은** 구독자(보낸 사람 본인·같은 기기 guest_id 제외)에게 비동기로 `webpush.sendNotification` (`TTL: 86400`, `urgency: high`, `tag: sudabang-<방>`, `vibrate: [90,50,90]`). 푸시 서비스가 `404`/`410`을 응답한 만료 구독은 DB에서 자동 삭제합니다. `muted` 구독·방 삭제 시 구독 방 목록에서 코드 제거.
  - **설정 → 알림 카드**: `백그라운드 푸시 알림 (웹 푸시)` 토글(켜기 → 알림 권한 → `PushManager.subscribe({ userVisibleOnly: true, applicationServerKey })` → 서버 저장), `테스트 알림 보내기` 버튼(본인 기기로 즉시 테스트 푸시), `홈 화면에 앱 설치` 버튼(`beforeinstallprompt` · iOS Safari 안내). 기존 `브라우저 알림` 허용 시에도 자연스럽게 웹 푸시 구독까지 연결됩니다. 방 목록·알림 설정이 바뀔 때마다 구독 정보(`rooms`, `muted`, 계정/게스트)를 자동 동기화합니다.
  - **딥링크**: `/?room={roomId}`(또는 `/?room=free`)로 진입하면 해당 방으로 바로 입장 — 팀 방은 계정 참여 목록(`account_rooms`) 또는 게스트 참여 목록(`localStorage`)을 확인해 참여 중인 방만 입장하고, 주소에서 `room` 파라미터를 정리합니다.
- **v3.5.0 — 구름 공간(Cloud Space) · 입체 아바타 · 입체 대화**
  - **구름 공간 탭**: 데스크톱 왼쪽 레일과 모바일 하단 탭에 `구름 공간` 탭 추가(직접 그린 SVG 구름 아이콘). 1600×1000 월드 좌표계 위의 2.5D 부유 공간으로, 입장하면 **랜덤 위치에 스폰**되어 가만히 있어도 `float` 애니메이션(위아래·좌우 살랑살랑 + 미세 회전)으로 둥둥 떠다닙니다. 3겹 패럴랙스 구름 배경(`cloud-drift`)·구름 그림자로 깊이감을 주고, 반응형 뷰포트에 **부드러운 카메라 추종** + 드래그 패닝 + `내 위치` 되돌리기, **클릭/터치 이동**과 **WASD/방향키 이동**, WebSocket 실시간 위치·상태 동기화를 지원합니다.
  - **입체 아바타 빌더**: 구름 공간 상단(또는 설정)의 `내 아바타 꾸미기` 모달. 입체 그라데이션·스페큘러 하이라이트·림 섀도·2.5D 원근 틸트가 들어간 **커스텀 SVG 구름 아바타**를 조합합니다 — 체형(구름 요정·둥근 구름·별구름·달구름), 컬러 테마 8종, 표정·눈 6종, 헤어 5종, 모자·액세서리 8종(선글라스·헤드폰·리본·왕관·구름 모자·꽃·후광 등), 구름 받침대 5종(뽀송·무지개·별빛·고리 구름), 오라 효과 4종 + 랜덤/기본으로. **로그인 계정은 `cloud_avatars` 테이블에**, 게스트는 `localStorage`에 저장되고 저장 즉시 실시간으로 다른 사람에게 반영됩니다.
  - **혼잣말 & 거리 기반 입체 대화**: 하단 입력창의 `일반 대화 / 혼잣말` 토글. **혼잣말**은 아바타 위에 몽글몽글한 구름 생각 풍선(점점 작아지는 꼬리 방울, `think-drift` 모션)으로 떠 있다가 약 7.6초 뒤 서서히 사라집니다. **입체적 대화**는 아바타 간 거리에 따라 말풍선의 크기·투명도·블러가 달라집니다(가까움 ≤120 = 100% 또렷·큼 → 멀어질수록 작고 흐릿 → 청취 반경 520 밖이면 웅성거림 `···` 또는 안 들림). 알림음 설정을 존중해 가까운 말풍선에는 Web Audio `StereoPannerNode`로 좌우 거리감 있는 미세 팝 소리를 냅니다. `대화 로그` 미니 패널로 최근 말·혼잣말 흐름을 확인할 수 있습니다.
  - **아바타 클릭 → 친구 추가 · 채팅방 바로 만들기**: 다른 사람 아바타를 클릭/터치하면 입체 아바타·닉네임·거리·최근 상태가 담긴 미니 프로필 팝오버가 뜨고, `친구 추가`로 친구 목록에 담습니다(계정은 DB `friends` 테이블, 게스트는 `localStorage`). `친구` 탭에서 친구 목록·상태 확인·바로 `채팅하기`·삭제를 지원합니다. `채팅방 만들기`는 6자리 코드의 1:1 팀 채팅방을 즉시 생성해 내 방 목록에 추가하고 그 방으로 이동하며, 상대가 접속 중이면 **실시간 초대 배너**(`cloud-invite`, 알림음·진동)를 보내 `지금 합류`로 바로 들어올 수 있게 합니다.
- **v3.4.0 — 화면 전환·액션 애니메이션 (자연스러운 앱 모션)**
  - **화면 전환**: 모바일(≤880px) 채팅 목록 → 채팅방 진입 시 채팅 패널이 오른쪽에서 슬라이드 인(`chat-slide-in`), 뒤로가기 시 오른쪽으로 빠지며 목록이 왼쪽에서 따라 들어옴(`chat-slide-out` + `list-slide-in`, 220ms). 하단 탭(채팅·친구·설정) 전환은 페이드+미세 슬라이드(`view-enter-mobile`). 데스크톱은 탭 전환·방 전환 시 콘텐츠 영역 페이드+미세 리프트(`view-enter`: `translateY(4px) → 0`, 200ms `cubic-bezier(0.22,1,0.36,1)`)
  - **메시지 액션**: 새로 전송/수신된 말풍선에만 등장 모션(`msg-in`: `translateY(8px) scale(0.985) → 1`, 200ms `cubic-bezier(0.22,1,0.36,1)`, `.msg-enter`). 초기 히스토리 대량 렌더(`renderHistory`)에는 붙이지 않아 산만하지 않음. 공감 리액션 배지는 추가·토글 시 탄성 `pop`(`reaction-pop`). 입력창 위 배너(답장/수정/첨부 프리뷰)는 슬라이드-업+페이드(`banner-up`). 새 메시지 스크롤 필·인앱 알림 배너·토스트는 위·아래에서 부드럽게 진입/퇴장(Web Animations API 퇴장 모션, `prefers-reduced-motion`·미지원 환경에서는 즉시)
  - **모달·팝업·버튼**: 모달 오버레이 딤 페이드 + 카드 `translateY(8px) scale(0.97) → 1`(`modal-in` 220ms). 더보기(+) 메뉴·메시지(⋯) 메뉴·스티커 피커는 페이드+미세 슬라이드/스케일(`pop-menu`). 채팅 검색바·방 정보·공지·연결 배너는 드롭-인(`drop-in`), 사진 라이트박스는 페이드+스케일(`lightbox-in`). 버튼·아이콘·방 목록·탭·세그먼트·피커 타일 등은 `active` 시 미세 눌림(`scale(0.985)`, 아이콘 `0.94`)
  - **접근성**: `@media (prefers-reduced-motion: reduce)`에서 모든 등장/전환/퇴장 모션을 즉시 처리(모바일 슬라이드 지연 없음)
- **v3.3.0 — 소프트 프리미엄 톤업 (부드럽고 고급진 UI)**
  - **절제된 모서리**: `--r-sm: 6px`, `--r: 8px`, `--r-md: 10px`(모달·팝업 최대) — 둥글둥글한 pill/블롭 없이 정돈된 네모 틀 유지
  - **라이트 모드**: `#F7F8FA` 캔버스 · `#FFFFFF` 카드 · `#F1F3F6` 보조면, 묵직한 뉴트럴 텍스트(`#161922` / `#646C7A`), 얇은 헤어라인 보더(`rgba(15, 23, 42, 0.08)`), 절제된 인디고 포인트(`#3B5BDB`)
  - **다크 모드**: 깊이 있는 차콜(`#12141A` / `#191C24` / `#212530`), 은은한 반투명 헤어라인(`rgba(255, 255, 255, 0.07)`), 눈이 편한 대비
  - **깊이감·모션**: 말풍선·카드·드롭다운·모달에 옅은 앰비언트 그림자(`0 1px 2px rgba(16,24,40,0.04), 0 6px 16px rgba(16,24,40,0.04)`), `160ms` hover/active/focus 전환, 자간 `-0.015em`
- **v3.2.0 — 모바일 크롬 자동완성 바 억제 · 카톡 스타일 실시간 알림**
  - 입력창을 `<div id="composer">` + `<textarea rows="1" autocomplete="off" data-form-type="other" enterkeyhint="send">`로 바꿔 키보드 위 크롬 자동완성 바 억제, Enter 전송/Shift+Enter 줄바꿈
  - 다른 방 메시지가 오면 상단 인앱 배너·방 목록 안 읽은 배지·브라우저 알림·알림음/진동, 설정에서 켜고 끄기(`localStorage`)
- **v3.1.0 — 플랫 네모 스타일 전면 개편 · 직접 그린 SVG 아이콘/스티커 · 정확한 읽음 기준**
  - **디자인**: 네온·글로우·글래스 블러를 모두 걷어내고 1px 보더와 단색 면으로 된 깔끔한 실제 메신저 앱 스타일. 버튼·입력창·카드·목록·말풍선·모달의 모서리를 **2~6px의 각진 네모**로 통일
  - **테마**: 왼쪽 레일에 있던 다크 모드 스위치를 없애고 **설정 → 테마(라이트/다크)** 로 이동 (`localStorage: sudabang-theme`, 기본은 라이트)
  - **채팅 배경**: **설정 → 채팅 배경**에서 기본 단색 · 쿨 그레이 · 올리브 틴트 · 딥 네이비 · 미드나잇 그리드 · 밤하늘 야경(`night-sky.jpg`) 6종을 고르면 즉시 적용되고 `localStorage: sudabang-chat-bg`에 저장
  - **직접 그린 SVG**: 내비게이션·검색·잠금·첨부(+)·전송·더보기·닫기·뒤로가기, 공감 리액션 6종(하트·좋아요·웃음·놀람·슬픔·체크), 기본 아바타 12종, 스티커 32종까지 전부 `public/icons.js`의 커스텀 SVG 벡터 그래픽. UI에 시스템 유니코드 이모지를 쓰지 않음(스티커는 `[[sticker:id]]` 토큰으로 전송·SVG로 렌더링, 공감 키는 `heart|like|laugh|wow|sad|check`)
  - **레이아웃 수정**: 답장 인용 박스(`.reply-quote`), 사진 첨부(`.msg-image-btn img`), 파일 카드(`.msg-file`), 입력창 위 배너(`.composer-banner`)가 말풍선·컨테이너 밖으로 삐져나오지 않도록 `box-sizing`, `max-width: 100%`, `overflow: hidden`, `word-break: break-word` 적용 (데스크톱·모바일 390px 모두)
  - **읽음 기준 수정**: 서버가 방별 `reads`(로그인 계정 멤버 + 지금 실제로 방 안에 있는 소켓)의 `lastReadSeq`를 내려주고, 클라이언트는 그 값으로만 안 읽은 수/`읽음`을 계산. `account_rooms`에 참여 중이거나 사이트 홈 화면에 접속만 해서는 절대 읽음이 되지 않으며, 상대가 **실제로 그 채팅방 화면에 들어와 `read`를 보냈을 때** 서버가 `room_reads.last_read_seq`를 갱신(존재하는 최대 seq로 제한)하고 `read-update`를 브로드캐스트. 방에 보이는 다른 사람이 아무도 없으면 미확인 `1`로 유지
- **v3.0.0 — 밤하늘 다크 글래스 통일 · 카톡 스타일 기능 · 모바일 탭 개편**
  - 왼쪽 레일 · 가운데 목록 · 오른쪽 채팅 3단 모두 **어두운 남보라 반투명 글래스**(`rgba(18,22,42,0.72~0.85)`)로 통일. 밤하늘 도시 야경(`night-sky.jpg`)이 은은하게 비치며 **다크 글래스가 기본**(🌙 토글로 라이트 글래스 전환 가능, `localStorage` 저장)
  - 가운데 목록 패널: `채팅방 검색하기...` 검색창 + 새 방 아이콘 버튼 → 바로 아래 **`팀 채팅 만들기` / `팀 코드로 입장`** 알약 버튼 2개 → 그 아래 **실제 존재하는 방만** 표시(초기 상태에서는 자유채팅 1개)
  - **참여 중인 팀 채팅방 유지**: 팀 채팅을 만들거나 코드로 입장하면 그 방이 채팅 목록에 계속 남습니다. 로그인 계정은 Neon Postgres `account_rooms(username, room_code, joined_at)`에, 게스트는 `localStorage`(`sudabang-joined-rooms`)에 저장되어 **새로고침·재접속·다른 방 이동**에도 유지됩니다. 목록의 팀방을 누르면 코드 입력 없이 바로 들어가집니다. **방 나가기**를 명시적으로 눌렀을 때만 목록·저장소에서 제거되며 이후 다시 들어가려면 6자리 코드가 필요합니다. 관리자가 방을 강제 삭제(`room-closed`)하면 자동 제거됩니다.
  - **모바일(≤880px) 하단 탭바(채팅 · 친구 · 설정)**: 각 탭은 해당 화면만 표시. 채팅방에 들어가면 하단 탭바를 숨기고 콤팩트 헤더 + 대화 영역 + 입력바만 전체 화면으로 표시(뒤로가기 버튼은 ‘나가기’가 아니라 목록으로 돌아가기). `<meta name="viewport" ... interactive-widget=resizes-content>`, `100dvh`, `window.visualViewport` 높이 추적(`--app-height`)으로 가상 키보드가 올라와도 대화 영역이 자연스럽게 리사이즈됩니다.
  - **답장하기**: 메시지 메뉴(⋯ 버튼 · 길게 누르기) 또는 더블클릭 → 입력창 위 답장 미리보기 → 전송 시 말풍선 안에 원본 작성자·요약(`reply_to`) 표시, 클릭하면 원본으로 스크롤/강조
  - **공감 표시하기**: ❤️ 👍 😂 😮 😢 👏 추가/취소 토글, 공감 수 배지 실시간 표시(`reactions` JSONB)
  - **복사하기 · 붙여넣기**: 메시지 메뉴 `복사`(클립보드 + 토스트), 입력창에 텍스트·이미지 붙여넣기(`paste`)
  - **수정하기**: 본인 메시지 메뉴 `수정` → 입력창 수정 모드 → DB 업데이트 + 실시간 브로드캐스트 + `(수정됨)` 표시
  - **삭제하기**: 본인 메시지 삭제(관리자는 모든 메시지 삭제 유지) → DB·메모리 반영 + 실시간 제거
  - **사진 · 파일 첨부**: `+` 메뉴(또는 드래그앤드롭·붙여넣기)로 사진(3MB 이하, PNG/JPEG/WebP/GIF)과 일반 파일(2MB 이하) 첨부. 사진은 말풍선 미리보기 + 클릭 시 라이트박스, 파일은 이름·용량·다운로드 버튼. 첨부는 `attachments` 테이블(BYTEA)에 저장되어 새로고침·재접속 후에도 유지
  - **읽음 표시**: 방별 참여자 읽음 위치(`room_reads.last_read_seq` + 실시간 `read`/`read-update`)를 추적해, 아직 읽지 않은 인원 수(`1` 등) 또는 모두 읽으면 **`읽음`**을 실시간 표시(자유채팅·팀 채팅 모두)
- **밤하늘 글래스 디자인 (3단 레이아웃, v2.2.0에서 도입)**
  - 노을·밤하늘 도시 야경 배경(`public/night-sky.jpg`, AI 생성 이미지) 위에 반투명 프로스트 글래스 패널을 얹은 데스크톱 3단 레이아웃
  - 왼쪽 내비게이션 레일: 수다방 로고, **채팅 / 친구 / 설정** 메뉴, 하단 **🌙 다크 모드** 스위치와 로그인 계정 상태
  - 가운데 목록 패널: `채팅방 검색하기...` 검색창(목록 실시간 필터), 새 팀방 만들기 버튼, 안내 배너, 프로필·자유채팅·팀 코드 입장·팀 채팅 만들기 카드, 입장/생성한 **내 팀 채팅방** 목록(메모리에만 보관, 코드는 다시 입력해야 입장)
  - 오른쪽 채팅 창: 방 아이콘·이름·`👥 인원 수`·소개/공지 헤더, 대화 검색, 방 정보 패널, 상대(어두운 반투명 글래스 말풍선)와 내 메시지(보라색 말풍선) 구분, `+` 메뉴, `😊` 이모티콘, 보라색 원형 전송 버튼
  - **다크 모드 토글**: 라이트 글래스 ↔ 다크 글래스 전환, `localStorage`(`sudabang-theme`)에 저장
  - 모바일(880px 이하)에서는 레일이 하단 내비게이션으로 바뀌고 채팅이 전체 화면으로 열리는 반응형 레이아웃
- **비밀번호 없음** — 예전 `1234` 비밀번호 잠금은 제거되었습니다.
- **계정 (아이디·비밀번호)**
  - 회원가입: 아이디(영문·숫자·밑줄 `_` 3~20자, 대문자는 소문자로 자동 변환)와 비밀번호(4~100자), 닉네임(선택)
  - 로그인/로그아웃: `HttpOnly` 세션 쿠키 `sudabang_sid`(Max-Age 30일, 슬라이딩 연장 — 만료 29일 미만 시 현재+30일로 연장). 세션 토큰은 SHA-256 해시로 `sessions` 테이블에 저장. 로그인·회원가입 모달의 `로그인 상태 유지`(기본 ON)를 켜면 토큰을 `localStorage`에도 보관해 쿠키가 유실돼도 `Authorization: Bearer` 헤더로 복원하고, 끄면 브라우저 세션 쿠키만 발급합니다. 자세한 내용은 `DEPLOY_POLICY.md` 참고
  - 비밀번호는 Node.js 내장 `crypto.scryptSync` + 계정별 랜덤 salt로 해시하고 `crypto.timingSafeEqual`로 검증 (해시는 어떤 응답에도 포함하지 않음)
  - 로그인한 계정의 **닉네임과 프로필 사진(avatar)** 은 `accounts` 테이블에 저장되어, 로그아웃 후나 다른 기기에서 같은 아이디·비밀번호로 다시 로그인해도 그대로 복원
  - 채팅 메시지의 `sender_id`가 `acct:<username>`로 연결되어 다시 로그인해도 기존 대화 내역에서 본인 메시지가 ‘내 메시지’로 표시됨
  - `DATABASE_URL`이 없을 때는 계정·세션도 메모리로만 동작(로컬 개발용)
- **관리자 모드** (`accounts.role = 'admin'`인 계정으로 로그인하면 자동 활성화)
  - 헤더에 **관리자** 배지와 [관리자 모드] 버튼이 표시됨
  - **메시지 삭제**: 자유채팅·팀 채팅의 모든 메시지 옆에 [삭제] 버튼이 보이고, 누르면 DB에서 지워지며 접속 중인 모든 클라이언트 화면에서 즉시 사라짐
  - **자유채팅 초기화**: 관리자 패널에서 자유채팅 전체 메시지를 한 번에 삭제(접속 중인 클라이언트에도 즉시 반영)
  - **자유채팅 공지** 설정·해제(상단 공지 배너, 접속 중인 클라이언트에 실시간 반영)
  - **팀 채팅방 관리**: 전체 팀 방 목록(코드·이름·메시지 수·접속 인원) 조회, 방 메시지 초기화, 방 강제 닫기(삭제)
  - **계정 관리**: 계정 목록 조회, 계정 차단/차단 해제(차단 시 로그인·채팅 불가, 모든 세션 삭제, 접속 중인 세션 강제 해제)
  - 관리자 API는 모두 서버에서 `role === 'admin'`을 검증하며, 일반 계정이 호출하면 `403`, 로그인하지 않으면 `401`을 반환
  - 관리자 계정은 `/api/auth/register`로는 절대 만들 수 없음 (`role`은 항상 `user`) — 아래 ‘관리자 계정’ 참고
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

- `GET /api/health` — 헬스 체크 (`{ "ok": true, "version": "4.3.0", "storage": "postgres"|"memory", "db": { "configured", "connected", "status" } }`, 200, 연결 문자열·비밀번호 등 시크릿은 노출하지 않음)
- `GET /api/status` — 접속 인원·방 수·메시지 수 등 서버 상태 JSON (팀 코드는 노출하지 않음, `storage`/`dbConnected` 포함)
- **계정 API**
  - `POST /api/auth/register` — body: `{ username, password, nickname?, remember? }` → `201 { ok: true, account, remember, token }` (`token`은 remember=true일 때만, false면 `null`; `400 invalid_username|invalid_password`, `409 username_taken`)
  - `POST /api/auth/login` — body: `{ username, password, remember? }` (remember 기본 true) → `200 { ok: true, account, remember, token }` + 세션 쿠키 (`401 user_not_found|wrong_password`, `403 account_banned`). remember=false면 `Max-Age` 없는 세션 쿠키 + `token: null`
  - `POST /api/auth/logout` — 쿠키와 `Authorization: Bearer` 토큰의 세션을 모두 삭제 + 쿠키 만료 → `200 { ok: true }`
  - `GET /api/auth/me` — 세션 쿠키 또는 `Authorization: Bearer <token>` / `X-Session-Token` 헤더로 현재 계정 조회 → `{ ok: true, account: { username, senderId, nickname, avatar, role, ... } | null, remember?, sessionSource? }`. 만료 29일 미만이면 만료 연장 + `Set-Cookie` 갱신, 헤더로 복원된 경우에도 `Set-Cookie`를 다시 내려 WebSocket 인증을 이어 줍니다. 모든 `/api/*` 인증 API가 같은 헤더 복원을 지원합니다
  - `PATCH /api/auth/profile` — 로그인 필요, body: `{ nickname?, avatar? }` → `200 { ok: true, account }` (닉네임·프로필 사진을 DB 계정에 저장)
  - `account`에는 절대 `password_hash`가 포함되지 않습니다.
- **관리자 API** (모두 `role === 'admin'` 필요 — 미로그인 `401`, 일반 계정 `403 admin_required`)
  - `GET /api/admin/overview` — 통계(계정·차단·팀 방·메시지 수), 접속자 목록, 자유채팅 정보
  - `GET /api/admin/rooms` — 팀 채팅방 목록(코드·이름·메시지 수·접속 인원)
  - `POST /api/admin/rooms/:code/clear` — 팀 방 메시지 전체 초기화(접속 클라이언트에 `room-cleared` 브로드캐스트)
  - `DELETE /api/admin/rooms/:code` — 팀 방 강제 삭제/닫기(접속 클라이언트에 `room-closed` 후 소켓 종료)
  - `POST /api/admin/free/clear` — 자유채팅 전체 메시지 초기화
  - `PUT /api/admin/free/notice` — body: `{ notice }` — 자유채팅 공지 설정(빈 문자열이면 해제)
  - `DELETE /api/admin/messages/:id` — 메시지 한 건 삭제(DB + 메모리 히스토리에서 제거, 접속 클라이언트에 `message-deleted`)
  - `GET /api/admin/accounts` — 계정 목록(비밀번호 해시 제외, `role`·`isBanned` 포함)
  - `POST /api/admin/accounts/:username/ban` — body: `{ banned: true|false }` — 계정 차단/해제(차단 시 세션 전체 삭제 + 접속 중 소켓에 `account-banned` 후 종료)
- `POST /api/rooms` — 팀 채팅방 생성
  - body: `{ name, description?, wallpaper?, notice?, showJoinLeave?, maxMembers?, tag? }`
  - `wallpaper`: `{ "kind": "preset", "value": "white|cream|mint|sky|dark|dots|grid" }`,
    `{ "kind": "color", "value": "#RRGGBB" }`, `{ "kind": "image", "value": "https://..." }`
  - 응답: `201 { ok: true, room: { code, name, description, wallpaper, notice, showJoinLeave, maxMembers, tag, ... } }`
  - 코드는 `[A-Z0-9]{6}` 중복 없이 생성, IP당 분당 15회로 제한
- `GET /api/rooms/:code` — 팀 코드로 공개 방 정보 조회 (없으면 404 `room_not_found`)
- **v3 API 추가**
  - `GET /api/account/rooms` — 로그인 계정이 참여 중인 팀 채팅방 목록(+ 마지막 메시지 미리보기, 자유채팅 미리보기). 미로그인 `401 login_required`
  - `POST /api/account/rooms/:code/leave` — 명시적 나가기(HTTP 대체 경로)
  - `POST /api/rooms/browse` — body `{ codes: [...] }` — 게스트가 가진 팀 코드들의 방 정보·마지막 메시지·없는 코드(`missing`)·자유채팅 미리보기 조회
  - `POST /api/attachments` — body `{ room, senderId, uploadToken, kind: 'image'|'file', name, mime, data(base64), text?, replyTo? }` → 첨부 메시지 생성·브로드캐스트 (사진 3MB·파일 2MB 제한, 채팅방 접속 토큰 검증)
  - `GET /api/attachments/:id` — 첨부 파일 제공(이미지는 inline, 파일은 `application/octet-stream` 첨부 다운로드)
- **웹 푸시 API (v3.6 · v3.8.1 로그인 전용)**
  - `GET /api/push/vapid-public-key` — `{ ok, enabled, publicKey }` (VAPID 공개키 · 푸시 활성화 여부; 개인키는 절대 내려주지 않음)
  - `POST /api/push/subscribe` — body `{ subscription: { endpoint, keys: { p256dh, auth } }, rooms: ['free', 'ABCDEF', ...], muted? }` (로그인 필수: 세션 쿠키 또는 Bearer 토큰) → `{ ok, subscribed, rooms, muted, account: true, guest: false, pushEnabled }`. `account_id = acct:<username>`으로 저장하며 비로그인 요청은 `401 login_required`입니다. `free`는 항상 포함되고 존재하지 않는 팀 코드는 제외됩니다. 같은 endpoint는 upsert됩니다.
  - `POST /api/push/unsubscribe` — body `{ endpoint }` → `{ ok, removed }`
  - `POST /api/push/test` — body `{ endpoint }` (로그인 필수 · 본인 계정 소유 구독만) → 테스트 푸시 1건 발송 (`{ ok, sent, statusCode }`; 비로그인 `401 login_required`, 타인 구독 `403 not_owner`, 미설정 `503 push_disabled`, 미구독 `404 subscription_not_found`, 만료 `410 subscription_expired`, 분당 10회 제한)
  - `POST /api/auth/logout` — body `{ endpoint? }`: 세션 삭제 + 이 브라우저의 푸시 구독 삭제(endpoint 없으면 계정 전체 구독 삭제), `{ ok, pushRemoved }`
  - WebSocket `{ type: 'presence', active: boolean }` — 화면 꺼짐/백그라운드(`false`)이면 그 소켓을 방을 보고 있지 않음으로 처리해 즉시 푸시 발송
- **구름 공간 · 친구 API (v3.5)**
  - `GET /api/cloud/info` — 구름 공간 상태 `{ ok, world: { width: 6000, height: 3800 }, center, maxFloor: 5, floors, hearingRadius: 780, count, participants: [{ id, nickname, cloudAvatar, floor, tier, sitting, vehicle, accessories, x, y, joinedAt }], bubbles: [...] }`
  - `GET /api/cloud/avatar` — 내 구름 아바타 조회 `{ ok, guest, cloudAvatar }` (로그인 계정은 `cloud_avatars`에서, 게스트는 `null`)
  - `PUT /api/cloud/avatar` — 로그인 필요, body `{ cloudAvatar }` → `{ ok, cloudAvatar }` (`400 invalid_cloud_avatar`, 미로그인 `401 login_required`)
  - `GET /api/friends` — 로그인 필요, 계정 친구 목록 `{ ok, friends: [{ friendId, nickname, cloudAvatar, createdAt, online }] }`
  - `POST /api/friends` — 로그인 필요, body `{ friendId, nickname, cloudAvatar? }` → `201 { ok, friend }` (`400 self_friend`, `400 invalid_friend`, `400 friend_limit`)
  - `DELETE /api/friends/:friendId` — 로그인 필요 → `{ ok, friendId }`
- **구름 도시 경제·시민 API (v4.0)** — 변경 API는 모두 로그인 필요(게스트 `401 login_required`), 시민 1명 값은 `cloud_citizens`에 저장됩니다.
  - `GET /api/cloud/catalog` — 도시 카탈로그 `{ ok, catalog: { world, center, maxFloor, floors: [{ floor, name, payMult, ... }], thresholds: [100000, 400000, 1500000, 5000000], payPerHour: 10000, energyRegen: { intervalMs: 5000, amount: 1, max: 100 }, weaponShop: { minFloor: 2, name: '무기 매장', floorText }, jobs: [...10 · base 10000/12000 · energy 2~5], luck: [...6], items: [...31 · kind 'weapon' 5종 포함], casino: { ..., betPresets: [1000, 5000, 10000, 50000] }, arena, fight: { ..., freeFromFloor: 2, weaponMinFloor: 2, aoeRadius: 150, weapons: [...] } } }`
  - `GET /api/cloud/citizen` — 내 시민 상태 `{ ok, guest, citizen: { accountId, coins, totalEarned, tier, tierLabel, maxTier, currentFloor, floorName, floorPayMult, energy, maxEnergy, energyRegenAt, energyRegenMs: 5000, energyRegenAmount: 1, owned: [{ id, qty }], equipped: { accessories, vehicle, home, weapon, buffs }, nextTierAt, canTierUp, unlockedFloors, thresholds, updatedAt } }` (게스트는 200 + `guest: true` 기본 시민)
  - `POST /api/cloud/work` — body `{ job }` → `{ ok, result: { job, jobName, floor, floorMult, base, luck: { id, label, mult, bonus, message }, buffMult, buffUsed, charmUsed, amount, bonus, total, energyCost }, citizen }`. 현재 층에서 일하는 직업만 가능(`400 job_wrong_floor`), 직업별 0.8초 쿨다운(`429 work_cooldown`), 기운 부족 `400 insufficient_energy`, 미지의 직업 `404 unknown_job`
  - `POST /api/cloud/buy` (별칭 `POST /api/cloud/shop/buy`) — body `{ itemId, qty? }` → `{ ok, item, qty, cost, citizen }` (음식·카페·마트·악세서리·차량·집·무기; `404 unknown_item`, `403 tier_locked`, `409 already_owned`, `400 insufficient_coins`, **무기를 1층에서 사면 `403 floor_restricted { requiredFloor: 2, currentFloor }`**)
  - `POST /api/cloud/equip` — body `{ type: 'accessory'|'vehicle'|'home'|'weapon', itemId | null }` → `{ ok, equipped, citizen }` (악세서리는 토글 최대 4개, 차량 장착=탑승, 무기는 1개만 · **1층에서 무기 장착은 `403 floor_restricted`**; `403 not_owned`, `400 invalid_equip_type|invalid_item`). 성공 시 같은 층 사람들에게 `cloud-equip { id, accessories, vehicle, weapon, tier }` 브로드캐스트
  - `POST /api/cloud/use-item` — body `{ itemId }` (음식·드링크·간식 섭취 → 기운 회복·일터 버프) 또는 `{ rest: true }` (내 집 휴식, 기운 완충 · 30초 쿨다운 `429 rest_cooldown`, 집 없으면 `400 no_home`; 아이템 없음 `400 not_owned`, 사용 불가 `400 not_usable`)
  - `POST /api/cloud/tier-up` — 누적 수익(`total_earned`) 기준 승급(`100,000 / 400,000 / 1,500,000 / 5,000,000`) → `{ ok, tier, citizen }`, `400 not_enough_earned { required }`, `400 max_tier`. 승급 시 해당 층으로 자동 이동 + `cloud-tier` 브로드캐스트
  - `POST /api/cloud/floor` — body `{ floor }` → `{ ok, floor, floorInfo, citizen, count, participants }`. **`1 ≤ floor ≤ tier`만 허용**(`400 invalid_floor`, 초과 층은 `403 floor_locked { requiredTier, tier }`), 성공 시 같은 층 참가자 갱신 + `cloud-floor-ok` 전송
- **v3 WebSocket 메시지**
  - `{ type: "join" }` 응답의 `you.uploadToken`, `you.lastReadSeq`, `participants[].lastReadSeq`, `reads[]`(방 멤버·현재 입장 소켓의 `{ userId, lastReadSeq }`) 추가. `presence`에도 `reads[]` 포함
  - `{ type: "read", seq }` → `read-update` — 실제로 방에 입장한 소켓이 방에 존재하는 최대 seq까지만 읽음 처리(그 이상은 무시). 방 밖/홈 화면/`account_rooms` 참여만으로는 읽음이 바뀌지 않음
  - `{ type: "message", text, replyTo? }` — `reply_to` 요약이 메시지에 포함
  - `{ type: "reaction", messageId, emoji }` → `reaction-update` (`emoji`는 `heart|like|laugh|wow|sad|check` 키)
  - `{ type: "edit", messageId, text }` → `message-edited` (본인만)
  - `{ type: "delete", messageId }` → `message-deleted` (본인 또는 관리자)
  - `{ type: "read", seq }` → `read-update`
  - `{ type: "leave-room" }` — 명시적 방 나가기(계정이면 `account_rooms`에서 제거, `room-left` 응답). `{ type: "leave" }`/소켓 종료는 참여 유지
- **구름 공간 WebSocket 메시지 (v3.5 · v4.0 도시 확장)**
  - `{ type: "cloud-join", nickname?, cloudAvatar?, floor? }` → `cloud-joined` `{ you: { id, nickname, cloudAvatar, x, y, account, floor, tier, sitting, vehicle, accessories }, floor, floorInfo, citizen, world, center, maxFloor: 5, hearingRadius, count, totalCount, participants[], recent[] }`. 요청 층이 잠겨 있으면 `cloud-error { code: 'floor_locked' }` 후 미가입. 스폰은 중앙 광장으로 이어지는 네 도로 위(구조물 회피)
  - `{ type: "cloud-move", x, y, floor }` → `cloud-move { id, x, y }` (월드 경계 클램프, **같은 층에만** 브로드캐스트, 층 불일치/잠금 시 `cloud-error floor_locked|floor_mismatch`)
  - `{ type: "cloud-pose", sitting: { seatId, x, y, yaw } | null }` → `cloud-pose { id, sitting }` (같은 층, 앉기/기립 실시간 동기화)
  - `{ type: "cloud-floor", floor }` → `cloud-floor-ok { floor, x, y, count, participants, recent, floorInfo }` + 이전 층 `cloud-left` / 새 층 `cloud-peer-joined`, 실패 시 `cloud-error floor_locked|invalid_floor`
  - `{ type: "cloud-say", mode: "talk"|"think", text }` → `cloud-say { bubble: { ..., floor } }` (같은 층에만, 최대 200자, 최근 40개 로그 보관)
  - `{ type: "cloud-avatar", cloudAvatar }` → 같은 층에 `cloud-avatar { id, cloudAvatar }` + 본인에게 `cloud-avatar-saved` (계정이면 `cloud_avatars` 저장)
  - `{ type: "cloud-invite", targetId, roomCode }` → 대상 사용자의 소켓에 `cloud-invite { from: { id, nickname }, roomCode, roomName }` 전달, 보낸 이에게 `cloud-invite-sent { ok, delivered, roomCode }`
  - `{ type: "cloud-leave" }` → `cloud-left { id, count }` (소켓 종료 시 자동)
  - 서버 → 클라이언트: `cloud-peer-joined`, `cloud-left`, `cloud-move`, `cloud-pose`, `cloud-say`, `cloud-avatar`, `cloud-equip { id, accessories, vehicle, weapon, tier }`, `cloud-tier`, `cloud-citizen`, `cloud-energy { energy, maxEnergy, energyRegenAt, at }`(5초마다 +1 자연 회복), `cloud-floor-ok`, `cloud-error`
  - v4.3.0 전투: `{ type: "cloud-attack", targetId, weaponId? }` — `weaponId` 없으면 맨손(15/140/650ms, 1층은 결투장 무대 안만). 2층 이상은 어디서나 자유 전투이며 `weaponId` 는 장착 무기와 같아야 합니다(`cloud-error`: `floor_restricted`(1층 무기) · `unknown_weapon` · `weapon_not_equipped` · `outside_arena` · `sitting` · `working` · `invalid_target` · `target_restricted` · `target_knocked_out` · `out_of_range { dist, range }` · `attack_cooldown { remainingMs }` · `knocked_out`). 응답 이벤트 `cloud-attack { attackerId, targetId, weapon, weaponName, weaponKind, damage, hp, hpBefore, ko, koMs, cooldownMs, range, x, y, dist, aoe, aoeRadius, hits: [{ id, nickname, damage, hp, hpBefore, ko, koMs, respawnAt, x, y, dist }], text }` · `cloud-ko` · `cloud-hp`
- `WS /ws` — 실시간 채팅 WebSocket
  - `{ type: "join", room: "free" | "6자리 코드", nickname?, avatar? }`
  - `{ type: "message", text }` — 최대 500자, 5초에 10개까지
  - `{ type: "profile", avatar }` — 아바타 변경 (`{ type: "preset", id }`, `{ type: "image", value: "data:image/(png|jpeg|webp);base64,..." }` 또는 `https://...`, `null` = 기본)
  - `{ type: "leave" }` — 나가기
  - 응답: `joined`, `message`, `system`, `presence`, `profile-update`, `join-error`, `error`, `message-deleted`, `room-cleared`, `room-closed`, `room-settings`, `account-banned`
  - 로그인한 계정은 WebSocket 업그레이드 요청에 함께 전송되는 세션 쿠키로 식별되며, `you.id`(=`sender_id`)가 `acct:<username>`이 됩니다. 로그인하지 않으면 기존처럼 무작위 id를 쓰는 손님으로 입장합니다.

### 아바타 검증

- 기본 아바타: `cat, dog, fox, bear, rabbit, panda, lion, frog, star, coffee, game, book` (12종 모두 직접 그린 SVG, `icons.js`)
- 공감 리액션 키: `heart, like, laugh, wow, sad, check`
- 업로드 이미지: `data:image/(png|jpeg|webp);base64,...` 형식, 최대 40KB
- 이미지 URL: `https://`만 허용 (최대 500자)
- WebSocket 최대 페이로드: 64KB (`MAX_PAYLOAD_BYTES`)
- 구름 아바타 구성(모두 화이트리스트 검증, 알 수 없는 값은 `400 invalid_cloud_avatar`): `body: fairy|round|star|moon`, `theme: sky|peach|mint|lilac|sunset|ocean|rose|midnight`, `eyes: happy|sparkle|wink|sleepy|surprised|closed`, `hair: none|tuft|bangs|twin|bun`, `accessory: none|sunglasses|headphones|ribbon|crown|hat|flower|halo`, `pedestal: none|puff|rainbow|starlight|ring`, `aura: none|glow|sparkles|orbit`
- 구름 공간 월드: 3200×2000, 청취 반경 780, 말풍선 최대 200자

## 데이터 영구 저장 (Neon Postgres)

`DATABASE_URL` 환경 변수가 설정되어 있으면 서버는 Neon Postgres에 연결해 모든 채팅방과 메시지를 저장하고, 시작할 때 DB에서 방 설정과 최근 대화 기록을 복원합니다. `DATABASE_URL`이 없으면 기존처럼 인메모리로만 동작합니다(로컬 개발용).

- 연결 설정: `pg`의 `Pool` + `ssl: { rejectUnauthorized: false }` (Neon 호환), 연결 문자열의 `sslmode`·`channel_binding` 옵션은 제거 후 사용
- 스키마는 서버 시작 시 자동 생성(`CREATE TABLE IF NOT EXISTS`)
- **rooms** — `code`(`'free'` 또는 6자리 팀 코드, PK), `is_free`, `name`, `description`, `wallpaper`(JSONB), `notice`, `show_join_leave`, `max_members`, `tag`, `created_at`
- **messages** — `seq`(BIGSERIAL, 순서), `id`(PK), `room_code`(→ rooms.code, ON DELETE CASCADE), `sender_id`, `sender`(닉네임), `avatar`(JSONB: 프리셋/업로드 data URL/https URL/null), `text`, `type`(`chat` | `system`), `created_at`, `reply_to`(JSONB), `reactions`(JSONB, 이모지→사용자 id 배열), `edited_at`(TIMESTAMPTZ)
- **attachments** — `id`(PK), `message_id`(→ messages.id, ON DELETE CASCADE), `room_code`, `kind`(`image`|`file`), `file_name`, `mime`, `size`, `data`(BYTEA), `created_at`
- **account_rooms** — `username`(→ accounts.username, ON DELETE CASCADE), `room_code`(→ rooms.code, ON DELETE CASCADE), `joined_at` — 로그인 계정이 참여 중인 팀 채팅방
- **room_reads** — `room_code`(→ rooms.code, ON DELETE CASCADE), `user_id`, `last_read_seq`, `updated_at` — 방별 읽음 위치
- **accounts** — `id`(PK), `username`(UNIQUE, 소문자 정규화), `password_hash`(scrypt: `scrypt$<salt hex>$<hash hex>`), `nickname`, `avatar`(JSONB), `role`(`user` | `admin`), `is_banned`(기본 FALSE), `created_at`, `updated_at`
- **sessions** — `token_hash`(PK, 세션 토큰의 SHA-256), `username`(→ accounts.username, ON DELETE CASCADE), `created_at`, `expires_at`(30일, 슬라이딩 연장), `remember`(v3.7, BOOLEAN 기본 TRUE — 로그인 상태 유지 여부, 쿠키 Max-Age·슬라이딩 갱신 방식 결정)
- 데이터 보존·배포 원칙은 [`DEPLOY_POLICY.md`](./DEPLOY_POLICY.md) — 업데이트/재배포 시 프로덕션 DB(`accounts`, `sessions`, `rooms`, `messages`, `account_rooms`, `room_reads`, `friends`, `cloud_avatars`, `cloud_citizens`, `push_subscriptions`, `attachments`)를 절대 초기화·삭제하지 않습니다.
- **cloud_citizens** (v4.0) — `account_id`(PK, `acct:<username>`), `coins`(BIGINT), `total_earned`(누적 수익 — 승급 기준), `tier`(1~5 계급), `current_floor`(1~5), `energy`(0~100), `owned_items_json`(JSONB `[{ id, qty }]`), `equipped_json`(JSONB `{ accessories: [], vehicle, home, buffs: { workMult, workUses, charm, charmUses } }`), `updated_at` — `CREATE TABLE IF NOT EXISTS`로만 추가합니다.
- **cloud_avatars** (v3.5) — `username`(PK, → accounts.username, ON DELETE CASCADE), `avatar`(JSONB: 구름 아바타 구성), `updated_at`
- **friends** (v3.5) — `username`(→ accounts.username, ON DELETE CASCADE), `friend_id`(친구 사용자 id: `acct:<username>` 또는 게스트 소켓 id), `nickname`, `cloud_avatar`(JSONB), `created_at`, PK(`username`, `friend_id`). 게스트의 친구 목록은 브라우저 `localStorage`(`sudabang-friends`)에 저장됩니다.
- **push_subscriptions** (v3.6) — `endpoint`(PK, HTTPS 푸시 서비스 주소), `p256dh`, `auth`(웹 푸시 암호화 키), `account_id`(로그인 계정 `acct:<username>`, 게스트는 NULL), `guest_id`(브라우저 익명 id), `rooms_json`(JSONB 구독 중인 방 코드 배열 — 자유채팅 `free` 포함), `muted`(알림 끔 여부), `updated_at`
- 방별 최근 `chat` 메시지 최대 100건(`MAX_HISTORY`)을 입장 시 히스토리로 복원합니다. 입장/퇴장 시스템 알림은 `type = 'system'`으로 기록되지만 히스토리로는 되돌리지 않습니다.
- 메시지는 브로드캐스트 전에 DB에 저장을 시도하고, DB 오류가 나도 메시지 전달은 계속됩니다(오류는 로그와 `/api/health`의 `db` 상태로만 보고).

## 관리자 계정

관리자 계정의 비밀번호는 **저장소(이 공개 GitHub 저장소 포함)에 절대 넣지 않습니다.** 대신 두 방법 중 하나로 만듭니다.

1. **환경 변수 부트스트랩** — 서버 환경 변수 `ADMIN_BOOTSTRAP_ID` / `ADMIN_BOOTSTRAP_PASSWORD`를 설정하면 서버가 시작할 때 해당 계정을 `role = 'admin'`으로 생성(없으면) 또는 승격합니다. (Render 대시보드의 Environment에서 시크릿으로 설정)
2. **Neon DB에 직접 1개 생성** — 위와 같은 `scrypt$<salt>$<hash>` 형식으로 `accounts`에 `role = 'admin'` 행을 넣습니다.

`/api/auth/register`는 항상 `role = 'user'`로만 계정을 만들며, 요청 body에 `role: 'admin'`을 보내도 무시됩니다. 관리자 계정은 차단할 수 없습니다.

## 로컬 실행

```bash
npm install
# 웹 푸시까지 로컬에서 시험하려면 VAPID 키를 환경 변수로만 지정 (저장소에 커밋 금지)
# VAPID_PUBLIC_KEY=... VAPID_PRIVATE_KEY=... VAPID_SUBJECT='mailto:you@example.com' npm start
npm start
# http://localhost:3000 (DATABASE_URL이 없으면 인메모리 모드)

# Neon DB에 붙여서 실행
DATABASE_URL='postgresql://...' npm start
```

VAPID 키 쌍은 `node --input-type=module -e "import * as wp from 'web-push'; console.log(wp.generateVAPIDKeys())"` 로 만들 수 있으며, Render 서비스의 Environment에 `VAPID_PUBLIC_KEY` · `VAPID_PRIVATE_KEY` · `VAPID_SUBJECT`로 등록합니다. `VAPID_SUBJECT`는 `mailto:` 또는 `https://` 주소여야 합니다.

## 테스트

- `npm test` — 임시 Neon 스키마(`test/run-isolated.mjs`)에서 persistence · account · cloud · push 테스트 실행 (실제 `public` 데이터 불변)
- `/workspace/push-verify.mjs` — PWA 자산 · 서비스 워커(push/notificationclick) · 실제 Chrome SW 등록 · 설정 UI · 구독/테스트 발송/만료 정리 · `/?room=` 딥링크 검증 (로컬 격리 또는 `BASE=https://...` 라이브)

## 테스트

```bash
# 1) v2.0/v2.2 동작 회귀 테스트 (인메모리 서버, DB 불필요)
PORT=3100 node server.js &   # 별도 터미널
node ../chat-verify-v2.mjs ws://127.0.0.1:3100/ws http://127.0.0.1:3100

# 3) Neon 영구 저장 + 계정/관리자 + 구름 공간 E2E 테스트 (격리 스키마에서 실행)
NEON_DATABASE_URL='postgresql://...' npm test
#   = node test/run-isolated.mjs
#     → 임시 스키마를 만들어 그 안에서 persistence-test.mjs · account-test.mjs · cloud-test.mjs · cloud-city-test.mjs · push-test.mjs 를 실행하고 끝나면 스키마를 삭제합니다.
#       실제 서비스 데이터가 들어 있는 public 스키마(대화 기록·계정)는 건드리지 않습니다.

# 4) 구름 도시 전용 브라우저 검증 (Playwright, 로컬은 임시 스키마 서버 자동 실행)
node cloud-verify.mjs
#   라이브: BASE=https://sudabang-chat-i9y7.onrender.com/ node cloud-verify.mjs
```

`test/run-isolated.mjs`는 연결 문자열의 `options=-c search_path=<임시 스키마>`를 붙여 테스트와 테스트가 띄우는 서버를 모두 임시 스키마에 연결하고, 전후 `public` 스키마 스냅샷이 같은지도 확인합니다.

`test/persistence-test.mjs`는 실제 서버를 로컬에서 DATABASE_URL과 함께 띄워 자유채팅·팀 채팅·모든 방 설정을 저장하고, 서버를 재시작한 뒤 방·설정·히스토리가 그대로 복원되는지 확인한 다음 테스트 데이터를 정리합니다.
`test/account-test.mjs`는 회원가입 → 프로필 저장 → 메시지 전송 → 로그아웃 → 같은 아이디·비밀번호로 재로그인 → 닉네임/프로필/메시지 소유권(`acct:<username>`) 복원 → 슬라이딩 세션 연장(만료 29일 미만 시 +30일 연장 + 쿠키 갱신, 29일 이상이면 유지) → 로그인 상태 유지 ON/OFF(쿠키 Max-Age vs 세션 쿠키, 토큰 발급/미발급) → 쿠키 유실 후 `Authorization: Bearer`/`X-Session-Token` 복원 + `Set-Cookie` 재발급 + 복원 쿠키로 WebSocket 계정 입장 → 로그아웃 시 토큰·세션 무효화 → 서버 재시작 후 세션 유지까지 확인하고, 관리자 부트스트랩·관리자 API(메시지 삭제·자유채팅 초기화·공지·팀 방 초기화/닫기·계정 차단/해제)와 일반 계정의 403 차단을 검증한 뒤 테스트 계정/방/메시지를 정리합니다. (5432 포트가 막힌 샌드박스에서는 `test/neon-pg-shim.cjs`가 같은 SQL을 Neon의 443 WebSocket 엔드포인트로 보내는 `@neondatabase/serverless`로 `pg`를 바꿔 끼웁니다. Render에서는 실제 `pg`를 사용합니다.)

## Render 설정

| 항목 | 값 |
| --- | --- |
| Runtime | Node |
| Build Command | `npm install` |
| Start Command | `npm start` |
| Instance Type | Free |
| Environment Variable | `PORT` (Render가 자동 주입) |
| Environment Variable | `DATABASE_URL` — Neon Postgres 연결 문자열(시크릿, Render 대시보드에서 설정) |
| Environment Variable (선택) | `ADMIN_BOOTSTRAP_ID` / `ADMIN_BOOTSTRAP_PASSWORD` — 관리자 계정을 환경 변수로 부트스트랩할 때만 설정(시크릿) |

## 버전

- 4.3.0 — 2층 이상 무기 매장·자유 전투·시급 1만원·현실 물가·자연 기운 회복: 시급 10,000원(오피스 10,000·물류센터 12,000)×층 배율(1.0/1.5/2.2/3.0/4.2), 시간당 기운 2~5로 대폭 완화, **5초마다 +1 자연 회복**(근무 중 정지 · `energy_regen_at` 컬럼 무손실 추가 · `cloud-energy` 푸시), 현실 한국 가격 전면 적용(식당 8,000~35,000·카페 4,500~14,000·마트 2,500~30,000·악세서리 15,000~350,000·자동차 300,000~5,000,000·집 350,000~10,000,000원), 승급 기준 `100,000/400,000/1,500,000/5,000,000`, 도박장 프리셋 `1,000/5,000/10,000/50,000`, 19번째 장소 **무기 매장**(공원 블록 분할 2630,1425 · 3D 진열대 5 · 공중 표지 `무기 매장 (2F+)` · 1층 잠금 안내 · 미니맵 19블록 `무기` · 확장 지도 21곳 · 2D 폴백), 무기 5종(전술 단검 35,000 · 권총 120,000 · 돌격 소총 280,000 · 수류탄 65,000 · 구름 전투기 1,500,000원)과 3D 모델(손 장착·전투기 탑승 속도 620)·공격 이펙트(근접 섬광·총알 궤적·폭발 구체·미사일), **1층 무효**(구매·장착·무기 공격 `floor_restricted` · 결투장 밖 `outside_arena`), **2층 이상 어디서나 자유 전투**(무기/맨손 · 전투 HUD 상시 + 무기 이름/공격력/사거리 · 근무 중·착석 중 제외 · AOE `hits[]`), 결투장 입구 아치 표지 축소, 내 아바타 3D 클릭으로 꾸미기 모달 금지(전용 버튼만 · 피킹 의자 우선), `cloud-3d.js` `VERSION` 4.3.0
- 4.2.0 — 구름 결투장·전투 시스템: 18번째 블록 **구름 결투장**(사각 링 무대·코너 기둥 4·3단 로프·입구 아치·관람석 벤치 6·공중 장소명 `sign-arena` `구름 결투장` · 호텔 블록 분할 배치), 미니맵 18블록(`결투`)·확장 도시 지도 20곳(`결투장 · 이곳에서만 대결 가능`)·2D 폴백, 서버·클라이언트 **결투장 안에서만 공격 가능**(무대 밖 `cloud-error outside_arena`·HP 변화 0·HUD/F 키 차단), HP 100 · `공격` 버튼(F) · 사거리 140 · 피해 -15 · 쿨타임 650ms · 밀려남 +14 · 주먹/피격/KO 모션 · 타격 이펙트 · `-15` 데미지 표시 · 머리 위/HUD 체력 바 · `cloud-attack`/`cloud-ko`/`cloud-hp`/`cloud-respawn` 실시간 동기화 · KO 선언(`A님이 B님을 쓰러뜨렸어요!`) · 3초 자동/다시 일어나기 회복 · 무대 이탈·층 이동 시 HP 초기화, `cloud-city.js` `ARENA`·`inArena`, `cloud-3d.js` `VERSION` 4.2.0, `icons.js` 주먹(fist) 아이콘
- 4.1.0 — 원화 물가·앉아서 하는 근무·2인 이상 돌림판 도박장: `코인`→**`원`** 전면 전환, 실제 10초=게임 1시간(`CLOUD_GAME_HOUR_MS`), 1층 시급 1,000원×층 배율(1.0/1.6/2.4/3.4/4.8), 물가·승급 기준 재조정(`15,000/55,000/160,000/400,000`), 운 보너스 원화 스케일(+100/+300/+1,000/+2,500), `POST /api/cloud/work/start|finish|cancel`·`GET /api/cloud/work/status` 근무 세션(1/2/3시간=10/20/30초, 서버 세션 동기화, 중간 이탈 취소·미지급, 완료 시 운·버프 정산), 업무용 의자 착석→근무 패널·HUD 진행 바·3D 타이핑 모션·머리 위 `업무 중 00:07` 배지·`cloud-work` 브로드캐스트, 17번째 장소 **구름 도박장**(3D 홀·중앙 돌림판 테이블·회전 휠·의자 6석·공중 장소명·미니맵/확장 지도/2D 폴백), 2인 이상 베팅 확정→비율 섹터·가중 난수 승자·팟 전체 정산(원자적 DB 저장)·실시간 `cloud-casino-state/spin/end`·SVG 감속 회전 돌림판·3D 휠 동시 회전·결과 토스트/승자 말풍선, `cloud-3d.js` `VERSION` 4.1.0
- 4.0.2 — 미니맵·확장 도시 지도·장소명 가독성 강화: 실시간 미니맵(현재 층 도로·광장/엘리베이터·16개 장소 블록·층 테마 색·내 위치 맥동 점·같은 층 접속자 점·짧은 장소명, 데스크톱 200px/모바일 110px), 미니맵 푸터의 SVG 핀 + 현재 위치(가장 가까운 장소)와 확장 지도 `지금 여기` 표시, 미니맵 탭 → 확장 `도시 지도`(16개 장소 + 광장·엘리베이터 전체 이름·설명·목록, 탭 시 자동 이동 + 목적지 마커·도착 토스트), `makeLabelSprite` 2x DPI·굵은 폰트·고대비 테두리, 16개 장소 + 광장·엘리베이터 공중 장소명(scaleH 64~76, roofY+88, depthTest off), 2D 폴백 장소명 라벨 확대, `cloud-3d.js` `VERSION` 4.0.2
- 4.0.1 — 3D 로딩·모바일 WebGL 안정화: modulepreload 병렬 프리로드, 모듈 타임아웃 2.2s→15s + script error 즉시 실패, 늦은 `sudabang:cloud3d-ready` 자동 3D 승격, WebGL2 속성 재시도·모바일 안전 프로파일(antialias off·pixelRatio≤1.5·그림자 512)·프로브 loseContext 제거, 2D 폴백 장소 지도(16개 장소+광장+엘리베이터)·'3D로 다시 시도' 버튼
- 4.0.0 — 5층 구름 도시: 월드 6000×3800·대로/사거리/횡단보도/가로등/가로수·16블록, 5층 계급(1,000/4,000/12,000/30,000 승급, `1 ≤ 층 ≤ tier` 출입 검증, 층별 테마·보상 배율, 층 분리 WS 브로드캐스트), 걷기 190·차량 440, 휴머노이드 3D 아바타(걷기 스윙·앉기 무릎 굽힘·운전 자세·상점 악세서리 장착), 놓은 천장 오픈형 홀 8개(식당·카페·마트·악세서리 상점·일터 2·전시장·도서관)와 광장·엘리베이터 타워·공원·운동장·도서관·정원·농장·주차장·주거 단지 5채·타워·호텔, 좌석 144석 실제 앉기(`cloud-pose`), 일터 운(Luck) 6단계·기운·쿨다운·버프, 상점 구매·가방·사용·차량 탑승/하차·내 집 휴식·승급, `cloud_citizens` 테이블과 `/api/cloud/(catalog|citizen|work|buy|equip|use-item|tier-up|floor)` API, 모듈 분리(cloud-kit·cloud-avatar·cloud-city·cloud-3d)와 InstancedMesh 배칭
- 3.9.0 — 구름 마을 확장 & 실사용 장소 구현: 월드 1600×1000 → 3200×2000(서버·클라이언트·2D 폴백 CSS 일관), 3D 아바타 0.58배 축소(112→65), 이동 속도 600·청취 반경 780·카메라 900/1020·줌 380~1950·안개/하늘/별/구름바다/열기구 확장, 중앙 구름 광장 리모델링(분수대·소원 나무·벤치 6·7방향 이정표·환영 간판), 오픈형 **구름 카페**(데크·펄고라·바 카운터·에스프레소·디저트 진열대·2인/4인 테이블·파라솔)·**구름 운동장**(트랙·잔디 필드·축구 골대 2·축구공·농구 코트/농구대·관중석·조명탑)·**구름 공원**(굽이진 산책로·연못·나무 다리·정자·꽃밭·나무 14)·**구름 식당**(오픈 홀·오픈 주방 카운터/조리대·긴 식탁·4인/2인 테이블·식기·펜던트)·풍차/우체국/별빛 집 섬 확장 리모델링, 넓은 구름 다리 7개, 내부 바닥 높이 리프트(데크 3.2·운동장 3.0·코트 4.4·정자 2.4·식당 3.0), InstancedMesh 재질 병합 배칭·재질별 풀, 그림자·키 라이트 플레이어 추적, 적응형 해상도+그림자 해상도 저하, 셰이더 사전 컴파일, 컨텍스트 손실 자동 복구(restoreContext→대기→재구성 5회→2D 폴백), 미리보기 원래 크기 유지, 스폰 존 8곳 갱신(구조물 회피)
- 3.8.1 — 로그인 전용 자동 푸시·화면 꺼짐 알림 수정: 로그인 계정(`acct:<username>`) 구독에만 메시지 푸시 발송(게스트 구독 401 거부·레거시 게스트 행 제외), `/api/push/test` 로그인·본인 구독 전용, 앱 시작·로그인/회원가입 직후 자동 알림 권한 요청 + `enablePush({ silent: true })`(사용자가 직접 끈 `sudabang-push-user-disabled` 존중), 권한이 `default`면 상단 1회성 알림 허용 배너(`[알림 허용]`), `visibilitychange`/`pagehide`/`blur`/`focus` → WS `presence { active }` + 서버 `client.active`로 화면 꺼짐/백그라운드에서 즉시 푸시, WS 하트비트 20초, 로그아웃 시 해당 브라우저/계정 푸시 구독 해제
- 3.8.0 — 구름 마을 3D 모델링 개편: Three.js r169 WebGL(벤더링, CDN 없음) 3D 씬(원근 카메라·3점+반구 조명·그림자·안개·하늘 그라데이션), 중앙 구름 광장 + 카페·전망대 풍차·우체국·별빛 집 섬과 구름 다리·미니 섬, 오두막·풍차·열기구·새·별·랜턴·소원 나무·분수·표지판·울타리, Orbit 드래그·휠/핀치 줌·Raycaster 클릭 이동·WASD 이동·내 위치 리센터, 이동 방향 회전·부유·그림자, 옵션 그대로 실제 3D 지오메트리로 조립되는 아바타 & 3D 회전 미리보기(드래그), 라이트/다크 밤낮 전환, 섬 위 랜덤 스폰, WebGL 불가 환경 2D 폴백
- 3.7.0 — 업데이트에도 로그인·데이터 유지: 세션 슬라이딩 연장(만료 29일 미만 시 +30일 + 쿠키 갱신), 로그인·회원가입 모달 `로그인 상태 유지` 체크박스(기본 ON, ON=30일 쿠키+localStorage 토큰 / OFF=브라우저 세션 쿠키), 쿠키 유실 시 `Authorization: Bearer`·`X-Session-Token` 헤더 복원 + `Set-Cookie` 재발급 + WebSocket 계정 재연결, 로그아웃 시 저장 토큰·세션 무효화, Render 콜드 스타트 `/api/auth/me` 재시도, `DEPLOY_POLICY.md`(프로덕션 DB 미초기화·격리 스키마 테스트·무손실 스키마 변경)
- 3.5.0 — 구름 공간(Cloud Space): 1600×1000 부유 월드(랜덤 스폰·`float`·패럴랙스 구름·드래그 패닝·카메라 추종·클릭/터치·WASD 이동), 입체 구름 아바타 빌더(계정 `cloud_avatars`·게스트 `localStorage`), 혼잣말 생각 풍선과 거리 기반 입체 말풍선(크기·투명도·블러·`···` 응성거림·StereoPanner 팝 사운드·대화 로그), 아바타 클릭 프로필 팝오버 → 친구 추가(`friends`)·친구 탭·6자리 팀 채팅방 바로 만들기·실시간 초대 배너
- 3.4.0 — 화면 전환·액션 애니메이션: 모바일 방 진입/뒤로가기 좌우 슬라이드와 탭 페이드-슬라이드, 데스크톱 탭/방 전환 페이드-리프트, 새 말풍선 등장(`msg-in`)·리액션 팝·입력창 배너 슬라이드-업·스크롤 필/인앱 알림 배너/토스트 진입·퇴장, 모달·메뉴·피커 등장 모션, 버튼 눌림 마이크로 모션, `prefers-reduced-motion` 대응
- 3.3.0 — 소프트 프리미엄 톤업: 6~10px 절제 모서리, 뉴트럴 라이트/차콜 다크 팔레트, 인디고 포인트 컬러 `#3B5BDB`, 얇은 헤어라인 보더, 옅은 앰비언트 그림자, 160ms 마이크로 인터랙션
- 3.2.0 — 모바일 크롬 자동완성 바 억제(textarea 입력창·Enter 전송), 카톡 스타일 실시간 알림(인앱 배너·브라우저 알림·알림음/진동·안 읽은 배지·설정 토글)
- 3.1.0 — 플랫 네모 앱 스타일(네온·글래스 제거), 설정 내 테마·채팅 배경 6종, 직접 그린 SVG 아이콘/아바타/리액션/스티커, 답장·첨부 테두리 넘침 수정, 정확한 읽음 기준
- 3.0.0 — 밤하늘 다크 글래스 통일(기본 다크), 목록 패널 재구성(검색 + 팀 채팅 만들기/팀 코드로 입장 알약 버튼 + 실제 방 목록), 참여 중인 팀방 유지(`account_rooms`·게스트 `localStorage`)와 명시적 방 나가기, 모바일 하단 탭바·전체 화면 채팅·`visualViewport` 키보드 대응, 답장·공감·복사/붙여넣기·수정·삭제·사진/파일 첨부(라이트박스·다운로드)·읽음 표시
- 2.2.0 (디자인 개편) — 밤하늘 글래스 3단 레이아웃(레일·목록·채팅), 🌙 다크 모드 토글, 채팅방 검색, 친구/설정 탭, 내 팀 채팅방 목록, 대화 검색, `+` 메뉴. 기존 v2.2.0의 모든 기능과 API·DB 스키마는 그대로 유지
- 2.2.0 — 아이디·비밀번호 계정(회원가입/로그인/로그아웃, scrypt 해시, 세션 쿠키, `accounts`·`sessions` 테이블), 계정 닉네임·프로필 사진 영구 저장, 메시지 소유권(`acct:<username>`), 관리자 모드(메시지 삭제·자유채팅 초기화·공지·팀 방 목록/초기화/닫기·계정 차단/해제)
- 2.1.0 — Neon Postgres 영구 저장 추가(`pg`), 재시작 후 팀 채팅방·설정·대화 기록 복원, `/api/health`·`/api/status`에 DB 상태 표시
- 2.0.0 — 비밀번호 잠금 제거, 자유채팅·팀 채팅(6자리 코드), 이모티콘, 프로필 사진 추가 및 라이트 테마 개편
