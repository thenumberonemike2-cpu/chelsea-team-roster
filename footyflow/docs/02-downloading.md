# Chapter 2 — Downloading FootyFlow

## Get the files
Download `footyflow-v0.1.1.zip` from the **Downloads** page, then check it's untouched by comparing its SHA-256 checksum with the one listed there:

```bash
# Windows (PowerShell)
Get-FileHash .\footyflow-v0.1.1.zip -Algorithm SHA256
# macOS / Linux
shasum -a 256 footyflow-v0.1.1.zip
```

Extract the ZIP somewhere easy, such as `Documents/footyflow`.

## Folder structure
```
footyflow/
├─ src/                 the bot
│  ├─ index.js          starts everything
│  ├─ parsers/          reads announcements
│  ├─ commands/         slash commands
│  ├─ store/            database (Supabase or in-memory)
│  └─ pipeline.js       verify → approve → publish
├─ config/              your team config (JSON)
├─ supabase/migrations/ database setup SQL
├─ scripts/             register commands, check config, try the parser
├─ deploy/              hosting files (Render, Railway, PM2, systemd)
├─ test/                automated tests
├─ docs/                this tutorial
└─ .env.example         template for your secrets
```

## Install Node.js
Install the **LTS** version from [nodejs.org](https://nodejs.org). Then open a terminal in the footyflow folder and check:

```bash
node -v   # should print v20 or higher
npm -v
```

## Install dependencies
```bash
npm install
npm test        # optional: runs the 30 built-in tests
```
