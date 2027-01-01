# Mi-Kyung Kim Portfolio

## 작품 추가

1. GitHub Desktop의 Show in Explorer로 저장소 폴더를 엽니다.
2. Personal, Professional, ZBrush, Designer 중 한 곳에서 작품마다 폴더 하나를 만듭니다. 예를 들어 Personal/202612_Old Chair 폴더는 Old Chair와 2026.12로 표시됩니다. 날짜는 생략할 수 있습니다.
3. 작품 폴더에 JPG, JPEG, PNG, WebP 또는 AVIF 파일을 바로 넣습니다. 1.jpg, 2.jpg, 10.jpg 순으로 표시합니다. 하위 폴더와 비어 있는 작품은 건너뜁니다.
4. cover.jpg 또는 작품명_Thumbnail.jpg를 넣으면 카드 전용으로 사용합니다. 없으면 첫 이미지가 대표가 됩니다. 같은 이름의 JPG와 WebP가 있으면 기존 미리보기가 중복되지 않도록 JPG를 사용합니다.
5. 기존 작품의 제목·사용 프로그램·출처·회사 정보는 portfolio.js의 detailsByFolder에서 관리합니다. 기존 폴더명을 바꿀 때 이 키도 맞춥니다. 새 작품은 폴더명으로 등록되고 프로그램과 출처는 직접 입력할 수 있습니다. About의 대표작은 별도 선정 목록입니다.

## PC에서 확인

Preview.cmd를 더블클릭하고 창을 열어 둡니다. 자동으로 열린 미리보기 탭에서 이미지 추가·수정·삭제가 반영됩니다. 창을 닫으면 감시가 멈춥니다. index.html을 직접 열면 마지막으로 만든 목록이 보입니다. 다른 PC에서는 Python 3.12 및 Pillow가 필요합니다.

Export.cmd는 저장소에 MK-Portfolio-Offline.zip을 새로 만듭니다. 기존 동명 ZIP을 갱신하므로 이전 버전 보관이 필요하면 이름을 바꾸세요. 압축을 풀고 index.html을 엽니다.

## 이력서용 사이트

GitHub 저장소는 비공개로 유지합니다. Cloudflare Pages에서 이 저장소만 연결하고 main 브랜치, 빌드 명령 python build.py --site, 출력 폴더 _site를 지정합니다. Python 패키지는 requirements.txt로 설치합니다.

연동 후 GitHub Desktop에서 변경 사항을 검토하고 Commit to main, Push origin 순으로 진행하면 Cloudflare가 배포합니다. GitHub Actions는 수동 빌드 검사 전용입니다.

공개 권한이 있는 이미지만 작품 폴더에 추가하세요. 검색 제외는 접근 제한이 아니므로 주소를 아는 사람은 원본을 볼 수 있습니다. 배포 후 홈페이지와 이미지 응답의 X-Robots-Tag, 홈페이지의 robots 메타 태그를 확인합니다.
