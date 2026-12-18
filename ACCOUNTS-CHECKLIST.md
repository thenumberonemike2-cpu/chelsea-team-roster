# Accounts + Chelsea Control Centre — checklist

Every item from the two prompts. Statuses: **Completed** = built, tested desktop + phone, deployed · **Tested** = built + tested · **Implemented** = built, testing pending · **In development** · **Not started** · **Requires external configuration** = works once your Supabase / Discord settings are in place.

**Totals:** Not started: 219 · In development: 145 · Tested: 110 · Requires external configuration: 2 · Completed: 6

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
| Management overview (available, unavailable, pending, readiness) | In development | Database function done + tested; Control Centre screen next |
| Integrated with the Starting 7 | In development | Dashboard shows the player's Starting 7 status; builder integration in the Control Centre |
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
| No features removed | In development |  |
| Fallback when Supabase isn't configured | Completed | Clear 'accounts aren't switched on yet' message; no pretend sign-in |
| No pretend auth before setup | Completed |  |

# Part B — Chelsea Control Centre

## B1. Dashboard overview  ·  `#control`

| Item | Status | Notes |
| --- | --- | --- |
| Total accounts | Not started |  |
| Verified players | Not started |  |
| Supporters | Not started |  |
| Pending verifications | Not started |  |
| Active squad | Not started |  |
| Upcoming fixtures | Not started |  |
| Pending FootyFlow updates | Not started |  |
| Active broadcasts | Not started |  |
| Recent admin activity | Not started |  |
| Website / database / FootyFlow status | Not started |  |
| Recent errors | Not started |  |
| Important notifications | Not started |  |
| Charts, animated counters, quick actions | Not started |  |
| No fabricated stats | Not started |  |

## B2. User account management

| Item | Status | Notes |
| --- | --- | --- |
| Search accounts | In development | Database + security policies done and tested (118 checks); website screens not built yet |
| View profiles | In development | Database + security policies done and tested (118 checks); website screens not built yet |
| Approve / reject verification | In development | Database + security policies done and tested (118 checks); website screens not built yet |
| Link roster profiles | In development | Database + security policies done and tested (118 checks); website screens not built yet |
| Assign roles | In development | Database + security policies done and tested (118 checks); website screens not built yet |
| Change permissions | In development | Database + security policies done and tested (118 checks); website screens not built yet |
| Suspend / restore | In development | Database + security policies done and tested (118 checks); website screens not built yet |
| Revoke admin access | In development | Database + security policies done and tested (118 checks); website screens not built yet |
| Creation dates | In development | Database + security policies done and tested (118 checks); website screens not built yet |
| Account activity | In development | Database + security policies done and tested (118 checks); website screens not built yet |
| Deletion requests | In development | Database + security policies done and tested (118 checks); website screens not built yet |
| No passwords/tokens shown | In development | Database + security policies done and tested (118 checks); website screens not built yet |

## B3. Roles and permissions

| Item | Status | Notes |
| --- | --- | --- |
| 11 permission levels | In development | Database + security policies done and tested (118 checks); website screens not built yet |
| Interactive permission editor (owner) | In development | Database + security policies done and tested (118 checks); website screens not built yet |
| Backend enforcement | In development | Database + security policies done and tested (118 checks); website screens not built yet |
| No self-promotion / roles above own | In development | Database + security policies done and tested (118 checks); website screens not built yet |
| Primary owner protected | In development | Database + security policies done and tested (118 checks); website screens not built yet |

## B4. Roster management

| Item | Status | Notes |
| --- | --- | --- |
| Add roster records | Not started |  |
| Edit usernames | Not started |  |
| Avatars | Not started |  |
| Primary + secondary positions | Not started |  |
| Jersey numbers | Not started |  |
| Club badges | Not started |  |
| League affiliations | Not started |  |
| Captain / vice | Not started |  |
| Availability | Not started |  |
| Archive + restore | Not started |  |
| Career history | Not started |  |
| Achievements | Tested | Built + tested end-to-end against a mock Supabase (desktop + phone); live once your Supabase project is connected |
| Biographies | Not started |  |
| No league registration from the website | Not started |  |

## B5. Starting 7 management

| Item | Status | Notes |
| --- | --- | --- |
| Create lineups | Not started |  |
| All formations | Not started |  |
| Drag players | Not started |  |
| Substitutes | Not started |  |
| Captains | Not started |  |
| Availability review | Not started |  |
| Conflict detection | Not started |  |
| Multiple tactical plans | Not started |  |
| Preview | Not started |  |
| Publish | Not started |  |
| Scheduled announcements | Not started |  |
| Lineup graphics | Not started |  |
| Published lineup public | Not started |  |

## B6. Matches and competitions

| Item | Status | Notes |
| --- | --- | --- |
| Add fixtures | Not started |  |
| Edit opponents | Not started |  |
| Opponent badges | Not started |  |
| Dates + kick-off times | Not started |  |
| Postpone / cancel | Not started |  |
| Confirmed results | Not started |  |
| Standings | Not started |  |
| Brackets | Not started |  |
| Rules | Not started |  |
| Match reports | Not started |  |
| Highlights | Not started |  |
| Archive seasons | Not started |  |
| Multiple competitions, 7-a-side | Not started |  |

## B7. Live match controls

| Item | Status | Notes |
| --- | --- | --- |
| Start match | Not started |  |
| Timer + pause | Not started |  |
| Score | Not started |  |
| Goals | Not started |  |
| Assists | Not started |  |
| Substitutions | Not started |  |
| Yellow / red cards | Not started |  |
| Half-time / full-time | Not started |  |
| Player of the Match | Not started |  |
| Correct events | Not started |  |
| Undo | Not started |  |
| Sync to Live Match Centre + overlays | Not started |  |
| Duplicate / accidental change protection | Not started |  |

## B8. Broadcast manager

| Item | Status | Notes |
| --- | --- | --- |
| Discord broadcast links | Not started |  |
| Server + voice channel names | Not started |  |
| Voice channel URLs | Not started |  |
| Invites | Not started |  |
| YouTube broadcasts | Not started |  |
| Link to fixtures | Not started |  |
| Enable / disable | Not started |  |
| Live / ended | Not started |  |
| Reorder | Not started |  |
| Preview | Not started |  |
| Archive | Not started |  |
| Public for all visitors | Not started |  |
| No Discord screen-share embedding | Not started |  |

## B9. Statistics management

| Item | Status | Notes |
| --- | --- | --- |
| Appearances | Not started |  |
| Goals | Not started |  |
| Assists | Not started |  |
| Saves | Not started |  |
| Clean sheets | Not started |  |
| Play time | Not started |  |
| Ratings | Not started |  |
| Cards | Not started |  |
| POTM | Not started |  |
| Season + career | Not started |  |
| Derived stats | Not started |  |
| Validation + correction history | Not started |  |
| Confirm destructive changes | Not started |  |

## B10. News editor

| Item | Status | Notes |
| --- | --- | --- |
| Announcements | Not started |  |
| Articles | Not started |  |
| Featured images | Not started |  |
| Videos | Not started |  |
| Categories | Not started |  |
| Drafts | Not started |  |
| Preview | Not started |  |
| Schedule | Not started |  |
| Publish now | Not started |  |
| Edit published | Not started |  |
| Unpublish | Not started |  |
| Archive | Not started |  |
| Pin to homepage | Not started |  |
| Creative Studio graphics | Not started |  |

## B11. Rules management

| Item | Status | Notes |
| --- | --- | --- |
| Add / edit / remove / reorder | Not started |  |
| Publish | Not started |  |
| Version history | Not started |  |
| Request acknowledgement | Not started |  |
| Acknowledgement status | Not started |  |
| Comms rule preserved | Not started |  |

## B12. Training and availability

| Item | Status | Notes |
| --- | --- | --- |
| Schedule training | Not started |  |
| Attendance requests | Not started |  |
| Match availability | Not started |  |
| Primary-team conflicts | Not started |  |
| Attendance tracking | Not started |  |
| Pending responses | Not started |  |
| Squad readiness | Not started |  |
| Position shortages | Not started |  |
| Reminders | Not started |  |
| Starting 7 integration | Not started |  |
| Private | Not started |  |

## B13. Recruitment

| Item | Status | Notes |
| --- | --- | --- |
| Applications | Not started |  |
| Trial requests | Not started |  |
| Status | Not started |  |
| Preferred positions | Not started |  |
| Experience | Not started |  |
| Roblox profiles | Not started |  |
| Trial evaluations | Not started |  |
| Notes | Not started |  |
| Approved / rejected | Not started |  |
| Shortlists | Not started |  |
| Private evaluations | Not started |  |
| Not league registration | Not started |  |

## B14. FootyFlow Studio

| Item | Status | Notes |
| --- | --- | --- |
| Monitored leagues | In development | Exists (migration 004 + bot); joining the Control Centre |
| Servers + channels | In development | Exists (migration 004 + bot); joining the Control Centre |
| Trusted sources | In development | Exists (migration 004 + bot); joining the Control Centre |
| Detected announcements | In development | Exists (migration 004 + bot); joining the Control Centre |
| Approve / reject / correct | In development | Exists (migration 004 + bot); joining the Control Centre |
| Sync history | In development | Exists (migration 004 + bot); joining the Control Centre |
| Undo sync | In development | Exists (migration 004 + bot); joining the Control Centre |
| Auto-publish setting | In development | Exists (migration 004 + bot); joining the Control Centre |
| Pause / resume | In development | Exists (migration 004 + bot); joining the Control Centre |
| Uptime | In development | Exists (migration 004 + bot); joining the Control Centre |
| Connection status | In development | Exists (migration 004 + bot); joining the Control Centre |
| Error logs | In development | Exists (migration 004 + bot); joining the Control Centre |
| No tokens or service keys | In development | Exists (migration 004 + bot); joining the Control Centre |
| Monitoring only (not league admin) | In development | Exists (migration 004 + bot); joining the Control Centre |

## B15. Appearance editor

| Item | Status | Notes |
| --- | --- | --- |
| Website title | Not started |  |
| Club name | Not started |  |
| Logo | Not started |  |
| Favicon | Not started |  |
| Colours | Not started |  |
| Backgrounds | Not started |  |
| Homepage sections | Not started |  |
| Featured players | Not started |  |
| Featured news | Not started |  |
| Navigation | Not started |  |
| Footer | Not started |  |
| Social links | Not started |  |
| Discord invites | Not started |  |
| Stadium lighting | Not started |  |
| Effects | Not started |  |
| Themes | Not started |  |
| Default animations | Not started |  |
| Live preview | Not started |  |
| Reset to default | Not started |  |

## B16. Music and sound

| Item | Status | Notes |
| --- | --- | --- |
| Add tracks | Not started |  |
| Titles + artists | Not started |  |
| Artwork | Not started |  |
| Reorder | Not started |  |
| Enable/disable | Not started |  |
| Playlists | Not started |  |
| Default volume | Not started |  |
| Instrumentals | Not started |  |
| UI sounds | Not started |  |
| Cinematic sounds | Not started |  |
| Ambience | Not started |  |
| Preview | Not started |  |
| Sound triggers | Not started |  |
| Licensed audio only | Not started |  |
| Visitor preferences kept | Not started |  |

## B17. Media library

| Item | Status | Notes |
| --- | --- | --- |
| Avatars | Not started |  |
| Badges | Not started |  |
| News images | Not started |  |
| Screenshots | Not started |  |
| Video links | Not started |  |
| Announcement graphics | Not started |  |
| Backgrounds | Not started |  |
| Logos | Not started |  |
| Audio | Not started |  |
| Validation + size limits | Not started |  |
| Previews | Not started |  |
| Search + categories | Not started |  |
| Safe deletion | Not started |  |
| Storage permissions | Not started |  |

## B18. Notifications management

| Item | Status | Notes |
| --- | --- | --- |
| All users | In development | Database + security policies done and tested (118 checks); website screens not built yet |
| Verified players | In development | Database + security policies done and tested (118 checks); website screens not built yet |
| Specific players | In development | Database + security policies done and tested (118 checks); website screens not built yet |
| Management | In development | Database + security policies done and tested (118 checks); website screens not built yet |
| Media team | In development | Database + security policies done and tested (118 checks); website screens not built yet |
| Opted-in supporters | In development | Database + security policies done and tested (118 checks); website screens not built yet |
| Match reminders | In development | Database + security policies done and tested (118 checks); website screens not built yet |
| Lineups | In development | Database + security policies done and tested (118 checks); website screens not built yet |
| Schedule changes | In development | Database + security policies done and tested (118 checks); website screens not built yet |
| Broadcasts | In development | Database + security policies done and tested (118 checks); website screens not built yet |
| Announcements | In development | Database + security policies done and tested (118 checks); website screens not built yet |
| Availability | In development | Database + security policies done and tested (118 checks); website screens not built yet |
| Maintenance | In development | Database + security policies done and tested (118 checks); website screens not built yet |
| Rules updates | In development | Database + security policies done and tested (118 checks); website screens not built yet |
| Scheduling | In development | Database + security policies done and tested (118 checks); website screens not built yet |
| Preview | In development | Database + security policies done and tested (118 checks); website screens not built yet |
| History | Tested | Built + tested end-to-end against a mock Supabase (desktop + phone); live once your Supabase project is connected |

## B19. Feature management

| Item | Status | Notes |
| --- | --- | --- |
| Radio | In development | Database + security policies done and tested (118 checks); website screens not built yet |
| FootyFlow | In development | Database + security policies done and tested (118 checks); website screens not built yet |
| Voting | In development | Database + security policies done and tested (118 checks); website screens not built yet |
| Predictions | In development | Database + security policies done and tested (118 checks); website screens not built yet |
| Minigames | In development | Database + security policies done and tested (118 checks); website screens not built yet |
| Dressing room | In development | Database + security policies done and tested (118 checks); website screens not built yet |
| Intro | In development | Database + security policies done and tested (118 checks); website screens not built yet |
| Advanced animations | In development | Database + security policies done and tested (118 checks); website screens not built yet |
| Recruitment | In development | Database + security policies done and tested (118 checks); website screens not built yet |
| Registration | In development | Database + security policies done and tested (118 checks); website screens not built yet |
| Public stats | In development | Database + security policies done and tested (118 checks); website screens not built yet |
| Broadcasts | In development | Database + security policies done and tested (118 checks); website screens not built yet |
| Maintenance mode | In development | Database + security policies done and tested (118 checks); website screens not built yet |
| Navigation + direct URLs handled | In development | Database + security policies done and tested (118 checks); website screens not built yet |
| Not a substitute for permissions | In development | Database + security policies done and tested (118 checks); website screens not built yet |

## B20. Security centre

| Item | Status | Notes |
| --- | --- | --- |
| Activity logs | In development | Database + security policies done and tested (118 checks); website screens not built yet |
| Role changes | In development | Database + security policies done and tested (118 checks); website screens not built yet |
| Suspensions | In development | Database + security policies done and tested (118 checks); website screens not built yet |
| Publishing history | In development | Database + security policies done and tested (118 checks); website screens not built yet |
| Database changes | In development | Database + security policies done and tested (118 checks); website screens not built yet |
| Failed authorisation attempts | In development | Database + security policies done and tested (118 checks); website screens not built yet |
| Active sessions (where supported) | In development | Database + security policies done and tested (118 checks); website screens not built yet |
| Security warnings | In development | Database + security policies done and tested (118 checks); website screens not built yet |
| Session revocation | In development | Database + security policies done and tested (118 checks); website screens not built yet |
| Permission reviews | In development | Database + security policies done and tested (118 checks); website screens not built yet |
| Admin 2FA | In development | Database + security policies done and tested (118 checks); website screens not built yet |
| No secrets shown | In development | Database + security policies done and tested (118 checks); website screens not built yet |

## B21. Database and backups

| Item | Status | Notes |
| --- | --- | --- |
| JSON export | Not started |  |
| CSV export | Not started |  |
| Validated import | Not started |  |
| Config backups | Not started |  |
| Roster backups | Not started |  |
| Season archives | Not started |  |
| Restore | Not started |  |
| Version history | Not started |  |
| Change comparison | Not started |  |
| Undo / rollback | Not started |  |
| Confirmation before restore/delete | Not started |  |

## B22. Drafts and publishing

| Item | Status | Notes |
| --- | --- | --- |
| Save draft | In development | Existing section editor has these; extending to every editor |
| Preview | In development | Existing section editor has these; extending to every editor |
| Publish | In development | Existing section editor has these; extending to every editor |
| Discard | In development | Existing section editor has these; extending to every editor |
| Undo | In development | Existing section editor has these; extending to every editor |
| Version history | In development | Existing section editor has these; extending to every editor |
| Last edited | In development | Existing section editor has these; extending to every editor |
| Editor identity | In development | Existing section editor has these; extending to every editor |
| Publish confirmation | In development | Existing section editor has these; extending to every editor |
| Drafts clearly marked | In development | Existing section editor has these; extending to every editor |
| Changes reach the public site without GitHub edits | In development | Existing section editor has these; extending to every editor |

## B23. Dashboard design

| Item | Status | Notes |
| --- | --- | --- |
| Collapsible sidebar | Not started |  |
| Searchable navigation | Not started |  |
| Global search | Not started |  |
| Animated statistics | Not started |  |
| Status indicators | Not started |  |
| Responsive tables | Not started |  |
| Charts | Not started |  |
| Quick actions | Not started |  |
| Command menu | Not started |  |
| Smooth transitions | Not started |  |
| Loading states | Not started |  |
| Success messages | Not started |  |
| Clear errors | Not started |  |
| Mobile layout | Not started |  |
| Chelsea branding | Not started |  |
| Emerald FootyFlow branding | Not started |  |
| No distracting effects | Not started |  |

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
| Sanitised user content | In development |  |
| Private info protected | Tested |  |
| Admin actions logged | Tested |  |
| Existing features preserved | In development |  |
| GitHub Pages compatible | Completed |  |
| Static export fallback | Not started |  |
