console.log("Darija Translator content script loaded");

// Debounce function to prevent multiple rapid selections
function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

// Handle text selection
const handleSelection = debounce(() => {
  const selection = window.getSelection()?.toString().trim() || "";
  
  if (!selection || selection.length < 2) return;
  
  chrome.storage.sync.get(['autoSelectEnabled'], (data) => {
    if (data.autoSelectEnabled !== false) { // Default to true if not set
      chrome.runtime.sendMessage({ 
        type: "textSelected", 
        text: selection,
        url: window.location.href
      });
    }
  });
}, 300);

// Listen for selection changes
document.addEventListener('mouseup', handleSelection);
document.addEventListener('keyup', (e) => {
  if (e.ctrlKey || e.metaKey || e.shiftKey) {
    handleSelection();
  }
});

// Also check for existing selection on extension activation
if (window.getSelection()?.toString().trim()) {
  handleSelection();
}