# Feature checklist — missing-features master prompt

Statuses: **Completed** = built, tested on desktop + phone, deployed. **Tested** = built and tested, not yet fully deployed. **Implemented** = built, not fully tested. **In development**, **Not started**, **Requires external configuration** (needs your Supabase / Discord / licences).

**Totals:** Not started: 323 · In development: 1 · Implemented: 4 · Tested: 17 · Requires external configuration: 1 · Completed: 153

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
| Opponent squad information | Not started |  |
| Previous results | Not started |  |
| Head-to-head history | Not started |  |
| Recent form | Not started |  |
| Strengths and weaknesses | Not started |  |
| Preferred formations | Not started |  |
| Key players | Not started |  |
| Tactical observations | Not started |  |
| Match preparation notes | Not started |  |
| Private reports for authorised management only | Tested | Database ready + tested; UI next phase; needs Supabase |

## 9. Competition tools  ·  `#competitions`

| Feature | Status | Notes |
| --- | --- | --- |
| Interactive tournament brackets | Not started |  |
| Knockout stage visualisation | Not started |  |
| Animated tournament progression | Not started |  |
| Playoff qualification tracker | Not started |  |
| Qualification calculator | Not started |  |
| Season simulator (kept separate from official standings) | Not started |  |
| Competition registration tracker | Not started |  |
| Multiple competitions | Not started |  |
| Competition rulebook | Not started |  |
| Draw presentation | Not started |  |
| Transfer window countdowns | Not started |  |
| Transfer shortlists | Not started |  |
| Free agent listings | Not started |  |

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
| Transparent OBS scoreboard overlay | Not started |  |
| Full-screen presentation mode | Not started |  |
| Animated starting lineup overlay | Not started |  |
| Goalscorer overlay | Not started |  |
| Assist announcement | Not started |  |
| Substitution overlay | Not started |  |
| Yellow card graphic | Not started |  |
| Red card graphic | Not started |  |
| Half-time graphic | Not started |  |
| Full-time graphic | Not started |  |
| Player of the Match graphic | Not started |  |
| Match countdown graphic | Not started |  |
| Animated team badges | Not started |  |
| Configurable scoreboard layouts | Not started |  |
| Transparent background options | Not started |  |
| Separate commentator control panel | Not started |  |
| 7-a-side formats | Not started |  |
| OBS / Discord screen-share capture | Not started |  |

## 12. Digital matchday passes  ·  `#matchpass`

| Feature | Status | Notes |
| --- | --- | --- |
| Chelsea + opponent badges | Not started |  |
| Competition, date, kick-off | Not started |  |
| Broadcast platform + server | Not started |  |
| Match information | Not started |  |
| Professional ticket design | Not started |  |
| Functional QR code to an authorised link | Not started |  |
| Direct Discord broadcast link | Not started |  |
| PNG download | Not started |  |
| Labelled as a spectator graphic, not paid admission | Not started |  |

## 13. Match programme generator  ·  `#programme`

| Feature | Status | Notes |
| --- | --- | --- |
| Chelsea vs opponent | Not started |  |
| Match preview | Not started |  |
| Competition information | Not started |  |
| Starting 7 | Not started |  |
| Squad information | Not started |  |
| Recent form | Not started |  |
| Head-to-head | Not started |  |
| Key players | Not started |  |
| Broadcast information | Not started |  |
| Club branding | Not started |  |
| Image / printable download | Not started |  |

## 14. Match replay centre  ·  `#replays`

| Feature | Status | Notes |
| --- | --- | --- |
| Full match recordings | Not started |  |
| Highlights | Not started |  |
| YouTube videos | Not started |  |
| Authorised external links | Not started |  |
| Recorded goals | Not started |  |
| Recorded saves | Not started |  |
| Screenshots | Not started |  |
| Commentary | Not started |  |
| Match reports | Not started |  |
| Competition filter | Not started |  |
| Season filter | Not started |  |
| 2D goal replays when position data exists (never invented) | Not started |  |

## 15. Automatic match report generator  ·  `#reports`

| Feature | Status | Notes |
| --- | --- | --- |
| Final score | Not started |  |
| Timeline | Not started |  |
| Goalscorers | Not started |  |
| Assists | Not started |  |
| Important moments | Not started |  |
| Substitutions | Not started |  |
| Player of the Match | Not started |  |
| Match statistics | Not started |  |
| Competition information | Not started |  |
| Next fixture | Not started |  |
| Management edit + approve before publishing | Not started |  |

## 16. Chelsea TV

| Feature | Status | Notes |
| --- | --- | --- |
| Featured videos | Not started |  |
| Highlights | Not started |  |
| Best goals | Not started |  |
| Best saves | Not started |  |
| Player edits | Not started |  |
| Montages | Not started |  |
| Trailers | Not started |  |
| Interviews | Not started |  |
| Documentaries | Not started |  |
| Replays | Not started |  |
| Playlists | Not started |  |
| Search and filters | Not started |  |
| Cinematic thumbnails | Not started |  |
| Categories | Not started |  |
| Featured carousel | Not started |  |
| Discord + YouTube broadcast directory | Not started |  |
| Selected content on the homepage | Not started |  |

## 17. Virtual dressing room

| Feature | Status | Notes |
| --- | --- | --- |
| Player lockers | Not started |  |
| Usernames above lockers | Not started |  |
| Avatars | Not started |  |
| Chelsea jerseys (Blender) | Not started |  |
| Position indicators | Not started |  |
| Club and league badges | Not started |  |
| Interactive lockers | Not started |  |
| Cinematic camera movement | Not started |  |
| Ambient lighting | Not started |  |
| Profile opening animation | Not started |  |
| Opens the real profile | Not started |  |
| Fast roster alternative | Not started |  |

## 18. Club headquarters

| Feature | Status | Notes |
| --- | --- | --- |
| Dressing room | Not started |  |
| Manager's office | Not started |  |
| Press room | Not started |  |
| Match tunnel | Not started |  |
| Broadcast studio | Not started |  |
| Trophy vault | Not started |  |
| Club museum | Not started |  |
| Virtual dugout | Not started |  |
| Training ground | Not started |  |
| Kit showroom | Not started |  |
| Stadium jumbotron | Not started |  |
| Members lounge | Not started |  |
| Each room links to a real feature | Not started |  |
| Optimised assets + lazy loading | Not started |  |

## 19. Trophy cabinet

| Feature | Status | Notes |
| --- | --- | --- |
| Confirmed trophies only | Not started |  |
| Award displays | Not started |  |
| Descriptions | Not started |  |
| Competition dates | Not started |  |
| Winning squad | Not started |  |
| Interactive selection | Not started |  |
| Spotlights | Not started |  |
| Gold particles | Not started |  |
| Optional 3D preview (Blender) | Not started |  |
| Reveal animations | Not started |  |
| Locked future objectives (labelled) | Not started |  |

## 20. Hall of Fame

| Feature | Status | Notes |
| --- | --- | --- |
| Legends | Not started |  |
| Former captains | Not started |  |
| Long-serving players | Not started |  |
| Record holders | Not started |  |
| Contributors | Not started |  |
| Confirmed achievements | Not started |  |
| Career history | Not started |  |
| Profiles | Not started |  |
| Induction dates | Not started |  |
| Cinematic cards | Not started |  |
| Management-configured inductees | Not started |  |

## 21. Player awards centre

| Feature | Status | Notes |
| --- | --- | --- |
| Player of the Match | Not started |  |
| Player of the Week | Not started |  |
| Player of the Month | Not started |  |
| Golden Boot | Not started |  |
| Golden Glove | Not started |  |
| Best Defender | Not started |  |
| Best Midfielder | Not started |  |
| Best Attacker | Not started |  |
| Goal of the Month | Not started |  |
| Team of the Week | Not started |  |
| Season MVP | Not started |  |
| Loyalty awards | Not started |  |
| Milestone awards | Not started |  |
| Animated reveals | Not started |  |
| Winner profiles | Not started |  |
| Historical winners | Not started |  |
| Downloadable graphics | Not started |  |

## 22. Club museum & history

| Feature | Status | Notes |
| --- | --- | --- |
| Founding information | Not started |  |
| Milestones | Not started |  |
| Previous squads | Not started |  |
| Former players | Not started |  |
| Previous managers | Not started |  |
| Important victories | Not started |  |
| Historical competitions | Not started |  |
| Trophy history | Not started |  |
| Club identity | Not started |  |
| Philosophy | Not started |  |
| Values | Not started |  |
| Screenshots | Not started |  |
| Animated timeline | Not started |  |

## 23. Season archives

| Feature | Status | Notes |
| --- | --- | --- |
| Season selector | Not started |  |
| Squad | Not started |  |
| Player statistics | Not started |  |
| Fixtures | Not started |  |
| Results | Not started |  |
| Standings | Not started |  |
| Transfers | Not started |  |
| Awards | Not started |  |
| Trophies | Not started |  |
| Management | Not started |  |
| News | Not started |  |
| Media | Not started |  |
| Records | Not started |  |
| New season never overwrites old ones | Not started |  |

## 24. Season Wrapped

| Feature | Status | Notes |
| --- | --- | --- |
| Matches, wins, goals, conceded, clean sheets | Not started |  |
| Biggest victory | Not started |  |
| Longest unbeaten run | Not started |  |
| Top scorer, top assister, best goalkeeper | Not started |  |
| Player of the season | Not started |  |
| Achievements + highlights | Not started |  |
| Personal player recaps | Not started |  |
| Cinematic animation, music where enabled | Not started |  |
| Downloadable recap graphics | Not started |  |

## 25. Club yearbook

| Feature | Status | Notes |
| --- | --- | --- |
| Squad portraits | Not started |  |
| Profiles | Not started |  |
| Management | Not started |  |
| Results | Not started |  |
| Awards | Not started |  |
| Major moments | Not started |  |
| Screenshots | Not started |  |
| Transfers | Not started |  |
| Achievements | Not started |  |
| Records | Not started |  |
| Printable layout | Not started |  |

## 26. Kit showroom

| Feature | Status | Notes |
| --- | --- | --- |
| Home / away / third / GK kits (Blender) | Not started |  |
| Previous kits | Not started |  |
| Rotation where supported | Not started |  |
| Jersey previews | Not started |  |
| Custom name + number | Not started |  |
| Cinematic lighting | Not started |  |
| Roblox clothing links | Not started |  |
| Roblox group links | Not started |  |
| No invented merchandise | Not started |  |

## 27. Club social hub

| Feature | Status | Notes |
| --- | --- | --- |
| Chelsea Discord | Not started |  |
| League Discords | Not started |  |
| Broadcast servers | Not started |  |
| Voice channels | Not started |  |
| Roblox group | Not started |  |
| Roblox game | Not started |  |
| YouTube | Not started |  |
| TikTok | Not started |  |
| FootyFlow | Not started |  |
| Other approved links | Not started |  |
| Management can update every link | Not started |  |
| Badges, descriptions, working buttons | Not started |  |

## 28. Community voting

| Feature | Status | Notes |
| --- | --- | --- |
| POTM / POTMonth / Goal of the Month / kit / decisions / polls | Not started | Database tested; needs Supabase |
| Deadlines | Tested | Database tested; needs Supabase |
| Results with animated bars | Not started | Database tested; needs Supabase |
| Duplicate-vote prevention | Tested | Database tested; needs Supabase |
| Authenticated backend | Tested | Database tested; needs Supabase |
| Never shows local votes as community results | Not started | Database tested; needs Supabase |

## 29. Match predictions

| Feature | Status | Notes |
| --- | --- | --- |
| Score + winner predictions | Not started | Database tested; needs Supabase |
| Deadlines | Tested | Database tested; needs Supabase |
| Points from real results | Tested | Database tested; needs Supabase |
| History | Not started | Database tested; needs Supabase |
| Season leaderboard | Tested | Database tested; needs Supabase |
| Accuracy stats | Not started | Database tested; needs Supabase |
| Community rankings | Not started | Database tested; needs Supabase |
| No money or gambling | Tested | Database tested; needs Supabase |

## 30. Fan profiles & memberships

| Feature | Status | Notes |
| --- | --- | --- |
| Display name, favourite player/position | Not started | Database tested; needs Supabase |
| Prediction history | Not started | Database tested; needs Supabase |
| Website achievements | Not started | Database tested; needs Supabase |
| Collectible cards | Not started | Database tested; needs Supabase |
| Membership card download | Not started | Database tested; needs Supabase |
| Participation | Not started | Database tested; needs Supabase |
| Secure authentication, private data protected | Tested | Database tested; needs Supabase |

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
| Penalty shootout (power, direction, timing, keeper, score, difficulty) | Not started |  |
| Free-kick challenge (power, direction, curve, wall, targets) | Not started |  |
| Goalkeeper challenge (reaction, prediction, difficulty, streaks) | Not started |  |
| Guess the Player (avatar, position, career clues, difficulty) | Not started |  |
| Trivia (Chelsea, competitive, RF24 — confirmed facts only) | Not started |  |
| Animations + optional sound | Not started |  |
| Local high scores vs shared leaderboards clearly separated | Not started |  |

## 33. Collectible player cards

| Feature | Status | Notes |
| --- | --- | --- |
| Real avatars, positions, badges | Not started |  |
| Current affiliations + former league experience | Not started |  |
| Confirmed achievements | Not started |  |
| Special award + captain editions | Not started |  |
| Holographic effect + rotation | Not started |  |
| Downloadable | Not started |  |
| Personal collection | Not started |  |
| No paid packs or invented ratings | Not started |  |

## 34. Secure management tools  ·  `#admin`

| Feature | Status | Notes |
| --- | --- | --- |
| Secure Supabase authentication | Completed | Requires Supabase project |
| Owner/admin, manager permissions | Completed |  |
| Media, commentator, player permissions | Tested | Database roles + policies tested (87 checks); editor screens come in Phase 7 |
| Online roster editor | Not started |  |
| Online statistics editor | Not started |  |
| Online news editor | Not started |  |
| Online fixture editor | Not started |  |
| Online results editor | Not started |  |
| Transfer history editor | Not started |  |
| Award editor | Not started |  |
| Recruitment manager | Not started |  |
| Staff management | Not started |  |
| Training schedules | Not started |  |
| Attendance tracking | Tested | Managers-only table tested; UI in Phase 7 |
| Match availability submissions | Tested | Players submit own only (tested); UI in Phase 7 |
| Private scouting reports | Tested | Table + managers-only policy tested; UI in Phase 4 |
| Scheduled publishing | Tested | Database + site honour publish_at (tested); editor UI in Phase 7 |
| Admin activity log | Implemented | cfc_audit + content history tables; viewer in Phase 7 |
| Undo and redo | Tested | Every edit versioned in cfc_content_history (tested); UI in Phase 7 |
| Database backups | Tested | cfc_backup() for owners/managers (tested); button in Phase 7 |
| Database restoration | Not started |  |
| Preview before publishing | Completed | Lineup / live match / broadcasts |
| Secure online publishing | Completed | Lineup / live match / broadcasts |
| No frontend-only passwords | Completed |  |
| Static data.js export fallback | Completed |  |

## 35. FootyFlow Studio  ·  `#ff-studio`

| Feature | Status | Notes |
| --- | --- | --- |
| Monitored server configuration | Not started |  |
| Channel configuration | Not started |  |
| Trusted role configuration | Not started |  |
| League configuration | Not started |  |
| Parser configuration | Not started |  |
| Pending approval queue | Not started |  |
| Approve / reject / edit | Completed | In Discord (buttons + commands); website controls not built |
| Sync history | Not started |  |
| Undo | Completed | In Discord (/undo) |
| Real bot connection status | Implemented | Bot writes ff_status; site shows it when Supabase is connected |
| Real uptime | Implemented |  |
| Real error logs | Not started |  |
| Pause / resume | Completed | In Discord |
| Auto-publishing preferences | Completed | In Discord (/settings) |
| Config import / export | Implemented | Config generator exports; import not built |
| Secure online config updates | Not started |  |
| Sync for all supported data | Completed |  |
| Signings add players (incomplete profile) | Completed |  |
| Releases archive players | Completed |  |
| Higher-tier transfers never remove Chelsea players | Completed |  |
| Monitor, not a league admin bot | Completed |  |

## 36. Advanced visual effects

| Feature | Status | Notes |
| --- | --- | --- |
| Stadium flyover | Not started |  |
| Interactive stadium camera | Not started |  |
| Crowd silhouettes | Not started |  |
| Advertising boards | Not started |  |
| Dynamic weather | Not started |  |
| Rain | Not started |  |
| Snow | Not started |  |
| Day/night modes | Not started |  |
| Dynamic fog | Not started |  |
| 3D trophy displays | Not started |  |
| Holographic cards | Not started |  |
| Shared-element transitions | Not started |  |
| Animated flags | Not started |  |
| Match tunnel | Not started |  |
| Spotlights | Not started |  |
| Animated pitch drawing | Not started |  |
| Goal replay animation | Not started |  |
| Victory atmosphere | Not started |  |
| All optional, no needless loops | Not started |  |

## 37. Additional themes

| Feature | Status | Notes |
| --- | --- | --- |
| Black & gold (default) | Not started |  |
| Classic Chelsea blue | Not started |  |
| Midnight | Not started |  |
| Championship | Not started |  |
| Stadium night | Not started |  |
| Stadium day | Not started |  |
| Custom accent colour | Not started |  |
| Readable + accessible in every theme | Not started |  |

## 38. Expanded graphics settings

| Feature | Status | Notes |
| --- | --- | --- |
| Low / Medium / High / Ultra | Not started |  |
| Particle density | Not started |  |
| Stadium lighting toggle | Not started |  |
| Weather toggle | Not started |  |
| Background animation toggle | Not started |  |
| Card tilt toggle | Not started |  |
| Parallax toggle | Not started |  |
| Cinematic intro toggle | Not started |  |
| Motion blur toggle | Not started |  |
| Transition intensity | Not started |  |
| Reduced motion | Not started |  |
| Effects Off | Not started |  |
| Reset | Not started |  |
| Saved locally | Not started |  |
| Auto-reduce on slow devices | Not started |  |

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
| Every interaction tested | In development | Per feature, as each part ships |

## 42. Checklist  ·  `CHECKLIST.md`

| Feature | Status | Notes |
| --- | --- | --- |
| Feature-by-feature checklist | Completed |  |
| Explanation of unfinished work | Completed |  |
