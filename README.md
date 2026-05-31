# 🎙️ VoiceTranslate — Real-Time Voice Translator (English ↔ Finnish)

A sleek, browser-based voice translator that listens to your speech in real time and translates between **English** and **Finnish** instantly. No installs, no API keys — just open and speak.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat&logo=javascript&logoColor=black)

---

## ✨ Features

| Feature | Description |
|---|---|
| 🎤 **Live Voice Input** | Speak naturally — your words are transcribed in real time using the Web Speech API |
| 🔄 **Toggle Direction** | Switch between **English → Finnish** and **Finnish → English** with a single click |
| ⚡ **Instant Translation** | Each spoken phrase is translated immediately via the MyMemory Translation API |
| 📋 **Copy to Clipboard** | One-click copy of the translated text |
| 🕐 **Translation History** | Keeps your last 20 translations with timestamps and direction labels |
| ⌨️ **Keyboard Shortcut** | Press `Space` to start/stop the microphone |

---

## 🚀 How to Use

1. **Open** `index.html` in **Google Chrome** or **Microsoft Edge**
2. **Select direction** — use the toggle button to choose English → Finnish or Finnish → English
3. **Tap the microphone** button (or press `Space`) to start listening
4. **Speak clearly** — your speech appears in the left/top panel in real time
5. **See the translation** appear instantly in the right/bottom panel
6. **Tap the mic again** to stop listening

---

## 🛠️ Technology Stack

- **HTML5** — Semantic structure with accessibility attributes
- **CSS3** — Dark glassmorphism design with animated gradient blobs, micro-animations, and responsive layout
- **JavaScript (Vanilla)** — No frameworks or dependencies
- **Web Speech API** — Browser-native speech recognition for real-time voice-to-text
- **MyMemory Translation API** — Free machine translation service (no API key required)

---

## 📁 Project Structure

```
Translation App/
├── index.html    # Main HTML page
├── index.css     # Design system & styles
├── app.js        # Core application logic
└── README.md     # This file
```

---

## ⚠️ Requirements & Notes

- **Browser**: Google Chrome or Microsoft Edge (Web Speech API is not supported in Firefox/Safari)
- **Microphone**: You must allow microphone access when prompted by the browser
- **Internet**: Required for both speech recognition and translation API calls
- **API Limit**: The free MyMemory API allows ~5,000 characters/day. For heavier use, consider registering for a free API key at [mymemory.translated.net](https://mymemory.translated.net/)

---

## 🎨 Design Highlights

- **Dark glassmorphism** UI with frosted-glass panels
- **Animated background blobs** that float and morph
- **Pulsing microphone** button with live recording indicator
- **Smooth transitions** and hover effects throughout
- **Fully responsive** — works on desktop, tablet, and mobile

---

## 📜 License

This project is open source and available under the [MIT License](LICENSE).
