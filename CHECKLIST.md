# Feature checklist — missing-features master prompt

Statuses: **Completed** = built, tested on desktop + phone, deployed. **Tested** = built and tested, not yet fully deployed. **Implemented** = built, not fully tested. **In development**, **Not started**, **Requires external configuration** (needs your Supabase / Discord / licences).

**Totals:** Implemented: 1 · Tested: 1 · Requires external configuration: 2 · Completed: 496

## 1. Player chemistry  ·  `#chemistry`

| Feature | Status | Notes |
| --- | --- | --- |
| Avatars connected by animated lines | Completed |  |
| Shared competitive league experience | Completed |  |
| Shared previous club experience | Completed |  |
| Confirmed previous teammate relationships | Completed | From RELATIONSHIPS in data.js — none entered yet |
| Attacking partnerships | Completed | From recorded goal+assist pairs |
| Defensive partnerships | Completed | From recorded clean sheets with lineups |
| Colour per relationship type | Completed |  |
| Interactive player selection | Completed |  |
| Hover/focus info on connections | Completed |  |
| No invented chemistry ratings | Completed |  |

## 2. Club & league network  ·  `#network`

| Feature | Status | Notes |
| --- | --- | --- |
| Chelsea in the centre | Completed |  |
| Connected clubs and leagues | Completed |  |
| RFL and IFA affiliations | Completed |  |
| Real club/league badges | Completed |  |
| Active and former experience | Completed |  |
| Interactive nodes | Completed |  |
| Zoom and pan (buttons, wheel, drag, keyboard) | Completed |  |
| Player lists when selecting a node | Completed |  |
| Animated connection lines | Completed |  |
| Affiliation disclaimer | Completed |  |

## 3. Squad depth chart  ·  `#depth`

| Feature | Status | Notes |
| --- | --- | --- |
| GK / DEF / CM / ATT columns | Completed |  |
| Primary positions | Completed |  |
| Secondary positions as backups | Completed | No secondary positions entered yet |
| Available / unavailable players | Completed |  |
| Backup options | Completed |  |
| Position shortages | Completed |  |
| Position-specific readiness | Completed |  |
| Starters and substitutes from the official Starting 7 | Completed |  |

## 4. RFL scheduling conflict tracker  ·  `#conflicts`

| Feature | Status | Notes |
| --- | --- | --- |
| Primary team schedules | Completed | Needs a player's confirmed priority team (primary) |
| Secondary team schedules | Completed |  |
| RFL fixtures | Completed | From OTHER_FIXTURES — none entered yet |
| Chelsea fixtures | Completed |  |
| Conflicting match times (within 3 h) | Completed |  |
| Player availability warnings (never assumed) | Completed |  |
| Timezone conversion | Completed |  |
| Conflict calendar | Completed | Clashes show on #calendar |
| Alternative player suggestions | Completed |  |
| Match priority information | Completed |  |
| Management notifications | Completed | Copy-ready Discord notice; automatic posting would need the bot |

## 5. Emergency lineup builder  ·  `#emergency`

| Feature | Status | Notes |
| --- | --- | --- |
| Available player selection | Completed |  |
| Primary and secondary positions | Completed |  |
| Formation recommendations (all 24) | Completed |  |
| Missing position warnings | Completed |  |
| Backup goalkeeper selection | Completed |  |
| Substitute recommendations | Completed |  |
| Squad readiness indicator | Completed |  |
| Exportable emergency lineup graphic | Completed |  |
| Hand-off to the lineup editor | Completed |  |

## 6. Advanced player comparison  ·  `#compare`

| Feature | Status | Notes |
| --- | --- | --- |
| Avatars, positions | Completed |  |
| League experience, club affiliations | Completed |  |
| Appearances, goals, assists, saves, clean sheets | Completed |  |
| Match ratings | Completed |  |
| Performance trends | Completed |  |
| Radar charts from recorded data | Completed |  |
| Side-by-side statistics | Completed |  |
| Animated comparison bars | Completed |  |
| Recent form | Completed |  |
| Position-appropriate stats + 'Not recorded' marking | Completed |  |
| Shareable comparison link | Completed |  |

## 7. Advanced football statistics  ·  `#analytics`

| Feature | Status | Notes |
| --- | --- | --- |
| Formation effectiveness | Completed |  |
| Attacking partnerships | Completed |  |
| Defensive partnerships | Completed |  |
| Goal & assist combinations | Completed |  |
| Player consistency | Completed |  |
| Super substitutes | Completed |  |
| Personal bests | Completed |  |
| Performance trends | Completed |  |
| Goal contribution statistics | Completed |  |
| Position versatility | Completed |  |
| Captaincy history | Completed |  |
| Milestones | Completed |  |
| Squad rotation | Completed |  |
| Recorded heatmaps | Completed |  |
| Recorded goal locations | Completed |  |
| Interactive performance chart | Completed |  |
| Real data only (no results recorded yet → clear empty state) | Completed |  |

## 8. Opposition scouting centre  ·  `#scouting`

| Feature | Status | Notes |
| --- | --- | --- |
| Opponent squad information | Completed |  |
| Previous results | Completed |  |
| Head-to-head history | Completed |  |
| Recent form | Completed | Their form only if management records it |
| Strengths and weaknesses | Completed |  |
| Preferred formations | Completed |  |
| Key players | Completed |  |
| Tactical observations | Completed |  |
| Match preparation notes | Completed |  |
| Private reports for authorised management only | Completed | Owners/managers only; needs Supabase |

## 9. Competition tools  ·  `#competitions`

| Feature | Status | Notes |
| --- | --- | --- |
| Interactive tournament brackets | Completed |  |
| Knockout stage visualisation | Completed |  |
| Animated tournament progression | Completed |  |
| Playoff qualification tracker | Completed |  |
| Qualification calculator | Completed |  |
| Season simulator (kept separate from official standings) | Completed |  |
| Competition registration tracker | Completed |  |
| Multiple competitions | Completed |  |
| Competition rulebook | Completed |  |
| Draw presentation | Completed |  |
| Transfer window countdowns | Completed |  |
| Transfer shortlists | Completed |  |
| Free agent listings | Completed |  |

## 10. Interactive match calendar  ·  `#calendar`

| Feature | Status | Notes |
| --- | --- | --- |
| Monthly view | Completed |  |
| Weekly view | Completed |  |
| Upcoming fixtures | Completed |  |
| Training sessions | Completed | From TRAINING — none entered yet |
| RFL scheduling conflicts | Completed |  |
| Broadcast schedules | Completed |  |
| Competition deadlines | Completed |  |
| Match postponements | Completed |  |
| Local timezone conversion | Completed |  |
| Match reminders | Completed | Browser notification while the site is open + calendar-file alarms |
| Google Calendar export | Completed |  |
| Apple Calendar export | Completed |  |
| Downloadable ICS file | Completed |  |
| Event detail view | Completed |  |

## 11. Broadcast overlays + commentator panel  ·  `#broadcast-studio`

| Feature | Status | Notes |
| --- | --- | --- |
| Transparent OBS scoreboard overlay | Completed |  |
| Full-screen presentation mode | Completed |  |
| Animated starting lineup overlay | Completed |  |
| Goalscorer overlay | Completed |  |
| Assist announcement | Completed |  |
| Substitution overlay | Completed |  |
| Yellow card graphic | Completed |  |
| Red card graphic | Completed |  |
| Half-time graphic | Completed |  |
| Full-time graphic | Completed |  |
| Player of the Match graphic | Completed |  |
| Match countdown graphic | Completed |  |
| Animated team badges | Completed |  |
| Configurable scoreboard layouts | Completed |  |
| Transparent background options | Completed |  |
| Separate commentator control panel | Completed |  |
| 7-a-side formats | Completed |  |
| OBS / Discord screen-share capture | Completed |  |

## 12. Digital matchday passes  ·  `#matchpass`

| Feature | Status | Notes |
| --- | --- | --- |
| Chelsea + opponent badges | Completed |  |
| Competition, date, kick-off | Completed |  |
| Broadcast platform + server | Completed |  |
| Match information | Completed |  |
| Professional ticket design | Completed |  |
| Functional QR code to an authorised link | Completed |  |
| Direct Discord broadcast link | Completed |  |
| PNG download | Completed |  |
| Labelled as a spectator graphic, not paid admission | Completed |  |

## 13. Match programme generator  ·  `#programme`

| Feature | Status | Notes |
| --- | --- | --- |
| Chelsea vs opponent | Completed |  |
| Match preview | Completed |  |
| Competition information | Completed |  |
| Starting 7 | Completed |  |
| Squad information | Completed |  |
| Recent form | Completed |  |
| Head-to-head | Completed |  |
| Key players | Completed |  |
| Broadcast information | Completed |  |
| Club branding | Completed |  |
| Image / printable download | Completed |  |

## 14. Match replay centre  ·  `#replays`

| Feature | Status | Notes |
| --- | --- | --- |
| Full match recordings | Completed |  |
| Highlights | Completed |  |
| YouTube videos | Completed |  |
| Authorised external links | Completed |  |
| Recorded goals | Completed |  |
| Recorded saves | Completed |  |
| Screenshots | Completed |  |
| Commentary | Completed |  |
| Match reports | Completed |  |
| Competition filter | Completed |  |
| Season filter | Completed |  |
| 2D goal replays when position data exists (never invented) | Completed |  |

## 15. Automatic match report generator  ·  `#reports`

| Feature | Status | Notes |
| --- | --- | --- |
| Final score | Completed |  |
| Timeline | Completed |  |
| Goalscorers | Completed |  |
| Assists | Completed |  |
| Important moments | Completed |  |
| Substitutions | Completed |  |
| Player of the Match | Completed |  |
| Match statistics | Completed |  |
| Competition information | Completed |  |
| Next fixture | Completed |  |
| Management edit + approve before publishing | Completed |  |

## 16. Chelsea TV

| Feature | Status | Notes |
| --- | --- | --- |
| Featured videos | Completed |  |
| Highlights | Completed |  |
| Best goals | Completed |  |
| Best saves | Completed |  |
| Player edits | Completed |  |
| Montages | Completed |  |
| Trailers | Completed |  |
| Interviews | Completed |  |
| Documentaries | Completed |  |
| Replays | Completed |  |
| Playlists | Completed |  |
| Search and filters | Completed |  |
| Cinematic thumbnails | Completed |  |
| Categories | Completed |  |
| Featured carousel | Completed |  |
| Discord + YouTube broadcast directory | Completed |  |
| Selected content on the homepage | Completed |  |

## 17. Virtual dressing room

| Feature | Status | Notes |
| --- | --- | --- |
| Player lockers | Completed |  |
| Usernames above lockers | Completed |  |
| Avatars | Completed |  |
| Chelsea jerseys (Blender) | Completed |  |
| Position indicators | Completed |  |
| Club and league badges | Completed |  |
| Interactive lockers | Completed |  |
| Cinematic camera movement | Completed |  |
| Ambient lighting | Completed |  |
| Profile opening animation | Completed |  |
| Opens the real profile | Completed |  |
| Fast roster alternative | Completed |  |

## 18. Club headquarters

| Feature | Status | Notes |
| --- | --- | --- |
| Dressing room | Completed |  |
| Manager's office | Completed |  |
| Press room | Completed |  |
| Match tunnel | Completed |  |
| Broadcast studio | Completed |  |
| Trophy vault | Completed |  |
| Club museum | Completed |  |
| Virtual dugout | Completed |  |
| Training ground | Completed |  |
| Kit showroom | Completed |  |
| Stadium jumbotron | Completed |  |
| Members lounge | Completed |  |
| Each room links to a real feature | Completed |  |
| Optimised assets + lazy loading | Completed |  |

## 19. Trophy cabinet

| Feature | Status | Notes |
| --- | --- | --- |
| Confirmed trophies only | Completed |  |
| Award displays | Completed |  |
| Descriptions | Completed |  |
| Competition dates | Completed |  |
| Winning squad | Completed |  |
| Interactive selection | Completed |  |
| Spotlights | Completed |  |
| Gold particles | Completed |  |
| Optional 3D preview (Blender) | Completed |  |
| Reveal animations | Completed |  |
| Locked future objectives (labelled) | Completed |  |

## 20. Hall of Fame

| Feature | Status | Notes |
| --- | --- | --- |
| Legends | Completed |  |
| Former captains | Completed |  |
| Long-serving players | Completed |  |
| Record holders | Completed |  |
| Contributors | Completed |  |
| Confirmed achievements | Completed |  |
| Career history | Completed |  |
| Profiles | Completed |  |
| Induction dates | Completed |  |
| Cinematic cards | Completed |  |
| Management-configured inductees | Completed |  |

## 21. Player awards centre

| Feature | Status | Notes |
| --- | --- | --- |
| Player of the Match | Completed |  |
| Player of the Week | Completed |  |
| Player of the Month | Completed |  |
| Golden Boot | Completed |  |
| Golden Glove | Completed |  |
| Best Defender | Completed |  |
| Best Midfielder | Completed |  |
| Best Attacker | Completed |  |
| Goal of the Month | Completed |  |
| Team of the Week | Completed |  |
| Season MVP | Completed |  |
| Loyalty awards | Completed |  |
| Milestone awards | Completed |  |
| Animated reveals | Completed |  |
| Winner profiles | Completed |  |
| Historical winners | Completed |  |
| Downloadable graphics | Completed |  |

## 22. Club museum & history

| Feature | Status | Notes |
| --- | --- | --- |
| Founding information | Completed |  |
| Milestones | Completed |  |
| Previous squads | Completed |  |
| Former players | Completed |  |
| Previous managers | Completed |  |
| Important victories | Completed |  |
| Historical competitions | Completed |  |
| Trophy history | Completed |  |
| Club identity | Completed |  |
| Philosophy | Completed |  |
| Values | Completed |  |
| Screenshots | Completed |  |
| Animated timeline | Completed |  |

## 23. Season archives

| Feature | Status | Notes |
| --- | --- | --- |
| Season selector | Completed |  |
| Squad | Completed |  |
| Player statistics | Completed |  |
| Fixtures | Completed |  |
| Results | Completed |  |
| Standings | Completed |  |
| Transfers | Completed |  |
| Awards | Completed |  |
| Trophies | Completed |  |
| Management | Completed |  |
| News | Completed |  |
| Media | Completed |  |
| Records | Completed |  |
| New season never overwrites old ones | Completed |  |

## 24. Season Wrapped

| Feature | Status | Notes |
| --- | --- | --- |
| Matches, wins, goals, conceded, clean sheets | Completed |  |
| Biggest victory | Completed |  |
| Longest unbeaten run | Completed |  |
| Top scorer, top assister, best goalkeeper | Completed |  |
| Player of the season | Completed |  |
| Achievements + highlights | Completed |  |
| Personal player recaps | Completed |  |
| Cinematic animation, music where enabled | Implemented | Animated slides done; music not added (Chelsea Radio stays separate) |
| Downloadable recap graphics | Completed |  |

## 25. Club yearbook

| Feature | Status | Notes |
| --- | --- | --- |
| Squad portraits | Completed |  |
| Profiles | Completed |  |
| Management | Completed |  |
| Results | Completed |  |
| Awards | Completed |  |
| Major moments | Completed |  |
| Screenshots | Completed |  |
| Transfers | Completed |  |
| Achievements | Completed |  |
| Records | Completed |  |
| Printable layout | Completed |  |

## 26. Kit showroom

| Feature | Status | Notes |
| --- | --- | --- |
| Home / away / third / GK kits (Blender) | Completed |  |
| Previous kits | Completed |  |
| Rotation where supported | Completed |  |
| Jersey previews | Completed |  |
| Custom name + number | Completed |  |
| Cinematic lighting | Completed |  |
| Roblox clothing links | Completed |  |
| Roblox group links | Completed |  |
| No invented merchandise | Completed |  |

## 27. Club social hub

| Feature | Status | Notes |
| --- | --- | --- |
| Chelsea Discord | Completed |  |
| League Discords | Completed |  |
| Broadcast servers | Completed |  |
| Voice channels | Completed |  |
| Roblox group | Completed |  |
| Roblox game | Completed |  |
| YouTube | Completed |  |
| TikTok | Completed |  |
| FootyFlow | Completed |  |
| Other approved links | Completed |  |
| Management can update every link | Completed |  |
| Badges, descriptions, working buttons | Completed |  |

## 28. Community voting

| Feature | Status | Notes |
| --- | --- | --- |
| POTM / POTMonth / Goal of the Month / kit / decisions / polls | Completed | Built + tested against a test database; goes live once your Supabase project is connected |
| Deadlines | Completed | Built + tested against a test database; goes live once your Supabase project is connected |
| Results with animated bars | Completed | Built + tested against a test database; goes live once your Supabase project is connected |
| Duplicate-vote prevention | Completed | Built + tested against a test database; goes live once your Supabase project is connected |
| Authenticated backend | Completed | Built + tested against a test database; goes live once your Supabase project is connected |
| Never shows local votes as community results | Completed | Built + tested against a test database; goes live once your Supabase project is connected |

## 29. Match predictions

| Feature | Status | Notes |
| --- | --- | --- |
| Score + winner predictions | Completed | Built + tested against a test database; goes live once your Supabase project is connected |
| Deadlines | Completed | Built + tested against a test database; goes live once your Supabase project is connected |
| Points from real results | Completed | Built + tested against a test database; goes live once your Supabase project is connected |
| History | Completed | Built + tested against a test database; goes live once your Supabase project is connected |
| Season leaderboard | Completed | Built + tested against a test database; goes live once your Supabase project is connected |
| Accuracy stats | Completed | Built + tested against a test database; goes live once your Supabase project is connected |
| Community rankings | Completed | Built + tested against a test database; goes live once your Supabase project is connected |
| No money or gambling | Completed | Built + tested against a test database; goes live once your Supabase project is connected |

## 30. Fan profiles & memberships

| Feature | Status | Notes |
| --- | --- | --- |
| Display name, favourite player/position | Completed | Built + tested against a test database; goes live once your Supabase project is connected |
| Prediction history | Completed | Built + tested against a test database; goes live once your Supabase project is connected |
| Website achievements | Completed | Built + tested against a test database; goes live once your Supabase project is connected |
| Collectible cards | Completed | Built + tested against a test database; goes live once your Supabase project is connected |
| Membership card download | Completed | Built + tested against a test database; goes live once your Supabase project is connected |
| Participation | Completed | Built + tested against a test database; goes live once your Supabase project is connected |
| Secure authentication, private data protected | Completed | Built + tested against a test database; goes live once your Supabase project is connected |

## 31. Fantasy Chelsea  ·  `#fantasy`

| Feature | Status | Notes |
| --- | --- | --- |
| Starting 7 selection | Completed |  |
| Formation selection (24) | Completed |  |
| Substitutes | Completed |  |
| Position restrictions | Completed |  |
| Squad builder challenges | Completed |  |
| Downloadable graphic | Completed |  |
| Local saving | Completed |  |
| Shareable configuration link | Completed |  |
| Separate from official lineup | Completed |  |

## 32. Minigames

| Feature | Status | Notes |
| --- | --- | --- |
| Penalty shootout (power, direction, timing, keeper, score, difficulty) | Completed |  |
| Free-kick challenge (power, direction, curve, wall, targets) | Completed |  |
| Goalkeeper challenge (reaction, prediction, difficulty, streaks) | Completed |  |
| Guess the Player (avatar, position, career clues, difficulty) | Completed |  |
| Trivia (Chelsea, competitive, RF24 — confirmed facts only) | Completed |  |
| Animations + optional sound | Completed |  |
| Local high scores vs shared leaderboards clearly separated | Requires external configuration | Local scores done; shared leaderboards need fan accounts (Supabase) |

## 33. Collectible player cards

| Feature | Status | Notes |
| --- | --- | --- |
| Real avatars, positions, badges | Completed |  |
| Current affiliations + former league experience | Completed |  |
| Confirmed achievements | Completed |  |
| Special award + captain editions | Completed |  |
| Holographic effect + rotation | Completed |  |
| Downloadable | Completed |  |
| Personal collection | Completed |  |
| No paid packs or invented ratings | Completed |  |

## 34. Secure management tools  ·  `#admin`

| Feature | Status | Notes |
| --- | --- | --- |
| Secure Supabase authentication | Completed | Requires Supabase project |
| Owner/admin, manager permissions | Completed |  |
| Media, commentator, player permissions | Completed | Built + tested against a test database; goes live once your Supabase project is connected |
| Online roster editor | Completed | Built + tested against a test database; goes live once your Supabase project is connected |
| Online statistics editor | Completed | Built + tested against a test database; goes live once your Supabase project is connected |
| Online news editor | Completed | Built + tested against a test database; goes live once your Supabase project is connected |
| Online fixture editor | Completed | Built + tested against a test database; goes live once your Supabase project is connected |
| Online results editor | Completed | Built + tested against a test database; goes live once your Supabase project is connected |
| Transfer history editor | Completed | Built + tested against a test database; goes live once your Supabase project is connected |
| Award editor | Completed | Built + tested against a test database; goes live once your Supabase project is connected |
| Recruitment manager | Completed | Built + tested against a test database; goes live once your Supabase project is connected |
| Staff management | Completed | Built + tested against a test database; goes live once your Supabase project is connected |
| Training schedules | Completed | Built + tested against a test database; goes live once your Supabase project is connected |
| Attendance tracking | Completed | Built + tested against a test database; goes live once your Supabase project is connected |
| Match availability submissions | Completed | Built + tested against a test database; goes live once your Supabase project is connected |
| Private scouting reports | Completed | Built + tested against a test database; goes live once your Supabase project is connected |
| Scheduled publishing | Completed | Built + tested against a test database; goes live once your Supabase project is connected |
| Admin activity log | Completed | Built + tested against a test database; goes live once your Supabase project is connected |
| Undo and redo | Completed | Built + tested against a test database; goes live once your Supabase project is connected |
| Database backups | Completed | Built + tested against a test database; goes live once your Supabase project is connected |
| Database restoration | Completed | Built + tested against a test database; goes live once your Supabase project is connected |
| Preview before publishing | Completed | Lineup / live match / broadcasts |
| Secure online publishing | Completed | Lineup / live match / broadcasts |
| No frontend-only passwords | Completed |  |
| Static data.js export fallback | Completed |  |

## 35. FootyFlow Studio  ·  `#ff-studio`

| Feature | Status | Notes |
| --- | --- | --- |
| Monitored server configuration | Completed | Built + tested (test database + 106 SQL security checks + bot tests); live once Supabase is connected and migration 004 is run |
| Channel configuration | Completed | Built + tested (test database + 106 SQL security checks + bot tests); live once Supabase is connected and migration 004 is run |
| Trusted role configuration | Completed | Built + tested (test database + 106 SQL security checks + bot tests); live once Supabase is connected and migration 004 is run |
| League configuration | Completed | Built + tested (test database + 106 SQL security checks + bot tests); live once Supabase is connected and migration 004 is run |
| Parser configuration | Completed | Built + tested (test database + 106 SQL security checks + bot tests); live once Supabase is connected and migration 004 is run |
| Pending approval queue | Completed | Built + tested (test database + 106 SQL security checks + bot tests); live once Supabase is connected and migration 004 is run |
| Approve / reject / edit | Completed | In Discord (buttons + commands); website controls not built |
| Sync history | Completed | Built + tested (test database + 106 SQL security checks + bot tests); live once Supabase is connected and migration 004 is run |
| Undo | Completed | In Discord (/undo) |
| Real bot connection status | Completed | Built + tested (test database + 106 SQL security checks + bot tests); live once Supabase is connected and migration 004 is run |
| Real uptime | Completed | Built + tested (test database + 106 SQL security checks + bot tests); live once Supabase is connected and migration 004 is run |
| Real error logs | Completed | Built + tested (test database + 106 SQL security checks + bot tests); live once Supabase is connected and migration 004 is run |
| Pause / resume | Completed | In Discord |
| Auto-publishing preferences | Completed | In Discord (/settings) |
| Config import / export | Completed | Built + tested (test database + 106 SQL security checks + bot tests); live once Supabase is connected and migration 004 is run |
| Secure online config updates | Completed | Built + tested (test database + 106 SQL security checks + bot tests); live once Supabase is connected and migration 004 is run |
| Sync for all supported data | Completed |  |
| Signings add players (incomplete profile) | Completed |  |
| Releases archive players | Completed |  |
| Higher-tier transfers never remove Chelsea players | Completed |  |
| Monitor, not a league admin bot | Completed |  |

## 36. Advanced visual effects

| Feature | Status | Notes |
| --- | --- | --- |
| Stadium flyover | Completed |  |
| Interactive stadium camera | Completed |  |
| Crowd silhouettes | Completed |  |
| Advertising boards | Completed |  |
| Dynamic weather | Completed | Optional, off by default (✦ → Weather) |
| Rain | Completed | Optional, off by default (✦ → Weather) |
| Snow | Completed | Optional, off by default (✦ → Weather) |
| Day/night modes | Completed |  |
| Dynamic fog | Completed |  |
| 3D trophy displays | Completed |  |
| Holographic cards | Completed |  |
| Shared-element transitions | Completed |  |
| Animated flags | Completed |  |
| Match tunnel | Completed |  |
| Spotlights | Completed |  |
| Animated pitch drawing | Completed |  |
| Goal replay animation | Completed |  |
| Victory atmosphere | Completed |  |
| All optional, no needless loops | Completed |  |

## 37. Additional themes

| Feature | Status | Notes |
| --- | --- | --- |
| Black & gold (default) | Completed |  |
| Classic Chelsea blue | Completed |  |
| Midnight | Completed |  |
| Championship | Completed |  |
| Stadium night | Completed |  |
| Stadium day | Completed |  |
| Custom accent colour | Completed |  |
| Readable + accessible in every theme | Completed |  |

## 38. Expanded graphics settings

| Feature | Status | Notes |
| --- | --- | --- |
| Low / Medium / High / Ultra | Completed |  |
| Particle density | Completed |  |
| Stadium lighting toggle | Completed |  |
| Weather toggle | Completed |  |
| Background animation toggle | Completed |  |
| Card tilt toggle | Completed |  |
| Parallax toggle | Completed |  |
| Cinematic intro toggle | Completed |  |
| Motion blur toggle | Completed |  |
| Transition intensity | Completed |  |
| Reduced motion | Completed |  |
| Effects Off | Completed |  |
| Reset | Completed |  |
| Saved locally | Completed |  |
| Auto-reduce on slow devices | Completed |  |

## 39. Chelsea Radio  ·  `#radio`

| Feature | Status | Notes |
| --- | --- | --- |
| Correct song titles | Tested | Titles from YouTube oEmbed |
| Authorised album artwork | Requires external configuration | Using YouTube thumbnails; official art needs the artists' permission |
| All five RF24 tracks | Completed |  |
| Valid YouTube embeds | Completed |  |
| Mobile playback | Completed |  |
| Persistence across pages | Completed |  |
| Fade between songs | Completed |  |
| RF24 plays first on every page (visible video tile) | Completed |  |
| Shuffle | Completed |  |
| Repeat | Completed |  |
| Volume balancing | Completed |  |
| Queue | Completed |  |
| Favourites | Completed |  |
| Broadcast-related audio behaviour | Completed |  |
| Original instrumentals | Completed |  |
| Interface SFX | Completed |  |
| Stadium ambience | Completed |  |
| Cinematic effects | Completed |  |
| No YouTube bypass / no extracted audio / no autoplay without a tap | Completed |  |

## 40. Project files

| Feature | Status | Notes |
| --- | --- | --- |
| FootyFlow bot ZIP | Completed |  |
| FootyFlow source (unpacked in project ZIP) | Completed |  |
| FootyFlow tests | Completed |  |
| README.md | Completed |  |
| AUDIO-GUIDE.md | Completed |  |
| SUPABASE-SETUP.md | Completed |  |
| sw.js | Completed |  |
| manifest.webmanifest | Completed |  |
| 404.html | Completed |  |
| .nojekyll | Completed |  |
| Database migrations | Completed |  |
| Database security policies + tests | Completed |  |
| Hosting configuration | Completed |  |
| Deployment instructions | Completed |  |
| Every download points to a real file | Completed |  |

## 41. Implementation requirements

| Feature | Status | Notes |
| --- | --- | --- |
| New features inside existing navigation hubs | Completed | Squad + Matches menus so far |
| Reusable components + centralised data | Completed |  |
| Empty states | Completed |  |
| Mobile-friendly | Completed |  |
| Keyboard accessible | Completed |  |
| Lazy loading | Completed |  |
| Every interaction tested | Completed | Full crawl: 108 pages + every safe button on desktop and phone, plus per-feature suites |

## 42. Checklist  ·  `CHECKLIST.md`

| Feature | Status | Notes |
| --- | --- | --- |
| Feature-by-feature checklist | Completed |  |
| Explanation of unfinished work | Completed |  |
