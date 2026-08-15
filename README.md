# AI OCR Scanner 📄🤖

An open-source, production-ready React Native application for AI-powered Image-to-Text Optical Character Recognition. Built with Expo, NativeWind, and the OpenRouter API (Google Gemini), it instantly extracts structured text and JSON data from any document or image.

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)
[![React Native](https://img.shields.io/badge/React_Native-0.74+-blue?logo=react)](https://reactnative.dev/)
[![Expo](https://img.shields.io/badge/Expo-51+-black?logo=expo)](https://expo.dev/)

## Features ✨

- **📸 Camera & Gallery Support**: Take a photo or pick an existing image using Expo Camera and Image Picker.
- **⚡ Image Compression**: Automatically compresses images to reduce bandwidth and API latency.
- **🧠 AI-Powered OCR**: Uses Google Gemini (via OpenRouter) to extract highly accurate text.
- **📊 Structured JSON Output**: Not just raw text! The AI understands the context and provides structured data (e.g., forms, receipts, ledgers).
- **🎤 Voice Dictation**: Customize your AI prompt using voice dictation via `expo-speech-recognition`.
- **💾 Export Options**: Export your structured data to CSV or PDF (with cross-platform support including Web).
- **🌓 Dark Mode**: Full Dark Mode support built with NativeWind and Tailwind CSS.
- **📋 Copy to Clipboard**: Easily copy results for quick sharing.
- **📱 Clean Architecture**: Separation of concerns using hooks, services, and Zustand for state management.

## Tech Stack 🛠️

- **Framework**: [React Native](https://reactnative.dev/) & [Expo Router](https://docs.expo.dev/router/introduction/)
- **Styling**: [NativeWind (Tailwind CSS v4)](https://www.nativewind.dev/)
- **State Management**: [Zustand](https://zustand-demo.pmnd.rs/)
- **AI/LLM API**: [OpenRouter (Google Gemini 2.5 Pro)](https://openrouter.ai/)
- **Icons**: [Lucide React Native](https://lucide.dev/)

## Folder Structure 📂

```
src/
├── app/          # Expo Router Pages (index, camera, result)
├── tw/           # NativeWind CSS Wrappers
├── store/        # Zustand State Management
├── services/     # API integration & Image compression
├── hooks/        # Custom React Hooks
└── assets/       # Icons and Splash Screens
```

## Installation & Setup 🚀

1. **Clone the repository:**
   ```bash
   git clone https://github.com/krishnavmk/ai-ocr-scanner.git
   cd ai-ocr-scanner
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Environment Setup:**
   Copy the example environment file and add your OpenRouter API Key.
   ```bash
   cp .env.example .env
   ```
   Open `.env` and set `EXPO_PUBLIC_OPENROUTER_API_KEY=your_api_key_here`.

4. **Run the App:**
   ```bash
   npm run ios
   # OR
   npm run android
   ```

## Screenshots & Demo 📱

*(Replace these placeholders with actual screenshots and GIFs of the application)*

| Home Screen | Camera Scan | Result Output |
| :---: | :---: | :---: |
| ![Home](https://via.placeholder.com/250x500.png?text=Home+Screen) | ![Camera](https://via.placeholder.com/250x500.png?text=Camera+View) | ![Result](https://via.placeholder.com/250x500.png?text=Result+Output) |

## Future Improvements 🗺️

- [ ] Add offline OCR support using MLKit fallback.
- [ ] Support PDF document scanning.
- [x] Add history tab for previous scans.
- [x] Export to CSV/PDF.

## Contributing 🤝

Contributions, issues, and feature requests are welcome! See our [Contributing Guide](CONTRIBUTING.md) and [Code of Conduct](CODE_OF_CONDUCT.md).

## License 📄

This project is [MIT](LICENSE) licensed.
