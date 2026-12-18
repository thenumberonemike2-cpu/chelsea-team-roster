# Chapter 1 — Introduction

FootyFlow is a Discord bot that **reads official league announcements and keeps your team website up to date**. When a league posts "PlayerOne has signed for Northbridge FC", FootyFlow:

1. Spots the message in a channel you authorized.
2. Pulls out the player, the club, the league and the source link.
3. Checks it (trusted poster? rumour? duplicate? missing info?).
4. Either publishes it to your website, or asks your staff to approve it first.

```
League announcement → FootyFlow Bot → Verification → Database (Supabase) → Your website
```

## What FootyFlow cannot do

> **Important:** FootyFlow is **not** a league admin bot. It never signs, releases, transfers or registers anyone **in a league**. Leagues do that; FootyFlow only *reports* what leagues have officially announced. The `/sign` and `/release` commands only update **your own** website roster.

- It only reads channels you list, and only posts from roles or users you trust.
- It can't read servers it hasn't been invited to. If a league won't allow bots, see the alternatives in Chapter 9.
- It never invents information. A fixture with no time stays "time TBC" until someone adds it.
- It can't embed Discord screen shares in your site. It links to the voice channel instead.

## What you need

| Thing | Cost | Why |
|---|---|---|
| A Discord account with **Manage Server** in your team server | free | to create and invite the bot |
| [Node.js 20+](https://nodejs.org) | free | runs the bot |
| A [Supabase](https://supabase.com) project | free tier is enough | stores the synced data your website reads |
| Somewhere to run the bot 24/7 | **$0–7/month** | see Chapter 8 |
| A team website (e.g. GitHub Pages) | free | where the data shows up |

## Hosting and running costs

Running the bot on your own PC is free, but it stops when your PC sleeps. For 24/7 uptime, use a small host (Chapter 8). Prices change, so check each provider's pricing page; a low-traffic bot like this usually fits in the cheapest always-on tier. The Supabase free tier pauses projects after about a week with no activity. FootyFlow's heartbeat writes every minute, which keeps the project active while the bot is running.
