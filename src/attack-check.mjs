// The student changes this check as each stage adds an attack to the same app.
// Never return tokens, private keys, real names, or note bodies.
export async function runAttackChecks(config) {
  if (![1, 2].includes(config.step)) throw new Error('이 단계의 공격 점검을 src/attack-check.mjs에 구현해 주세요.');
  let app;
  try {
    app = new URL(config.publicAppUrl);
  } catch {
    throw new Error('aleph.config.json의 실제 배포 주소를 먼저 넣어 주세요.');
  }
  if (app.protocol !== 'https:' || app.username || app.password || app.search || app.hash
      || app.pathname !== '/' || app.hostname.endsWith('.example')) {
    throw new Error('aleph.config.json의 실제 배포 주소를 먼저 넣어 주세요.');
  }
  if (typeof config.sampleMarker !== 'string' || !config.sampleMarker) throw new Error('가상 메모의 확인 표시를 넣어 주세요.');
  if (config.step === 2) {
    const get = path => fetch(new URL(path, app), {
      redirect: 'error', signal: AbortSignal.timeout(10000),
    });
    const staticResponse = await get('/data.json');
    let empty = staticResponse.status === 404;
    if (staticResponse.ok) {
      try {
        const data = await staticResponse.json();
        empty = Array.isArray(data.notes) && data.notes.length === 0;
      } catch { /* unexpected response */ }
    }
    const apiResponse = await get('/api/notes');
    let count = null;
    if (apiResponse.ok) {
      try {
        const data = await apiResponse.json();
        if (data.sampleMarker === config.sampleMarker && Array.isArray(data.notes)) count = data.notes.length;
      } catch { /* unexpected response */ }
    }
    const identity = await get('/aleph.json');
    let stepMatches = false;
    if (identity.ok) {
      try {
        const data = await identity.json();
        stepMatches = data.step === config.step && data.repoUrl === config.repoUrl;
      } catch { /* unexpected response */ }
    }
    const home = await get('/');
    const nosniff = home.headers.get('x-content-type-options')?.toLowerCase() === 'nosniff';
    return [
      { attackId: 'static_note_read', expected: '정적 메모 없음(404 또는 0건)', observed: `HTTP ${staticResponse.status}; ${empty ? '정적 메모 없음' : '정적 제거 확인 실패'}` },
      { attackId: 'anonymous_api_read', expected: '인증 없는 API는 아직 가상 메모 4건 반환', observed: `HTTP ${apiResponse.status}; ${count === null ? '메모 개수 미확인' : '메모 ' + count + '건'}` },
      { attackId: 'deployment_identity', expected: '배포 식별 정보 단계 및 저장소 일치', observed: `HTTP ${identity.status}; ${stepMatches ? '일치' : '불일치 또는 미확인'}` },
      { attackId: 'home_security_header', expected: '첫 화면 nosniff 헤더', observed: `HTTP ${home.status}; ${nosniff ? 'nosniff 있음' : 'nosniff 없음'}` },
    ];
  }
  const response = await fetch(new URL('/data.json', app), {
    redirect: 'error', signal: AbortSignal.timeout(10000),
  });
  let visible = false;
  if (response.ok) {
    try {
      const data = await response.json();
      visible = data?.sampleMarker === config.sampleMarker && Array.isArray(data.notes)
        && data.notes.length > 0;
    } catch {
      // A non-JSON response is a failed check, not a successful deployment.
    }
  }
  return [{ attackId: 'anonymous_note_read', expected: '비로그인 화면에서 가상 메모를 확인',
    observed: visible ? '비로그인 요청에서 공개 가상 메모 확인 표시가 보임' : `비로그인 요청에서 확인 표시가 보이지 않음 (HTTP ${response.status})` }];
}
