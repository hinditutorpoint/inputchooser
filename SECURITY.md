# Security Policy

## Supported Versions

Only the latest release of **InputChooser** receives active security updates and bug fixes.

| Version | Supported          |
| ------- | ------------------ |
| 1.0.2   | :white_check_mark: |
| < 1.0.2 | :x:                |

## Reporting a Vulnerability

We take the security of **InputChooser** seriously. If you discover a security vulnerability (for example: XSS in file preview rendering, DOM injection, or unsafe file-type handling), please **do not** open a public GitHub issue.

Instead, report it privately using one of the following methods:

1. **GitHub Security Advisories**: Use the [Report a vulnerability](https://github.com/hinditutorpoint/inputchooser/security/advisories/new) button in this repository's Security tab.
2. **Email**: Send details to **hinditutorpoint@gmail.com** with the subject `[Security] InputChooser Vulnerability Report`.

Please include:
- A clear description of the vulnerability and potential impact
- Steps or a minimal HTML/JS snippet to reproduce the issue
- Affected version(s) and browser environment

## Response Timeline

- **Acknowledgment**: Within 48 hours of receiving your report
- **Assessment & Fix**: We aim to provide a patch and advisory within 7 days for confirmed vulnerabilities
- **Disclosure**: Once a fix is released, we will credit the reporter (unless anonymity is requested)

## Security Best Practices for Users

- **InputChooser** runs client-side validation (`data-type`, `data-size`, `data-width`, `data-is-avatar`, `data-is-sign`) for better UX. **Always** re-validate file types, file sizes, MIME headers, and file contents on your backend server before storing or serving uploaded files.
- Never serve user-uploaded SVGs or HTML files inline from the same origin without proper sanitization or `Content-Disposition: attachment`.
