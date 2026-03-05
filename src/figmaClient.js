const FIGMA_API_BASE = 'https://api.figma.com/v1';

export class FigmaClient {
  constructor(token) {
    if (!token) throw new Error('FIGMA_TOKEN is required');
    this.token = token;
    this.headers = {
      'X-Figma-Token': token,
      'Content-Type': 'application/json',
    };
  }

  async request(path) {
    const { default: fetch } = await import('node-fetch');
    const url = `${FIGMA_API_BASE}${path}`;
    const res = await fetch(url, { headers: this.headers });

    if (!res.ok) {
      const body = await res.text();
      throw new Error(`Figma API error ${res.status}: ${body}`);
    }
    return res.json();
  }

  // 파일 전체 정보 가져오기
  getFile(fileKey) {
    return this.request(`/files/${fileKey}`);
  }

  // 특정 노드 정보 가져오기
  getFileNodes(fileKey, nodeIds) {
    const ids = Array.isArray(nodeIds) ? nodeIds.join(',') : nodeIds;
    return this.request(`/files/${fileKey}/nodes?ids=${ids}`);
  }

  // 이미지 URL 가져오기
  getImages(fileKey, nodeIds, options = {}) {
    const ids = Array.isArray(nodeIds) ? nodeIds.join(',') : nodeIds;
    const format = options.format || 'png';
    const scale = options.scale || 1;
    return this.request(`/images/${fileKey}?ids=${ids}&format=${format}&scale=${scale}`);
  }

  // 댓글 가져오기
  getComments(fileKey) {
    return this.request(`/files/${fileKey}/comments`);
  }

  // 팀 프로젝트 목록 가져오기
  getTeamProjects(teamId) {
    return this.request(`/teams/${teamId}/projects`);
  }

  // 프로젝트 파일 목록 가져오기
  getProjectFiles(projectId) {
    return this.request(`/projects/${projectId}/files`);
  }

  // 컴포넌트 목록 가져오기
  getFileComponents(fileKey) {
    return this.request(`/files/${fileKey}/components`);
  }

  // 스타일 목록 가져오기
  getFileStyles(fileKey) {
    return this.request(`/files/${fileKey}/styles`);
  }
}
