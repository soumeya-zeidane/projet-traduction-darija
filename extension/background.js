
chrome.runtime.onInstalled.addListener(() => {
  
  if (chrome.sidePanel && chrome.sidePanel.setPanelBehavior) {
    chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true });
  }
});

chrome.action.onClicked.addListener(async () => {
  if (chrome.sidePanel && chrome.sidePanel.open) {
    await chrome.sidePanel.open();
  }
});