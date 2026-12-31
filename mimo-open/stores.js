/* MIMO — 스토어 영상 목록. 영상을 넣고 빼거나 바꿀 때는 이 파일과 assets/works/ 만 고친다.

   매장 하나가 한 묶음({ ... })이다. 위에서부터 순서대로 카드가 된다.
     id      파일 이름. assets/works/ 에 세 파일이 있어야 한다:
             id.mp4(크게 보는 영상), id-s.mp4(카드 미리보기, 소리 없음), id.webp(대표 사진)
     name    매장 이름
     title   작품 제목(있을 때만. 이름 아래에 작게 나온다)
     desc    한 줄 설명
     heart   담은 마음
     button  단추 글
     link    단추를 누르면 새 창으로 열리는 주소
     tall    세로 영상이면 true (위아래를 자르지 않고 보여 준다)

   넣기: 원본 영상으로 `sh tools/addvideo.sh 원본.mp4 이름` 을 돌려 세 파일을 만들고, 아래에 묶음 하나를 더한다.
   빼기: 묶음을 지운다(파일은 지워도 되고 두어도 된다).
   영상만 바꾸기: 같은 이름으로 세 파일을 덮어쓴다. 이 파일은 고치지 않는다.
   순서 바꾸기: 묶음을 통째로 옮긴다.
   글은 미모가 준 그대로 쓴다.
   간신췌 혁명(책)과 오라이프밸런스(밸런스환 제품 광고) 카드는 바로 옆에 두지 않는다. 사이에 다른 스토어를 둘 이상 둔다(책이 제품 효과를 보증하는 것처럼 보이지 않게).
   두 카드에는 효과나 치료에 관한 말을 덧붙이지 않는다. */
window.STORES = [
  { id: 'sulgil', name: '술길 (한식포차)',
    desc: '지친 퇴근길이 술길 쪽으로 스르르 기울어지는 한식포차 광고',
    heart: '들렀다 가도 괜찮아',
    button: '술길 스레드 보기', link: 'https://www.threads.com/@sulgil2026' },
  { id: 'gona', name: '고나 (자가제면 우동)',
    desc: '후루룩 당긴 우동 한 가닥이 주방 도마까지 이어지는 광고',
    heart: '못 말리게 먹고 싶은 마음',
    button: '고나 오시는 길 보기', link: 'https://naver.me/5TiiTiT3' },
  { id: 'wise', name: '와이즈스테이션',
    desc: '로봇이 지나간 자리마다 잿빛 패널이 파란 하늘을 되찾는 태양광 패널 세척 광고',
    heart: '제 빛을 되찾는 시원한 마음',
    button: '와이즈스테이션 스레드 보기', link: 'https://www.threads.com/@wizestation' },
  { id: 'bitdaha', name: '빛다하 (윤슬 시집)',
    desc: '흑백 지하철에서 시집을 펼치자 바다와 꽃이 열리는 광고',
    heart: '다정함을 한 송이 건네고 싶은 마음',
    button: '작가 스레드 보기', link: 'https://www.threads.com/@yun_seul100' },
  { id: 'gansin', name: '간신췌 혁명', title: '경고등',
    desc: '몸이 켠 경고등을 테이프로 가리고 "됐다" 하는 남자의 출근길.',
    heart: '못 본 척했던 내 몸의 신호를 한 번쯤 읽어 봤으면 하는 마음.',
    button: '책 보러 가기', link: 'https://vo.la/7Tc1xi1' },
  { id: 'hanna', name: '한나식빵 송파점 (마마사랑방)',
    desc: '한 사람이 앉을 때마다 식빵이 부풀고 의자가 하나 더 생기는 광고',
    heart: '네 자리도 있어',
    button: '마마 스레드 보기', link: 'https://www.threads.com/@secret_ma_ma' },
  { id: 'must', name: '부동산 대표 머스트',
    desc: '꿈꾸던 집을 연필로 그려 주다가 수도꼭지는 진짜로 틀어 보여 주는 광고',
    heart: '정직한 마음',
    button: '머스트 스레드 보기', link: 'https://www.threads.com/@jipter_zumma_must' },
  { id: 'abyss', name: '어비스씨엠 (ABYSSCM)',
    desc: '세상이 멈춘 눈 오는 밤, 하얀 늑대가 붉은 실로 두 사람을 이어 주는 결혼정보회사 광고',
    heart: '내 사람을 꼭 만나고 싶은 마음',
    button: '카카오톡으로 상담하기', link: 'https://pf.kakao.com/_Nxmxacn' },
  { id: 'balance', name: '오라이프밸런스', title: '4그램',
    desc: '절벽 끝에 걸린 버스를 한 포가 붙잡고 있는 아슬아슬한 소동.',
    heart: '작은 한 포를 귀한 승객처럼 챙겨 주고 싶은 마음.',
    button: '오라이프밸런스 보러 가기', link: 'https://naver.me/FyARRI77' },
  { id: 'vicino', name: '비치노 원팬 파스타 (VICINO)',
    desc: '팬에 붓고 2분, 우리 집 부엌이 레스토랑으로 변하는 원팬 파스타 광고',
    heart: '지친 저녁에도 나를 잘 대접하고 싶은 마음',
    button: '비치노 보러 가기', link: 'https://naver.me/5fItk5j3' },
  { id: 'lomaximo', name: '로막시모 올리브오일 (LoMáximo)',
    desc: '잿빛 세상에 초록 기름이 닿는 순간 식탁이 제 색을 찾는 올리브오일 광고',
    heart: '평범한 한 끼도 한 방울로 깨어나게 하고 싶은 마음',
    button: '초록 올리브오일 보러 가기', link: 'https://naver.me/xHE5xJlh' },
  { id: 'burger', name: '버거스테이지 수제버거 행궁본점', tall: true,
    desc: '번부터 통새우, 패티까지 한 겹씩 떠올랐다가 한 입으로 모이는 통새우칠리버거 광고',
    heart: '지금 당장 크게 한 입 베어 물고 싶은 마음',
    button: '버거스테이지 오시는 길 보기', link: 'https://naver.me/IIdc9AJY' },
];

/* 사이트를 여는 영상. 말머리 글 옆에 나온다. 파일은 위와 같은 세 개(ipgim.mp4, ipgim-s.mp4, ipgim.webp) */
window.OPENER = { id: 'ipgim', name: '입김' };
