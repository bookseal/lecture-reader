// 고정 수업 ID와 원본 강의 구간의 대응표입니다. seconds는 각 영상의 시작점을 기준으로 합니다.
export const parts = [
  {
    id: 1,
    title: "컴퓨터에 글자를 가르치다",
    modules: [
      {
        id: "01",
        title: "컴퓨터는 어떻게 다음 말을 예상할까",
        goal: "휴대폰이 다음 말을 추천하는 과정을 따라가며 작은 언어 모델을 만드는 순서를 익힙니다.",
        lessons: [
          {
            id: "01-01",
            title: "‘오늘 비가’ 뒤에 뜬 추천어",
            goal: "휴대폰에 쓴 말과 추천으로 뜬 말을 구분하고, 언어 모델이 무엇을 예상하는지 설명합니다.",
            prerequisites: [],
            source: { episode: 14, chapter: 1, video: "R80Gfde4cpg", seconds: 0, title: "0 · 책 소개 · 모델 하나를 끝까지 조립해 본다면" }
          },
          {
            id: "01-02",
            title: "소설을 읽은 모델에 첫마디 건네기",
            goal: "소설 속 인물의 이름 뒤에 이어질 말을 예상하고, 모델이 읽은 글에서 그 근거를 찾습니다.",
            prerequisites: ["01-01"],
            source: { episode: 12, chapter: 1, video: "osv2csoHVAo", seconds: 0, title: "책 한 권으로 모델을 만들면 무엇을 볼 수 있을까" }
          },
          {
            id: "01-03",
            title: "‘우산을’ 뒤에 올 수 있는 여러 말",
            goal: "빈칸에 어울리는 말 두 개를 고르고, 그중 어떤 말이 원문에 적혀 있었는지 확인합니다.",
            prerequisites: ["01-02"],
            source: { episode: 12, chapter: 2, video: "osv2csoHVAo", seconds: 239, title: "문장을 잇는 모델은 언제 질문에 대답하게 될까" }
          },
          {
            id: "01-04",
            title: "방금 고른 말이 다음 추천을 바꿉니다",
            goal: "‘은행’ 뒤에 ‘에서’와 ‘은’을 각각 붙여 봅니다. 방금 붙인 말에 따라 다음에 어떤 말이 어울리는지 비교합니다.",
            prerequisites: ["01-03"],
            source: { episode: 2, chapter: 2, video: "jG_dNbLFa6c", seconds: 252, title: "자연스러운 다음 말은 어떻게 행동으로 이어질까?" }
          },
          {
            id: "01-05",
            title: "모델을 내려받으면 읽은 책도 따라올까",
            goal: "모델이 읽은 글과 그 글을 읽으며 조정한 숫자들을 구분합니다. 모델의 가중치 파일에 어느 쪽이 담기는지 확인합니다.",
            prerequisites: ["01-02"],
            source: { episode: 14, chapter: 7, video: "HxDzGPUzcaU", seconds: 0, title: "1.3 · 가중치를 얻는 것부터 사전 훈련까지" }
          },
          {
            id: "01-06",
            title: "글을 모으는 일부터 질문에 답하기까지",
            goal: "글을 준비하고 모델을 조립한 뒤, 글을 이어 쓰는 연습과 질문에 답하는 연습을 차례로 놓아 봅니다.",
            prerequisites: ["01-03", "01-05"],
            source: { episode: 14, chapter: 12, video: "ruGjCo6MUjY", seconds: 0, title: "1.7 · 데이터 준비부터 미세 튜닝까지 지도를 접어 보기" }
          }
        ]
      },
      {
        id: "02",
        title: "글자가 숫자로 바뀌는 과정",
        goal: "짧은 글을 조각으로 나눠 사전을 만들고, 번호만 보고 원래 글을 되살려 봅니다.",
        lessons: [
          {
            id: "02-01",
            title: "책을 한 줄로 펼치면 사라지는 것",
            goal: "두 문단을 붙이기 전과 후를 비교해 문장과 문단의 경계를 어디에 남길지 정합니다.",
            prerequisites: ["01-01"],
            source: { episode: 12, chapter: 3, video: "osv2csoHVAo", seconds: 666, title: "책을 한 줄로 만든 뒤에도 남아야 할 것" }
          },
          {
            id: "02-02",
            title: "쉼표와 느낌표에도 자리를 내주기",
            goal: "짧은 인사말을 낱말과 문장 부호로 나눠 봅니다. 이 예에서 모델이 읽는 한 조각인 토큰이 몇 개인지 셉니다.",
            prerequisites: ["02-01"],
            source: { episode: 14, chapter: 14, video: "jC4-UVLsWBE", seconds: 0, title: "2.2 · 공백만 지우면 토큰화가 끝날까" }
          },
          {
            id: "02-03",
            title: "같은 조각에는 같은 번호를",
            goal: "반복되는 토큰에 같은 번호를 붙여 사전을 만든 뒤, 번호를 다시 글로 바꿉니다.",
            prerequisites: ["02-02"],
            source: { episode: 14, chapter: 15, video: "0m63Tv8RzlY", seconds: 0, title: "2.3 · 하나의 번호표를 입력과 출력에서 함께 쓰기" }
          },
          {
            id: "02-04",
            title: "두 편의 글 사이에 놓는 표지",
            goal: "사전에 없는 조각과 글이 끝나는 지점에 각각 어떤 특별한 토큰을 넣을지 고릅니다.",
            prerequisites: ["02-03"],
            source: { episode: 14, chapter: 16, video: "j4AnyuJ0fH4", seconds: 0, title: "2.4 · 문서의 끝과 빈칸에도 역할이 있다" }
          },
          {
            id: "02-05",
            title: "자주 붙어 다니는 두 조각 합치기",
            goal: "나란히 나온 조각의 쌍을 세어 가장 잦은 쌍을 합치고, 처음 보는 낱말도 남은 작은 조각으로 읽어 봅니다.",
            prerequisites: ["02-03"],
            source: { episode: 14, chapter: 17, video: "0ptaKXD9cs4", seconds: 0, title: "2.5 · 처음 보는 단어를 읽는 작은 조각들" }
          },
          {
            id: "02-06",
            title: "다섯 단어와 마침표에 붙은 여섯 번호",
            goal: "영어 문장을 실제 토큰 목록과 나란히 놓고, 단어 수와 토큰 수가 달라진 지점을 찾습니다.",
            prerequisites: ["02-05"],
            source: { episode: 12, chapter: 4, video: "osv2csoHVAo", seconds: 884, title: "다섯 단어를 넣었는데 왜 숫자는 여섯 개일까" }
          },
          {
            id: "02-07",
            title: "책의 분량을 토큰으로 세는 까닭",
            goal: "같은 사전으로 두 글을 잘라 토큰 수를 세고, 어느 쪽이 모델에 더 긴 입력인지 판단합니다.",
            prerequisites: ["02-06"],
            source: { episode: 14, chapter: 10, video: "IQcwyYMZiCw", seconds: 0, title: "1.5 · 대규모 자료에서 토큰을 세는 이유" }
          }
        ]
      },
      {
        id: "03",
        title: "학습 데이터와 정답 만들기",
        goal: "한 문장에서 앞말과 다음 말을 짝지어 모델이 연습할 문제와 정답을 만듭니다.",
        lessons: [
          {
            id: "03-01",
            title: "소설의 다음 한 칸 가리기",
            goal: "원문에서 모델에 보여 줄 구간을 정하고, 그 바로 뒤의 토큰을 정답으로 고릅니다.",
            prerequisites: ["01-03", "02-03"],
            source: { episode: 12, chapter: 5, video: "osv2csoHVAo", seconds: 1222, title: "입력과 정답 사이에 있는 한 칸" }
          },
          {
            id: "03-02",
            title: "한 줄을 옆으로 밀어 정답 여러 개 만들기",
            goal: "같은 글을 두 줄로 적고 아래 줄의 첫 토큰을 뺍니다. 남은 토큰을 왼쪽으로 한 칸씩 옮겨 입력과 정답을 짝짓습니다.",
            prerequisites: ["03-01"],
            source: { episode: 14, chapter: 18, video: "YykdiZbQC4g", seconds: 0, title: "2.6 · 원문 하나로 입력 줄과 정답 줄을 만들기" }
          },
          {
            id: "03-03",
            title: "읽는 구간을 네 칸씩 옮겨 보기",
            goal: "한 번에 읽는 길이를 그대로 두고 시작점을 옮겨, 앞 문제와 다음 문제에서 겹치는 구간을 찾습니다.",
            prerequisites: ["03-02"],
            source: { episode: 12, chapter: 6, video: "osv2csoHVAo", seconds: 1515, title: "서로 다른 소설 구간에서 같은 규칙 찾아보기" }
          }
        ]
      },
      {
        id: "04",
        title: "임베딩과 위치 정보",
        goal: "토큰의 번호와 자리로 두 줄의 숫자를 찾아 더하고, 모델이 첫 계산에 쓸 값을 만듭니다.",
        lessons: [
          {
            id: "04-01",
            title: "사과가 2번이고 배가 8번이라면",
            goal: "두 과일의 번호를 바꿔 보고, 번호 차이만으로 두 낱말의 뜻이 얼마나 비슷한지 알 수 없는 이유를 말합니다.",
            prerequisites: ["02-03"],
            source: { episode: 14, chapter: 13, video: "91NxIfuo4is", seconds: 0, title: "2.1 · 단어 하나를 여러 숫자로 풀어 쓰는 까닭" }
          },
          {
            id: "04-02",
            title: "번호를 따라 숫자 한 줄 꺼내기",
            goal: "토큰 번호에 해당하는 행을 임베딩 표에서 찾아 읽고, 순서대로 늘어놓은 숫자 묶음인 벡터를 만듭니다.",
            prerequisites: ["04-01"],
            source: { episode: 14, chapter: 19, video: "vod8Ldyw7-Y", seconds: 0, title: "2.7 · 임베딩 층은 첫 계산에서 무엇을 할까" }
          },
          {
            id: "04-03",
            title: "‘정말 정말’에서 두 번째 ‘정말’ 찾기",
            goal: "같은 토큰이 두 번 나올 때 임베딩 표에서 꺼낸 두 줄을 비교하고, 순서를 알려 줄 단서를 찾습니다.",
            prerequisites: ["04-02"],
            source: { episode: 14, chapter: 20, video: "xKEeFY3u_zg", seconds: 0, title: "2.8 · 순서는 어느 수에 들어 있을까" }
          },
          {
            id: "04-04",
            title: "토큰의 값에 자리의 값 더하기",
            goal: "토큰 벡터와 위치 벡터를 같은 칸끼리 더해, 같은 말도 자리에 따라 결과가 어떻게 달라지는지 확인합니다.",
            prerequisites: ["04-03"],
            source: { episode: 14, chapter: 21, video: "xKEeFY3u_zg", seconds: 468, title: "2.8 · 토큰 표와 위치 표를 겹쳐 보기" }
          }
        ]
      }
    ]
  },
  {
    id: 2,
    title: "인공지능의 머릿속을 조립하다",
    modules: [
      {
        id: "05",
        title: "어텐션과 문맥 이해",
        goal: "앞말마다 참고할 몫을 구한 뒤, 그 몫에 맞춰 정보를 섞는 어텐션 계산을 해 봅니다.",
        lessons: [
          {
            id: "05-01",
            title: "돈을 맡긴 은행과 팬에 볶은 은행",
            goal: "두 문장에서 ‘은행’의 뜻을 가르는 앞말을 찾아, 같은 토큰을 읽을 때도 문맥이 필요한 이유를 설명합니다.",
            prerequisites: ["04-04"],
            source: { episode: 2, chapter: 1, video: "jG_dNbLFa6c", seconds: 0, title: "은행에 돈을 맡겼을까, 은행을 볶았을까?" }
          },
          {
            id: "05-02",
            title: "번역한 낱말에 원문을 연결해 보기",
            goal: "원문과 번역문에서 뜻이 맞는 말끼리 선을 잇고, 순서대로만 짝지으면 어긋나는 곳을 찾습니다.",
            prerequisites: ["05-01"],
            source: { episode: 14, chapter: 22, video: "mEkIB7aFftw", seconds: 0, title: "3.1 번역할 단어끼리 자리를 바꾸면" }
          },
          {
            id: "05-03",
            title: "문장 끝에 남은 메모 한 장",
            goal: "긴 문장을 메모 한 장에 줄여 적고, 메모만 보고 번역할 때 빠뜨리기 쉬운 단서를 짚습니다.",
            prerequisites: ["05-02"],
            source: { episode: 14, chapter: 23, video: "mEkIB7aFftw", seconds: 260, title: "3.1 마지막 메모 한 장으로 긴 문장을 되살리기" }
          },
          {
            id: "05-04",
            title: "번역하는 도중에 원문을 다시 본다면",
            goal: "번역할 말이 바뀔 때 원문의 어느 자리부터 다시 살필지 정하고, 자리마다 참고할 몫을 나눕니다.",
            prerequisites: ["05-03"],
            source: { episode: 14, chapter: 24, video: "wKfEGu7X2g4", seconds: 0, title: "3.2 번역 중에 원문의 어느 위치를 다시 볼까" }
          },
          {
            id: "05-05",
            title: "한 문장 안에서 찾을 때와 다른 문장에서 찾을 때",
            goal: "단서를 찾는 문장이 어디인지 표시해 셀프 어텐션과 크로스 어텐션을 구별합니다.",
            prerequisites: ["05-04"],
            source: { episode: 14, chapter: 25, video: "wKfEGu7X2g4", seconds: 247, title: "3.2 셀프와 크로스는 어디를 바라보는가" }
          },
          {
            id: "05-06",
            title: "두 줄의 숫자로 관련 점수 구하기",
            goal: "두 벡터에서 같은 칸끼리 곱한 뒤 모두 더하는 내적으로, 한 토큰과 다른 토큰들의 관련 점수를 구합니다.",
            prerequisites: ["04-02", "05-05"],
            source: { episode: 14, chapter: 26, video: "96kfzL2tWxE", seconds: 0, title: "3.3 두 번째 토큰이 던지는 질문" }
          },
          {
            id: "05-07",
            title: "점수 세 개를 합이 1인 몫으로 바꾸기",
            goal: "소프트맥스로 바꾼 세 몫을 더해 보고, 각 몫만큼 가져온 값을 합쳐 새 벡터를 만듭니다.",
            prerequisites: ["05-06"],
            source: { episode: 14, chapter: 27, video: "96kfzL2tWxE", seconds: 266, title: "3.3 점수 한 줄로 새 벡터 하나를 만드는 법" }
          },
          {
            id: "05-08",
            title: "같은 말에서 꺼낸 세 가지 단서",
            goal: "기준이 되는 질문을 Q, 대조할 표식을 K, 실제로 가져올 내용을 V로 구분해 계산 순서에 놓습니다.",
            prerequisites: ["05-07"],
            source: { episode: 14, chapter: 28, video: "SNZ94VseLN8", seconds: 0, title: "3.4 같은 입력에서 서로 다른 세 역할을 배우기" }
          },
          {
            id: "05-09",
            title: "관련 점수에서 실제로 섞을 양까지",
            goal: "Q와 K로 구한 점수의 크기를 조절한 뒤, 소프트맥스로 정한 몫만큼 각 V가 결과에 기여하는 양을 계산합니다.",
            prerequisites: ["05-08"],
            source: { episode: 2, chapter: 3, video: "jG_dNbLFa6c", seconds: 545, title: "Q와 K의 점수가 어떻게 V의 몫이 될까?" }
          },
          {
            id: "05-10",
            title: "다음 말을 미리 읽으면 생기는 문제",
            goal: "앞말과 정답을 짝지은 줄에서 모델이 정답을 미리 볼 수 있는 위치를 찾아 가립니다.",
            prerequisites: ["03-02", "05-09"],
            source: { episode: 12, chapter: 7, video: "osv2csoHVAo", seconds: 1729, title: "어텐션 표의 오른쪽 위를 가리는 이유" }
          },
          {
            id: "05-11",
            title: "첫 줄부터 한 칸씩 넓어지는 시야",
            goal: "각 토큰이 볼 수 있는 칸을 표에 표시하고, 가린 칸에 돌아가는 몫이 0인지 확인합니다.",
            prerequisites: ["05-10"],
            source: { episode: 14, chapter: 29, video: "P4W9bymlYQI", seconds: 0, title: "3.5 표의 오른쪽 위 삼각형을 비우는 까닭" }
          },
          {
            id: "05-12",
            title: "같은 문장에서 서로 다른 단서 찾기",
            goal: "서로 다른 두 어텐션 계산을 맡은 헤드가 어느 자리에 큰 몫을 주었는지 비교하고, 두 결과를 이어 붙입니다.",
            prerequisites: ["05-11"],
            source: { episode: 14, chapter: 30, video: "YN7tAB_Upvw", seconds: 0, title: "3.6 같은 문장을 두 벌의 헤드로 읽어 보기" }
          }
        ]
      },
      {
        id: "06",
        title: "트랜스포머와 GPT 조립",
        goal: "문장을 읽은 값이 여러 층을 거쳐 사전 속 다음 토큰 후보별 점수가 되기까지 계산 순서를 조립합니다.",
        lessons: [
          {
            id: "06-01",
            title: "번역기 안에서 원문과 번역문이 만나는 곳",
            goal: "원문을 읽는 인코더와 번역을 이어 쓰는 디코더를 찾고, 두 부분 사이에 어떤 정보가 오가는지 설명합니다.",
            prerequisites: ["05-05"],
            source: { episode: 14, chapter: 8, video: "JZUm4IAVnK4", seconds: 0, title: "1.4 · 번역기 안의 읽는 쪽과 쓰는 쪽" }
          },
          {
            id: "06-02",
            title: "가운데 빈칸 채우기와 끝말 이어 쓰기",
            goal: "빈칸 양옆을 보는 일과 앞말만 보고 이어 쓰는 일에 각각 어떤 구조가 어울리는지 고릅니다.",
            prerequisites: ["06-01"],
            source: { episode: 14, chapter: 9, video: "JZUm4IAVnK4", seconds: 450, title: "1.4 · 한쪽만 남긴 모델의 쓰임" }
          },
          {
            id: "06-03",
            title: "GPT 한 층의 부품 펼쳐 보기",
            goal: "여러 자리의 정보를 섞는 어텐션과 각 자리의 값을 따로 바꾸는 계산을 한 블록 안에서 찾습니다.",
            prerequisites: ["05-12", "06-02"],
            source: { episode: 14, chapter: 31, video: "8i01ZyAhsd0", seconds: 0, title: "4.1 · 어텐션에 무엇을 더해야 GPT가 될까?" }
          },
          {
            id: "06-04",
            title: "몸무게를 그램으로 적으면 달라지는 것",
            goal: "같은 몸무게를 두 단위로 적어 보고, 숫자의 크기가 서로 다른 값을 함께 계산할 때 생기는 문제를 짚습니다.",
            prerequisites: ["06-03"],
            source: { episode: 14, chapter: 32, video: "e5sJ0nfjUBM", seconds: 0, title: "4.2 · 체중과 시력을 같은 자로 재면 무슨 일이 생길까?" }
          },
          {
            id: "06-05",
            title: "숫자 한 줄의 중심과 퍼짐 맞추기",
            goal: "토큰 하나의 벡터에서 평균을 구하고, 층 정규화에 함께 쓰이는 숫자의 범위를 표시합니다.",
            prerequisites: ["06-04"],
            source: { episode: 14, chapter: 33, video: "e5sJ0nfjUBM", seconds: 323, title: "4.2 · 정규화할 때 옆 토큰도 함께 들여다볼까?" }
          },
          {
            id: "06-06",
            title: "직선 하나를 꺾어 새 모양 만들기",
            goal: "음수를 0으로 바꾸는 활성화 함수를 넣기 전과 후의 그래프를 비교해 어느 구간이 달라졌는지 찾습니다.",
            prerequisites: ["06-05"],
            source: { episode: 14, chapter: 34, video: "3XqaAtDH4Os", seconds: 0, title: "4.3 · 직선 두 겹 사이에 곡선을 넣는 까닭" }
          },
          {
            id: "06-07",
            title: "옆길로 보낸 원래 값을 다시 더하기",
            goal: "처음 입력과 새로 계산한 값을 칸마다 더해 잔차 연결을 지난 결과를 구합니다.",
            prerequisites: ["06-06"],
            source: { episode: 14, chapter: 35, video: "9atF75W2J_M", seconds: 0, title: "4.4 · 옆으로 돌아가는 선은 왜 출구에서 더해질까?" }
          },
          {
            id: "06-08",
            title: "한 블록의 출구를 다음 블록의 입구로",
            goal: "블록 두 개를 이어 놓고, 한쪽에서 건네받는 값과 블록마다 따로 가진 가중치를 구분합니다.",
            prerequisites: ["06-07"],
            source: { episode: 14, chapter: 36, video: "Uo0huQLqm6U", seconds: 0, title: "4.5 · 같은 블록을 열두 번 쌓으면 무엇을 공유할까?" }
          },
          {
            id: "06-09",
            title: "세 번 이어 쓰려면 모델도 세 개가 필요할까",
            goal: "블록을 여러 층 쌓은 그림과 모델을 여러 번 호출한 그림에서 같은 가중치를 다시 쓰는 곳을 찾습니다.",
            prerequisites: ["06-08"],
            source: { episode: 14, chapter: 11, video: "oyUKLkfKKAw", seconds: 0, title: "1.6 · 화면에 세 번 그려진 GPT는 몇 개인가" }
          },
          {
            id: "06-10",
            title: "숫자 한 줄로 사전의 모든 후보 채점하기",
            goal: "후보마다 숫자를 한 줄씩 적은 표를 준비합니다. 각 줄과 마지막 토큰의 벡터로 내적을 계산해 후보별 점수를 구합니다.",
            prerequisites: ["06-08"],
            source: { episode: 14, chapter: 37, video: "xAnHCALPMI8", seconds: 0, title: "4.6 · 768개의 성분으로 어휘 50,257개를 어떻게 채점할까?" }
          },
          {
            id: "06-11",
            title: "확률표에서 뽑힌 번호를 글로 돌려놓기",
            goal: "후보별 점수를 확률로 바꾸고, 선택된 칸의 번호를 사전에서 찾아 해당 토큰을 읽습니다.",
            prerequisites: ["06-10"],
            source: { episode: 14, chapter: 38, video: "zAsaYeiDn8k", seconds: 0, title: "4.7 · 0.02라는 확률을 받았는데 토큰 번호는 어디 있을까?" }
          },
          {
            id: "06-12",
            title: "앞말을 보는 표와 다음 말을 고르는 표",
            goal: "두 표의 한 칸이 입력의 한 자리인지 사전 속 후보 하나인지 구분하고, 다음 토큰이 나오는 과정을 설명합니다.",
            prerequisites: ["06-09", "06-11"],
            source: { episode: 2, chapter: 4, video: "jG_dNbLFa6c", seconds: 850, title: "섞어 얻은 벡터에서 다음 토큰 하나까지" }
          }
        ]
      }
    ]
  },
  {
    id: 3,
    title: "모델이 틀린 답에서 배우게 하다",
    modules: [
      {
        id: "07",
        title: "손실, 가중치, 역전파, 사전학습",
        goal: "정답에 준 확률로 손실을 계산하고, 가중치를 바꾼 뒤 처음 보는 글에서도 손실이 줄었는지 확인합니다.",
        lessons: [
          {
            id: "07-01",
            title: "‘무료’가 들어간 문자는 모두 광고일까",
            goal: "‘무료’라는 낱말만으로 광고를 걸러 내면 틀리는 예를 찾고, 사례를 모아 기준을 배우게 할 방법을 설명합니다.",
            prerequisites: ["01-05"],
            source: { episode: 14, chapter: 5, video: "WGNsHC1l-B4", seconds: 432, title: "1.1 · 규칙을 쓰는 일과 사례에서 배우는 일" }
          },
          {
            id: "07-02",
            title: "입력은 그대로 두고 곱하는 수 바꾸기",
            goal: "3에 2를 곱하고 1을 더한 뒤, 곱하는 수만 3으로 바꾸면 출력이 얼마나 달라지는지 계산합니다.",
            prerequisites: ["07-01"],
            source: { episode: 14, chapter: 4, video: "WGNsHC1l-B4", seconds: 0, title: "1.1 · 신경망의 수많은 조절값" }
          },
          {
            id: "07-03",
            title: "정답이 1등인 두 모델 중 누가 더 확신했을까",
            goal: "정답을 똑같이 맞힌 두 모델이 정답 토큰에 각각 얼마의 확률을 주었는지 비교합니다.",
            prerequisites: ["06-12", "07-02"],
            source: { episode: 14, chapter: 39, video: "LSVpOxR_y6I", seconds: 0, title: "5.1 · 다음 말을 잘 맞힌다는 것은" }
          },
          {
            id: "07-04",
            title: "정답에 준 확률을 손실로 읽기",
            goal: "정답의 확률이 절반으로 줄어들 때마다 손실이 얼마나 늘어나는지 표에서 읽고, 손실이 작은 예측을 고릅니다.",
            prerequisites: ["07-03"],
            source: { episode: 14, chapter: 40, video: "LSVpOxR_y6I", seconds: 457, title: "5.1 · 정답 칸의 확률만 골라서 손실을 재기" }
          },
          {
            id: "07-05",
            title: "틀린 자리부터 거슬러 올라가 한 걸음 고치기",
            goal: "계산을 거꾸로 따라가며 가중치에 따른 손실의 기울기를 구합니다. 이 기울기에 학습률을 곱한 만큼 가중치에서 뺍니다.",
            prerequisites: ["07-04"],
            source: { episode: 14, chapter: 41, video: "2SVFzK10Zo4", seconds: 0, title: "5.2 · 배치 한 묶음이 가중치를 바꾸기까지" }
          },
          {
            id: "07-06",
            title: "앞말을 다시 계산하지 않으려고 남기는 값",
            goal: "이어 쓰는 동안 다시 쓰려고 저장한 K와 V를 찾고, 대화가 끝난 뒤에도 모델에 남는 가중치와 구분합니다.",
            prerequisites: ["07-05", "05-08"],
            source: { episode: 2, chapter: 5, video: "jG_dNbLFa6c", seconds: 1113, title: "재사용하는 값과 학습으로 바꾸는 값" }
          },
          {
            id: "07-07",
            title: "책을 거듭 읽을 때 두 곡선이 벌어지는 곳",
            goal: "여러 문장에서 다음 말을 맞히며 사전학습한 결과를 보고, 연습한 글과 따로 남겨 둔 글의 손실이 갈라지는 때를 찾습니다.",
            prerequisites: ["03-03", "07-05"],
            source: { episode: 12, chapter: 8, video: "osv2csoHVAo", seconds: 2028, title: "책을 백 번 읽힌 뒤 손실 곡선을 어떻게 볼까" }
          },
          {
            id: "07-08",
            title: "소설 밖에서도 이야기를 이어 갈 수 있을까",
            goal: "책에 있던 첫마디와 새로 지은 첫마디를 준비해, 모델이 낯선 문장도 잘 잇는지 확인할 기준을 세웁니다.",
            prerequisites: ["07-07"],
            source: { episode: 12, chapter: 12, video: "osv2csoHVAo", seconds: 3239, title: "책에 있던 표현을 잘 이으면 무엇까지 확인한 걸까" }
          }
        ]
      },
      {
        id: "08",
        title: "확률과 문장 생성",
        goal: "같은 첫마디에서 여러 문장을 이어 쓰고, 후보를 고르는 방법에 따라 결과가 달라지는 이유를 설명합니다.",
        lessons: [
          {
            id: "08-01",
            title: "소설 속 이름 뒤에 놓인 후보들",
            goal: "첫마디를 넣었을 때 나온 확률표에서 가장 유력한 후보를 찾고, 원문에서 실제로 이어진 말과 대조합니다.",
            prerequisites: ["06-11", "07-08"],
            source: { episode: 12, chapter: 9, video: "osv2csoHVAo", seconds: 2237, title: "‘Dobby is’ 다음에 모델은 무엇을 내놓을까" }
          },
          {
            id: "08-02",
            title: "첫 조각을 뽑은 뒤 두 번째 조각 뽑기",
            goal: "뽑은 토큰을 입력 끝에 붙여 두 번째 확률표를 만들고, 처음과 순위가 바뀐 후보를 찾습니다.",
            prerequisites: ["08-01"],
            source: { episode: 12, chapter: 10, video: "osv2csoHVAo", seconds: 2600, title: "한 단어를 뽑는 일이 어떻게 문장 생성이 될까" }
          },
          {
            id: "08-03",
            title: "추첨 전에 온도를 바꾸면",
            goal: "같은 점수에 서로 다른 온도 값을 적용해, 1등과 나머지 후보의 당첨 확률이 어떻게 달라지는지 비교합니다.",
            prerequisites: ["08-02"],
            source: { episode: 14, chapter: 42, video: "6xpkLoyLlGM", seconds: 0, title: "5.3 · 가장 높은 막대만 골라야 할까" }
          },
          {
            id: "08-04",
            title: "후보를 세 개만 남길까, 확률을 더해 볼까",
            goal: "확률이 높은 순서로 개수를 정해 남기는 방법과 누적 확률이 기준에 닿을 때까지 남기는 방법을 같은 표에 적용합니다.",
            prerequisites: ["08-03"],
            source: { episode: 14, chapter: 43, video: "6xpkLoyLlGM", seconds: 418, title: "5.3 · 후보의 수를 묶을까, 누적 확률을 묶을까" }
          }
        ]
      }
    ]
  },
  {
    id: 4,
    title: "대화할 수 있는 모델을 만들다",
    modules: [
      {
        id: "09",
        title: "파인튜닝과 지시 학습",
        goal: "이미 글을 이어 쓰는 모델에 새로 가르칠 일을 정하고, 질문과 답을 짝지어 추가 학습용 예시를 만듭니다.",
        lessons: [
          {
            id: "09-01",
            title: "문자 한 통을 분류하거나 고쳐 쓰기",
            goal: "광고인지 표시하는 일과 문자 내용을 다시 쓰는 일에서 원하는 출력이 각각 무엇인지 적습니다.",
            prerequisites: ["08-02"],
            source: { episode: 14, chapter: 2, video: "R80Gfde4cpg", seconds: 297, title: "0 · 한 모델에서 갈라지는 두 갈래" }
          },
          {
            id: "09-02",
            title: "광고인지 물어볼까, 두 칸에 점수를 매길까",
            goal: "광고 여부를 문장으로 묻는 방식과 전용 분류기의 점수를 읽는 방식을 비교해 자동 분류에 쓸 출력을 고릅니다.",
            prerequisites: ["09-01"],
            source: { episode: 14, chapter: 44, video: "vcEs6x1g0E4", seconds: 0, title: "6.1 · 스팸인지 물어보는 것과 분류기를 만드는 것" }
          },
          {
            id: "09-03",
            title: "사전 대신 ‘광고’와 ‘일반’ 두 칸 두기",
            goal: "토큰마다 점수를 매기던 출력층을 바꿔 두 종류의 문자에 점수를 하나씩 주고, 더 높은 쪽으로 분류합니다.",
            prerequisites: ["09-02", "06-10"],
            source: { episode: 14, chapter: 45, video: "0LNt4O448js", seconds: 0, title: "6.5 · 50,257칸짜리 출력을 두 칸으로 바꾸기" }
          },
          {
            id: "09-04",
            title: "마지막 글자 뒤 빈칸은 빼고 읽기",
            goal: "길이가 다른 문자들을 한 표에 놓고, 앞말을 모두 읽은 마지막 실제 토큰의 위치를 각각 찾습니다.",
            prerequisites: ["09-03"],
            source: { episode: 14, chapter: 46, video: "0LNt4O448js", seconds: 346, title: "6.5 · 여러 토큰 중 메시지를 대표할 자리는" }
          },
          {
            id: "09-05",
            title: "한국어 사전을 갈아 끼우기 전에",
            goal: "토큰 번호가 달라졌을 때 입력의 임베딩 표와 출력의 후보 목록에서 함께 확인할 부분을 찾습니다.",
            prerequisites: ["04-02", "06-10"],
            source: { episode: 12, chapter: 11, video: "osv2csoHVAo", seconds: 2924, title: "한국어로 바꾸면 어느 부품까지 함께 바꿔야 할까" }
          },
          {
            id: "09-06",
            title: "이미 한국어를 아는 모델에 내 취향 가르치기",
            goal: "좋아하는 과일을 묻고 답하는 예로, 배운 모델을 새 사례로 더 훈련하는 파인튜닝의 목표를 정합니다.",
            prerequisites: ["07-05", "09-05"],
            source: { episode: 12, chapter: 13, video: "NrDZmSDvXXw", seconds: 0, title: "한국어를 이미 하는 모델에 무엇을 더 가르칠까?" }
          },
          {
            id: "09-07",
            title: "이름 뒤에 붙은 Base와 Instruct 읽기",
            goal: "문장 이어 쓰기, 지시 따르기, 글을 벡터로 바꾸기에 알맞은 모델을 이름과 설명에서 고릅니다.",
            prerequisites: ["09-06"],
            source: { episode: 12, chapter: 14, video: "NrDZmSDvXXw", seconds: 413, title: "같은 카나나에서 출발해도 어떤 모델을 열었는가?" }
          },
          {
            id: "09-08",
            title: "좋아하는 게임 한 줄을 문답으로 바꾸기",
            goal: "내가 좋아하는 게임을 적은 문장에서 묻는 부분과 답에 담을 내용을 나누어 학습 예시 한 쌍을 만듭니다.",
            prerequisites: ["09-07"],
            source: { episode: 12, chapter: 15, video: "NrDZmSDvXXw", seconds: 655, title: "좋아하는 게임 한 줄을 어떻게 학습 예제로 만들까?" }
          },
          {
            id: "09-09",
            title: "요일만 답해 달라는 부탁 담기",
            goal: "같은 날짜를 두고 답의 길이와 형식을 분명히 정한 지시문을 쓰고, 그 조건에 맞는 답을 붙입니다.",
            prerequisites: ["09-08"],
            source: { episode: 14, chapter: 47, video: "MbP29CN11KQ", seconds: 0, title: "7.1 · 이어 쓰기를 요청 이행으로 바꾸기" }
          },
          {
            id: "09-10",
            title: "대화에서 말하는 사람이 바뀌는 곳",
            goal: "질문과 답이 이어진 한 줄에 역할 표시를 넣어 사용자의 말이 끝나고 모델의 답이 시작되는 곳을 알립니다.",
            prerequisites: ["09-09"],
            source: { episode: 12, chapter: 19, video: "NrDZmSDvXXw", seconds: 1673, title: "같은 질문과 답 사이에 왜 역할 표시를 넣을까?" }
          },
          {
            id: "09-11",
            title: "질문은 읽고 답에만 점수 주기",
            goal: "모델이 읽을 구간과 손실을 계산할 구간을 따로 표시합니다. 여러 뜻으로 읽히는 질문을 고쳐 원하는 답을 분명히 요청합니다.",
            prerequisites: ["09-10", "07-04"],
            source: { episode: 12, chapter: 20, video: "NrDZmSDvXXw", seconds: 1937, title: "질문을 이해한 모델과 질문을 쓴 사람의 의도가 다르면?" }
          }
        ]
      },
      {
        id: "10",
        title: "평가, 환각, 검색과 근거 확인",
        goal: "직접 만든 자료로 모델을 학습시킨 뒤 처음 보는 질문을 던져 보고, 답을 원문과 대조해 성공과 실패를 기록합니다.",
        lessons: [
          {
            id: "10-01",
            title: "신청 마감일을 알려 주는 답이 왔습니다",
            goal: "안내문에서 날짜를 묻는 상황을 정하고, 답이 맞는지 판단할 원문 구절을 미리 표시합니다.",
            prerequisites: ["09-11"],
            source: { episode: 14, chapter: 3, video: "dy9l1aT5e68", seconds: 0, title: "1.0 · 직접 훈련할 일이 없어도 구조를 배울 이유" }
          },
          {
            id: "10-02",
            title: "훈련 전에 받은 답을 남겨 두는 이유",
            goal: "학습 전후에 똑같이 물어볼 질문을 정하고, 비교할 수 있도록 첫 답변을 그대로 기록합니다.",
            prerequisites: ["10-01"],
            source: { episode: 12, chapter: 16, video: "NrDZmSDvXXw", seconds: 846, title: "훈련 버튼을 누르기 전에 왜 엉뚱한 답을 기록해 둘까?" }
          },
          {
            id: "10-03",
            title: "손실이 줄어든 뒤 같은 질문 다시 묻기",
            goal: "학습 전후의 답변을 나란히 놓고, 손실이 줄었을 때 원하던 내용도 바뀌었는지 확인합니다.",
            prerequisites: ["10-02", "07-07"],
            source: { episode: 12, chapter: 17, video: "NrDZmSDvXXw", seconds: 1188, title: "손실 곡선이 내려갔다. 이제 무엇을 물어볼까?" }
          },
          {
            id: "10-04",
            title: "‘자주’라는 말을 ‘매일’로 바꿔 묻기",
            goal: "처음 보는 질문에서 달라진 조건을 찾고, 앞서 외운 답을 그대로 쓰면 왜 틀릴 수 있는지 설명합니다.",
            prerequisites: ["10-03"],
            source: { episode: 12, chapter: 18, video: "NrDZmSDvXXw", seconds: 1260, title: "질문을 조금 바꾸면 취향을 배웠는지 알 수 있을까?" }
          },
          {
            id: "10-05",
            title: "말은 매끄러운데 근거가 없는 답",
            goal: "답변을 한 문장씩 원문과 대조합니다. 자료와 어긋나거나 지어낸 내용을 사실처럼 말하는 환각 사례를 찾습니다.",
            prerequisites: ["10-04"],
            source: { episode: 12, chapter: 21, video: "NrDZmSDvXXw", seconds: 2200, title: "말투가 자연스러워지면 답도 사실에 더 가까워질까?" }
          },
          {
            id: "10-06",
            title: "회의록을 찾는 일과 답을 쓰는 일",
            goal: "회의록에서 질문과 관련된 대목을 찾은 뒤, 그 대목을 근거로 쓴 답의 어느 부분을 확인할 수 있는지 표시합니다.",
            prerequisites: ["10-05"],
            source: { episode: 14, chapter: 6, video: "1JxPypCW4-k", seconds: 0, title: "1.2 · 답을 만드는 모델과 자료를 찾는 도구" }
          },
          {
            id: "10-07",
            title: "졸업 실험에서 내 모델의 한계 보여 주기",
            goal: "모델과 질문을 그대로 두고 검색한 자료를 붙이기 전후의 답을 비교해, 성공한 사례와 실패한 사례를 근거와 함께 설명합니다.",
            prerequisites: ["10-06"],
            source: { episode: 12, chapter: 22, video: "NrDZmSDvXXw", seconds: 2422, title: "다음 실험에서는 무엇을 바꾸고 무엇을 고정할까?" }
          }
        ]
      }
    ]
  }
];
