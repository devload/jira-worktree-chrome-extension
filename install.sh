#!/bin/bash
# Jira Worktree Chrome Extension 설치 스크립트

set -e

PROJECT_DIR="$HOME/Documents/chromeExtensionWorkspace"
NATIVE_HOST_DIR="$PROJECT_DIR/native-host"
CHROME_NATIVE_HOSTS_DIR="$HOME/Library/Application Support/Google/Chrome/NativeMessagingHosts"

echo "🚀 Installing Jira Worktree Chrome Extension..."

# 1. Native Messaging Host 디렉토리 생성
echo "📁 Creating Native Messaging Hosts directory..."
mkdir -p "$CHROME_NATIVE_HOSTS_DIR"

# 2. Python 스크립트 실행 권한 확인
echo "🔐 Setting executable permissions..."
chmod +x "$NATIVE_HOST_DIR/jira_worktree_host.py"

# 3. Native Host manifest 복사 (임시로 EXTENSION_ID_PLACEHOLDER 유지)
echo "📋 Copying Native Host manifest..."
cp "$NATIVE_HOST_DIR/com.whatap.jira.worktree.json" "$CHROME_NATIVE_HOSTS_DIR/"

echo ""
echo "✅ Installation complete!"
echo ""
echo "📝 Next steps:"
echo ""
echo "1. Chrome에서 Extension 로드:"
echo "   - Chrome 주소창에 입력: chrome://extensions/"
echo "   - '개발자 모드' 활성화 (우측 상단 토글)"
echo "   - '압축해제된 확장 프로그램을 로드합니다' 클릭"
echo "   - 폴더 선택: $PROJECT_DIR/extension"
echo ""
echo "2. Extension ID 확인 및 설정:"
echo "   - chrome://extensions/ 페이지에서 'ID' 복사"
echo "   - 다음 파일 수정: $CHROME_NATIVE_HOSTS_DIR/com.whatap.jira.worktree.json"
echo "   - 'EXTENSION_ID_PLACEHOLDER'를 실제 Extension ID로 변경"
echo ""
echo "3. 설정 파일 커스터마이징 (선택사항):"
echo "   - 파일: $PROJECT_DIR/config.json"
echo "   - project_mappings: Jira 프로젝트 prefix와 workspace 경로 매핑"
echo "   - worktree_base_dir: worktree 생성 위치 (프로젝트 루트 기준)"
echo "   - base_branch: worktree 생성 시 기준 브랜치"
echo "   - claude_code_command: Claude Code 실행 명령어"
echo ""
echo "4. 테스트:"
echo "   - Jira 티켓 페이지 방문: https://whatap-labs.atlassian.net/browse/MOBILE-123"
echo "   - '🌳 Create Worktree' 버튼 확인"
echo "   - 버튼 클릭 → worktree 생성 및 Claude Code 실행"
echo ""
echo "🔧 Icon 추가 (선택사항):"
echo "   - 48x48 PNG 파일을 다음 경로에 저장: $PROJECT_DIR/extension/icon.png"
echo "   - favicon.io 등에서 생성 가능"
echo ""
echo "📊 디버깅:"
echo "   - Chrome Extension 에러: chrome://extensions/ → 'Errors' 버튼"
echo "   - Native Host 로그: Console.app에서 'Chrome' 검색"
echo "   - Python 스크립트 로그: stderr 출력 확인"
echo ""
