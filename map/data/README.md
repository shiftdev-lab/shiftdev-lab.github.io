# 청주 3D 산책 지도 자료

© OpenStreetMap 기여자. OpenStreetMap 자료를 가공한 데이터베이스이며, [Open Database License(ODbL) 1.0](https://opendatacommons.org/licenses/odbl/1-0/)으로 제공합니다.
Contains information from OpenStreetMap, which is made available under the Open Database License (ODbL).

## 바꾼 점
- 청주시와 둘레의 길·건물·물길·땅 쓰임·이름을 2026년 12월에 받아 512m 칸으로 나누었습니다.
- 위도와 경도를 미터로 바꾸었습니다. 0점은 청주시청 신청사 터 앞(북위 36.64246, 동경 127.48904)이고, x는 동쪽, n은 북쪽입니다. 위도 1도는 약 111,000m, 경도 1도는 약 89,400m입니다.
- 땅 높이는 SRTM 자료로 만들었습니다. SRTM data courtesy of the U.S. Geological Survey.
- 자료에 없는 건물 층수, 주택가의 집, 하천의 폭과 둑은 어림으로 더했습니다. 실제와 다릅니다.
- 일부 시설의 이름, 건물, 길을 빼고 그 자리를 숲으로 바꾸었습니다.
- 출처가 정부 주소·측량·행정 자료로 적힌 길, 건물, 경계 약 100개를 뺐습니다.

## 파일 모양
숫자는 모두 리틀 엔디언이고, 압축은 zlib입니다.

### city.bin
1. uint32 두 개: 압축한 머리글의 길이, 푼 길이
2. 머리글(JSON): `x0`·`n0` 왼쪽 아래 자리(m), `nx`·`nn` 땅 높이 격자 수, `c` 격자 간격(m), `ts` 칸 크기(m), `h`·`l` 다음 두 덩이의 길이, `names` 길 이름, `tiles` 칸마다 [시작, 압축 길이, 푼 길이]
3. 땅 높이: int16 격자(단위 5cm, 가로로 앞 값과의 차이)
4. 땅 쓰임: uint8 격자
5. 칸마다 JSON: `r` 길 [너비, 보도 너비, 등급, 이름 번호, 표시, 좌표, 높이], `b` 건물 [갈래, 층수, 표시, 씨앗 값, 바닥 좌표], `j` 교차로, `d` 파낸 땅, `s` 징검다리, `t` 나무. 좌표는 칸 왼쪽 아래에서 10cm 단위
