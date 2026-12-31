# paris-movie

열기구를 따라 파리를 나는 3D 영상 「PARIS, The City of Love」의 코드입니다. 1920×1080, 60fps, 33초. **연습용입니다.**

[![루브르 박물관 앞을 나는 분홍 줄무늬 열기구](docs/preview.jpg)](https://jinharang.github.io/k-skills-test_/paris/paris-final.mp4)

[영상 보기](https://jinharang.github.io/k-skills-test_/paris/paris-final.mp4) (소리가 나옵니다) · [놀이터에서 보기](https://jinharang.github.io/k-skills-test_/#paris) · [고화질 내려받기](https://github.com/JinHarang/paris-movie/releases/latest)

루브르 박물관, 카페 거리, 몽마르트르, 센강, 에펠탑을 지나 불꽃의 밤까지 한 번도 끊기지 않고 날아갑니다. 파리를 본뜬 연출이라 건물 모양과 거리, 배치는 실제와 다릅니다.

## 만들기

Node.js 22 이상과 FFmpeg가 필요합니다. [HyperFrames](https://hyperframes.heygen.com)와 [three.js](https://threejs.org)로 만들었고, Windows와 Chrome에서만 써 봤습니다.

```bash
npm install
npm run dev      # 미리보기
npm run build    # src/를 고친 뒤 lib/film.js 다시 만들기
npm run check    # 오류 찾기
npm run render   # MP4로 내보내기
```

- `src/film.js`: 도시, 카메라, 열기구가 나는 길
- `src/paris.js`: 건물 모형
- `src/engine/`: 빛, 하늘, 재질, 나무
- `compositions/`: 장면마다 나오는 자막
- `index.html`: 전체 길이와 음악

## 출처와 라이선스

사진이나 AI 그림은 쓰지 않았습니다. 자세한 목록은 [images/SOURCES.md](images/SOURCES.md)에 있습니다.

- **3D 모형, 하늘, 불꽃**: 모두 이 저장소의 코드로 만들었습니다.
- **음악**: 이 영상을 위해 새로 쓴 오르골 왈츠를 코드로 합성했습니다. 외부 음원은 쓰지 않았습니다.
- **글꼴**: [Nanum Myeongjo](licenses/OFL-NanumMyeongjo.txt), [Playfair Display](licenses/OFL-PlayfairDisplay.txt) (SIL OFL 1.1)
- **three.js**: [MIT](lib/three.LICENSE.txt)
- **GSAP**: [GreenSock 표준 라이선스](https://gsap.com/standard-license)
