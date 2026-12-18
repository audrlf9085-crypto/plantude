/* =====================================================================
   플랜튜드 브랜드 대시보드 — 설정 파일 (이 파일만 고치면 됩니다)

   ■ 구글 시트 실시간 연결
     구글 시트 [파일 → 공유 → 웹에 게시]에서 아래 탭을 '하나씩' 골라
     형식 '쉼표로 구분된 값(.csv)'으로 게시한 주소를 따옴표 안에 붙여 넣으세요.
     비워 둔 칸은 data 폴더의 저장본(2026-12-01 기준)을 씁니다.

     content  : '1. 채널 운영 - 콘텐츠 성과 분석 (raw data) 26년도' 탭
                → 인스타그램 콘텐츠 · 팔로워 · 유튜브 쇼츠
     meta2026 : '2. 메타 광고 보고서_2026' 탭
                → 2026년 메타 광고 (2025년 이전 월별 보고서 탭은 저장본 사용)
     report   : '월간 성과보고' 탭 (담당자 코멘트)
                → 제목 줄: 월 | 프로젝트 | 구분 | 내용 | 작성자
                  월 예) 2026-11 · 구분: 성과 / 이슈 / 개선
                  프로젝트: 종합 · 인스타그램 · 유튜브 쇼츠 · 메타 광고 · 네이버 플레이스 · 네이버 검색광고
                  (그 밖의 이름을 쓰면 그 이름으로 카드가 따로 생겨요. 예: 인플루언서 시딩)

   ⚠ '브랜드 현황'(계정·비밀번호) 탭이나 '문서 전체'는 절대 게시하지 마세요.
   ===================================================================== */
window.PLANTUDE = {
  asof: '2026-12-01',
  metaYear: 2026,            // meta2026 탭의 연도
  sheet: {
    content: 'https://docs.google.com/spreadsheets/d/e/2PACX-1vS96AZY-syIOMJjXKUtWYL5uXuoGh778gJ_kPpGB0gHRyPBkYLPEodnb4AH3yiwv32abOLTtQd-zU3R/pub?single=true&output=csv&gid=97208686',
    meta2026: 'https://docs.google.com/spreadsheets/d/e/2PACX-1vS96AZY-syIOMJjXKUtWYL5uXuoGh778gJ_kPpGB0gHRyPBkYLPEodnb4AH3yiwv32abOLTtQd-zU3R/pub?single=true&output=csv&gid=2105842100',
    report: 'https://docs.google.com/spreadsheets/d/e/2PACX-1vS96AZY-syIOMJjXKUtWYL5uXuoGh778gJ_kPpGB0gHRyPBkYLPEodnb4AH3yiwv32abOLTtQd-zU3R/pub?single=true&output=csv&gid=920261218',
  },
};
