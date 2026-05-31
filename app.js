/**
 * VoiceTranslate — Real-time voice translator (English ↔ Finnish)
 * Uses Web Speech API for recognition and MyMemory API for translation.
 */

(function () {
  'use strict';

  // ─── State ───────────────────────────────────────────────────────
  let isEnToFi = true;          // true = EN→FI, false = FI→EN
  let isListening = false;
  let recognition = null;
  let finalTranscript = '';
  let translationCache = {};    // simple cache to avoid duplicate API calls
  let debounceTimer = null;
  let history = [];

  // ─── DOM Elements ────────────────────────────────────────────────
  const langFromLabel = document.getElementById('lang-from-label');
  const langToLabel = document.getElementById('lang-to-label');
  const toggleBtn = document.getElementById('toggle-direction-btn');
  const directionHint = document.getElementById('direction-hint');
  const sourcePanel = document.getElementById('source-panel');
  const sourceTextArea = document.getElementById('source-text-area');
  const sourcePlaceholder = document.getElementById('source-placeholder');
  const translationTextArea = document.getElementById('translation-text-area');
  const translationPlaceholder = document.getElementById('translation-placeholder');
  const liveBadge = document.getElementById('live-badge');
  const micBtn = document.getElementById('mic-btn');
  const micIcon = micBtn.querySelector('.mic-icon');
  const stopIcon = micBtn.querySelector('.stop-icon');
  const micStatus = document.getElementById('mic-status');
  const copyBtn = document.getElementById('copy-btn');
  const historyList = document.getElementById('history-list');
  const historyEmpty = document.getElementById('history-empty');
  const toast = document.getElementById('toast');

  // ─── Check browser support ──────────────────────────────────────
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    document.querySelector('.mic-section').innerHTML =
      '<div class="error-message">Your browser does not support the Web Speech API.<br>Please use <strong>Google Chrome</strong> or <strong>Microsoft Edge</strong>.</div>';
    return;
  }

  // ─── Initialize Speech Recognition ──────────────────────────────
  function createRecognition() {
    recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;
    updateRecognitionLang();

    recognition.onstart = () => {
      isListening = true;
      micBtn.classList.add('listening');
      micIcon.classList.add('hidden');
      stopIcon.classList.remove('hidden');
      liveBadge.classList.add('visible');
      sourcePanel.classList.add('active');
      micStatus.textContent = 'Listening…';
      micStatus.classList.add('active');
    };

    recognition.onend = () => {
      if (isListening) {
        // Auto-restart if user hasn't stopped
        try { recognition.start(); } catch (e) { /* ignore */ }
        return;
      }
      micBtn.classList.remove('listening');
      micIcon.classList.remove('hidden');
      stopIcon.classList.add('hidden');
      liveBadge.classList.remove('visible');
      sourcePanel.classList.remove('active');
      micStatus.textContent = 'Tap to start';
      micStatus.classList.remove('active');
    };

    recognition.onerror = (event) => {
      console.error('Speech recognition error:', event.error);
      if (event.error === 'not-allowed') {
        showToast('⚠️ Microphone access denied. Please allow microphone permissions.');
        stopListening();
      } else if (event.error === 'no-speech') {
        // Ignore, will auto-restart
      } else if (event.error === 'network') {
        showToast('⚠️ Network error. Check your connection.');
      }
    };

    recognition.onresult = (event) => {
      let interim = '';
      let newFinal = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          newFinal += transcript;
        } else {
          interim += transcript;
        }
      }

      if (newFinal) {
        finalTranscript += newFinal;
        // Add to history and translate the final chunk
        translateAndDisplay(newFinal.trim(), finalTranscript);
      }

      // Update source panel with current text
      updateSourceDisplay(finalTranscript, interim);
    };
  }

  function updateRecognitionLang() {
    if (recognition) {
      recognition.lang = isEnToFi ? 'en-US' : 'fi-FI';
    }
  }

  // ─── Display Functions ──────────────────────────────────────────
  function updateSourceDisplay(final, interim) {
    let html = '';
    if (final) {
      html += `<span class="source-text">${escapeHtml(final)}</span>`;
    }
    if (interim) {
      html += `<span class="interim-text"> ${escapeHtml(interim)}</span>`;
    }
    if (!final && !interim) {
      html = `<p class="placeholder-text">Press the microphone button and start speaking…</p>`;
    }
    sourceTextArea.innerHTML = html;
    // Auto-scroll to bottom
    sourceTextArea.scrollTop = sourceTextArea.scrollHeight;
  }

  // ─── Translation ────────────────────────────────────────────────
  let currentTranslation = '';

  async function translateAndDisplay(newChunk, fullText) {
    const langPair = isEnToFi ? 'en|fi' : 'fi|en';
    const cacheKey = `${langPair}:${newChunk}`;

    // Check cache
    if (translationCache[cacheKey]) {
      currentTranslation += (currentTranslation ? ' ' : '') + translationCache[cacheKey];
      displayTranslation(currentTranslation);
      addToHistory(newChunk, translationCache[cacheKey], isEnToFi ? 'EN → FI' : 'FI → EN');
      return;
    }

    try {
      const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(newChunk)}&langpair=${langPair}`;
      const response = await fetch(url);
      const data = await response.json();

      if (data.responseStatus === 200 && data.responseData) {
        const translated = data.responseData.translatedText;
        translationCache[cacheKey] = translated;
        currentTranslation += (currentTranslation ? ' ' : '') + translated;
        displayTranslation(currentTranslation);
        addToHistory(newChunk, translated, isEnToFi ? 'EN → FI' : 'FI → EN');
      } else {
        displayTranslation(currentTranslation + ' [translation error]');
      }
    } catch (err) {
      console.error('Translation error:', err);
      displayTranslation(currentTranslation + ' [network error]');
    }
  }

  function displayTranslation(text) {
    if (text) {
      translationTextArea.innerHTML = `<span class="translation-text">${escapeHtml(text)}</span>`;
    } else {
      translationTextArea.innerHTML = `<p class="placeholder-text">Translation will appear here…</p>`;
    }
    translationTextArea.scrollTop = translationTextArea.scrollHeight;
  }

  // ─── History ────────────────────────────────────────────────────
  function addToHistory(original, translated, direction) {
    if (!original.trim()) return;

    const item = { original, translated, direction, time: new Date() };
    history.unshift(item);
    if (history.length > 20) history.pop(); // Keep max 20

    renderHistory();
  }

  function renderHistory() {
    if (history.length === 0) {
      historyEmpty.style.display = '';
      return;
    }
    historyEmpty.style.display = 'none';

    // Build HTML for items not yet rendered
    let html = '';
    for (const item of history) {
      const timeStr = item.time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      html += `
        <div class="history-item">
          <span class="history-original">${escapeHtml(item.original)}</span>
          <span class="history-translated">${escapeHtml(item.translated)}</span>
          <div class="history-meta">
            <span class="history-direction">${item.direction}</span>
            <span>${timeStr}</span>
          </div>
        </div>`;
    }
    historyList.innerHTML = html + (history.length === 0 ? `<p class="history-empty" id="history-empty">No translations yet.</p>` : '');
  }

  // ─── Controls ───────────────────────────────────────────────────
  function startListening() {
    finalTranscript = '';
    currentTranslation = '';
    updateSourceDisplay('', '');
    displayTranslation('');

    createRecognition();
    try {
      recognition.start();
    } catch (e) {
      console.error('Failed to start recognition:', e);
      showToast('⚠️ Could not start microphone. Try again.');
    }
  }

  function stopListening() {
    isListening = false;
    if (recognition) {
      recognition.stop();
      recognition = null;
    }
    micBtn.classList.remove('listening');
    micIcon.classList.remove('hidden');
    stopIcon.classList.add('hidden');
    liveBadge.classList.remove('visible');
    sourcePanel.classList.remove('active');
    micStatus.textContent = 'Tap to start';
    micStatus.classList.remove('active');
  }

  function toggleDirection() {
    // Stop listening when switching
    if (isListening) stopListening();

    isEnToFi = !isEnToFi;
    toggleBtn.classList.toggle('flipped');

    if (isEnToFi) {
      langFromLabel.textContent = 'English';
      langToLabel.textContent = 'Finnish';
      directionHint.textContent = 'Speaking in English → Translating to Finnish';
    } else {
      langFromLabel.textContent = 'Finnish';
      langToLabel.textContent = 'English';
      directionHint.textContent = 'Speaking in Finnish → Translating to English';
    }

    // Reset panels
    finalTranscript = '';
    currentTranslation = '';
    updateSourceDisplay('', '');
    displayTranslation('');

    showToast(isEnToFi ? '🇬🇧 → 🇫🇮 English to Finnish' : '🇫🇮 → 🇬🇧 Finnish to English');
  }

  // ─── Copy to Clipboard ─────────────────────────────────────────
  async function copyTranslation() {
    if (!currentTranslation) {
      showToast('Nothing to copy yet.');
      return;
    }
    try {
      await navigator.clipboard.writeText(currentTranslation);
      showToast('✅ Copied to clipboard!');
    } catch {
      showToast('Failed to copy.');
    }
  }

  // ─── Toast ──────────────────────────────────────────────────────
  let toastTimeout;
  function showToast(message) {
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => toast.classList.remove('show'), 2500);
  }

  // ─── Utility ────────────────────────────────────────────────────
  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  // ─── Event Listeners ───────────────────────────────────────────
  micBtn.addEventListener('click', () => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  });

  toggleBtn.addEventListener('click', toggleDirection);
  copyBtn.addEventListener('click', copyTranslation);

  // Keyboard shortcut: Space to toggle mic
  document.addEventListener('keydown', (e) => {
    if (e.code === 'Space' && e.target === document.body) {
      e.preventDefault();
      micBtn.click();
    }
  });

})();
