# Figma Integration

피그마 파일에서 디자인 토큰(색상, 타이포그래피, 간격, 컴포넌트)을 자동으로 추출하는 도구입니다.

## 기능

- 피그마 파일에서 색상 추출
- 타이포그래피 스타일 추출
- 간격(spacing) 값 추출
- 컴포넌트 목록 추출
- CSS 변수 파일 자동 생성 (`tokens.css`)
- JSON 토큰 파일 생성 (`tokens.json`)

## 설치

```bash
npm install
```

## 설정

1. `.env.example`을 복사해서 `.env` 파일을 생성하세요:

```bash
cp .env.example .env
```

2. `.env` 파일에 피그마 인증 정보를 입력하세요:

```env
FIGMA_TOKEN=your_figma_personal_access_token
FIGMA_FILE_KEY=your_figma_file_key
```

### FIGMA_TOKEN 발급 방법

1. 피그마 접속 → 우측 상단 프로필 클릭
2. **Settings** → **Security** 탭
3. **Personal access tokens** 섹션에서 토큰 생성

### FIGMA_FILE_KEY 찾는 방법

피그마 파일 URL에서 확인:
```
https://www.figma.com/file/[FILE_KEY]/파일명
```

## 실행

```bash
npm start
```

## 출력 결과

`output/` 폴더에 다음 파일이 생성됩니다:

- **`tokens.json`** - 모든 디자인 토큰 (JSON 형식)
- **`tokens.css`** - CSS 변수 형식의 토큰

### tokens.css 예시

```css
:root {
  --color-primary: #0066ff;
  --color-background: #ffffff;
  --space-1: 4px;
  --space-2: 8px;
  --font-size-heading: 24px;
  --font-weight-heading: 700;
}
```

## API 활용

`FigmaClient`를 직접 사용할 수도 있습니다:

```js
import { FigmaClient } from './src/figmaClient.js';

const client = new FigmaClient(process.env.FIGMA_TOKEN);

// 파일 정보 가져오기
const file = await client.getFile('FILE_KEY');

// 컴포넌트 목록
const components = await client.getFileComponents('FILE_KEY');

// 이미지 URL 추출 (PNG)
const images = await client.getImages('FILE_KEY', ['NODE_ID'], { format: 'png', scale: 2 });
```
