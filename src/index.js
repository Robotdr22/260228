import { readFileSync, mkdirSync, writeFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));

// .env 파일 로드 (dotenv 없이 직접 파싱)
function loadEnv() {
  try {
    const envPath = resolve(__dirname, '..', '.env');
    const lines = readFileSync(envPath, 'utf-8').split('\n');
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const [key, ...rest] = trimmed.split('=');
      if (key) process.env[key.trim()] = rest.join('=').trim();
    }
  } catch {
    // .env 파일이 없으면 환경변수 그대로 사용
  }
}

loadEnv();

import { FigmaClient } from './figmaClient.js';
import { extractTokens } from './tokenExtractor.js';

async function main() {
  const token = process.env.FIGMA_TOKEN;
  const fileKey = process.env.FIGMA_FILE_KEY;

  if (!token || !fileKey) {
    console.error('필요한 환경변수가 없습니다.');
    console.error('1. .env.example을 복사해서 .env 파일을 만드세요:');
    console.error('   cp .env.example .env');
    console.error('2. FIGMA_TOKEN과 FIGMA_FILE_KEY를 채우세요.');
    console.error('\nFIGMA_TOKEN 발급 방법:');
    console.error('  피그마 → 계정 설정 → Personal access tokens');
    console.error('\nFIGMA_FILE_KEY 찾는 방법:');
    console.error('  피그마 파일 URL: figma.com/file/[FILE_KEY]/...');
    process.exit(1);
  }

  const client = new FigmaClient(token);

  console.log(`피그마 파일 가져오는 중... (${fileKey})`);

  try {
    const [file, styles, components] = await Promise.all([
      client.getFile(fileKey),
      client.getFileStyles(fileKey),
      client.getFileComponents(fileKey),
    ]);

    console.log(`\n✓ 파일명: ${file.name}`);
    console.log(`✓ 마지막 수정: ${new Date(file.lastModified).toLocaleString('ko-KR')}`);

    // 디자인 토큰 추출
    const tokens = extractTokens(file);

    const summary = {
      colors: Object.keys(tokens.colors).length,
      typography: Object.keys(tokens.typography).length,
      spacing: Object.keys(tokens.spacing).length,
      components: tokens.components.length,
      styles: Object.keys(styles.meta?.styles || {}).length,
    };

    console.log('\n추출된 디자인 토큰:');
    console.log(`  색상:        ${summary.colors}개`);
    console.log(`  타이포그래피: ${summary.typography}개`);
    console.log(`  간격:        ${summary.spacing}개`);
    console.log(`  컴포넌트:    ${summary.components}개`);
    console.log(`  스타일:      ${summary.styles}개`);

    // 결과 저장
    const outputDir = resolve(__dirname, '..', 'output');
    mkdirSync(outputDir, { recursive: true });

    const outputPath = resolve(outputDir, 'tokens.json');
    writeFileSync(outputPath, JSON.stringify(tokens, null, 2), 'utf-8');
    console.log(`\n결과 저장: ${outputPath}`);

    // CSS 변수 파일도 생성
    const cssVars = generateCssVariables(tokens);
    const cssPath = resolve(outputDir, 'tokens.css');
    writeFileSync(cssPath, cssVars, 'utf-8');
    console.log(`CSS 변수 저장: ${cssPath}`);

  } catch (err) {
    console.error('\n오류 발생:', err.message);
    process.exit(1);
  }
}

function generateCssVariables(tokens) {
  const lines = [':root {'];

  for (const [name, value] of Object.entries(tokens.colors)) {
    lines.push(`  --color-${name}: ${value};`);
  }

  for (const [name, value] of Object.entries(tokens.spacing)) {
    lines.push(`  --${name}: ${value};`);
  }

  for (const [name, style] of Object.entries(tokens.typography)) {
    if (style.fontSize) lines.push(`  --font-size-${name}: ${style.fontSize};`);
    if (style.fontWeight) lines.push(`  --font-weight-${name}: ${style.fontWeight};`);
    if (style.lineHeight) lines.push(`  --line-height-${name}: ${style.lineHeight};`);
  }

  lines.push('}');
  return lines.join('\n');
}

main();
