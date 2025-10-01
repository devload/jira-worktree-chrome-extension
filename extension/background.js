// Background script - Native Messaging 통신 담당
const NATIVE_HOST_NAME = 'com.whatap.jira.worktree';

// Content script로부터 메시지 수신
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'createWorktree') {
    console.log('Background: Received createWorktree request for', request.ticketKey);

    // Native Host와 통신
    const port = chrome.runtime.connectNative(NATIVE_HOST_NAME);

    let responseReceived = false;

    port.onMessage.addListener((response) => {
      console.log('Background: Received response from native host', response);
      responseReceived = true;
      sendResponse(response);
      port.disconnect();
    });

    port.onDisconnect.addListener(() => {
      console.log('Background: Native host disconnected');
      if (!responseReceived) {
        const error = chrome.runtime.lastError;
        console.error('Background: Disconnect error', error);
        sendResponse({
          success: false,
          error: error ? error.message : 'Native host disconnected without response'
        });
      }
    });

    // Native Host로 메시지 전송
    try {
      port.postMessage({
        action: 'createWorktree',
        ticketKey: request.ticketKey
      });
      console.log('Background: Message sent to native host');
    } catch (error) {
      console.error('Background: Error sending message', error);
      sendResponse({
        success: false,
        error: error.message
      });
    }

    // 비동기 응답을 위해 true 반환
    return true;
  }
});

console.log('Jira Worktree Background Script loaded');
