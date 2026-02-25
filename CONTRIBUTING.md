# Contributing to GoSFTP

Thank you for your interest in contributing! This document provides guidelines for contributing to GoSFTP.

## Getting Started

1. **Fork** the repository on GitHub
2. **Clone** your fork locally
3. **Install** dependencies: `npm install`
4. **Create** a branch: `git checkout -b feature/your-feature-name`
5. **Make** your changes
6. **Test** your changes: `npm run build` and `npm run lint`
7. **Commit** with clear messages
8. **Push** to your fork and open a Pull Request

## Development

```bash
npm run dev    # Start dev server at localhost:3000
npm run build  # Production build
npm run lint   # Run ESLint
```

## Code Style

- Use TypeScript for all new code
- Follow the existing formatting (Prettier/ESLint)
- Keep components focused and reusable
- Add comments for non-obvious logic

## Pull Request Guidelines

- **One feature per PR** — Keep changes focused
- **Describe your changes** — What does the PR do? Why?
- **Link issues** — Reference any related issues
- **Test locally** — Ensure the app runs and builds

## Areas We'd Love Help With

- [ ] Encrypted saved connections (vault with passphrase)
- [ ] Drag-and-drop file upload
- [ ] File/folder rename and delete
- [ ] Dark/light theme toggle
- [ ] Connection presets/templates
- [ ] Better error messages and recovery

## Questions?

Open an issue with the `question` label. We're happy to help!
