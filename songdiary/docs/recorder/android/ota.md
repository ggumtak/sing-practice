# 출시 APK · 업데이트 메뉴 · 녹음 보존

## 확인한 배포본

2026-12-12에 [GitHub 최신 릴리스](https://github.com/ggumtak/sing-practice/releases/tag/v0.0.3)의 [soridiary-0.0.3.apk](https://github.com/ggumtak/sing-practice/releases/download/v0.0.3/soridiary-0.0.3.apk)를 조회했다. 태그 `v0.0.3`과 main은 `578a5140bb1224c4471b14615bd368f60d886e4b`였다. APK에 포함된 app.js·app.css가 이 커밋과 바이트 단위로 일치했다.

| 항목 | 확인값 |
|---|---|
| 패키지 | `com.songdiary.app` |
| versionName / versionCode | `0.0.3` / `203` |
| APK SHA-256 | `7b8d8a7c2568523dc05b19e0c688ef1bae0c351da06b59b4fd871de23cbbce6c` · GitHub 자산 다이제스트 일치 |
| apksigner | APK Signature Scheme v2 검증 성공 |
| 서명 인증서 SHA-256 | `257a49ee7c447a906a2f0d319b786814546ff376f5b4289bf1e4a3fa6909e76f` |
| [실제 앱 안 업데이트 피드](https://raw.githubusercontent.com/ggumtak/sing-practice/songdiary-ota/latest.json) | `songdiary-ota` 브랜치 [09741eb](https://github.com/ggumtak/sing-practice/blob/09741ebc300cb73297f5b0377043cd0677ef991f/latest.json)과 동일. 코드 203, minApk 100, 버전 0.0.3 |
| 피드 SHA-256 | `8a87369152863999161c6e25a3ed9b0f055df82f213a9b7ab60ad77168d3da81` |

[릴리스 도구](../../../tools/ci_release.py)는 패키징 전에 update.js의 채널과 공개키를 바꾼다. 체크아웃의 기본값과 출시본이 다르다. APK 내 update.js의 실제 공개키와 ECDSA P-256/SHA-256 검증 로직으로 공개 피드를 확인했다. APK 서명 인증서와 피드 서명 공개키는 별도 확인 대상이다.

## 오프라인 대조 결과

[검사 코드](../../../tests/release-replay.cjs)는 새 Chromium 156 프로필에서 출시 APK의 assets/public/index.html을 열고 외부 통신을 차단한다. 네이티브 여부·패키지 버전·기본 경로·빈 OTA 디렉터리만 모의 응답한다. 마이크 입력은 440Hz 발진기로 대체한다.

- 출시 화면에서 **설정 → 앱 정보 → 업데이트 확인**을 누르면 실제 채널 주소를 요청한다. 내려받은 피드 원문으로 응답했을 때 “최신 버전이에요 (0.0.3)”가 표시됐다. 피드 서명, release.json 해시와 623개 파일 해시가 APK 내용과 일치했다. 서명 대상 본문에 공백 한 글자를 붙이자 같은 검사기가 `bad-signature`로 거부했다.
- 별도 프로필에서 웹 코드만 202로 낮춰 더 새 피드를 발견하도록 모의했다. 설치 APK 코드가 99이면 ‘지금 업데이트’가 비활성화되고 100이면 활성화됐다. 실제 업데이트는 실행하지 않았다.
- 출시 UI에서 합성 녹음 1건을 저장한 뒤 같은 `https://localhost` 원점과 IndexedDB를 유지하고 후보의 app.js·app.css만 교체해 다시 열었다. 저장된 설정과 날짜별 레코드 전체, 오디오 키와 Blob SHA-256이 같았다. 후보 화면에서 그 녹음을 재생해 재생 위치가 0.1초를 넘는 것까지 확인했다.

## 남은 확인

이 시험은 브라우저에서 출시 자산을 재생한 것이다. Android 설치본의 네트워크 요청과 메뉴 탭, 신규 OTA의 실제 내려받기·파일 쓰기·경로 전환·실패 복구, 출시 서명 APK 간 인플레이스 업그레이드를 입증하지 않는다. 현재 피드는 동일 버전이고 새로 서명한 후보가 없다. 디버그 APK와 미서명 APK로 출시본의 업그레이드 호환성을 보증할 수 없다.

기존 [릴리스 경로](../../../../.github/workflows/songdiary-apk.yml)는 APK 코드를 200 + 실행 번호로 산정한다. 향후 승인된 서명 후보에서 패키지와 인증서가 위와 같고 코드가 203보다 큰지 먼저 확인한다. 격리된 테스트 기기의 출시본에 합성 녹음과 표시를 저장하고 앱 삭제·저장소 초기화 없이 교체 후 날짜·설정·오디오 해시·재생을 대조한다. OTA도 별도로 minApk가 설치 코드 이하인지, 새 웹 코드가 현재보다 큰지, 재시작 후 적용·복구와 같은 녹음의 보존을 확인해야 한다. 이번 시험에서는 신규 서명·게시·설정 변경이 없었다.

## 재현

songdiary에서 Android Build Tools 35.0.0의 aapt와 apksigner, unzip, Node 24, tests의 Playwright, Chromium을 사용한다. 변동 가능한 최신 피드 대신 검사 시점의 커밋으로 고정한다.

```sh
set -eu
dir=work/ota
mkdir -p "$dir"
curl -fsSL https://github.com/ggumtak/sing-practice/releases/download/v0.0.3/soridiary-0.0.3.apk -o "$dir/release.apk"
echo "7b8d8a7c2568523dc05b19e0c688ef1bae0c351da06b59b4fd871de23cbbce6c  $dir/release.apk" | sha256sum -c -
aapt dump badging "$dir/release.apk" | head -1
apksigner verify --verbose --print-certs "$dir/release.apk"
unzip -oq "$dir/release.apk" 'assets/public/*' -d "$dir"
curl -fsSL https://raw.githubusercontent.com/ggumtak/sing-practice/09741ebc300cb73297f5b0377043cd0677ef991f/latest.json -o "$dir/latest.json"
for f in app.js app.css; do
  git show "578a514:songdiary/www/$f" | cmp - "$dir/assets/public/$f"
done
CHROMIUM_EXECUTABLE_PATH=/usr/bin/chromium node tests/release-replay.cjs "$dir/assets/public" "$dir/latest.json"
```
