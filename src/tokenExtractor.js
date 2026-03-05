// Figma 노드에서 디자인 토큰(색상, 타이포그래피, 간격 등) 추출

function rgbaToHex({ r, g, b, a = 1 }) {
  const toHex = (v) => Math.round(v * 255).toString(16).padStart(2, '0');
  const hex = `#${toHex(r)}${toHex(g)}${toHex(b)}`;
  return a < 1 ? `${hex}${toHex(a)}` : hex;
}

function extractColors(node, colors = {}) {
  const fills = node.fills || [];
  for (const fill of fills) {
    if (fill.type === 'SOLID' && fill.color) {
      const hex = rgbaToHex({ ...fill.color, a: fill.opacity ?? 1 });
      const name = node.name?.replace(/\s+/g, '-').toLowerCase() || 'unnamed';
      colors[name] = hex;
    }
  }
  if (node.children) {
    for (const child of node.children) {
      extractColors(child, colors);
    }
  }
  return colors;
}

function extractTypography(node, typography = {}) {
  if (node.type === 'TEXT' && node.style) {
    const { fontFamily, fontSize, fontWeight, lineHeightPx, letterSpacing } = node.style;
    const name = node.name?.replace(/\s+/g, '-').toLowerCase() || 'text';
    typography[name] = {
      fontFamily,
      fontSize: `${fontSize}px`,
      fontWeight,
      lineHeight: lineHeightPx ? `${Math.round(lineHeightPx)}px` : undefined,
      letterSpacing: letterSpacing ? `${letterSpacing}px` : undefined,
    };
  }
  if (node.children) {
    for (const child of node.children) {
      extractTypography(child, typography);
    }
  }
  return typography;
}

function extractSpacing(node, spacing = new Set()) {
  const props = ['paddingLeft', 'paddingRight', 'paddingTop', 'paddingBottom',
                 'itemSpacing', 'counterAxisSpacing'];
  for (const prop of props) {
    if (node[prop] != null && node[prop] > 0) {
      spacing.add(node[prop]);
    }
  }
  if (node.children) {
    for (const child of node.children) {
      extractSpacing(child, spacing);
    }
  }
  return spacing;
}

function extractComponents(node, components = []) {
  if (node.type === 'COMPONENT' || node.type === 'COMPONENT_SET') {
    components.push({
      id: node.id,
      name: node.name,
      type: node.type,
      description: node.description || '',
    });
  }
  if (node.children) {
    for (const child of node.children) {
      extractComponents(child, components);
    }
  }
  return components;
}

export function extractTokens(figmaFile) {
  const root = figmaFile.document;

  const colors = extractColors(root);
  const typography = extractTypography(root);
  const spacingSet = extractSpacing(root);
  const components = extractComponents(root);

  // 간격 값을 정렬된 객체로 변환
  const spacing = {};
  const sortedSpacing = [...spacingSet].sort((a, b) => a - b);
  sortedSpacing.forEach((value, i) => {
    spacing[`space-${i + 1}`] = `${value}px`;
  });

  return { colors, typography, spacing, components };
}
