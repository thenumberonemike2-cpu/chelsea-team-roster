# Accounts + Chelsea Control Centre — checklist

Every item from the two prompts. Statuses: **Completed** = built, tested desktop + phone, deployed · **Tested** = built + tested · **Implemented** = built, testing pending · **In development** · **Not started** · **Requires external configuration** = works once your Supabase / Discord settings are in place.

**Totals:** Not started: 27 · In development: 55 · Implemented: 135 · Tested: 204 · Requires external configuration: 2 · Completed: 59

# Part A — Account & membership system

## A1. Authentication  ·  `#login`

| Item | Status | Notes |
| --- | --- | --- |
| Supabase Auth (no frontend-only login) | Tested | Built + tested end-to-end against a mock Supabase (desktop + phone); live once your Supabase project is connected |
| Sign in with Discord (primary) | Requires external configuration | PKCE flow built + tested with a mock; needs your Discord OAuth app + Supabase Discord provider (see ACCOUNTS-SETUP.md) |
| Email registration | Tested | Built + tested end-to-end against a mock Supabase (desktop + phone); live once your Supabase project is connected |
| Email login | Tested | Built + tested end-to-end against a mock Supabase (desktop + phone); live once your Supabase project is connected |
| Email verification | Tested | Built + tested end-to-end against a mock Supabase (desktop + phone); live once your Supabase project is connected |
| Password recovery | Tested | Built + tested end-to-end against a mock Supabase (desktop + phone); live once your Supabase project is connected |
| Remember me | Tested | Built + tested end-to-end against a mock Supabase (desktop + phone); live once your Supabase project is connected |
| Secure session management | Tested | Built + tested end-to-end against a mock Supabase (desktop + phone); live once your Supabase project is connected |
| Sign out | Tested | Built + tested end-to-end against a mock Supabase (desktop + phone); live once your Supabase project is connected |
| Account deletion | Tested | Built + tested end-to-end against a mock Supabase (desktop + phone); live once your Supabase project is connected |
| Optional two-factor authentication | Tested | Built + tested end-to-end against a mock Supabase (desktop + phone); live once your Supabase project is connected; staff permissions require the second step once it's on (database-enforced, 4 checks) |
| Public site works without an account | Completed | Every public page works signed out (crawl of all pages) |

## A2. Account navigation

| Item | Status | Notes |
| --- | --- | --- |
| Account button top-right | Tested | Built + tested end-to-end against a mock Supabase (desktop + phone); live once your Supabase project is connected |
| Signed out: Sign In / Create Account | Tested | Built + tested end-to-end against a mock Supabase (desktop + phone); live once your Supabase project is connected |
| Signed in: avatar + username | Tested | Built + tested end-to-end against a mock Supabase (desktop + phone); live once your Supabase project is connected |
| Animated dropdown | Tested | Built + tested end-to-end against a mock Supabase (desktop + phone); live once your Supabase project is connected |
| My Profile | Tested | Built + tested end-to-end against a mock Supabase (desktop + phone); live once your Supabase project is connected |
| My Dashboard | Tested | Built + tested end-to-end against a mock Supabase (desktop + phone); live once your Supabase project is connected |
| Notifications | Tested | Built + tested end-to-end against a mock Supabase (desktop + phone); live once your Supabase project is connected |
| My Schedule | Tested | Built + tested end-to-end against a mock Supabase (desktop + phone); live once your Supabase project is connected |
| Achievements | Tested | Built + tested end-to-end against a mock Supabase (desktop + phone); live once your Supabase project is connected |
| Account Settings | Tested | Built + tested end-to-end against a mock Supabase (desktop + phone); live once your Supabase project is connected |
| Management Dashboard (if authorised) | Tested | Built + tested end-to-end against a mock Supabase (desktop + phone); live once your Supabase project is connected |
| Sign Out | Tested | Built + tested end-to-end against a mock Supabase (desktop + phone); live once your Supabase project is connected |
| Smooth transitions + hover effects | Tested | Built + tested end-to-end against a mock Supabase (desktop + phone); live once your Supabase project is connected |

## A3. Account roles

| Item | Status | Notes |
| --- | --- | --- |
| Supporter | In development | Database + security policies done and tested (118 checks); website screens not built yet |
| Trial Player | In development | Database + security policies done and tested (118 checks); website screens not built yet |
| Verified Player | In development | Database + security policies done and tested (118 checks); website screens not built yet |
| Captain | In development | Database + security policies done and tested (118 checks); website screens not built yet |
| Vice-Captain | In development | Database + security policies done and tested (118 checks); website screens not built yet |
| Commentator | In development | Database + security policies done and tested (118 checks); website screens not built yet |
| Media Team | In development | Database + security policies done and tested (118 checks); website screens not built yet |
| Assistant Manager | In development | Database + security policies done and tested (118 checks); website screens not built yet |
| Manager | In development | Database + security policies done and tested (118 checks); website screens not built yet |
| Administrator | In development | Database + security policies done and tested (118 checks); website screens not built yet |
| Owner | In development | Database + security policies done and tested (118 checks); website screens not built yet |
| New accounts = Supporter | In development | Database + security policies done and tested (118 checks); website screens not built yet |
| No self-assigned privileged roles | In development | Database + security policies done and tested (118 checks); website screens not built yet |
| Only management approves role changes | In development | Database + security policies done and tested (118 checks); website screens not built yet |
| Backend + database enforcement | In development | Database + security policies done and tested (118 checks); website screens not built yet |

## A4. Player verification

| Item | Status | Notes |
| --- | --- | --- |
| Discord account connection | In development | Database + security policies done and tested (118 checks); website screens not built yet |
| Roblox username | Tested | Built + tested end-to-end against a mock Supabase (desktop + phone); live once your Supabase project is connected |
| Roblox profile link | Tested | Built + tested end-to-end against a mock Supabase (desktop + phone); live once your Supabase project is connected |
| Verification request | Tested | Built + tested end-to-end against a mock Supabase (desktop + phone); live once your Supabase project is connected |
| Management approval | In development | Database + security policies done and tested (118 checks); website screens not built yet |
| Verified player badge | In development | Database + security policies done and tested (118 checks); website screens not built yet |
| Connection to an existing roster profile | In development | Database + security policies done and tested (118 checks); website screens not built yet |
| Website users never auto-added to the official roster | Tested | Built + tested end-to-end against a mock Supabase (desktop + phone); live once your Supabase project is connected |
| League registrations stay with the leagues | In development | Database + security policies done and tested (118 checks); website screens not built yet |

## A5. Personal player dashboard  ·  `#account`

| Item | Status | Notes |
| --- | --- | --- |
| Personal player profile | Tested | Built + tested end-to-end against a mock Supabase (desktop + phone); live once your Supabase project is connected |
| Roblox avatar | Tested | Built + tested end-to-end against a mock Supabase (desktop + phone); live once your Supabase project is connected |
| Playing position | Tested | Built + tested end-to-end against a mock Supabase (desktop + phone); live once your Supabase project is connected |
| Club and league affiliations | Tested | Built + tested end-to-end against a mock Supabase (desktop + phone); live once your Supabase project is connected |
| Upcoming matches | Tested | Built + tested end-to-end against a mock Supabase (desktop + phone); live once your Supabase project is connected |
| Training schedule | Tested | Built + tested end-to-end against a mock Supabase (desktop + phone); live once your Supabase project is connected |
| Match availability submissions | Tested | Built + tested end-to-end against a mock Supabase (desktop + phone); live once your Supabase project is connected |
| Official lineup selection | Tested | Built + tested end-to-end against a mock Supabase (desktop + phone); live once your Supabase project is connected |
| Personal statistics (goals, assists, saves, clean sheets, appearances, PT) | Tested | Built + tested end-to-end against a mock Supabase (desktop + phone); live once your Supabase project is connected. PT shown once recorded; nothing invented |
| Recent performances | Tested | Built + tested end-to-end against a mock Supabase (desktop + phone); live once your Supabase project is connected |
| Awards | Tested | Built + tested end-to-end against a mock Supabase (desktop + phone); live once your Supabase project is connected |
| Achievements | Tested | Built + tested end-to-end against a mock Supabase (desktop + phone); live once your Supabase project is connected |
| Club announcements | Tested | Built + tested end-to-end against a mock Supabase (desktop + phone); live once your Supabase project is connected |
| Management notifications | Tested | Built + tested end-to-end against a mock Supabase (desktop + phone); live once your Supabase project is connected |
| Primary-team conflict reporting (RFL etc.) | Tested | Built + tested end-to-end against a mock Supabase (desktop + phone); live once your Supabase project is connected |

## A6. Availability system

| Item | Status | Notes |
| --- | --- | --- |
| Available / Unavailable / Unsure / Primary-team conflict | Tested | Built + tested end-to-end against a mock Supabase (desktop + phone); live once your Supabase project is connected |
| Change before the deadline | Tested | Built + tested end-to-end against a mock Supabase (desktop + phone); live once your Supabase project is connected |
| Management overview (available, unavailable, pending, readiness) | Tested | Control Centre → Availability: counts, per-position shortages, reminders (e2e tested) |
| Integrated with the Starting 7 | Tested | Readiness links to the Starting 7 + emergency builders; dashboard shows the player's Starting 7 status |
| Private to the player + management | Tested | Built + tested end-to-end against a mock Supabase (desktop + phone); live once your Supabase project is connected |

## A7. Supporter accounts  ·  `#fan`

| Item | Status | Notes |
| --- | --- | --- |
| Display name | Tested | Built + tested end-to-end against a mock Supabase (desktop + phone); live once your Supabase project is connected |
| Profile picture | Tested | Built + tested end-to-end against a mock Supabase (desktop + phone); live once your Supabase project is connected |
| Favourite player | Tested | Built + tested end-to-end against a mock Supabase (desktop + phone); live once your Supabase project is connected |
| Favourite position | Tested | Built + tested end-to-end against a mock Supabase (desktop + phone); live once your Supabase project is connected |
| Match predictions | Tested | Existing fan features, now on the same account (fan e2e tests pass) |
| Community voting | Tested | Existing fan features, now on the same account (fan e2e tests pass) |
| Collectible cards | Tested | Existing fan features, now on the same account (fan e2e tests pass) |
| Website achievements | Tested | Built + tested end-to-end against a mock Supabase (desktop + phone); live once your Supabase project is connected |
| Minigame scores | Tested | Existing fan features, now on the same account (fan e2e tests pass) |
| Saved content | Tested | Built + tested end-to-end against a mock Supabase (desktop + phone); live once your Supabase project is connected |
| Digital membership card | Tested | Existing fan features, now on the same account (fan e2e tests pass) |
| Membership card download | Tested | Existing fan features, now on the same account (fan e2e tests pass) |
| No private team info for supporters | Tested | Built + tested end-to-end against a mock Supabase (desktop + phone); live once your Supabase project is connected |

## A8. Notifications

| Item | Status | Notes |
| --- | --- | --- |
| Upcoming matches | Tested | Built + tested end-to-end against a mock Supabase (desktop + phone); live once your Supabase project is connected |
| Schedule changes | Not started |  |
| Lineup announcements | Not started |  |
| Live broadcasts | Not started |  |
| Club announcements | Tested | Built + tested end-to-end against a mock Supabase (desktop + phone); live once your Supabase project is connected |
| Availability requests | Not started |  |
| Verification updates | Not started |  |
| Awards | Tested | Built + tested end-to-end against a mock Supabase (desktop + phone); live once your Supabase project is connected |
| Management messages | Not started |  |
| Website updates | Not started |  |
| Unread counter | Tested | Built + tested end-to-end against a mock Supabase (desktop + phone); live once your Supabase project is connected |
| Mark as read | Tested | Built + tested end-to-end against a mock Supabase (desktop + phone); live once your Supabase project is connected |
| Mark all as read | Tested | Built + tested end-to-end against a mock Supabase (desktop + phone); live once your Supabase project is connected |
| Preferences | Tested | Built + tested end-to-end against a mock Supabase (desktop + phone); live once your Supabase project is connected |
| History | Tested | Built + tested end-to-end against a mock Supabase (desktop + phone); live once your Supabase project is connected |
| Animated dropdown | Tested | Built + tested end-to-end against a mock Supabase (desktop + phone); live once your Supabase project is connected |

## A9. Official team rules  ·  `#rules`

| Item | Status | Notes |
| --- | --- | --- |
| Rules page | Tested | Built + tested end-to-end against a mock Supabase (desktop + phone); live once your Supabase project is connected |
| Comms rule included word for word | Tested | Built + tested end-to-end against a mock Supabase (desktop + phone); live once your Supabase project is connected |
| Verified players acknowledge the rules | Tested | Built + tested end-to-end against a mock Supabase (desktop + phone); live once your Supabase project is connected |
| Accepted version + date stored | Tested | Built + tested end-to-end against a mock Supabase (desktop + phone); live once your Supabase project is connected |
| Management updates rules + asks for re-acknowledgement | In development | Database + security policies done and tested (118 checks); website screens not built yet |

## A10. Management (accounts)  ·  `#control`

| Item | Status | Notes |
| --- | --- | --- |
| View registered accounts | In development | Database + security policies done and tested (118 checks); website screens not built yet |
| Approve verification | In development | Database + security policies done and tested (118 checks); website screens not built yet |
| Connect accounts to roster profiles | In development | Database + security policies done and tested (118 checks); website screens not built yet |
| Assign permitted roles | In development | Database + security policies done and tested (118 checks); website screens not built yet |
| Remove privileges | In development | Database + security policies done and tested (118 checks); website screens not built yet |
| Review availability | In development | Database + security policies done and tested (118 checks); website screens not built yet |
| Manage announcements | In development | Database + security policies done and tested (118 checks); website screens not built yet |
| Send notifications | In development | Database + security policies done and tested (118 checks); website screens not built yet |
| Review rule acknowledgements | In development | Database + security policies done and tested (118 checks); website screens not built yet |
| Suspensions | In development | Database + security policies done and tested (118 checks); website screens not built yet |
| Activity logs | In development | Database + security policies done and tested (118 checks); website screens not built yet |
| No league signings/releases from the website | In development | Database + security policies done and tested (118 checks); website screens not built yet |

## A11. FootyFlow integration  ·  `#ff-studio`

| Item | Status | Notes |
| --- | --- | --- |
| Review detected announcements | In development | Studio exists (migration 004); moving it under the new permissions |
| Approve / reject updates | In development | Studio exists (migration 004); moving it under the new permissions |
| Manage broadcast links | In development | Studio exists (migration 004); moving it under the new permissions |
| Sync history | In development | Studio exists (migration 004); moving it under the new permissions |
| Monitoring channels | In development | Studio exists (migration 004); moving it under the new permissions |
| Real bot status | In development | Studio exists (migration 004); moving it under the new permissions |
| No credentials shown to supporters/players | In development | Studio exists (migration 004); moving it under the new permissions |

## A12. Account settings  ·  `#account~settings`

| Item | Status | Notes |
| --- | --- | --- |
| Display name | Tested | Built + tested end-to-end against a mock Supabase (desktop + phone); live once your Supabase project is connected |
| Profile picture | Tested | Built + tested end-to-end against a mock Supabase (desktop + phone); live once your Supabase project is connected |
| Connected Discord | Tested | Built + tested end-to-end against a mock Supabase (desktop + phone); live once your Supabase project is connected |
| Roblox username | Tested | Built + tested end-to-end against a mock Supabase (desktop + phone); live once your Supabase project is connected |
| Password | Tested | Built + tested end-to-end against a mock Supabase (desktop + phone); live once your Supabase project is connected |
| Timezone | Tested | Built + tested end-to-end against a mock Supabase (desktop + phone); live once your Supabase project is connected |
| Notification preferences | Tested | Built + tested end-to-end against a mock Supabase (desktop + phone); live once your Supabase project is connected |
| Profile visibility | Tested | Built + tested end-to-end against a mock Supabase (desktop + phone); live once your Supabase project is connected |
| Theme | Tested | Built + tested end-to-end against a mock Supabase (desktop + phone); live once your Supabase project is connected |
| Graphics quality | Tested | Built + tested end-to-end against a mock Supabase (desktop + phone); live once your Supabase project is connected |
| Animation intensity | Tested | Built + tested end-to-end against a mock Supabase (desktop + phone); live once your Supabase project is connected |
| Radio preferences | Tested | Built + tested end-to-end against a mock Supabase (desktop + phone); live once your Supabase project is connected |
| Sound effects | Tested | Built + tested end-to-end against a mock Supabase (desktop + phone); live once your Supabase project is connected |
| Account deletion | Tested | Built + tested end-to-end against a mock Supabase (desktop + phone); live once your Supabase project is connected |
| Account-wide vs this-device settings | Tested | Built + tested end-to-end against a mock Supabase (desktop + phone); live once your Supabase project is connected |

## A13. Visual design

| Item | Status | Notes |
| --- | --- | --- |
| Cinematic login background | Tested | Built + tested end-to-end against a mock Supabase (desktop + phone); live once your Supabase project is connected |
| Chelsea crest | Tested | Built + tested end-to-end against a mock Supabase (desktop + phone); live once your Supabase project is connected |
| Premium login cards | Tested | Built + tested end-to-end against a mock Supabase (desktop + phone); live once your Supabase project is connected |
| Discord purple button | Tested | Built + tested end-to-end against a mock Supabase (desktop + phone); live once your Supabase project is connected |
| Animated input borders | Tested | Built + tested end-to-end against a mock Supabase (desktop + phone); live once your Supabase project is connected |
| Smooth login/register transitions | Tested | Built + tested end-to-end against a mock Supabase (desktop + phone); live once your Supabase project is connected |
| Animated profile badges | Tested | Built + tested end-to-end against a mock Supabase (desktop + phone); live once your Supabase project is connected |
| Premium dashboard cards | Tested | Built + tested end-to-end against a mock Supabase (desktop + phone); live once your Supabase project is connected |
| Loading animations | Tested | Built + tested end-to-end against a mock Supabase (desktop + phone); live once your Supabase project is connected |
| Success + error notifications | Tested | Built + tested end-to-end against a mock Supabase (desktop + phone); live once your Supabase project is connected |
| Mobile layouts | Tested | Built + tested end-to-end against a mock Supabase (desktop + phone); live once your Supabase project is connected |
| Interface sounds (when enabled) | Tested | Uses the existing sound-effects system |

## A14. Security and privacy

| Item | Status | Notes |
| --- | --- | --- |
| Supabase Auth + RLS | In development | Database + security policies done and tested (118 checks); website screens not built yet |
| Role permissions enforced on the backend | In development | Database + security policies done and tested (118 checks); website screens not built yet |
| No admin credentials exposed | In development | Database + security policies done and tested (118 checks); website screens not built yet |
| No role escalation | In development | Database + security policies done and tested (118 checks); website screens not built yet |
| Private player info protected | In development | Database + security policies done and tested (118 checks); website screens not built yet |
| Emails kept private | In development | Database + security policies done and tested (118 checks); website screens not built yet |
| No public Discord ids | In development | Database + security policies done and tested (118 checks); website screens not built yet |
| Input validation | In development | Database + security policies done and tested (118 checks); website screens not built yet |
| Rate limiting | In development | Supabase Auth limits + database limits (verification, notifications) |
| Protected sessions | In development | PKCE + token refresh |
| Minimal personal data | In development | No real names, ages or addresses collected |
| Account deletion | Tested | Built + tested end-to-end against a mock Supabase (desktop + phone); live once your Supabase project is connected |
| Minors considered | In development | No age/real-world data asked |

## A15. Technical

| Item | Status | Notes |
| --- | --- | --- |
| GitHub Pages compatible | Completed |  |
| Supabase for auth + data | In development |  |
| Discord OAuth configured securely | Requires external configuration | Needs your Discord app + Supabase provider settings |
| SQL migrations + policies | Tested | 005_accounts.sql + 118 checks |
| Existing data preserved | Tested | Re-run safe; 106 older checks still pass |
| Starting 7 + all formations kept | Completed |  |
| No features removed | Tested | Regression suites pass |
| Fallback when Supabase isn't configured | Tested | Site runs on js/data.js; account pages explain setup (crawl without Supabase) |
| No pretend auth before setup | Completed |  |

# Part B — Chelsea Control Centre

## B1. Dashboard overview  ·  `#control`

| Item | Status | Notes |
| --- | --- | --- |
| Total accounts | Tested | Control Centre, tested end-to-end (mock Supabase, desktop + phone, 54 checks) |
| Verified players | Tested | Control Centre, tested end-to-end (mock Supabase, desktop + phone, 54 checks) |
| Supporters | Tested | Control Centre, tested end-to-end (mock Supabase, desktop + phone, 54 checks) |
| Pending verifications | Tested | Control Centre, tested end-to-end (mock Supabase, desktop + phone, 54 checks) |
| Active squad | Tested | Control Centre, tested end-to-end (mock Supabase, desktop + phone, 54 checks) |
| Upcoming fixtures | Tested | Control Centre, tested end-to-end (mock Supabase, desktop + phone, 54 checks) |
| Pending FootyFlow updates | Tested | Control Centre, tested end-to-end (mock Supabase, desktop + phone, 54 checks) |
| Active broadcasts | Tested | Control Centre, tested end-to-end (mock Supabase, desktop + phone, 54 checks) |
| Recent admin activity | Implemented | Built in the Control Centre; not covered by a browser test yet |
| Website / database / FootyFlow status | Tested | Control Centre, tested end-to-end (mock Supabase, desktop + phone, 54 checks) |
| Recent errors | Implemented | FootyFlow error log is in FootyFlow Studio; overview shows bot heartbeat |
| Important notifications | Implemented | Pending verifications / applications / deletion tiles |
| Charts, animated counters, quick actions | Tested | Control Centre, tested end-to-end (mock Supabase, desktop + phone, 54 checks) |
| No fabricated stats | Tested | Control Centre, tested end-to-end (mock Supabase, desktop + phone, 54 checks) |

## B2. User account management

| Item | Status | Notes |
| --- | --- | --- |
| Search accounts | Tested | Control Centre, tested end-to-end (mock Supabase, desktop + phone, 54 checks) |
| View profiles | Implemented | Built in the Control Centre; not covered by a browser test yet; rules tested in SQL (130 checks) |
| Approve / reject verification | Implemented | Built in the Control Centre; not covered by a browser test yet; rules tested in SQL (130 checks) |
| Link roster profiles | Implemented | Built in the Control Centre; not covered by a browser test yet; rules tested in SQL (130 checks) |
| Assign roles | Implemented | Built in the Control Centre; not covered by a browser test yet; rules tested in SQL (130 checks) |
| Change permissions | Implemented | Built in the Control Centre; not covered by a browser test yet; rules tested in SQL (130 checks) |
| Suspend / restore | Implemented | Built in the Control Centre; not covered by a browser test yet; rules tested in SQL (130 checks) |
| Revoke admin access | Implemented | Built in the Control Centre; not covered by a browser test yet; rules tested in SQL (130 checks) |
| Creation dates | Implemented | Built in the Control Centre; not covered by a browser test yet; rules tested in SQL (130 checks) |
| Account activity | Implemented | Built in the Control Centre; not covered by a browser test yet; rules tested in SQL (130 checks) |
| Deletion requests | Implemented | Built in the Control Centre; not covered by a browser test yet; rules tested in SQL (130 checks) |
| No passwords/tokens shown | Tested | No email/password/token columns returned (SQL + e2e) |

## B3. Roles and permissions

| Item | Status | Notes |
| --- | --- | --- |
| 11 permission levels | Tested | Permission matrix (owner only) + 130 SQL checks |
| Interactive permission editor (owner) | Implemented | Built in the Control Centre; not covered by a browser test yet |
| Backend enforcement | Tested | Permission matrix (owner only) + 130 SQL checks |
| No self-promotion / roles above own | Tested | Permission matrix (owner only) + 130 SQL checks |
| Primary owner protected | Tested | Permission matrix (owner only) + 130 SQL checks |

## B4. Roster management

| Item | Status | Notes |
| --- | --- | --- |
| Add roster records | Tested | Control Centre, tested end-to-end (mock Supabase, desktop + phone, 54 checks); appears on the public roster |
| Edit usernames | Not started | Rename = add new + archive old (keeps history honest) |
| Avatars | Implemented | Built in the Control Centre; not covered by a browser test yet |
| Primary + secondary positions | Implemented | Built in the Control Centre; not covered by a browser test yet |
| Jersey numbers | Implemented | Built in the Control Centre; not covered by a browser test yet |
| Club badges | Implemented | Built in the Control Centre; not covered by a browser test yet |
| League affiliations | Implemented | Built in the Control Centre; not covered by a browser test yet |
| Captain / vice | Completed | Existing tool, linked from the Control Centre (Starting 7 builder) |
| Availability | Implemented | Built in the Control Centre; not covered by a browser test yet |
| Archive + restore | Implemented | Built in the Control Centre; not covered by a browser test yet |
| Career history | Implemented | Built in the Control Centre; not covered by a browser test yet |
| Achievements | Tested | Built + tested end-to-end against a mock Supabase (desktop + phone); live once your Supabase project is connected |
| Biographies | Implemented | Built in the Control Centre; not covered by a browser test yet |
| No league registration from the website | Tested | Roster records only; wording shown in the editor |

## B5. Starting 7 management

| Item | Status | Notes |
| --- | --- | --- |
| Create lineups | Completed | Existing tool, linked from the Control Centre (#lineup-editor) |
| All formations | Completed | Existing tool, linked from the Control Centre (#lineup-editor) |
| Drag players | Completed | Existing tool, linked from the Control Centre (#lineup-editor) |
| Substitutes | Completed | Existing tool, linked from the Control Centre (#lineup-editor) |
| Captains | Completed | Existing tool, linked from the Control Centre (#lineup-editor) |
| Availability review | Tested | Control Centre, tested end-to-end (mock Supabase, desktop + phone, 54 checks) |
| Conflict detection | Tested | Primary-team conflicts shown separately in readiness |
| Multiple tactical plans | Not started |  |
| Preview | Completed | Existing tool, linked from the Control Centre (#lineup-editor) |
| Publish | Completed | Existing tool, linked from the Control Centre (#lineup-editor) |
| Scheduled announcements | Not started |  |
| Lineup graphics | Completed | Existing tool, linked from the Control Centre (#lineup-editor) |
| Published lineup public | Completed | Existing tool, linked from the Control Centre (#lineup-editor) |

## B6. Matches and competitions

| Item | Status | Notes |
| --- | --- | --- |
| Add fixtures | Tested | Control Centre, tested end-to-end (mock Supabase, desktop + phone, 54 checks) |
| Edit opponents | Implemented | Built in the Control Centre; not covered by a browser test yet |
| Opponent badges | Implemented | Built in the Control Centre; not covered by a browser test yet |
| Dates + kick-off times | Tested | Control Centre, tested end-to-end (mock Supabase, desktop + phone, 54 checks) |
| Postpone / cancel | Implemented | Built in the Control Centre; not covered by a browser test yet |
| Confirmed results | Implemented | Built in the Control Centre; not covered by a browser test yet |
| Standings | Completed | From FootyFlow league sync |
| Brackets | Not started |  |
| Rules | Not started | Competition rules page not built |
| Match reports | Implemented | Built in the Control Centre; not covered by a browser test yet |
| Highlights | Implemented | Built in the Control Centre; not covered by a browser test yet |
| Archive seasons | Not started | Season field on results only |
| Multiple competitions, 7-a-side | Implemented | Competition + format fields |

## B7. Live match controls

| Item | Status | Notes |
| --- | --- | --- |
| Start match | Completed | Existing tool, linked from the Control Centre (#match-admin) |
| Timer + pause | Completed | Existing tool, linked from the Control Centre (#match-admin) |
| Score | Completed | Existing tool, linked from the Control Centre (#match-admin) |
| Goals | Completed | Existing tool, linked from the Control Centre (#match-admin) |
| Assists | Completed | Existing tool, linked from the Control Centre (#match-admin) |
| Substitutions | Completed | Existing tool, linked from the Control Centre (#match-admin) |
| Yellow / red cards | Completed | Existing tool, linked from the Control Centre (#match-admin) |
| Half-time / full-time | Completed | Existing tool, linked from the Control Centre (#match-admin) |
| Player of the Match | Completed | Existing tool, linked from the Control Centre (#match-admin) |
| Correct events | Completed | Existing tool, linked from the Control Centre (#match-admin) |
| Undo | Completed | Existing tool, linked from the Control Centre (#match-admin) |
| Sync to Live Match Centre + overlays | Completed | Existing tool, linked from the Control Centre (#match-admin) |
| Duplicate / accidental change protection | Completed | Existing tool, linked from the Control Centre (#match-admin) |

## B8. Broadcast manager

| Item | Status | Notes |
| --- | --- | --- |
| Discord broadcast links | Completed | Existing tool, linked from the Control Centre (#match-admin broadcasts) |
| Server + voice channel names | Completed | Existing tool, linked from the Control Centre (#match-admin broadcasts) |
| Voice channel URLs | Completed | Existing tool, linked from the Control Centre (#match-admin broadcasts) |
| Invites | Completed | Existing tool, linked from the Control Centre (#match-admin broadcasts) |
| YouTube broadcasts | Completed | Existing tool, linked from the Control Centre (#match-admin broadcasts) |
| Link to fixtures | Completed | Existing tool, linked from the Control Centre (#match-admin broadcasts) |
| Enable / disable | Completed | Existing tool, linked from the Control Centre (#match-admin broadcasts) |
| Live / ended | Completed | Existing tool, linked from the Control Centre (#match-admin broadcasts) |
| Reorder | Not started |  |
| Preview | Completed | Existing tool, linked from the Control Centre (#match-admin broadcasts) |
| Archive | Implemented | Ended / disabled broadcasts |
| Public for all visitors | Completed | Existing tool, linked from the Control Centre (#match-admin broadcasts) |
| No Discord screen-share embedding | Completed | Existing tool, linked from the Control Centre (#match-admin broadcasts) |

## B9. Statistics management

| Item | Status | Notes |
| --- | --- | --- |
| Appearances | Tested | Control Centre, tested end-to-end (mock Supabase, desktop + phone, 54 checks) |
| Goals | Tested | Control Centre, tested end-to-end (mock Supabase, desktop + phone, 54 checks) |
| Assists | Tested | Control Centre, tested end-to-end (mock Supabase, desktop + phone, 54 checks) |
| Saves | Tested | Control Centre, tested end-to-end (mock Supabase, desktop + phone, 54 checks) |
| Clean sheets | Tested | Control Centre, tested end-to-end (mock Supabase, desktop + phone, 54 checks) |
| Play time | Implemented | Only if the stat key exists in js/data.js KEYS |
| Ratings | Not started |  |
| Cards | Not started |  |
| POTM | Tested | Control Centre, tested end-to-end (mock Supabase, desktop + phone, 54 checks) |
| Season + career | Implemented | Career totals; per-season split not built |
| Derived stats | Completed | Computed from recorded results |
| Validation + correction history | Tested | Control Centre, tested end-to-end (mock Supabase, desktop + phone, 54 checks) |
| Confirm destructive changes | Tested | Control Centre, tested end-to-end (mock Supabase, desktop + phone, 54 checks) |

## B10. News editor

| Item | Status | Notes |
| --- | --- | --- |
| Announcements | Implemented | Built in the Control Centre; not covered by a browser test yet; same publish bar tested on fixtures |
| Articles | Implemented | Built in the Control Centre; not covered by a browser test yet; same publish bar tested on fixtures |
| Featured images | Implemented | Built in the Control Centre; not covered by a browser test yet; same publish bar tested on fixtures |
| Videos | Implemented | Built in the Control Centre; not covered by a browser test yet; same publish bar tested on fixtures |
| Categories | Implemented | Built in the Control Centre; not covered by a browser test yet; same publish bar tested on fixtures |
| Drafts | Implemented | Built in the Control Centre; not covered by a browser test yet; same publish bar tested on fixtures |
| Preview | Implemented | Built in the Control Centre; not covered by a browser test yet; same publish bar tested on fixtures |
| Schedule | Implemented | Built in the Control Centre; not covered by a browser test yet; same publish bar tested on fixtures |
| Publish now | Implemented | Built in the Control Centre; not covered by a browser test yet; same publish bar tested on fixtures |
| Edit published | Implemented | Built in the Control Centre; not covered by a browser test yet; same publish bar tested on fixtures |
| Unpublish | Implemented | Built in the Control Centre; not covered by a browser test yet; same publish bar tested on fixtures |
| Archive | Implemented | Built in the Control Centre; not covered by a browser test yet; same publish bar tested on fixtures |
| Pin to homepage | Implemented | Built in the Control Centre; not covered by a browser test yet; same publish bar tested on fixtures |
| Creative Studio graphics | Completed | Existing tool, linked from the Control Centre (#studio) |

## B11. Rules management

| Item | Status | Notes |
| --- | --- | --- |
| Add / edit / remove / reorder | Tested | Control Centre, tested end-to-end (mock Supabase, desktop + phone, 54 checks) |
| Publish | Tested | Control Centre, tested end-to-end (mock Supabase, desktop + phone, 54 checks) |
| Version history | Tested | Control Centre, tested end-to-end (mock Supabase, desktop + phone, 54 checks) |
| Request acknowledgement | Tested | Control Centre, tested end-to-end (mock Supabase, desktop + phone, 54 checks) |
| Acknowledgement status | Implemented | Built in the Control Centre; not covered by a browser test yet |
| Comms rule preserved | Tested | Control Centre, tested end-to-end (mock Supabase, desktop + phone, 54 checks) |

## B12. Training and availability

| Item | Status | Notes |
| --- | --- | --- |
| Schedule training | Tested | Control Centre, tested end-to-end (mock Supabase, desktop + phone, 54 checks) |
| Attendance requests | Tested | Control Centre, tested end-to-end (mock Supabase, desktop + phone, 54 checks) |
| Match availability | Tested | Control Centre, tested end-to-end (mock Supabase, desktop + phone, 54 checks) |
| Primary-team conflicts | Tested | Control Centre, tested end-to-end (mock Supabase, desktop + phone, 54 checks) |
| Attendance tracking | Implemented | Per-request answers; no long-term attendance % yet |
| Pending responses | Tested | Control Centre, tested end-to-end (mock Supabase, desktop + phone, 54 checks) |
| Squad readiness | Tested | Control Centre, tested end-to-end (mock Supabase, desktop + phone, 54 checks) |
| Position shortages | Tested | Control Centre, tested end-to-end (mock Supabase, desktop + phone, 54 checks) |
| Reminders | Tested | Control Centre, tested end-to-end (mock Supabase, desktop + phone, 54 checks) |
| Starting 7 integration | Tested | Control Centre, tested end-to-end (mock Supabase, desktop + phone, 54 checks) |
| Private | Tested | RLS: players + staff only (SQL checks) |

## B13. Recruitment

| Item | Status | Notes |
| --- | --- | --- |
| Applications | Implemented | Built in the Control Centre; not covered by a browser test yet |
| Trial requests | Implemented | Built in the Control Centre; not covered by a browser test yet |
| Status | Implemented | Built in the Control Centre; not covered by a browser test yet |
| Preferred positions | Implemented | Built in the Control Centre; not covered by a browser test yet |
| Experience | Implemented | Built in the Control Centre; not covered by a browser test yet |
| Roblox profiles | Implemented | Built in the Control Centre; not covered by a browser test yet |
| Trial evaluations | Implemented | Built in the Control Centre; not covered by a browser test yet |
| Notes | Implemented | Built in the Control Centre; not covered by a browser test yet |
| Approved / rejected | Implemented | Built in the Control Centre; not covered by a browser test yet |
| Shortlists | Implemented | Built in the Control Centre; not covered by a browser test yet |
| Private evaluations | Tested | Column grants + SQL checks |
| Not league registration | Tested | Shown in the editor; no league actions exist |

## B14. FootyFlow Studio

| Item | Status | Notes |
| --- | --- | --- |
| Monitored leagues | Completed | Existing tool, linked from the Control Centre (#ff-studio) |
| Servers + channels | Completed | Existing tool, linked from the Control Centre (#ff-studio) |
| Trusted sources | Completed | Existing tool, linked from the Control Centre (#ff-studio) |
| Detected announcements | Completed | Existing tool, linked from the Control Centre (#ff-studio) |
| Approve / reject / correct | Completed | Existing tool, linked from the Control Centre (#ff-studio) |
| Sync history | Completed | Existing tool, linked from the Control Centre (#ff-studio) |
| Undo sync | Completed | Existing tool, linked from the Control Centre (#ff-studio) |
| Auto-publish setting | Completed | Existing tool, linked from the Control Centre (#ff-studio) |
| Pause / resume | Completed | Existing tool, linked from the Control Centre (#ff-studio) |
| Uptime | Completed | Existing tool, linked from the Control Centre (#ff-studio) |
| Connection status | Completed | Existing tool, linked from the Control Centre (#ff-studio) |
| Error logs | Completed | Existing tool, linked from the Control Centre (#ff-studio) |
| No tokens or service keys | Completed | Existing tool, linked from the Control Centre (#ff-studio) |
| Monitoring only (not league admin) | Completed | Existing tool, linked from the Control Centre (#ff-studio) |

## B15. Appearance editor

| Item | Status | Notes |
| --- | --- | --- |
| Website title | Implemented | Built in the Control Centre; not covered by a browser test yet |
| Club name | Not started | Kept from js/data.js |
| Logo | Implemented | Built in the Control Centre; not covered by a browser test yet |
| Favicon | Implemented | Built in the Control Centre; not covered by a browser test yet |
| Colours | Implemented | Built in the Control Centre; not covered by a browser test yet |
| Backgrounds | Not started |  |
| Homepage sections | Tested | Control Centre, tested end-to-end (mock Supabase, desktop + phone, 54 checks) |
| Featured players | Implemented | Built in the Control Centre; not covered by a browser test yet |
| Featured news | Implemented | Pin flag on articles |
| Navigation | Not started | Use Features to hide sections |
| Footer | Tested | Control Centre, tested end-to-end (mock Supabase, desktop + phone, 54 checks) |
| Social links | Not started |  |
| Discord invites | Implemented | Built in the Control Centre; not covered by a browser test yet |
| Stadium lighting | Implemented | Built in the Control Centre; not covered by a browser test yet |
| Effects | Implemented | Built in the Control Centre; not covered by a browser test yet |
| Themes | Implemented | Built in the Control Centre; not covered by a browser test yet |
| Default animations | Implemented | Built in the Control Centre; not covered by a browser test yet |
| Live preview | Tested | Control Centre, tested end-to-end (mock Supabase, desktop + phone, 54 checks) |
| Reset to default | Implemented | Built in the Control Centre; not covered by a browser test yet |

## B16. Music and sound

| Item | Status | Notes |
| --- | --- | --- |
| Add tracks | Implemented | Built in the Control Centre; not covered by a browser test yet |
| Titles + artists | Implemented | Built in the Control Centre; not covered by a browser test yet |
| Artwork | Implemented | Built in the Control Centre; not covered by a browser test yet |
| Reorder | Implemented | Built in the Control Centre; not covered by a browser test yet |
| Enable/disable | Implemented | Built in the Control Centre; not covered by a browser test yet |
| Playlists | Implemented | Built in the Control Centre; not covered by a browser test yet |
| Default volume | Not started |  |
| Instrumentals | Not started |  |
| UI sounds | Implemented | Built in the Control Centre; not covered by a browser test yet |
| Cinematic sounds | Implemented | Built in the Control Centre; not covered by a browser test yet |
| Ambience | Implemented | Built in the Control Centre; not covered by a browser test yet |
| Preview | Implemented | YouTube thumbnail only, no audio preview |
| Sound triggers | Not started |  |
| Licensed audio only | Implemented | YouTube embeds only; nothing downloaded |
| Visitor preferences kept | Implemented | Built in the Control Centre; not covered by a browser test yet |

## B17. Media library

| Item | Status | Notes |
| --- | --- | --- |
| Avatars | Implemented | Built in the Control Centre; not covered by a browser test yet; storage rules from 005 (SQL tested) |
| Badges | Implemented | Built in the Control Centre; not covered by a browser test yet; storage rules from 005 (SQL tested) |
| News images | Implemented | Built in the Control Centre; not covered by a browser test yet; storage rules from 005 (SQL tested) |
| Screenshots | Implemented | Built in the Control Centre; not covered by a browser test yet; storage rules from 005 (SQL tested) |
| Video links | Implemented | Chelsea TV editor |
| Announcement graphics | Implemented | Built in the Control Centre; not covered by a browser test yet; storage rules from 005 (SQL tested) |
| Backgrounds | Implemented | Built in the Control Centre; not covered by a browser test yet; storage rules from 005 (SQL tested) |
| Logos | Implemented | Built in the Control Centre; not covered by a browser test yet; storage rules from 005 (SQL tested) |
| Audio | Implemented | Built in the Control Centre; not covered by a browser test yet; storage rules from 005 (SQL tested) |
| Validation + size limits | Implemented | Built in the Control Centre; not covered by a browser test yet; storage rules from 005 (SQL tested) |
| Previews | Implemented | Built in the Control Centre; not covered by a browser test yet; storage rules from 005 (SQL tested) |
| Search + categories | Implemented | Built in the Control Centre; not covered by a browser test yet; storage rules from 005 (SQL tested) |
| Safe deletion | Implemented | Built in the Control Centre; not covered by a browser test yet; storage rules from 005 (SQL tested) |
| Storage permissions | Implemented | Built in the Control Centre; not covered by a browser test yet; storage rules from 005 (SQL tested) |

## B18. Notifications management

| Item | Status | Notes |
| --- | --- | --- |
| All users | Implemented | Built in the Control Centre; not covered by a browser test yet; notify function tested in SQL |
| Verified players | Implemented | Built in the Control Centre; not covered by a browser test yet; notify function tested in SQL |
| Specific players | Implemented | Built in the Control Centre; not covered by a browser test yet; notify function tested in SQL |
| Management | Implemented | Built in the Control Centre; not covered by a browser test yet; notify function tested in SQL |
| Media team | Implemented | Built in the Control Centre; not covered by a browser test yet; notify function tested in SQL |
| Opted-in supporters | Not started | Opt-in audience not split yet |
| Match reminders | Implemented | Built in the Control Centre; not covered by a browser test yet; notify function tested in SQL |
| Lineups | Implemented | Built in the Control Centre; not covered by a browser test yet; notify function tested in SQL |
| Schedule changes | Implemented | Built in the Control Centre; not covered by a browser test yet; notify function tested in SQL |
| Broadcasts | Implemented | Built in the Control Centre; not covered by a browser test yet; notify function tested in SQL |
| Announcements | Implemented | Built in the Control Centre; not covered by a browser test yet; notify function tested in SQL |
| Availability | Tested | Control Centre, tested end-to-end (mock Supabase, desktop + phone, 54 checks) |
| Maintenance | Implemented | Built in the Control Centre; not covered by a browser test yet; notify function tested in SQL |
| Rules updates | Tested | Control Centre, tested end-to-end (mock Supabase, desktop + phone, 54 checks) |
| Scheduling | Implemented | Built in the Control Centre; not covered by a browser test yet; notify function tested in SQL |
| Preview | Implemented | Built in the Control Centre; not covered by a browser test yet; notify function tested in SQL |
| History | Tested | Built + tested end-to-end against a mock Supabase (desktop + phone); live once your Supabase project is connected |

## B19. Feature management

| Item | Status | Notes |
| --- | --- | --- |
| Radio | Implemented | Built in the Control Centre; not covered by a browser test yet |
| FootyFlow | Implemented | Built in the Control Centre; not covered by a browser test yet |
| Voting | Implemented | Built in the Control Centre; not covered by a browser test yet |
| Predictions | Implemented | Built in the Control Centre; not covered by a browser test yet |
| Minigames | Tested | Control Centre, tested end-to-end (mock Supabase, desktop + phone, 54 checks) |
| Dressing room | Implemented | Built in the Control Centre; not covered by a browser test yet |
| Intro | Not started |  |
| Advanced animations | Implemented | Built in the Control Centre; not covered by a browser test yet |
| Recruitment | Not started | Switch exists, page not gated |
| Registration | Tested | Control Centre, tested end-to-end (mock Supabase, desktop + phone, 54 checks) |
| Public stats | Implemented | Built in the Control Centre; not covered by a browser test yet |
| Broadcasts | Implemented | Built in the Control Centre; not covered by a browser test yet |
| Maintenance mode | Tested | Control Centre, tested end-to-end (mock Supabase, desktop + phone, 54 checks) |
| Navigation + direct URLs handled | Tested | Control Centre, tested end-to-end (mock Supabase, desktop + phone, 54 checks) |
| Not a substitute for permissions | Tested | Control Centre, tested end-to-end (mock Supabase, desktop + phone, 54 checks) |

## B20. Security centre

| Item | Status | Notes |
| --- | --- | --- |
| Activity logs | Implemented | Built in the Control Centre; not covered by a browser test yet; logging tested in SQL |
| Role changes | Implemented | Built in the Control Centre; not covered by a browser test yet; logging tested in SQL |
| Suspensions | Implemented | Built in the Control Centre; not covered by a browser test yet; logging tested in SQL |
| Publishing history | Implemented | Built in the Control Centre; not covered by a browser test yet; logging tested in SQL |
| Database changes | Implemented | Built in the Control Centre; not covered by a browser test yet; logging tested in SQL |
| Failed authorisation attempts | Implemented | Built in the Control Centre; not covered by a browser test yet; logging tested in SQL |
| Active sessions (where supported) | Implemented | Built in the Control Centre; not covered by a browser test yet; logging tested in SQL |
| Security warnings | Implemented | Built in the Control Centre; not covered by a browser test yet; logging tested in SQL |
| Session revocation | Implemented | Built in the Control Centre; not covered by a browser test yet; logging tested in SQL |
| Permission reviews | Implemented | Built in the Control Centre; not covered by a browser test yet; logging tested in SQL |
| Admin 2FA | Tested | Staff rights need aal2 when two-step is on (SQL checks) |
| No secrets shown | Tested |  |

## B21. Database and backups

| Item | Status | Notes |
| --- | --- | --- |
| JSON export | Tested | Control Centre, tested end-to-end (mock Supabase, desktop + phone, 54 checks) |
| CSV export | Implemented | Built in the Control Centre; not covered by a browser test yet |
| Validated import | Implemented | Built in the Control Centre; not covered by a browser test yet |
| Config backups | Tested | Control Centre, tested end-to-end (mock Supabase, desktop + phone, 54 checks) |
| Roster backups | Implemented | Built in the Control Centre; not covered by a browser test yet |
| Season archives | Not started |  |
| Restore | Implemented | Built in the Control Centre; not covered by a browser test yet |
| Version history | Tested | Control Centre, tested end-to-end (mock Supabase, desktop + phone, 54 checks) |
| Change comparison | Implemented | Built in the Control Centre; not covered by a browser test yet |
| Undo / rollback | Implemented | Built in the Control Centre; not covered by a browser test yet |
| Confirmation before restore/delete | Implemented | Built in the Control Centre; not covered by a browser test yet |

## B22. Drafts and publishing

| Item | Status | Notes |
| --- | --- | --- |
| Save draft | Tested | Control Centre, tested end-to-end (mock Supabase, desktop + phone, 54 checks) |
| Preview | Tested | Control Centre, tested end-to-end (mock Supabase, desktop + phone, 54 checks) |
| Publish | Tested | Control Centre, tested end-to-end (mock Supabase, desktop + phone, 54 checks) |
| Discard | Tested | Control Centre, tested end-to-end (mock Supabase, desktop + phone, 54 checks) |
| Undo | Tested | Control Centre, tested end-to-end (mock Supabase, desktop + phone, 54 checks) |
| Version history | Tested | Control Centre, tested end-to-end (mock Supabase, desktop + phone, 54 checks) |
| Last edited | Tested | Control Centre, tested end-to-end (mock Supabase, desktop + phone, 54 checks) |
| Editor identity | Tested | Control Centre, tested end-to-end (mock Supabase, desktop + phone, 54 checks) |
| Publish confirmation | Tested | Control Centre, tested end-to-end (mock Supabase, desktop + phone, 54 checks) |
| Drafts clearly marked | Tested | Control Centre, tested end-to-end (mock Supabase, desktop + phone, 54 checks) |
| Changes reach the public site without GitHub edits | Tested | Control Centre, tested end-to-end (mock Supabase, desktop + phone, 54 checks) |

## B23. Dashboard design

| Item | Status | Notes |
| --- | --- | --- |
| Collapsible sidebar | Tested | Control Centre, tested end-to-end (mock Supabase, desktop + phone, 54 checks) |
| Searchable navigation | Tested | Control Centre, tested end-to-end (mock Supabase, desktop + phone, 54 checks) |
| Global search | Completed | Existing Ctrl+K command menu |
| Animated statistics | Tested | Control Centre, tested end-to-end (mock Supabase, desktop + phone, 54 checks) |
| Status indicators | Tested | Control Centre, tested end-to-end (mock Supabase, desktop + phone, 54 checks) |
| Responsive tables | Tested | Control Centre, tested end-to-end (mock Supabase, desktop + phone, 54 checks) |
| Charts | Tested | Control Centre, tested end-to-end (mock Supabase, desktop + phone, 54 checks) |
| Quick actions | Tested | Control Centre, tested end-to-end (mock Supabase, desktop + phone, 54 checks) |
| Command menu | Completed | Existing Ctrl+K |
| Smooth transitions | Tested | Control Centre, tested end-to-end (mock Supabase, desktop + phone, 54 checks) |
| Loading states | Tested | Control Centre, tested end-to-end (mock Supabase, desktop + phone, 54 checks) |
| Success messages | Tested | Control Centre, tested end-to-end (mock Supabase, desktop + phone, 54 checks) |
| Clear errors | Tested | Control Centre, tested end-to-end (mock Supabase, desktop + phone, 54 checks) |
| Mobile layout | Tested | Control Centre, tested end-to-end (mock Supabase, desktop + phone, 54 checks) |
| Chelsea branding | Tested | Control Centre, tested end-to-end (mock Supabase, desktop + phone, 54 checks) |
| Emerald FootyFlow branding | Completed | FootyFlow Studio |
| No distracting effects | Tested | Control Centre, tested end-to-end (mock Supabase, desktop + phone, 54 checks) |

## B24. Technical and security

| Item | Status | Notes |
| --- | --- | --- |
| Supabase Auth | In development |  |
| RLS policies | Tested | 118 checks |
| Authorisation on every protected action | Tested | 118 checks |
| Server-side functions for privileged actions | Tested |  |
| No admin keys / GitHub tokens / bot tokens | In development |  |
| No role escalation | Tested |  |
| Input validation | Tested |  |
| Sanitised user content | Tested | Rendered as text only (no HTML injection); validated in SQL |
| Private info protected | Tested |  |
| Admin actions logged | Tested |  |
| Existing features preserved | Tested | Full crawl + fan + studio + account suites pass |
| GitHub Pages compatible | Completed |  |
| Static export fallback | Implemented | Backups → static site data export |
