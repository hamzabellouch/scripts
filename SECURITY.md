# Security Policy

## Supported Scripts & Versions

The latest versions of all scripts in the **Scripts** repository are actively supported with security, privacy, and stability updates.

| Script / Version | Supported          |
| ---------------- | ------------------ |
| Latest (`main`)  | :white_check_mark: |
| Older / Modified | :x:                |



## Reporting a Vulnerability

If you discover a security vulnerability, privacy issue, unauthorized network activity, or any issue that could negatively affect users or browsing security in any script in this repository, please report it responsibly.

### Before Reporting
Please make sure that:
- The issue is reproducible
- You are using the latest version of the affected script from this repository
- You are using a supported Userscript manager (e.g., Tampermonkey, Violentmonkey) on an updated modern browser (for browser userscripts)
- The issue is not caused by conflicting third-party extensions or modified script versions

### How to Report
You can report vulnerabilities through:
- GitHub Issues (for non-sensitive reports and general bug reports)
- E-mail: hamzabellouchcontact@gmail.com / [Forms](https://docs.google.com/forms/d/e/1FAIpQLScaAdUiRxnYWBUsmjalZ8iN_RJbrGPTV4XF7p0RRYar41gktQ/viewform?usp=publish-editor) for sensitive vulnerabilities or security concerns

When reporting, please include:
- Name and version of the affected script
- Browser name and version (e.g., Chrome, Firefox, Edge)
- Userscript manager name and version (e.g., Tampermonkey, Violentmonkey), if applicable
- Detailed steps to reproduce the issue
- Console logs (F12 Developer Tools -> Console) or screenshots if applicable
- A clear explanation of the potential security or privacy impact

### Response Policy
Security reports are reviewed as quickly as possible.  
If the issue is confirmed:
- The vulnerability will be investigated, verified, and patched
- A fix will be published to the repository
- Credit may be given to the reporter if requested

If the report is invalid, incomplete, or not reproducible, it may be closed without action.



## Security & Privacy Architecture

All scripts in the **Scripts** repository are built with a strict **Privacy-First & Zero-Tracking Model**:

- **Strict Network Scope:** Scripts only make network requests explicitly declared in their headers (e.g., `@connect` directives) and strictly required for functionality. No external trackers, ads, or analytics services are loaded.
- **No Sensitive Data Access:** Scripts interact only with the public DOM elements and non-identifying parameters required for their stated purpose. They **never** access, read, log, or transmit personal account credentials, cookies, passwords, private history, or payment details.
- **Open & Transparent Code:** All code is human-readable and runs directly in the client with zero obfuscation, `eval` execution, or remote script injection.
- **Minimal Privilege Principle:** Each script requests only the minimum necessary grants (such as `GM_xmlhttpRequest` or `GM_addStyle` when needed) and restricts `@match` rules to the relevant domains.
