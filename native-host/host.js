#!/opt/homebrew/bin/node

const fs = require('fs');
const path = require('path');

// 로그 파일
const LOG_FILE = path.join(__dirname, 'host.log');

function log(message) {
  const timestamp = new Date().toISOString();
  fs.appendFileSync(LOG_FILE, `[${timestamp}] ${message}\n`);
}

// Native Messaging 메시지 읽기 (동기)
function getMessageSync() {
  // 메시지 길이 읽기 (4 bytes)
  const headerBuffer = Buffer.alloc(4);
  const headerBytesRead = fs.readSync(0, headerBuffer, 0, 4, null);

  if (headerBytesRead !== 4) {
    throw new Error('Failed to read message header');
  }

  const messageLength = headerBuffer.readUInt32LE(0);
  log(`Message length: ${messageLength}`);

  // 메시지 본문 읽기
  const messageBuffer = Buffer.alloc(messageLength);
  const messageBytesRead = fs.readSync(0, messageBuffer, 0, messageLength, null);

  if (messageBytesRead !== messageLength) {
    throw new Error('Failed to read complete message');
  }

  const message = JSON.parse(messageBuffer.toString('utf8'));
  log(`Received message: ${JSON.stringify(message)}`);

  return message;
}

// Native Messaging 메시지 전송
function sendMessage(message) {
  const buffer = Buffer.from(JSON.stringify(message), 'utf8');
  const header = Buffer.alloc(4);
  header.writeUInt32LE(buffer.length, 0);

  process.stdout.write(header);
  process.stdout.write(buffer);

  log(`Sent message: ${JSON.stringify(message)}`);
}

// 설정 로드
function loadConfig() {
  const configPath = path.join(__dirname, '..', 'config.json');
  return JSON.parse(fs.readFileSync(configPath, 'utf8'));
}

// Worktree 생성
async function createWorktree(ticketKey, config) {
  const { execSync } = require('child_process');

  try {
    // 프로젝트 경로 찾기
    const projectPrefix = ticketKey.split('-')[0];
    const projectPath = config.project_mappings[projectPrefix];

    if (!projectPath) {
      throw new Error(`Unknown project prefix: ${projectPrefix}`);
    }

    if (!fs.existsSync(projectPath)) {
      throw new Error(`Project path not found: ${projectPath}`);
    }

    // Worktree 경로
    const worktreeBase = config.worktree_base_dir || 'worktrees';
    const worktreePath = path.join(projectPath, worktreeBase, ticketKey);

    log(`Creating worktree at: ${worktreePath}`);

    // Worktree 이미 존재하는지 확인
    if (!fs.existsSync(worktreePath)) {
      // 디렉토리 생성
      fs.mkdirSync(path.dirname(worktreePath), { recursive: true });

      // Git worktree 생성
      const baseBranch = config.base_branch || 'main';
      execSync(`git worktree add -b ${ticketKey} ${worktreePath} ${baseBranch}`, {
        cwd: projectPath,
        stdio: 'pipe'
      });
      log('Worktree created');
    } else {
      log('Worktree already exists');
    }

    // Claude Code 실행
    const claudeCommand = config.claude_code_command || 'claude';
    const appleScript = `
      tell application "Terminal"
        activate
        do script "cd ${worktreePath} && ${claudeCommand}"
      end tell
    `;

    execSync(`osascript -e '${appleScript}'`);
    log('Claude Code launched');

    return {
      success: true,
      message: 'Worktree created and Claude Code opened',
      path: worktreePath
    };

  } catch (error) {
    log(`Error: ${error.message}`);
    return {
      success: false,
      error: error.message
    };
  }
}

// 메인 함수
async function main() {
  log('=== Native Host started ===');

  try {
    const config = loadConfig();
    log(`Config loaded: ${JSON.stringify(config)}`);

    const message = getMessageSync();

    if (message.action === 'createWorktree') {
      const result = await createWorktree(message.ticketKey, config);
      sendMessage(result);
    } else {
      sendMessage({ success: false, error: `Unknown action: ${message.action}` });
    }

  } catch (error) {
    log(`Fatal error: ${error.message}`);
    sendMessage({ success: false, error: error.message });
  }

  log('=== Native Host ended ===');
  process.exit(0);
}

main();
