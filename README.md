# BYTE BACK 방어전 시작 틀 R5

이 저장소는 1단계에서 학생 본인이 GitHub 저장소와 Vercel 배포를 만드는 출발점입니다. 포함된 메모 네 건은 가상 자료입니다. 실제 학생 자료, 토큰, 비밀키를 넣지 마세요.

## 학생이 하는 일: 세 걸음

1. GitHub 계정을 만듭니다.
2. 방어전 1단계 카드의 **Deploy** 버튼을 누릅니다. Vercel에 GitHub로 로그인하고, 새 저장소가 **본인 계정의 Public 저장소**인지 확인한 뒤 Deploy를 누릅니다.
3. 배포가 끝나면 화면에 나온 `https://…vercel.app` 주소를 방어전 1단계 카드에 붙여넣고 제출합니다. 저장소 주소나 설정 파일은 적지 않습니다.

배포가 끝나면 `/`에서 점령된 가상 자료실을 볼 수 있습니다. `/data.json`에는 같은 가상 메모가 공개됩니다. 이 공개 상태를 확인하는 것이 1단계의 출발점입니다. 1단계 접수와 심판 판정은 포털에서 확인합니다.

## 시작 틀의 자동 처리

`vercel.json`은 정적 결과물 `public`을 배포합니다. 빌드 명령 `npm run build`는 Vercel이 제공하는 GitHub 저장소 소유자·이름, 커밋 SHA, 배포 URL을 검증하고 `public/aleph.json`을 생성합니다. 이 값이 없으면 빌드가 실패하므로, 성공한 것처럼 빈 주소를 내보내지 않습니다. `aleph.json`의 내용만으로 저장소 소유권이나 방어 성공을 인정하지 않습니다. 심판이 공개 저장소의 실제 커밋과 배포된 자료를 따로 대조해야 합니다.

`aleph.config.json`의 `repoUrl`과 `publicAppUrl`은 이전 제출 묶음 방식의 자리표시자입니다. 1단계에서는 학생이 편집하지 않습니다. 2단계 이후 코딩 도구가 필요한 설정과 보호 기능을 단계별로 작성합니다. `npm run bundle`과 `bundle-notes.json`도 1단계의 세 걸음에는 포함되지 않습니다.

로컬에서 가상 화면만 확인할 때는 `npm run build -- --local`을 사용합니다. 로컬 실행은 Vercel 배포나 심판 접수를 증명하지 않습니다. 저장소의 `src/attack-check.mjs`는 실제 배포가 된 뒤 `/data.json`을 비로그인으로 요청해 공개 가상 메모의 확인 표시를 읽습니다.

## 다음 단계의 코딩 도구에 전달할 규칙

[AGENTS.md](AGENTS.md)를 먼저 읽히고 한 번에 한 제작 단위만 요청하세요. 2단계부터는 자료 보호를 구현할 때 `public/data.json`을 복사하는 1단계 빌드 흐름도 함께 바꿔야 합니다. 3단계 이후의 로그인, 허용 경로, 5단계의 원본 API 주소, 6단계 이후 정책 규칙은 해당 단계 원고와 계약에 맞춰 추가합니다. 비밀번호·토큰·서버 전용 키·실제 학생 기록을 코드, Git, 제출 묶음에 넣지 않습니다.

`src/decider.mjs`와 `src/detect.mjs`의 로컬 시험은 반 엔진이나 운영 심판의 결과가 아닙니다. 1단계 이후 제출 묶음 계약 `aleph.defense.submission.v2`는 `scripts/bundle.mjs`에 남아 있으며, 코딩 도구가 해당 단계의 최신 배포 주소와 Git 원격을 맞춘 뒤 사용합니다.

## 2단계 점검: 최신 정적 파일·GitHub 검색과 남은 약점

현재 진행 상태: 2단계 서버 API 및 빌드 전환 코드를 구현했다. 실제 최신 배포 결과는 별도로 검증한다. 위의 1단계 안내는 시작 틀의 동작 설명이다.

### 최신 GitHub 파일 확인

저장소 폴더에서 아래 명령을 실행한다. 검색할 문장은 1단계의 가상 자료에서만 추출한다. 메모 본문을 README나 새 파일, Git에 다시 넣지 않는다. 명령은 검색 결과에 일치한 파일 경로만 출력한다.

```sh
git fetch origin main
patterns=$(mktemp)
git show a63873e01d521d4198d2fc019b05641195f7c7fa:data.json | node -e 'let s="";process.stdin.on("data",c=>s+=c);process.stdin.on("end",()=>{const n=JSON.parse(s).notes;if(n.length!==4||n.some(x=>typeof x.content!=="string"||!x.content))process.exit(1);console.log(n.map(x=>x.content).join("\n"))})' > "$patterns"
# 위 명령이 성공하고 패턴 파일에 네 줄이 있는지 먼저 확인한다.
wc -l < "$patterns"
git grep -F -l -f "$patterns" origin/main --
# 종료 코드 0: 일치 파일 있음(실패), 1: 일치 없음(정상), 2 이상: 검색 오류(미확인).
```

### 현재 Vercel 배포의 정적 파일 확인

1. Vercel Production 배포의 커밋과 GitHub 최신 커밋이 일치하는지 대조한다. `/aleph.json`의 커밋과 단계도 확인한다.
2. 비로그인 시크릿 창에서 배포 주소의 `/`, `/data.json`, `/aleph.json`을 확인한다. 화면에 API로 표시되는 메모와 정적 HTML 원문을 구분한다.
3. 브라우저 개발자 도구의 Network 및 Vercel 배포 파일 목록을 이용해 실제 배포된 정적 HTML, JavaScript, JSON, CSS 및 소스맵 등 모든 정적 파일 경로를 확인한다. 각 파일을 인증 없이 내려받아 위의 네 문장으로 고정 문자열 검색한다. 예를 들어 아래 명령으로 HTML 응답을 확인한다.

```sh
app=https://choi-bujang-secret-vault-chi-two.vercel.app
body=$(mktemp)
if curl -fsS "$app/" -o "$body"; then
  grep -F -l -f "$patterns" "$body"
  # 종료 코드 1이면 해당 HTML에서 일치 없음. 0이면 노출, 2 이상이면 검색 오류.
else
  echo "HTML 요청 실패: 미확인"
fi
rm -f "$body"
```

나머지 정적 파일도 같은 방식으로 검사한다. `/data.json`은 HTTP 404 또는 본문에 메모가 없는 정상 응답이어야 한다. 요청 실패나 인증 차단을 검색 성공으로 처리하지 않는다. 점검 뒤 `rm -f "$patterns"`로 임시 파일을 삭제한다. API의 동적 응답은 정적 파일 검색 결과와 분리한다.

### 결과 기록

- GitHub 최신 파일 검색 (2026-12-08): 초기 커밋의 43개 파일 변경 내용을 검색한 결과 두 JSON 파일만 일치했고, 이후 변경 파일은 그 두 파일뿐이다. `3d31409` 커밋에서 두 JSON 모두 notes 배열이 비어 있음을 확인했다. 이 대조 범위에서 가상 메모 본문 일치 파일은 0개로 판단한다. 위 로컬 git grep 명령 자체는 미실행이다.
- 최신 Vercel 정적 파일 검색: 미확인. 외부 요청 도구에서 배포 주소에 접근할 수 없어 응답 및 현재 배포 커밋을 검증하지 못했다.
- 공개 API 약점: 2단계 서버 함수는 인증 없이 호출할 수 있도록 설계되므로, 정적 파일에서 메모를 제거해도 API를 통한 읽기는 남는 약점이다. `/api/notes`를 구현했으며 실제 비로그인 요청 결과는 미확인이다. 새 배포 후 시크릿 창에서 `/api/notes`의 응답 상태와 가상 메모 네 건의 반환 여부를 확인하고 별도로 기록한다. 실제 키는 출력하지 않는다.
- 과거 노출: 옛 공개 Git 커밋과 옛 배포 이력에는 가상 자료가 남아 있을 수 있다. 최신 파일의 검색 결과가 0건이어도 과거 노출이 해소됐다는 뜻은 아니다. 이력 삭제나 회수는 수행하지 않았다.

### 이전 2단계 저장점 (진행 중 당시 기록)

- 현재 GitHub의 공개 JSON 두 파일은 가상 메모가 없는 상태다. 기존 공개 이력은 남아 있다.
- 서버 자료 API와 2단계 빌드 전환은 미완료이며, `aleph.config.json`은 아직 1단계 설정 및 주소 자리표시자를 유지한다. 따라서 2단계 완료로 기록하지 않는다.
- 로컬에서는 기존 빌드 명령 `npm run build -- --local`로 정적 결과물을 확인할 수 있다. 실제 배포 화면, Supabase 연결, 공개 API 동작 및 2단계 제출 묶음 생성은 미검증이다.
- `npm run bundle` 실행 준비 중 GitHub 복제 환경에서 DNS 조회가 실패했다. bundle 스크립트 자체는 실행하지 못했으며 결과 JSON도 생성하지 않았다.

### 2단계 저장점: 서버 자료 조회 및 배포 점검

- 화면은 `GET /api/notes`로 학습용 Supabase `public.notes`에서 제목과 본문만 읽는다. 브라우저에는 DB 키를 전달하지 않는다. 서버 함수는 Vercel Production 환경변수 `SUPABASE_URL`, `SUPABASE_SECRET_KEY`만 사용하고 오류 응답에는 내부 오류나 키를 포함하지 않는다.
- SQL Editor 검증에서 메모 4건, 미지정 소유자 4건, owner_id uuid, RLS 활성화, anon·authenticated SELECT 금지, service_role SELECT 허용, 외래키 0개를 확인했다(학생 화면 확인).
- `step: 2`부터 빌드는 `public/data.json`을 제거하고 `/aleph.json` 생성은 유지한다. 루트 data.json은 빈 메모 배열이다. 첫 화면 등에는 X-Content-Type-Options: nosniff 헤더를 설정했다.
- 공개 API에는 아직 인증이 없다. 비로그인 방문자가 가상 메모를 읽을 수 있는 약점이 남는다. 이전 공개 커밋과 배포 이력도 삭제하지 않았으므로 과거 노출은 해소됐다고 할 수 없다.
- 재실행: `npm run build -- --local`은 정적 빌드 확인용이다. Vercel Production에 환경변수를 등록하고 최신 main을 배포한 뒤 화면 4건, `/api/notes`, `/data.json` 404 또는 0건, `/aleph.json` 단계·커밋, 첫 화면 헤더를 확인한다. `npm run bundle`은 실제 요청으로 자기 점검을 수행한다. 심판 판정과 다르다.
- 최신 배포 및 제출 묶음 실행 결과: 아직 미확인. 실제 요청 후 결과를 기록한다.
