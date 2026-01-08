const API_BASE = 'http://localhost:8080/translation-project/rest/translate';

document.addEventListener("DOMContentLoaded", () => {
  const loginScreen = document.getElementById('loginScreen');
  const translatorScreen = document.getElementById('translatorScreen');
  const loginBtn = document.getElementById('loginBtn');
  const usernameInput = document.getElementById('username');
  const passwordInput = document.getElementById('password');
  const loginMessage = document.getElementById('loginMessage');

  const input = document.getElementById("inputText");
  const output = document.getElementById("output");
  const translateBtn = document.getElementById("translate");
  const toggle = document.getElementById("autoSelectToggle");

  let autoSelectEnabled = true;
  let isTranslating = false;
  let authHeader = '';

  // Load saved toggle
  chrome.storage.sync.get(['autoSelectEnabled'], (data) => {
    autoSelectEnabled = data.autoSelectEnabled ?? true;
    if (toggle) toggle.checked = autoSelectEnabled;
  });

  if (toggle) {
    toggle.addEventListener("change", (e) => {
      autoSelectEnabled = e.target.checked;
      chrome.storage.sync.set({ autoSelectEnabled });
    });
  }

  // LOGIN button click
  loginBtn.addEventListener('click', async () => {
    const username = usernameInput.value.trim();
    const password = passwordInput.value.trim();

    if (!username || !password) {
      loginMessage.textContent = "Enter username and password.";
      loginMessage.style.color = 'red';
      return;
    }

    authHeader = 'Basic ' + btoa(username + ':' + password);

    // Test login by calling the API with empty text
    try {
      const res = await fetch(`${API_BASE}?text=test`, {
        method: 'GET',
        headers: {
          'Authorization': authHeader,
          'Accept': 'application/json',
          'Content-Type': 'application/json'
        }
      });

      if (res.status === 401) {
        loginMessage.textContent = "Invalid credentials!";
        loginMessage.style.color = 'red';
      } else {
        loginMessage.textContent = "Login successful!";
        loginMessage.style.color = 'green';

        // Show translator and hide login
        loginScreen.style.display = 'none';
        translatorScreen.style.display = 'block';
      }

    } catch (e) {
      loginMessage.textContent = "Error connecting to server.";
      loginMessage.style.color = 'red';
    }
  });

  // Handle messages from content script
  chrome.runtime.onMessage.addListener((msg) => {
    if (msg.type === "textSelected" && autoSelectEnabled && input) {
      input.value = msg.text;
      if (msg.text.length > 0) translateText(msg.text);
    }
  });

  // Translate button
  translateBtn.addEventListener('click', async () => {
    const text = input?.value.trim();
    if (!text) {
      output.textContent = 'Please enter text to translate';
      return;
    }
    await translateText(text);
  });

 async function translateText(text) {
  if (!authHeader) {
    showMessage('You must log in first', 'error');
    return;
  }

  try {
    const url = `${API_BASE}?text=${encodeURIComponent(text)}&to=darijaArabic`;
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': authHeader,
        'Accept': 'application/json'
      }
    });

    if (!response.ok) {
      if (response.status === 401) throw new Error('Invalid credentials!');
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    if (data.error) throw new Error(data.error);

    output.textContent = data.translation || JSON.stringify(data, null, 2);
    output.className = 'success';

  } catch (error) {
    output.innerHTML = `<strong>Error:</strong> ${error.message}`;
    output.className = 'error';
  } finally {
    isTranslating = false;
    translateBtn.disabled = false;
    translateBtn.textContent = 'Translate to Darija';
  }
}

});
