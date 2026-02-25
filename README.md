# GoSFTP

**Secure SFTP client for VPS and servers — access your servers in the browser, locally and encrypted.**

GoSFTP lets you connect to remote servers via SFTP directly from your browser. All connections run on your machine—your credentials never leave your computer. Perfect for developers who want a lightweight, open-source alternative to desktop SFTP clients.

![GoSFTP](https://img.shields.io/badge/GoSFTP-Secure%20SFTP-06b6d4?style=for-the-badge)

## Features

- **Local-first** — Run on `localhost`, no data leaves your computer
- **Encrypted** — SSH encryption for all server connections
- **Open source** — Audit the code, contribute, and customize
- **Modern UI** — Clean interface with smooth GSAP animations
- **Password & SSH key** — Support for both authentication methods

## Quick Start

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/GoSFTP.git
cd GoSFTP

# Install dependencies
npm install

# Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Production Build

```bash
npm run build
npm start
```

## Usage

1. **Connect** — Enter your server host, port (default 22), username, and password or SSH private key
2. **Browse** — Navigate directories, view files, and use breadcrumbs to move
3. **Download** — Click any file to download it
4. **Upload** — Use the Upload button to add files to the current directory
5. **Disconnect** — Click Disconnect when done

## Security

- **Local execution** — The app runs entirely on your machine. Run `npm run dev` or `npm start` locally—don't deploy to a public server unless you understand the implications
- **SSH encryption** — All SFTP traffic uses SSH encryption
- **No credential storage** — Passwords and keys are not persisted by default (encrypted storage can be added for saved connections)
- **Session-based** — Connections are kept in server memory with a 30-minute TTL

## Tech Stack

- **Next.js 16** — React framework
- **TypeScript** — Type safety
- **Tailwind CSS** — Styling
- **GSAP** — Animations
- **ssh2-sftp-client** — SFTP backend

## Contributing

We welcome contributions! Please see [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

## License

MIT License — see [LICENSE](LICENSE) for details.
