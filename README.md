# 🌳 Jira Worktree Creator - Chrome Extension

Jira 티켓 페이지에서 클릭 한 번으로 git worktree를 생성하고 Claude Code를 자동으로 실행하는 Chrome Extension입니다.

![Jira Worktree Button](screenshot.png)

## ✨ 주요 기능

- 🎯 **Jira 통합**: Jira 티켓 페이지에 floating 버튼 자동 추가
- 🌿 **Git Worktree 자동 생성**: 티켓 번호로 브랜치 및 worktree 자동 생성
- 🤖 **Claude Code 자동 실행**: Terminal 새 창에서 해당 worktree로 Claude Code 실행
- ⚙️ **설정 파일 기반**: JSON으로 프로젝트 매핑, 브랜치, 명령어 등 커스터마이징 가능
- ⚡ **실시간 로깅**: 모든 작업 과정이 로그 파일로 기록

## 🎬 데모

1. Jira 티켓 페이지 방문 (예: `https://whatap-labs.atlassian.net/browse/MOBILEMON-77`)
2. 우측 상단의 **🌳 Create Worktree** 버튼 클릭
3. 자동으로:
   - Git worktree 생성: `/path/to/project/worktrees/MOBILEMON-77`
   - 브랜치 생성: `MOBILEMON-77`
   - Terminal에서 Claude Code 실행

## 📦 설치

### 1. 레포지토리 클론

```bash
git clone https://github.com/YOUR_USERNAME/jira-worktree-chrome-extension.git
cd jira-worktree-chrome-extension
```

### 2. 설치 스크립트 실행

```bash
./install.sh
```

### 3. Chrome Extension 로드

1. Chrome 주소창에 입력: `chrome://extensions/`
2. 우측 상단 **'개발자 모드'** 활성화
3. **'압축해제된 확장 프로그램을 로드합니다'** 클릭
4. 폴더 선택: `extension` 디렉토리

### 4. Extension ID 설정

1. `chrome://extensions/` 페이지에서 Extension **'ID'** 복사
2. 다음 파일 편집:
   ```bash
   nano ~/Library/Application\ Support/Google/Chrome/NativeMessagingHosts/com.whatap.jira.worktree.json
   ```
3. `EXTENSION_ID_PLACEHOLDER`를 실제 Extension ID로 변경

### 5. Chrome 완전 재시작

```bash
pkill -x "Google Chrome"
# Chrome 재실행
```

## ⚙️ 설정

`config.json` 파일 수정:

```json
{
  "project_mappings": {
    "MOBILE": "/Users/devload/whatap/ios_workspace",
    "MOBILEMON": "/Users/devload/whatap/ios_workspace",
    "AND": "/Users/devload/whatap/android_workspace"
  },
  "worktree_base_dir": "worktrees",
  "base_branch": "main",
  "claude_code_command": "claude"
}
```

### 설정 항목

| 항목 | 설명 | 예시 |
|------|------|------|
| `project_mappings` | Jira 프로젝트 prefix와 workspace 경로 매핑 | `"MOBILE": "/path/to/ios"` |
| `worktree_base_dir` | worktree 생성 위치 (프로젝트 루트 기준) | `"worktrees"` |
| `base_branch` | worktree 생성 시 기준 브랜치 | `"main"`, `"develop"` |
| `claude_code_command` | Claude Code 실행 명령어 | `"claude"` |

## 🏗️ 프로젝트 구조

```
jira-worktree-chrome-extension/
├── extension/              # Chrome Extension
│   ├── manifest.json      # Extension 설정
│   ├── content.js         # Jira 페이지 버튼 추가
│   ├── background.js      # Native Messaging 통신
│   └── icon.png           # Extension 아이콘
├── native-host/           # Native Host (Node.js)
│   ├── host.js            # 메인 Native Host 스크립트
│   └── com.whatap.jira.worktree.json  # Native Host manifest
├── config.json            # 사용자 설정 파일
├── install.sh             # 설치 스크립트
└── README.md              # 이 파일
```

## 🔧 작동 원리

```
[Jira 페이지]
    ↓ 버튼 클릭
[content.js] → 티켓 번호 추출 (예: MOBILEMON-77)
    ↓ chrome.runtime.sendMessage
[background.js] → Native Messaging 연결
    ↓ chrome.runtime.connectNative
[host.js] → 설정 로드 & 프로젝트 경로 확인
    ↓ execSync: git worktree add
[Git Worktree 생성]
    ↓ osascript: Terminal 실행
[Claude Code 실행] → Terminal 새 창
    ↓ 결과 반환
[Jira 페이지] → 성공/실패 표시
```

## 🐛 문제 해결

### 버튼이 보이지 않음

- Extension이 활성화되어 있는지 확인: `chrome://extensions/`
- Jira URL이 올바른지 확인: `https://*.atlassian.net/browse/*`
- 페이지 새로고침

### "Native host has exited" 에러

1. **Native Host manifest 경로 확인**:
   ```bash
   cat ~/Library/Application\ Support/Google/Chrome/NativeMessagingHosts/com.whatap.jira.worktree.json
   ```

2. **스크립트 실행 권한 확인**:
   ```bash
   ls -l native-host/host.js
   # -rwxr-xr-x 이어야 함
   ```

3. **Chrome 완전 재시작**:
   ```bash
   pkill -x "Google Chrome"
   ```

4. **로그 확인**:
   ```bash
   cat native-host/host.log
   ```

### "Unknown project prefix" 에러

`config.json`에 해당 프로젝트 prefix 추가:

```json
{
  "project_mappings": {
    "YOUR_PREFIX": "/path/to/workspace"
  }
}
```

### Git worktree 실패

- 프로젝트 경로가 git 저장소인지 확인
- `base_branch`가 존재하는지 확인
- 이미 같은 이름의 worktree가 있는지 확인:
  ```bash
  git worktree list
  ```

## 📋 요구사항

- macOS (Apple Silicon 또는 Intel)
- Chrome 브라우저
- Node.js 14+ (Homebrew로 설치 권장)
- Git
- Claude Code CLI

## 🔄 업데이트

### 설정 파일만 수정한 경우
변경사항이 즉시 반영됩니다. Chrome 재시작 불필요.

### Extension 코드 수정한 경우
`chrome://extensions/` → Extension 카드의 **'새로고침'** 버튼 클릭

### Native Host 코드 수정한 경우
Chrome 완전 종료 후 재시작 필요

## 📝 새 프로젝트 추가하기

`config.json`에 새 매핑 추가:

```json
{
  "project_mappings": {
    "MOBILE": "/Users/devload/whatap/ios_workspace",
    "AND": "/Users/devload/whatap/android_workspace",
    "WEB": "/Users/devload/whatap/web_workspace",      // 추가
    "BACKEND": "/Users/devload/whatap/backend"          // 추가
  }
}
```

## 🧹 제거 방법

```bash
# Native Host manifest 제거
rm ~/Library/Application\ Support/Google/Chrome/NativeMessagingHosts/com.whatap.jira.worktree.json

# Chrome Extension 제거
# chrome://extensions/ → Extension → '삭제'

# 프로젝트 파일 제거
rm -rf ~/Documents/chromeExtensionWorkspace
```

## 🤝 기여

이슈 및 개선 제안 환영합니다!

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 라이센스

MIT License

## 🙏 감사

- Chrome Native Messaging API
- Node.js
- Git Worktree

## 📧 문의

WhatAp Labs - https://whatap-labs.atlassian.net/

---

**Made with ❤️ for developers who love automation**
