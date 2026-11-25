# keroro – frontend

Expo(React Native) + TypeScript 기반 모바일 앱 프론트엔드입니다.

## 기술 스택

- **Expo SDK 57** / React Native
- **TypeScript**
- **Expo Router** (파일 기반 라우팅)
- ESLint (`eslint-config-expo`) + Prettier

## 요구 사항

- Node.js LTS
- 폰에 **Expo Go** 앱 설치 (프로젝트 SDK 버전을 지원하는 버전)
- Expo 계정 (무료, [expo.dev](https://expo.dev))
- (선택) iOS 시뮬레이터용 Xcode / Android 에뮬레이터용 Android Studio

## 시작하기

```bash
# 1. 클론 후 frontend 폴더로 이동
git clone https://github.com/<org-or-user>/keroro.git
cd keroro/frontend

# 2. 의존성 설치
npm install

# 3. 환경변수 파일 만들기 (값은 팀원에게 받아서 채우기)
cp .env.example .env

# 4. Expo 로그인 (아래 '로그인 주의사항' 참고)
npx expo login --browser

# 5. 개발 서버 실행
npx expo start
```

서버가 뜨면 폰 카메라(iOS) 또는 Expo Go(Android)로 QR 코드를 스캔합니다.
터미널에서 `i` = iOS 시뮬레이터, `a` = Android 에뮬레이터, `w` = 웹으로 실행할 수 있습니다.

> 폰과 컴퓨터는 같은 와이파이에 연결되어 있어야 합니다. 연결이 안 되면 `npx expo start --tunnel`을 사용하세요.

## ⚠️ 로그인 주의사항 (iOS Expo Go)

SDK 57부터 iOS Expo Go로 실제 기기에서 실행하려면 **Expo CLI와 Expo Go 앱 양쪽에 같은 계정으로 로그인**되어 있어야 합니다.
로그인이 안 되어 있으면 Expo Go에 `There was a problem running the requested project.` 오류가 뜹니다.

```bash
npx expo login --browser   # GitHub/Google 소셜 로그인 계정은 반드시 --browser 사용
npx expo whoami            # 로그인된 계정 확인
```

- 소셜 로그인으로 가입한 계정은 비밀번호가 없으므로 `npx expo login`(아이디/비밀번호 방식)으로는 로그인되지 않습니다.
- Expo Go 앱에서는 홈 화면 우측 상단 아바타 → 같은 계정으로 로그인합니다.
- 양쪽 로그인 후 오류 화면에서 **Try again**을 누르면 됩니다.
- 시뮬레이터에서는 로그인이 필요하지 않습니다.

## 환경변수

프로젝트 루트(`package.json`과 같은 위치)의 `.env`에 작성합니다.

- 앱 코드에서 사용하는 변수는 반드시 **`EXPO_PUBLIC_`** 접두사를 붙입니다.
- `.env`는 Git에 올리지 않습니다. 새 변수를 추가하면 **`.env.example`에도 키를 추가**해 주세요.
- 이 값들은 앱 번들에 포함되므로 **비밀 키는 넣지 않습니다.**

```ts
const apiUrl = process.env.EXPO_PUBLIC_API_URL;
```

값을 바꾼 뒤 반영이 안 되면 `npx expo start -c`로 캐시를 지우고 다시 실행하세요.

## 폴더 구조

```
app/                        # 라우트(페이지)만. URL 구조 = 폴더 구조
  _layout.tsx               # 루트 레이아웃 (Provider, 폰트 로딩 등)
  (auth)/                   # 괄호 폴더 = URL에 안 나오는 그룹
    login.tsx
  (tabs)/
    _layout.tsx             # 탭 네비게이터
    index.tsx               # 홈
    mypage.tsx
  post/
    [id].tsx                # 동적 라우트 /post/123

src/
  features/                 # 기능(도메인)별 묶음 ★ 대부분의 코드는 여기
    auth/
      components/           # LoginForm.tsx 등 이 기능에서만 쓰는 컴포넌트
      hooks/                # useLogin.ts
      api.ts                # 이 기능의 API 호출
      types.ts
    post/
      components/
      hooks/
      api.ts
      types.ts
  components/               # 여러 기능에서 공통으로 쓰는 컴포넌트
    ui/                     # Button, Input, Text 등 디자인 기본 요소
    layout/                 # Screen, Header 등 화면 틀
  hooks/                    # 공통 훅
  lib/                      # API 클라이언트(axios 인스턴스), 외부 라이브러리 설정
  stores/                   # 전역 상태 (Zustand 등)
  constants/                # colors, 사이즈, 키 값 등
  types/                    # 공통 타입
  utils/                    # 순수 함수 (날짜 포맷 등)

assets/
  images/
  fonts/
```

### 어디에 둘지 판단 기준

| 상황 | 위치 |
| --- | --- |
| 새 화면(페이지)을 만든다 | `app/` 에 라우트 파일 |
| 한 기능에서만 쓰는 컴포넌트·훅·API | `src/features/<기능>/` |
| 2개 이상 기능에서 쓰게 됐다 | `src/components/`, `src/hooks/` 로 이동 |
| 디자인 기본 요소(버튼, 인풋) | `src/components/ui/` |
| 리액트와 무관한 순수 함수 | `src/utils/` |

- **`app/` 파일은 얇게 유지합니다.** 라우트 파일은 데이터를 받아서 feature 컴포넌트를 조립하는 역할만 하고, UI·로직은 `src/features`에 둡니다.
  ```tsx
  // app/(auth)/login.tsx
  import { LoginForm } from '@/features/auth/components/LoginForm';
  export default function LoginScreen() {
    return <LoginForm />;
  }
  ```
- `app/` 안에는 라우트가 아닌 파일(컴포넌트, 유틸)을 두지 않습니다. 파일이 전부 경로로 인식됩니다.
- 처음부터 쪼개지 말고, 공통으로 쓰이게 되는 순간 `components/`로 올립니다.

### 네이밍 규칙

| 대상 | 규칙 | 예시 |
| --- | --- | --- |
| 컴포넌트 파일 | PascalCase | `PostCard.tsx` |
| 훅 | camelCase + `use` 접두사 | `usePostList.ts` |
| 라우트 파일 | kebab-case (URL이 됨) | `app/edit-profile.tsx` |
| 유틸·API·타입 파일 | camelCase | `formatDate.ts`, `api.ts` |
| 타입·인터페이스 | PascalCase | `type Post = {...}` |
| 상수 | UPPER_SNAKE_CASE | `MAX_LENGTH` |

- 컴포넌트는 **named export**, 라우트 파일은 **default export** (Expo Router 요구사항)
- `src/` 하위는 `@/` alias로 import 합니다.

```ts
import { Button } from '@/components/ui/Button';
import { usePostList } from '@/features/post/hooks/usePostList';
```

### 경로 alias

`tsconfig.json`에 아래 alias가 설정되어 있습니다.

```json
"paths": {
  "@/*": ["./src/*"],
  "@assets/*": ["./assets/*"]
}
```

## 이미지

- 앱에 포함되는 이미지는 `assets/images/`에 둡니다. 많아지면 화면·용도별 하위 폴더로 나눕니다.
- 고해상도 대응: `logo.png`, `logo@2x.png`, `logo@3x.png`로 넣으면 기기에 맞게 자동 선택됩니다. (`require`에는 `logo.png`만 작성)
- 서버에서 받는 이미지(프로필, 게시글 등)는 assets에 넣지 않고 URL로 불러옵니다.

```tsx
import { Image } from 'expo-image';

<Image source={require('@assets/images/logo.png')} style={{ width: 120, height: 40 }} />
<Image source={{ uri: imageUrl }} style={{ width: 80, height: 80 }} />
```

## 폰트 & 타이포그래피

폰트는 **Pretendard** (Regular / Medium / SemiBold / Bold / ExtraBold / Black)를 사용합니다.

- 폰트 파일: `assets/fonts/Pretendard-*.otf` (Variable이 아닌 **굵기별 static 파일**)
- 폰트 등록과 피그마 타이포 스타일은 `src/components/ui/Text.tsx`에 모여 있습니다.
- 폰트는 `app/_layout.tsx`에서 `useFonts(FONTS)`로 앱 시작 시 로딩합니다.

### 사용법

텍스트는 RN 기본 `Text` 대신 **공용 `Text` 컴포넌트**를 사용하고, `variant`에 `굵기+크기`를 넣습니다.

```tsx
import { Text } from '@/components/ui/Text';

<Text variant="bold28">제목</Text>
<Text variant="regular15" color={colors.white.darkActive}>본문</Text>
```

| 굵기 | 사용 가능한 크기 (px) |
| --- | --- |
| `black` | 64, 48, 36, 32, 28, 26 |
| `extrabold` | 48, 36, 32, 28, 26 |
| `bold` | 48, 36, 32, 28, 26, 24, 22, 20, 16 |
| `semibold` | 48, 36, 32, 28, 26, 22, 20, 18, 16 |
| `medium` | 48, 36, 32, 28, 26, 22, 20, 18 |
| `regular` | 48, 36, 32, 28, 26, 24, 20, 16, 15 |

- 피그마에 없는 조합(예: `bold17`)은 TS 에러가 납니다. 새 스타일이 필요하면 `Text.tsx`의 `variants`에 추가합니다.
- **`fontWeight`는 사용하지 않습니다.** 굵기는 `variant`(= fontFamily)로만 바꿉니다. 함께 쓰면 안드로이드에서 기본 폰트로 바뀔 수 있습니다.
- 피그마 `px` 값은 RN에서 숫자 그대로 사용합니다. (`28px` → `fontSize: 28`)

## 컬러

컬러는 `src/constants/colors.ts`에 모여 있습니다. **색상 코드를 직접 쓰지 않고** 항상 `colors`에서 가져다 씁니다.

```tsx
import { colors } from '@/constants/colors';

<View style={{ backgroundColor: colors.blue.normal }} />
<Text variant="regular15" color={colors.white.darkActive}>보조 텍스트</Text>
<View style={{ backgroundColor: colors.box.background }} />
```

### 팔레트

계열: `white`, `black`, `red`, `green`, `blue`, `yellow`

각 계열은 피그마와 같은 이름의 10단계로 되어 있습니다. (light → darker 로 갈수록 진해짐)

| 키 | 피그마 이름 |
| --- | --- |
| `light` / `lightHover` / `lightActive` | Light / Light :hover / Light :active |
| `normal` / `normalHover` / `normalActive` | Normal / Normal :hover / Normal :active |
| `dark` / `darkHover` / `darkActive` | Dark / Dark :hover / Dark :active |
| `darker` | Darker |

- `normal`이 각 계열의 대표색입니다.
- `Hover`는 웹용 상태라 앱에서는 거의 쓰지 않습니다. `Active`는 **버튼을 눌렀을 때(pressed)** 색으로 사용합니다.

```tsx
<Pressable
  style={({ pressed }) => ({
    backgroundColor: pressed ? colors.blue.normalActive : colors.blue.normal,
  })}
/>
```

### 화면 전용 컬러

| 키 | 피그마 이름 | 값 |
| --- | --- | --- |
| `splash.text` | Splash-Text | `#CE421B` |
| `splash.background` | Splash-BG | `#FEDEB2` |
| `box.text` | Box-Text | `#B04628` |
| `box.background` | Box-Background | `#FFF6EA` |

새 색상이 필요하면 `colors.ts`에 추가한 뒤 사용합니다.

## 스크립트

| 명령어 | 설명 |
| --- | --- |
| `npx expo start` | 개발 서버 실행 |
| `npx expo start -c` | 캐시 지우고 실행 |
| `npm run lint` | ESLint 검사 |
| `npx expo-doctor` | 의존성/설정 문제 점검 |

## 개발 규칙

- 라이브러리는 `npm i` 대신 **`npx expo install <패키지>`** 로 설치합니다. (SDK 호환 버전 자동 선택)
- 커밋 전 `npm run lint`로 검사합니다.
- 커밋 메시지 예시: `feat: 로그인 화면 추가`, `fix: ...`, `chore: ...`, `refactor: ...`

## 9종 기기·앱 음성 통합

- `.env.example`을 참고해 API/WS 주소와 개발용 토큰을 설정합니다. 실제 폰에서는 localhost 대신 백엔드가 실행되는 PC의 LAN 주소를 사용해야 합니다. 백엔드도 LAN bind와 동일한 토큰이 필요합니다. 이 토큰은 앱 번들에 포함되는 개발용이며 실제 인증·페어링은 별도입니다.
- `expo-audio`로 녹음 시작/종료 후 파일 바이트를 업로드하고 인식 문장을 표시합니다. ‘명령 실행’으로 기존 요청 흐름에 제출합니다. 백엔드 ffmpeg와 STT/TTS API 준비가 필요합니다.
- 확인 질문은 승인·취소 버튼과 현재 질문에 대한 음성 답변을 지원합니다. WS 재연결과 앱 복귀 시 `/requests/pending`으로 미응답 질문을 복구합니다.
- 결과·질문 자동 음성은 설정에 따라 한 번 재생하고 다시 듣기는 수동 재생합니다. 녹음 시작 시 재생을 중지합니다. 단순 제어 결과는 짧게 표시하고 확인 질문은 공통 UI로 처리합니다.
- 에뮬레이터에서 실제 녹음·시뮬레이터 반영·자동/수동 TTS를 확인했습니다. 실제 Galaxy 기기와 최신 파이·앱 교차 승인/재연결의 전체 시험은 별도입니다.
- 앱이 회원가입 화면으로 시작하는 것은 저장된 가입 표시를 읽는 기존 진입 정책입니다. 시연을 위해 가입 데이터를 코드에서 강제로 변경하지 않습니다.

```bash
npx tsc --noEmit
npm run lint
node scripts/test-request-flow.cjs
node scripts/test-result-speech.cjs
node scripts/test-device-policy.cjs
```

연결 API와 보드 실행은 `safehome-backend/docs/voice-device9-integration.md`, `safehome-ai/docs/shared-voice-integration.md`를 참고하세요. 두 음성 모듈은 `npx expo install expo-audio expo-file-system`으로 SDK 호환 버전을 설치한 구성입니다.

## 시연 설정과 음성 경로

[루틴·안내 설정, 입력 전환과 검사](docs/local-demo.md)를 참고하세요.
