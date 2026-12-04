# Contributing to Scripts

Thank you for your interest in contributing to **Scripts**! We welcome bug reports, new script ideas, feature suggestions, and code contributions from the community.

Before contributing, please take a moment to review these guidelines.

For questions, discussions, or general feedback, feel free to contact us via:
- **E-mail:** [hamzabellouchcontact@gmail.com](mailto:hamzabellouchcontact@gmail.com)
- **Social Media:** [Hamza Bellouch Profiles](https://sites.google.com/view/hamzabellouch/)
- **GitHub Issues:** [hamzabellouch/scripts/issues](https://github.com/hamzabellouch/scripts/issues)

---

## 🐛 Bug Reports

When filing a bug report, please check [existing issues](https://github.com/hamzabellouch/scripts/issues) (including closed ones) first to avoid duplicates.

To help us diagnose and fix issues quickly, please provide:
1. **Script Name & Version:** (e.g., `Youtube Dislike/youtube-dislike-return.user.js`, v0.0.1-beta)
2. **Browser & OS:** (e.g., Chrome 124 on Windows 11, Firefox 125 on macOS)
3. **Userscript Manager / Runtime:** (e.g., Tampermonkey v5.1.0, Violentmonkey v2.18)
4. **Target URL / Context:** Link or description of the page/environment where the issue occurs
5. **Console Logs:** Any error messages or warnings from your browser's Developer Tools (`F12` > *Console*)
6. **Steps to Reproduce & Screenshots:** Clear steps describing what happened versus what you expected to happen.

---

## 💡 Feature Requests & New Scripts

Feature suggestions, UI/UX improvements, and new script proposals are always welcome!

- **Repository Scope:** Each script should live in its own dedicated folder (e.g., `Youtube Dislike/`) and remain lightweight, self-contained, and focused on solving a clear problem cleanly.
- **External APIs:** If a script relies on a third-party public API (such as [Return YouTube Dislike API](https://returnyoutubedislikeapi.com/)), note that backend data or estimation models belong to the respective upstream service.

Please search existing issues before submitting a new feature request.

---

## 🛠️ Local Development & Testing

Most scripts in this repository are pure JavaScript userscripts requiring no complex compilation or build tooling:

1. **Fork and Clone the Repository:**
   ```bash
   git clone https://github.com/hamzabellouch/scripts.git
   ```

2. **Load into a Userscript Manager:**
   - Open your Userscript manager dashboard (e.g., **Tampermonkey** or **Violentmonkey**).
   - Create a new script and copy the full code from the target script file (e.g., [`Youtube Dislike/youtube-dislike-return.user.js`](./Youtube%20Dislike/youtube-dislike-return.user.js)), or enable local file access in your extension settings to link directly to your local file.

3. **Test Your Changes:**
   - Verify behavior across all supported pages/routes for that script.
   - Verify compatibility with both **Dark Mode** and **Light Mode** where UI elements are injected.
   - Ensure injected UI elements render cleanly without layout clipping or horizontal overflow.
   - Check the browser Console (`F12`) for any syntax errors or unhandled promise rejections.

---

## 🔀 Pull Requests

1. **Discuss Significant Changes:** If you plan to add a new script or implement a major refactor, please open an issue first to discuss the approach.
2. **Code Cleanliness:** Keep code clean, well-commented, and lightweight without introducing unnecessary external libraries.
3. **Self-Contained:** Ensure each script remains self-contained inside its own directory and compatible with modern Userscript managers or its intended runtime.
4. **Submit Your PR:** Include a clear description of your changes, the script affected, the problem solved, and screenshots or animated GIFs demonstrating the updated UI/behavior.

---

## 🌟 New Contributors

Looking for a place to start? Check our [Issues page](https://github.com/hamzabellouch/scripts/issues) for issues labeled `good first issue` or `help wanted`. Feel free to ask questions on any issue—we're glad to help!
