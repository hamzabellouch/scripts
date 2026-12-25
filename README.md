# Scripts

<h3 align="center">A curated collection of lightweight, clean, and practical userscripts & automation scripts.</h3>

<p align="center">
A unified repository bringing together useful browser userscripts and productivity scripts in one place.
</p>

<img width="6000" height="3375" alt="Scripts" src="https://github.com/user-attachments/assets/e9cd6443-648e-4480-9631-e6ef378638d9" />


## Overview

**Scripts** is an open-source collection of lightweight, self-contained scripts—primarily browser userscripts—designed to enhance everyday web experiences with clean UI integration, smooth animations, and zero bloat.

Instead of maintaining a separate repository for each individual script, this repository organizes all scripts in dedicated folders for easy discovery, installation, and maintenance.

## 📦 Available Scripts

| Script | Category | Description | Path |
| :--- | :--- | :--- | :--- |
| **YouTube Dislike Return** | Userscript | Restores YouTube dislike counts with live reactive voting, rolling animations, and background polling for standard videos and Shorts. | [`youtube-dislike-return.user.js`](./Youtube%20Dislike/youtube-dislike-return.user.js) |
| **Clean URLs** | Userscript | Automatically strips tracking parameters (`utm_*`, `fbclid`, `gclid`, `si`, etc.) from page URLs, links, and copied URLs while preserving OAuth/auth flows. | [`clean-urls.user.js`](./Clean%20URLs/clean-urls.user.js) |
| **Password Reveal & Allow Paste** | Userscript | Adds a non-intrusive Shadow DOM reveal toggle (`Alt+V` or eye icon) to password fields and unblocks paste/copy/cut restrictions on input fields. | [`password-reveal-allow-paste.user.js`](./Password%20Reveal/password-reveal-allow-paste.user.js) |
| **Page Word & Character Counter** | Userscript | Displays a sleek bottom-right capsule showing the total word and character count of the current page (and selected text when highlighted). | [`word-counter.user.js`](./Word%20Counter/word-counter.user.js) |
| **Universal Unit Converter** | Userscript | Select any measurement (length, weight, temperature, power, speed, volume, area, data, pressure, time) to open a conversion table above the text (`⇄ Convert` or `Alt+U`). | [`unit-converter.user.js`](./Unit%20Converter/unit-converter.user.js) |

## Installation Guide (Userscripts)

### Step 1: Install the Local Userscript Manager
Install our own lightweight, privacy-first, 100% local userscript manager extension without relying on third-party extensions:
* **[Userscript-Ex](https://github.com/hamzabellouch/userscript-ex)** (Official Local Extension)

### Step 2: Add a Script
1. Browse this repository and open the `.user.js` file of the script you want to install (for example, [`Youtube Dislike/youtube-dislike-return.user.js`](./Youtube%20Dislike/youtube-dislike-return.user.js)).
2. Copy the full script code (or import it directly into **[Userscript-Ex](https://github.com/hamzabellouch/userscript-ex)**).
3. Save and enable the script inside the extension.

### Step 3: Enjoy
Visit the target website (e.g., [YouTube](https://www.youtube.com) for *YouTube Dislike Return*) and the script will run automatically.

> [!NOTE]
> Each script in this repository is self-contained and operates with minimal permissions. Please check individual script headers (`@match`, `@grant`, `@connect`) for details on where and how each script runs.

### <a name="Copyright©2027"></a> Copyright © 2027

Thank you for checking out **Scripts**. If you have any feedback, script requests, or suggestions, feel free to contact us:
hamzabellouchcontact@gmail.com

Stay connected and follow us on:  
[WhatsApp](https://whatsapp.com/channel/0029Vb7MArw0LKZMpjjqOk2P) | [Facebook](https://facebook.com/hamzabellouch0) | [Instagram](https://instagram.com/hamzabellouch0) | [Twitter](https://twitter.com/hamzabellouch0) | [Telegram](https://t.me/hammzabellouch) | [LinkedIn](https://www.linkedin.com/in/hamzabellouch)
