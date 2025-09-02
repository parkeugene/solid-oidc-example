# Solid OIDC 인증 예제

Solid 프로토콜의 OIDC(OpenID Connect) 인증 과정과 WebID 개념을 학습할 수 있는 인터랙티브 예제 애플리케이션입니다.

## 주요 기능

### 1. OIDC 인증 시연
- login.inrupt.com을 통한 실제 로그인/로그아웃
- 동적 클라이언트 등록 (Dynamic Client Registration)
- DPoP (Demonstration of Proof-of-Possession) 토큰 사용
- PKCE (Proof Key for Code Exchange) 보안 적용

### 2. 상세한 인증 흐름 설명
- **8단계 인증 프로세스 시각화**
  - 클라이언트 설정
  - 동적 클라이언트 등록
  - Authorization 요청
  - 사용자 인증
  - Authorization Code 수신
  - 토큰 교환
  - WebID 획득
  - 세션 생성 완료
- **실시간 진행 상황 표시**: 각 단계별 자동 하이라이트
- **기술적 세부사항**: 각 단계의 HTTP 요청/응답 예제
- **인터랙티브 다이어그램**: 클릭하여 각 단계 상세 설명 확인

### 3. 로깅 시스템
- 모든 인증 단계를 실시간으로 로그 표시
- 네트워크 요청/응답 추적
- 세션 간 로그 유지 (sessionStorage 활용)
- 아이콘으로 구분되는 로그 타입 (🔐 인증, 🌐 네트워크, ✅ 성공, ❌ 오류)

### 4. WebID와 Solid Pod 접근
- WebID 프로필 정보 조회
- Solid Pod 리소스 읽기
- Pod에 새 파일 생성
- RDF 데이터셋 처리

## 설치 및 실행

```bash
# 의존성 설치
npm install

# 개발 서버 실행
npm run dev
```

브라우저에서 `http://localhost:5173` 접속

## 사용 방법

### 1. 로그인
1. Identity Provider에 `https://login.inrupt.com` 입력 (기본값)
2. 로그인 버튼 클릭
3. Inrupt 계정으로 인증
   - 계정이 없으면 https://start.inrupt.com 에서 무료 생성

### 2. 인증 흐름 학습
- 하단의 "OIDC 인증 흐름 상세 설명" 섹션에서 각 단계 확인
- 간단한 다이어그램의 숫자를 클릭하여 상세 설명 보기
- 로그인 진행 시 실시간으로 현재 단계 확인

### 3. WebID 확인
- 로그인 후 WebID가 자동으로 표시됨
- "프로필 가져오기" 버튼으로 RDF 프로필 데이터 조회

### 4. Pod 데이터 접근
- 리소스 URL 입력하여 Pod 데이터 읽기
- 새 파일 생성으로 Pod에 데이터 저장

## 주요 개념

### WebID
- 웹에서 개인을 식별하는 고유한 URI
- RDF 형식의 프로필 문서를 가리킴
- 예: `https://id.inrupt.com/username`

### OIDC 인증 흐름
1. **클라이언트 준비**: 앱이 인증 프로세스 시작
2. **동적 등록**: IdP에 클라이언트 동적 등록
3. **인증 요청**: Authorization 엔드포인트로 리다이렉트
4. **사용자 로그인**: IdP에서 사용자 인증
5. **Code 수신**: Authorization Code와 함께 앱으로 복귀
6. **토큰 교환**: Code를 Access Token으로 교환
7. **WebID 획득**: ID Token에서 WebID 추출
8. **세션 생성**: DPoP 토큰과 함께 안전한 세션 확립

### Solid Pod
- 개인 데이터 저장소
- WebID와 연결된 온라인 스토리지
- RDF 및 일반 파일 저장 가능
- WebID 기반 접근 제어

### 보안 기능
- **PKCE**: Authorization Code 가로채기 방지
- **DPoP**: 토큰 재사용 공격 방지
- **Dynamic Client Registration**: 사전 등록 불필요

## 파일 구조

```
solid-oidc-example/
├── index.html          # 메인 UI
├── app.js             # 인증 로직 및 상호작용
├── auth-helper.js     # 인증 라이브러리 래퍼
├── fetch-interceptor.js # 네트워크 요청 인터셉터
├── style.css          # 스타일링
├── simple-test.html   # 간단한 테스트 페이지
└── README.md          # 문서
```

## 문제 해결

### 로그인이 안 될 때
1. "스토리지 정리" 버튼 클릭
2. 브라우저 캐시 삭제
3. 시크릿/프라이빗 모드에서 시도

### 지원되는 Identity Providers
- login.inrupt.com

## 기술 스택

- `@inrupt/solid-client-authn-browser`: Solid OIDC 인증
- `@inrupt/solid-client`: Solid Pod 데이터 접근
- Vite: 개발 서버 및 빌드 도구

## 참고 자료

- [Solid 프로젝트](https://solidproject.org/)
- [Inrupt 개발자 문서](https://docs.inrupt.com/)
- [WebID 명세](https://www.w3.org/2005/Incubator/webid/spec/)
- [OIDC 명세](https://openid.net/connect/)

## 라이선스

MIT