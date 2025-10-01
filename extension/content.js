// Jira 페이지에 "Create Worktree" 버튼 추가
(function() {
  'use strict';

  // 티켓 번호 추출
  function getTicketKey() {
    const match = window.location.pathname.match(/\/browse\/([A-Z]+-\d+)/);
    return match ? match[1] : null;
  }

  // 버튼 생성 및 추가
  function addWorktreeButton() {
    const ticketKey = getTicketKey();
    if (!ticketKey) {
      console.log('Jira Worktree: No ticket key found');
      return;
    }

    // 이미 버튼이 있으면 중복 생성 방지
    if (document.getElementById('whatap-worktree-button')) {
      console.log('Jira Worktree: Button already exists');
      return;
    }

    // 버튼 생성 (floating 형태)
    const button = document.createElement('button');
    button.id = 'whatap-worktree-button';
    button.textContent = '🌳 Create Worktree';
    button.style.cssText = `
      position: fixed;
      top: 80px;
      right: 20px;
      z-index: 9999;
      padding: 12px 20px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      border: none;
      border-radius: 6px;
      cursor: pointer;
      font-size: 14px;
      font-weight: 600;
      transition: all 0.3s ease;
      box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
    `;

    // 호버 효과
    button.addEventListener('mouseenter', () => {
      button.style.transform = 'translateY(-2px) scale(1.05)';
      button.style.boxShadow = '0 6px 20px rgba(102, 126, 234, 0.6)';
    });
    button.addEventListener('mouseleave', () => {
      button.style.transform = 'translateY(0) scale(1)';
      button.style.boxShadow = '0 4px 12px rgba(102, 126, 234, 0.4)';
    });

    // 클릭 이벤트
    button.addEventListener('click', async () => {
      button.disabled = true;
      button.textContent = '⏳ Creating...';

      try {
        // background script로 메시지 전송
        chrome.runtime.sendMessage({
          action: 'createWorktree',
          ticketKey: ticketKey
        }, (response) => {
          if (chrome.runtime.lastError) {
            console.error('Extension error:', chrome.runtime.lastError);
            alert(`❌ Extension Error: ${chrome.runtime.lastError.message}`);
            button.disabled = false;
            button.textContent = '🌳 Create Worktree';
            return;
          }

          if (response && response.success) {
            button.textContent = '✅ Success!';
            button.style.background = 'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)';
            setTimeout(() => {
              button.textContent = '🌳 Create Worktree';
              button.style.background = 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
              button.disabled = false;
            }, 3000);
          } else {
            const errorMsg = response?.error || 'Unknown error';
            alert(`❌ Failed: ${errorMsg}`);
            button.disabled = false;
            button.textContent = '🌳 Create Worktree';
          }
        });
      } catch (error) {
        console.error('Button click error:', error);
        alert(`❌ Error: ${error.message}`);
        button.disabled = false;
        button.textContent = '🌳 Create Worktree';
      }
    });

    // 버튼을 body에 직접 추가 (floating)
    document.body.appendChild(button);
    console.log(`Jira Worktree: Button added for ticket ${ticketKey}`);
  }

  // 페이지 로드 완료 후 버튼 추가
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', addWorktreeButton);
  } else {
    addWorktreeButton();
  }

  // Jira SPA 페이지 전환 감지 (MutationObserver)
  const observer = new MutationObserver(() => {
    addWorktreeButton();
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true
  });
})();
