# 꿀템노트 PC 체크

정적 웹앱 · 2026-12-13

[공개 페이지](https://shyy7338-hash.github.io/kkultem-pc-check/)에서 작업 사양, 파워와 부품 호환을 확인할 수 있다. 사용자 입력은 브라우저에서 계산한다. 비교 사이트에는 독자가 선택한 링크의 부품 검색어만 전달된다. 가격·재고를 수집하지 않는다.

## 실행

프로젝트 루트에서 `py -3 -m http.server 8761 --bind 127.0.0.1`을 실행하고 http://127.0.0.1:8761/ 을 연다. 정적 배포에는 별도 서버 빌드가 필요 없다.

- `index.html`, `styles.css`, `data.js`, `app.js`에서 화면과 진단식을 관리한다.
- `engines.js`는 하드웨어와 실행 방식, 모델 파일과 캐시 메모리의 단순 적재 예산을 처리한다. 링크 예시는 `?platform=rtx&engine=basalt&tier=rec`, `?platform=halo&engine=flm`, `?platform=lab&engine=tested`이다.
- 조립 모델 원본은 `src/viewer.js`이며 런타임 번들은 `viewer3d.js`이다. WebGL 2를 사용할 수 없으면 `viewer-fallback.js`와 `assets/3d/`가 필요하다. 모델의 치수와 조립 순서는 설명용이다.
- Three.js 라이선스는 `src/THREE-LICENSE.txt`, Pretendard에서 문자를 추린 NoteSans 폰트의 라이선스는 `assets/FONT-LICENSE.txt`에 있다.

## 3D 변경 후 다시 빌드하기

```powershell
npm.cmd install --no-save --no-package-lock three@0.170.0 esbuild@0.28.2
.\node_modules\.bin\esbuild.cmd src/viewer.js --bundle --target=es2022 --minify --legal-comments=inline --outfile=viewer3d.js
```

번들만 직접 수정하면 다음 빌드에서 사라진다. 배포 전 desktop 1440px, mobile 390px에서 모션 켜기와 줄이기, WebGL 미지원 표시, 가격 링크와 파워 탭 전달값을 확인한다. CPU 전력 예산은 계산 가정으로 유지하고 GPU 보드 전력과 제조사 시스템 전력 기준은 별개로 갱신한다.
