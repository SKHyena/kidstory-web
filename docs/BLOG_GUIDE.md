# 키즈스토리 공식 블로그 작업 기준

블로그 화면을 설계하거나 글을 작성·수정·발행하기 전에 [Magic UI Blog Template](https://magicui.design/docs/templates/blog), [라이브 예시](https://blog-magicui.vercel.app/), 이 문서를 확인한다. 적용 대상은 기존 [KidStory 웹 저장소](https://github.com/SKHyena/kidstory-web)의 공식 가이드다.

## 화면

- Magic UI의 글 목록과 상세 화면을 기준으로 잡는다. 목록에는 제목, 짧은 소개, 발행일, 태그를 표시하고, 글이 쌓이면 태그로 찾아볼 수 있게 한다.
- 상세 페이지에는 제목, 설명, 작성자와 발행일을 먼저 보여준다. 본문은 모바일에서도 읽기 편한 너비와 여백을 사용한다. 표지 또는 설명용 화면은 글에 필요한 경우 키즈스토리 공식 자료를 사용한다.
- 키즈스토리 랜딩의 브랜드 색, 서체, 내비게이션을 사용한다. 앱 소개가 본문의 주제와 이어질 때 글 끝에 다운로드 동선을 연결한다.
- 템플릿의 코드와 패키지를 적용할 땐 기존 Next.js 및 Tailwind 설정과의 호환성을 확인한다. [템플릿 소스와 MDX 예시](https://github.com/magicuidesign/blog-template#-adding-blog-posts)

## 글 작성

- 글당 MDX 파일 하나를 기본 단위로 쓴다. 파일명은 짧은 영문 슬러그로 정한다.
- 머리말에는 제목, 설명, 태그, 작성자를 넣는다. 발행일은 실제 공개일에 채우고, 내용이 바뀌면 실제 수정일을 반영한다.
- 첫 문단에 보호자가 찾는 답을 제시하고, 그날 바로 써볼 질문·문장·방법을 넣는다. 가격, 무료 이용 범위, 기능은 공개 사이트 또는 앱의 현재 안내와 대조한다.
- [가이드 MDX 폴더](../src/content/guide/)에서 본문을 준비하고, 공개 전에 구현된 블로그 미리보기에서 목록과 본문을 확인한다.

## 발행 직전

1. 모바일과 데스크톱에서 제목, 본문, 태그, 이미지 대체 텍스트, 링크를 확인한다.
2. 글의 제목·설명·대표 이미지와 canonical, 사이트맵, 발행일·수정일이 실제 공개 상태와 맞는지 확인한다.
3. 다운로드 동선과 기존 스토어 클릭 측정을 확인한다.

## 로컬 미리보기

`npm ci`로 프로젝트 의존성을 설치하고 `npm run dev`를 실행한 뒤 `/guide`를 연다. 현재 `/guide`는 [첫 맞춤 그림책 안내 글](../src/content/guide/photo-to-personalized-storybook.mdx)로 연결된다. 글 하단 링크로 후속 초안도 열어 볼 수 있다. [가이드 설정](../src/content/guide/posts.ts)에서 슬러그와 대표 이미지를 관리한다. 글 제목과 공유용 설명은 MDX 머리말에서 가져온다.

초안 검토 중인 가이드 경로는 검색 색인 대상에서 제외한다. 발행일이 정해지고 검토가 끝난 글을 공개할 때 랜딩 메뉴, 사이트맵, 색인 설정을 함께 반영한다.

## 앱 사용 가이드의 화면 근거

동화 제작 가이드는 [KidStory Flutter](https://github.com/SKHyena/kidstory-flutter)의 `docs/spec.md`와 `lib/views/character_sheet_page.dart`, `lib/views/story_create_page.dart`, `lib/views/story_draft_page.dart`에서 버튼 이름과 동작을 확인한다. 캡처본은 실제 앱 화면으로, 코드에 맞춰 만든 설명용 구성도는 구성도로 표기한다.
