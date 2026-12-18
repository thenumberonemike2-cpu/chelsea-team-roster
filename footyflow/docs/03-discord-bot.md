# Chapter 3 — Creating a Discord bot

1. Open the [Discord Developer Portal](https://discord.com/developers/applications) and click **New Application**. Name it `FootyFlow` (or your own name).
2. **General Information:** upload `branding/discord-avatar-512.png` as the icon. Copy the **Application ID**; this is your `DISCORD_CLIENT_ID`.
3. **Bot** tab:
   - Click **Reset Token**, then copy the token. This is your `DISCORD_TOKEN`.
   - Turn on **Message Content Intent** under *Privileged Gateway Intents*. FootyFlow needs it to read announcement text.
   - Turn **Public Bot** off unless you want others to invite it.

> **Warning:** the token is a password for your bot. Never paste it in Discord, a screenshot, GitHub or any website, including the FootyFlow config generator. Only put it in your `.env` file or your host's secret settings.

## Permissions FootyFlow needs
| Where | Permissions |
|---|---|
| League servers (monitored channels) | View Channels, Read Message History |
| Your management server (approval and log channels) | View Channels, Send Messages, Embed Links, Read Message History |

FootyFlow never needs Administrator.

## Invite link
In **OAuth2 → URL Generator**, tick the `bot` and `applications.commands` scopes, then tick the permissions above. Or fill in your Application ID:

```
https://discord.com/oauth2/authorize?client_id=YOUR_APPLICATION_ID&scope=bot%20applications.commands&permissions=84992
```

`84992` = View Channels + Send Messages + Embed Links + Read Message History.

Invite the bot to:
- **your management server**, and
- each **league server that has authorized it**. Ask the league staff first and only add it where you're allowed. If a league says no, use Chapter 9's alternatives.
