# 풀스택 바이브코딩 스터디 - Wordle Game

## 구조

```
├── backend/    # NestJS v9 (pg 라이브러리, Raw SQL)
├── desktop/    # Electron + Vite + React (Wordle 게임)
├── docker/     # Docker Compose (PostgreSQL 16.11)
```

## 시작하기

### 1. PostgreSQL 실행

```bash
cd docker
docker compose up -d
```

### 2. 백엔드 실행

```bash
cd backend
npm install
npm run start:dev
```

서버가 http://localhost:8080 에서 실행됩니다.
앱 시작 시 `game_results` 테이블이 자동 생성됩니다.

### 3. 데스크탑 앱 실행

```bash
cd desktop
npm install
npm run dev
```

Vite 개발 서버 → Electron 앱이 자동으로 열립니다.

## API 엔드포인트

| Method | Path | 설명 |
|--------|------|------|
| POST | `/wordle/result` | 게임 결과 저장 |
| GET | `/wordle/leaderboard` | 전체 리더보드 조회 |
| GET | `/wordle/leaderboard/:word` | 단어별 랭킹 조회 |

## 게임 규칙

- 5글자 영단어를 6번 안에 맞추는 게임
- 초록색: 정확한 위치, 노란색: 포함되지만 위치 틀림, 회색: 없는 글자
- 닉네임을 설정하고 게임 결과가 리더보드에 기록됩니다
