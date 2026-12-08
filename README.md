# 톡테마 메이커

브라우저에서 카카오톡 사용자 테마를 편집하고 내보내는 정적 웹사이트예요. 서버가 필요 없어서 **GitHub Pages로 무료 호스팅**할 수 있어요.
카카오 공식 도구는 아니며, 「카카오톡 사용자 테마 제작가이드 25.11.0」과 샘플 테마(Android 25.10.0 / iOS 25.8.0)를 기준으로 만들었어요.

## 할 수 있는 것
- 대표색 3개 또는 프리셋으로 전체 색상 자동 구성, 항목별 세부 색상·투명도 조정
- 배경·탭 아이콘·말풍선·잠금화면·프로필·테마 아이콘 이미지 교체 (규격에 맞게 자동 자르기/리사이즈)
- 이미지를 올리지 않은 아이콘·말풍선·잠금 불릿은 현재 색으로 자동 생성
- 친구/채팅/채팅방/잠금화면 미리보기
- **iOS `.ktheme`** 바로 내보내기
- **Android 테마 프로젝트(zip)** 내보내기 — 9-patch 말풍선 자동 생성, GitHub Actions APK 빌드 설정 포함
- 기존 `.ktheme`, Android 소스 zip(카카오 샘플 포함), 프로젝트 `.json` 불러오기
- 작업 내용은 브라우저(IndexedDB)에 자동 저장

## GitHub Pages로 배포하기
1. GitHub에서 새 저장소를 만들어요 (예: `talktheme`). **Public** 이어야 무료 Pages를 쓸 수 있어요.
2. 이 폴더의 파일을 전부 올려요 (`index.html`이 저장소 최상단에 오도록).
3. 저장소 **Settings › Pages** 에서 Source를 **Deploy from a branch**, Branch를 `main` / `/ (root)` 로 저장해요.
4. 1~2분 뒤 `https://<아이디>.github.io/<저장소이름>/` 에서 열려요.

> 로컬에서 볼 때는 `index.html`을 더블클릭하면 ES 모듈 때문에 동작하지 않아요.
> 폴더에서 `python3 -m http.server` 를 실행하고 `http://localhost:8000` 으로 여세요.

## 파일 구조
```
index.html            화면 뼈대
css/style.css         둥근 UI 스타일 (버튼은 모두 pill 형태)
js/model.js           컬러 키 ↔ Android colors.xml / iOS CSS 매핑, 이미지 규격
js/assets.js          아이콘·말풍선 자동 생성, 리사이즈, 9-patch 처리
js/preview.js         폰 미리보기
js/exporters.js       .ktheme / Android 프로젝트 생성
js/importers.js       기존 테마 불러오기
js/template-android.js  Android 샘플 프로젝트 골격 (Gradle 설정, MainActivity 등)
(JSZip 3.10.1은 cdnjs에서 불러와요)
```

## 참고
- Android 테마는 APK로 컴파일·서명해야 해서 브라우저에서 바로 APK를 만들 수는 없어요. 내보낸 프로젝트를 GitHub 저장소에 올리면 Actions가 무료로 디버그 서명 APK를 빌드해요.
- 카카오톡 업데이트로 테마 키가 바뀌면 `js/model.js`의 매핑을 고치면 돼요.
