# Chapter 9 — Using FootyFlow

## Approval cards
Each card shows:
- the type and summary
- the league, a link to the **original message**, its timestamp and the confidence
- the extracted fields
- the **proposed website changes**: roster add/remove, affiliation update or "roster unchanged"
- validation notes: why it needs approval
- the original text

Buttons:
- **Approve** publishes it.
- **Edit** opens a form (one `field: value` per line). Saving re-checks the update and publishes it.
- **Reject** means it is never published.

Only members with an admin role from `management.adminRoleIds` can use these, and every action is written to `ff_audit`.

## Updating your roster yourself: /sign and /release

Admins can change the website roster without a league announcement:

- `/sign player:@someone` or `/sign username:RobloxName`: adds them to the roster. They show as "Officially signed — profile coming soon" until their picture is added in `js/data.js`.
- `/release player:@someone` or `/release username:RobloxName`: takes them off the roster and keeps them as a former player.
- Optional `note:` is saved in the audit log.

Running the command is the approval, so no card is posted. Each change appears in `/history` and can be reversed with `/undo`. Names must be 2–40 letters, numbers, `_`, `.`, `-` or spaces; if a Discord name has emoji, type the username.

## Publishing modes
- **Automatic**: trusted, complete, high-confidence updates publish immediately. Sensitive types (`alwaysApprove`) still need approval.
- **Smart approval** (recommended): only `autoTypes` (e.g. results, fixtures, tables, broadcasts) publish automatically; everything else waits for approval.
- **Manual**: nothing publishes until an admin approves it in `/pending`.

Change the mode live with `/settings mode:`.

## Undo
`/history` lists syncs with IDs. `/undo history_id:abc123` restores everything exactly as it was before.

## Edited or deleted announcements
- If an edit lands while an update is still pending, FootyFlow updates the proposal.
- If an already-published announcement is edited, FootyFlow posts a correction card for approval.
- If an announcement is deleted while still pending, the proposal is rejected.
- If an already-published announcement is deleted, FootyFlow alerts you but never removes the update by itself; you decide.

## Broadcasts
League broadcast posts with a voice channel link (`https://discord.com/channels/SERVER/CHANNEL`), an invite or a YouTube link are picked up automatically. You can also manage them by hand:
```
/broadcast add home:"Northbridge FC" away:"Harbor City" voice_url:https://discord.com/channels/123…/456… kickoff:2027-01-10T20:00:00-05:00
/broadcast list   /broadcast disable key:…   /broadcast remove key:…
```

## Leagues that don't allow bots
Never use a personal account or self-bot to read them. Instead:
1. **Follow** the league's Announcement channel into a channel in *your* server, add that channel to your config, and set `"trustFollowedChannels": true` for that league.
2. Have staff **forward official messages** into a relay channel you monitor.
3. Right-click any official message → **Apps → Submit to FootyFlow** (admins only).
4. Update the website by hand.
