# LLM을 처음부터 직접 만들어 보기

[상위 이슈 #8](https://github.com/bookseal/lecture-reader/issues/8) · [검수 화면](https://reader.physical-spark.com/courses/llm/#review) · [집필과 검수 기준](EDITORIAL.md)

완성 전에는 직접 주소로만 검수합니다. Reader 홈과 검색 목록에는 추가하지 않습니다. 기존 에피소드 HTML은 원본으로 유지합니다.

## 집필 순서

1. curriculum.js의 고정 ID, 제목, 학습 목표, 선수 수업과 source를 확인합니다. 영상의 seconds는 그 영상 안에서 잰 초입니다.
2. readings/01.js부터 10.js까지 모듈별로 작성합니다. 각 파일의 기본 내보내기는 수업 ID를 키로 하는 객체입니다. 값은 소제목 title과 문단 배열 paragraphs가 있는 구역의 배열입니다. HTML 없이 텍스트로 씁니다. 초보자와 기술 검수자가 확인한 모듈만 content.js에 등록합니다. PR에 지적과 조치, 재검토 결과를 남깁니다.
3. 74개 본문을 모두 검수한 뒤에 퀴즈를 등록합니다. 222문항과 보기별 해설 888개를 검수한 뒤에 실험과 모델을 제작합니다. 전체 경로를 별도 검증한 뒤 정식 공개합니다.

## 진도와 기록

진도 키는 course-llm-v1입니다. 비로그인 상태에서는 브라우저에 저장합니다. 로그인한 사용자는 Reader 계정의 진도를 사용합니다. 두 저장소를 자동 합산하지 않습니다. 각 수업의 정답 세 개와 실험 성공 기록은 한 번 얻으면 유지합니다. 읽은 위치는 완료 판정에 쓰지 않습니다. 계정의 서버 기록에 모델 학습 자료나 가중치를 보내지 않습니다.

## 배포할 파일 갱신

본문과 퀴즈, 실행 파일, CSS를 바꾼 뒤 저장소 루트에서 `python3 scripts/version_course.py`를 실행합니다. 바뀐 파일마다 새 주소를 만들어 index.html에 기록합니다. 코스를 다시 열면 이전에 캐시한 파일과 새 파일을 구분할 수 있습니다. 수업 링크와 진도 키는 유지됩니다.

퀴즈 원고의 각 문항은 질문, 근거가 되는 소제목의 번호(0부터 시작), 보기와 해설 쌍 네 개로 구성합니다. 원고의 첫 보기가 정답입니다. 화면에 표시할 때 전체 코스의 정답 위치를 고르게 섞고 재방문해도 같은 순서로 보여 줍니다. 배포 후 보기 순서나 수업 ID를 바꾸면 기존 답안 기록에도 영향을 주므로 이전 기록을 변환할 방법부터 마련합니다.

## 검증

저장소 루트에서 아래 명령을 실행합니다. 로컬 서버를 실행한 상태로 다른 터미널에서 브라우저 검사 명령을 실행합니다.

```sh
npm ci --ignore-scripts
node --test tests/course-*.test.mjs
npm install --no-save --package-lock=false --ignore-scripts playwright@1.56.1
npx playwright install chromium
python3 -m http.server 18541 --bind 127.0.0.1
node scripts/check_course.cjs
node scripts/check_course_quiz.cjs
node scripts/check_course_model.cjs
node scripts/check_course_labs.cjs
node scripts/check_course_motion.cjs
node scripts/check_course_frames.cjs
node scripts/check_course_completion.cjs
node scripts/check_course_sync.cjs
```

설치된 Chrome을 쓰려면 환경 변수 CHANNEL에 chrome을 지정합니다. BASE로 배포 출처를 바꿀 수 있습니다. CAPTURE에 존재하는 폴더 경로를 지정하면 검수 화면을 저장합니다. 로컬 정적 서버에서는 실제 계정 API를 사용할 수 없습니다.

### 실험과 수료

[실험실](https://reader.physical-spark.com/courses/llm/#labs)에서 74개 장치를 바로 열 수 있습니다. labs 아래에 모듈별 설계 문서와 동작 코드를 둡니다. bench.js에서 부품을 그리고 play.js에서 조작과 성공 판정을 연결합니다. 새 장치를 검수할 때는 동작 전후 부품의 위치와 숫자, 가려지는 글자를 직접 살펴보세요. 프레임 검사는 잘림과 수치 오류를 확인합니다. 글자의 가독성은 따로 확인해야 합니다.

수료 검사는 첫 수업부터 다음 수업 링크로 74강을 진행합니다. 수업마다 퀴즈와 실험 순서를 번갈아 바꾸고 오답을 다시 선택합니다. 중간에 새로고침하고 끝에서 목차의 수료와 실험실의 성공 기록을 확인합니다. 동기화 검사는 로컬 전용 가상 계정과 두 브라우저 컨텍스트를 사용합니다. 배포 후에는 실제 계정으로 다른 기기에서도 이어서 볼 수 있는지 별도 확인합니다.

### 나의 언어 모델

처음에는 빈도표와 한 층짜리 신경망을 비교합니다. GPT는 별도 작업 스레드에서 학습합니다. 토큰 32개까지 입력하고 32차원, 헤드 4개, 블록 2개를 사용합니다. 훈련용 글과 가중치, 이어서 학습할 때 필요한 상태는 모델 파일에 함께 저장됩니다. 이 파일을 공개 저장소나 이슈에 올리지 마세요.

선택 실습은 model/tiny-gpt.ipynb입니다. Python에 torch와 numpy가 설치돼 있으면 아래 명령으로 실제 계산을 대조할 수 있습니다.

```sh
READER_TORCH_PYTHON=python node --test tests/course-model-parity.test.mjs
```

Web Worker는 페이지의 import map을 사용하지 않습니다. Worker 파일이나 하위 모듈을 바꿀 때는 workshop.js의 worker.js와 worker.js의 session.js, session.js의 gpt.js 버전도 함께 갱신합니다.
