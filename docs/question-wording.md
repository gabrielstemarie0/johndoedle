# How to write the fancy wording (read this before writing any question)

## ANSWER ORDER: THE MOST COMMON ANSWER IS #1 (owner rule, Nov 17, 2026: read this twice, never break it)

The order of an answer list is **how often typical players would type each answer**, most common first. It is NOT: the best answer, the
newest, the most impressive, the one that fits the era word in the wording, or my taste. Rank #1 gets $100, so a wrong #1 shortchanges
every player. The q133 mistake (Mahomes #1, while 13 of 13 real players typed Brady) must never be repeated.

Do this for EVERY question, every night, before writing the list:

1. **First-guess test.** Imagine 100 random players, including teenagers, reading only the wording. Write down the ONE answer most of
   them would type first. That is #1. Write down the next nine they would type; those are #2-#10. Do this before looking at anything else.
2. **The famous name wins.** For people, brands, places and titles, the answer with the widest everyday fame stays #1 even if it is older
   or retired (Tom Brady, Tiger Woods, Beethoven, Freddie Mercury, Edison, Messi). Current or trending names go right behind it, not in
   front of it. **Exception (owner, Dec 21, 2026): when the wording says "today's", "current" or "right now", the CURRENT star is #1**
   (John Cena, not Hulk Hogan; the current DJ, not the legend), because real players type the current name first. "Classic", "legendary" and
   "all-time" put the all-time name #1. Other era words ("modern") are a judgment call: check real data. When torn on an unmarked
   question, the universal name goes first.
3. **Use real data, not memory.** Before ranking a people/brand list, run `SELECT qid, label, count FROM answer_counts WHERE count > 0
   ORDER BY qid, count DESC` (D1 tool) for earlier questions of the same kind and see what real players actually typed first; also check
   `misses` for what they typed that was not on a list. Real answers beat my assumptions. For songs use Spotify streams (below).
4. **Check #1 against the question's wording one last time.** Ask: "would the most typed answer to THIS exact wording be my #1?" If a
   different name is obviously what most people would say, swap them.
5. **Say it in the report.** For every question, the nightly report must list the #1 and a one-line reason ("most famous overall",
   "most streamed", "what 13 of 13 players typed on a similar question"). If the reason is "it is current/trending", that is the red flag:
   re-check rule 2.

## STANDING RULE: never disturb player progress (set by the owner, Nov 9, 2026)

Any update, by anyone or any scheduled task, must leave player engagement untouched:
- A player who already played today keeps that day's score, answers and result. Never reset, replay or rescore a finished day.
- A player's streak, cash balance (including debt) and owned cars/pieces/boxes must be identical before and after an update.
- Do not change saved-state keys or formats (localStorage state, `daily_scores`, `plays`) in a way that loses or alters them. Any change needs a migration that preserves values.
- Do not change today's already-scheduled questions or their answers or ranks mid-day (it would alter a game in progress).
- If a change WOULD alter a streak, a dollar value, or owned cars (for example a new economy rule), STOP and tell the owner first. Only proceed after they approve.


Every question has a plain prompt ("Name an NBA player") and a **fancy wording** that players actually see. The fancy wording
is the game: the player must **decode** it. If someone can read it and instantly know the category, it has failed.

## The rule

**Describe the category without naming it.** A player should need a few seconds of thinking, not zero. Medium difficulty:
an average adult gets it within about 5-10 seconds, with no niche knowledge.

## How to disguise a category

1. **Never use the category noun or its obvious relatives** (there is no banned-word list: judge each wording against these rules). For "NBA player" that means no *basketball, hoops, court, league,
   NBA, player, team, dunk*. For "US president" no *president, White House, Oval Office, election*. For "country in Asia" no
   *Asia, continent names, famous capitals*.
2. **No proper nouns that name the field** (Beijing, Tokyo, Springfield, Hollywood...). They hand over the answer.
3. **Describe it from an indirect angle** instead: what it does, what it looks like, what it is made of, where you meet it, what
   people do with it, what it replaced, or how it feels. Use a synonym ladder: swap each key word for a rarer description
   (a ball -> "a sphere", a sport -> "a contest", a singer -> "a vocalist", a movie -> "a motion picture").
4. **Keep it solvable, and don't lean toward the #1 answer.** A clever disguise, not a riddle that needs trivia. The plain question is shown after answering.
5. **Mechanical rules (the checker enforces these):** starts with Name / Cite / Identify / Specify, max 120 characters, and no
   word in the wording may appear in any listed answer (the game rejects answers using a clue word from the question). The category word of
   the plain prompt ("soup" in *Name a type of soup*) is exempt at play time: players may type "chicken noodle soup", and the game trims
   "soup" off before matching, so never add "... soup" aliases.

## Carry the qualifier: place, nationality, franchise (owner rule, Nov 14, 2026)

If the plain prompt limits the answers to a place or a people, the fancy wording must carry a **coded hint of that limit**, otherwise a
player cannot tell which set of answers is meant. Examples of qualifiers: **US / United States / American**, Europe, Asia, Africa,
a country, a state, a city. "Name a US state capital" became "a town housing a governor's mansion and the lawmakers' dome", which fits
any country, so players could not know it meant America.

- Say it with an indirect clue, not the word itself: "in the land of fifty stars", "under the stars and stripes", "across the American
  heartland" (the "American" word is fine in a wording when it is not an answer word), "west of the Urals", "the continent home to the
  Sahara and the Nile".
- The checker enforces this for the US: a plain prompt that contains "US", "U.S.", "USA", "United States", "America" or "American" fails
  unless the wording contains a US hint (America/American, United States, U.S., USA, fifty, stars and stripes, Uncle Sam, stateside,
  Yankee, star-spangled, bald eagle, Capitol Hill). For every other place, judge it yourself against this rule.
- Self-test: read ONLY the wording and ask "which country or region would I assume?" If the answer is "any", add a hint.

## People and artists: say which kind of answer you want, inside the wording (owner rule, Nov 15, 2026)

**1. No brackets. Say it in the wording itself.** Any question about people or artists (a singer, vocalist, band, rapper, musician,
guitarist, composer, actor, athlete, player, golfer, quarterback, painter, scientist, inventor, comedian, director, author, chef,
president...) must make clear **which kind of answer is wanted**, using a word or phrase inside the fancy wording, subtly, without
giving the #1 away: "legendary", "all-time greats", "from the old masters to today's stars", "in the modern era", "chart-topping",
"old-school", "current", "bygone". Brackets are NOT used for this: the only thing allowed in brackets anywhere is **(Spotify streams)**
on a song question (see below). The checker enforces both from q122 on. Example from the owner: the Nov 15 country singer question
(Johnny Cash, Dolly Parton... on top) should have said something like "a legendary twang-master" or "a chart-topping star of today" in
the wording, or been ranked by current popularity.

**2. Think about who plays, but the most common answer still goes first.** The typical player is **younger** and follows **recent**
names, so after the universally famous #1 (see the answer-order rule at the top: the name most players type first stays #1, even if older
or retired), put the current stars that young players know right behind it, and let them fill the rest of the first 19 ahead of obscure
legends. For country: Johnny Cash or Dolly Parton may be the most typed #1 on a "legendary" list, while Morgan Wallen and Luke Combs
belong near the top of a "today's stars" list. Do not change the whole style of a list. The phrase in the wording tells the player which
list it is, but it never turns a newer name into the #1 just because it is newer.

## Typos are handled by the game; the nightly misses report (Nov 16, 2026)

- **Do not add misspellings as aliases.** The game accepts swapped letters, one mistake (4-5 letters) and two mistakes (6+ letters; changed from 7+ on Dec 21, 2026 so "ceaser" counts for Caesar), as long
  as one listed answer is clearly the closest ("morroco" counts as Morocco). Add aliases only for genuinely different names, nicknames,
  abbreviations or spellings ("bb king", "mcintosh|macintosh").
- **Misses report.** Every answer a player types that is not on the list is counted in the D1 table `misses (day, qid, answer, count)`.
  Each night, after the sample players, run (Cloudflare D1 tool, database e5eedb67-193f-401f-82e4-f17ad0602d90):
  `SELECT qid, answer, SUM(count) AS n FROM misses WHERE day = '<today ET, the day still in progress>' GROUP BY qid, answer HAVING n >= 2
  ORDER BY n DESC LIMIT 60`. For each row decide: a real answer the list was missing, a spelling the game should have accepted, or noise.
  Questions never repeat, so do not edit played questions. Instead list the notable misses in the nightly report, add a short lesson
  here when a pattern shows (for example "country singers: lists lacked X"), and write more thorough lists. Never delete misses rows.

## Partial answers and one-word names (owner rule, Nov 16, 2026)

- **"Be more specific".** If a player types only the first part of a listed answer ("Phil" for "Phil Mickelson", "grilled" for "grilled
  cheese"), the game shows "🔎 Be more specific: that's only part of an answer", shakes it off and keeps the clock running. It does not
  count. This is automatic for every question (`isPartial` in `public/lib/scoring.js`); nothing to write.
- **Add the one-word form as an alias when everyone really uses it alone.** A nickname or mononym that is specific on its own must be an
  alias so it counts: `tiger woods|tiger`, `shaquille o'neal|shaq`, `lebron james|lebron`, `beyonce`, `slash`. Ordinary first names
  (Phil, Jack, John, Tom) are NOT aliases: they stay "be more specific".
- **For people, also add the distinctive last name as an alias** (`phil mickelson|mickelson`, `rory mcilroy|mcilroy`) when no other
  answer in the list shares it; a surname alone is specific enough for most people.

## Gotcha: reordering an answer list after it has been tested (Nov 15, 2026)

The Worker stores each question's ranking in D1 (`answer_counts.seedw`) the first time the question is used, and only re-seeds when the
number of answers or their total weight changes. **Reordering answers keeps both the same, so the old order stays in the database**
(the nightly live test seeds it). If you ever reorder a question that was already tested or played, run
`DELETE FROM answer_counts WHERE qid IN (...)` for it, but only while its day has not started (a day in progress holds real players'
counts), then re-run the live test. Never edit the order of a question whose day is under way.

## Every day needs a music question (owner rule, Nov 12, 2026)

Each set of 7 must include **at least one music question**: a song (ranked by Spotify streams, see below), a singer, band, rapper,
guitarist or other musician, an instrument, a genre, an album, a composer or a Broadway musical. The checker fails any day from
Nov 13, 2026 on that has none. Nov 13 got q113 (guitarist) and Nov 14 got q114 (Broadway musical) in place of the car-model and
boat questions (q103, q112); those two are unused leftovers that a later night may schedule.

## Song questions: rank by the MOST ICONIC song, and say so in the wording (owner decision, Dec 21, 2026)

The owner decided on Dec 21, 2026 to stop ranking song questions by Spotify streams. The real data (15+ song questions in a row) showed that
players type the song they know best first (Thriller over Billie Jean, Baby over Love Yourself, Single Ladies over Crazy in Love,
Umbrella over We Found Love), which is often NOT the most-streamed one. So for every NEW song question:

- **Rank by the most iconic song: the one 100 random players, teenagers included, would type first for that artist.** Use Spotify
  streams (kworb.net) only as a cross-check and tie-breaker, never as the order. #2-#10 are the next most-typed songs. Where the biggest
  hit is also the signature song (Nirvana, Journey, Fleetwood Mac), both orders agree and nothing changes.
- **No "(Spotify streams)" bracket any more** on new questions (the plain prompt is just "Name a Beatles song"). The wording itself must
  say what the ranking is, with a basis word: "most iconic", "best-loved", "signature", "timeless", "famous", "biggest hit",
  "chart-topping" (the checker looks for one of these when there is no bracket).
- **Old questions keep their bracket and their order** (q94 to q381 and any already scheduled): never edit a question that is scheduled
  or played. The checker still accepts the bracket on old questions, and still rejects a half-bracketed song question.
- Still true: the artist must be identified by a well-known fact in the wording, never by name, and the lists must be thorough
  (50+ songs, including album tracks and common nicknames as aliases). Do not list live versions or remasters as separate answers.

## Self-test before you save

Read ONLY the fancy wording. Ask: "Which category did I just say out loud?" If a word in it names the field, the sport, the
media or the answer type, rewrite it. Then ask: would a smart player still get it? If not, make it a little clearer.

## Examples

| Plain | Too obvious (don't) | Better |
|---|---|---|
| Name an NBA player | a professional basketball star who has played in the sport's top American league | a towering athlete famed for lofting an orange sphere through a suspended ring of netting |
| Name a US president | a former occupant of the White House's highest elected office | a past leader who swore an oath on the Capitol steps and then ran the republic |
| Name a country in Asia | a sovereign nation on the world's largest continent, home to Beijing and Tokyo | a sovereign nation within the largest of Earth's great landmasses |
| Name a type of cheese | a variety of dairy curd product that is aged, melted or crumbled | a pungent or creamy product of pressed, ripened milk curds (fine as it is: no key word is named) |

## Lessons from the owner (newest first). Add every new piece of feedback here.

- **2026-12-18 to 12-20 real data (1-6 players per question, weak evidence; 9 of 21 matched, 4 tied):** matched: dinner, roast marshmallows, watch movies,
  Olive Garden, plastic bottles, Easter eggs, cash, Miley Cyrus. Off: Miley song "Wrecking Ball" 2 of 3 (my streams #1 Flowers 1); resolution **"exercise
  more" 3 of 3** (my #1 "lose weight" 0); blue **blueberry 2** (my #1 sky 0); rainforest **monkey 2** (jaguar 1); doctor **surgeon 3** (pediatrician 1);
  weekend **"go to church" 2** (sleep in 1); Valentine **flowers 3** (my #1 roses 0, so rank the plain word above the specific one); room **bedroom 4 of 6**
  (kitchen 1). Ties: Selena Gomez, Stranger Things (Eleven 2 = Vecna 2), makeup brands (six brands once each), playground (tag 2 = four square 2). Misses:
  "gym" (3) and "tv" (2) and "football" (3) are bare nouns of verb-phrase answers: **for "something you do" questions add the short noun as an alias**
  ("gym" for "go to the gym", "tv" for "watch tv", "football" for "watch football"); "doctor" (3) is the category word typed alone. Pattern: the generic
  or plural word beats the specific one (flowers, bedroom, blueberry), so list and rank the plain form first.

- **2026-12-21 owner decisions:** (1) **Songs are now ranked by the most iconic song, with no "(Spotify streams)" bracket** (see "Song questions"
  above), because the most iconic hit beat the most-streamed one on every song question with real data. (2) **Two typos are now forgiven from 6
  letters** (it was 7), because "ceaser salad" for "caesar salad" was rejected: the game trims the category word and then compared the 6-letter
  "ceaser" with one allowed mistake. Measured on 5,568 two-mistake typos of 6-letter answers: 71% accepted (was 21%), wrong answers 0.4% (was 0.4%).

- **2026-12-09 real data (6-13 players per question; 2 matched):** matched: Mario Kart 2 of 4 (but see below), downward dog 6 of 9. Off: Travis Scott q283
  **"Sicko Mode" 5**, my streams-#1 Goosebumps 1 (eleventh iconic-beats-streamed song question); airport q284 **JFK 8**, LAX 2 (the most typed airport
  is the one New Yorkers and movies use); DC landmark q288 **Washington Monument 5**, White House 2 (my "grassy strip" wording pointed to the Mall's
  monuments, away from the White House); snow day q289 **sledding 5**, my #1 build a snowman 0. **Switch game q285: wording flaw again:** "title for the hybrid console"
  made players type CONSOLES (switch 4, nintendo switch 3, xbox 3, wii 2, remote 2): for a game question never mention the machine in a way that is itself an
  answer; say "a game". **List gap:** "star war" (2) on the Disney+ question: Star Wars (the franchise) should be an alias of the Star Wars shows; also
  "jessie" (2) is a Disney Channel show (noise) and "astro world" (2) an album, not a song.
- **2026-12-08 real data (5-20 players per question; 3 matched):** matched: college major business 10 of 15, First Lady Michelle Obama 11 of 13, wizard Harry
  Potter 7 of 11. Off: Doja Cat q276 **"Say So" 3** (my streams-#1 Kiss Me More 0; "Say So" is the hit everyone knows); **dog name q278: wording
  "a moniker that owners shout at the park" made players type dog COMMANDS** (sit 4, fetch 3, come 2, jump 2, woof 2, dog 4, go 2) and only Buddy 5 and
  Molly 1 were names: never say "shout" or "call out" for a names question, say "a name given to a puppy"; mall store q280 scattered (Foot Locker 3, no
  repeat of my #1 Hollister); wild animal q282 black bear 3, deer 2 (my #1), bald eagle/bison/wolf 2 each (a wide-open list with no clear #1).
- **2026-12-07 real data (8-14 players per question; 4 of 7 matched or tied, with most answers on the list):** matched: Espresso 6 of 10 (streams #1 =
  typed #1 again, a song by a very current artist), chicken sandwich 11 of 12, Alabama 6 of 11. Tie: Starbucks caramel frappuccino 3 = latte 3, pumpkin spice
  2. Off: sneaker q273 **Air Jordan 1 12 of 12** (my #1 Air Force 1 had 0: for a sneaker "model" question, players type the Jordan first); bagel q274
  **everything 4**, plain 1 (the most typed bagel is "everything", not "plain"); purse q275 **keys 8**, wallet 1 (the item you grab on the way out the door
  beats the item you carry: the wording said "reach for when you leave home", which pushed players to keys). Misses: "nike" (6, the brand typed instead of
  a model: say "a model, not a brand" in the wording), "football" (2) and "munchkin" (2, a Dunkin' item typed on the bagel question).
- **2026-12-06 real data (3-6 players per question; the best day so far, 5 of 7 matched):** matched: "drivers license" 3 of 3 (so a streams-#1 CAN match
  when the biggest hit is also the iconic one), popcorn 5 of 7, Toy Story 2 of 5, **Kai Cenat 3 of 7 (ranking the current streamer first worked, as
  with MrBeast)**, Red Bull tied with Monster at 3 each. Scattered: Roblox games (Blox Fruits, Jailbreak, Murder Mystery 2 and Tower of Hell once each; my #1
  Adopt Me 0) and mobile games (TikTok 2, Block Blast, Clash of Clans... my #1 Candy Crush 0). Rule of thumb that held for 2 nights: for things kids use
  today (streamers, snacks, drinks, games) choose what a US teenager sees daily; for older categories keep the all-time name. Misses: "instagram" (2, an app
  but not a game: noise).
- **2026-12-05 real data (2-7 players per question, small):** matched: barbecue chip 3 of 5, Twinkle Twinkle 2 of 5, ball 3 of 4. Off: Kendrick q255
  "humble" 2 (my streams-#1 "all the stars" 0, ninth iconic-beats-streamed song in a row); 90s cartoon q257 SpongeBob 2 (my #1 Rugrats 0: SpongeBob started in
  1999 and is the cartoon young players know best, so rank the cartoon still on screen above the "classic" one); 80s singer q258 Madonna 3, Michael Jackson 1
  (my #1: with a decade named, players type the decade's queen/king of pop who is still famous, here Madonna); Taco Bell q260 "soft taco" 3, Crunchwrap 2
  (the plain item beats the signature one). Misses: "salt" (3, a chip flavor, add it as an alias of "salted") and "flinstone" (2, a 60s show, noise).
- **2026-12-04 real data (5-27 players per question; 3 of 7 first guesses matched):** matched: J.K. Rowling 7 of 12, Los Angeles 10 of 15, ball and bat tied
  at 7 each. Off: **Rihanna q248 "Umbrella" 4, my streams-#1 "We Found Love" 1** (eighth song question in a row where the most iconic hit beats the
  most-streamed one); sundae topping q249 **sprinkles 9**, my #1 hot fudge 1; school lunch q252 **hamburger 6**, pizza 2 (my #1); Christmas food q253 **sugar
  cookies 8**, ham 6 (my #1). Pattern: for everyday-food lists the easiest, most kid-familiar item is typed first (sprinkles, hamburger, cookies), not the
  classic restaurant item. Misses: "single ladie" (2, a Beyonce song typed for Rihanna), "chocolate" and "chicken" (2 each, partials).
- **2026-12-03 real data (4-11 players per question; 5 of 7 matched, a good day):** matched: Jack Sparrow 6 of 9, Space Mountain 4 of 8, Queen Elizabeth II
  5 of 9, spatula/whisk tied 4 each, bandages 8 of 9 (so wording that says what the objects are FOR, like a first aid kit or a cook's drawer, works well).
  Off: **Justin Bieber q241 "Baby" 9 of 9, my streams-#1 "Love Yourself" 0**: the clearest song result so far (six song questions in a row where the
  iconic hit beats the most-streamed one; "Baby" is only #7 on Spotify). City in Texas q244: Dallas 6, my #1 Houston 0 (a typed-first city is the one people
  hear about most, not the biggest). Misses: "ceaser" (2, Julius Caesar misspelled twice: the same two-mistake case as "ceaser salad") and "housewife" (2, noise).
- **2026-12-02 real data (worst day yet: 7 of 7 first guesses off; 3-12 players per question):** Harry Styles q234 Watermelon Sugar 4, As It Was 3;
  Christmas tradition q235 opening presents 4, decorating the tree 3; sports team q236 scattered (Cowboys 2, Patriots 2, my #1 Yankees 0); brand mascot
  q237 **Tony the Tiger 6**, my #1 Ronald McDonald 0; ancient site q238 Stonehenge 3, Pyramids 2; snake q239 **boa constrictor 4**, cobra 1; designer q240
  **Gucci 4**, Coco Chanel 0. Pattern: the players are young and American and type what they SEE every day (cereal mascot, a luxury brand, a snake from a
  zoo or a movie), not the textbook-famous classic. For brands, mascots and fashion rank the brand people actually meet today (Gucci, Tony the Tiger) first. Also
  list gaps: "geico" (4) and "geico lizard" (2) should be aliases of the Geico gecko; "frosted flake", "tiger", "tony" (partials of Tony the Tiger) show people
  want a one-word alias for famous mascots; "rattle snake" (2) was rejected although it is "rattlesnake" with a space (the game could ignore spaces when
  matching: report to the owner); "snake" (6) and "christma" (3) were the category word and a typo.
- **2026-12-01 real data (3-9 players per question; 4 of 7 first guesses off AND real list gaps):** (1) **Disney sidekick (q228): list gaps.** Goofy (5),
  Minnie (3), Pluto (2), Winnie the Pooh/Winnie (2), Robin, Jerry were typed and rejected: "a mouse-eared studio" made players think of the classic Mickey
  gang, so Goofy and Pluto belong on any Disney-character list, and a sidekick list must be broader than my first 55 names. (2) **Fair food (q229):** cotton
  candy 6, funnel cake 1 (my #1): cotton candy was already on my list but at #3; "sugary treat" in the wording pulled players to cotton candy. (3) **Tropical
  fruit (q232):** orange 6 (I had it near #50), pineapple 1: players do not treat "tropical" strictly; rank orange/banana/mango/pineapple/coconut near the top and
  add strawberry. (4) **Girl's name (q231):** Emily 3, Emma 1 (my #1): spread across 7 names; a near-tie list of popular names has no clear #1, so avoid
  "popular name" questions. (5) Matched: Jeopardy 5 of 9, James Bond 2 of 3. Misses: "spy" (3, the category word), "batman", "robin hood", "strawberry".
- **2026-11-30 real data (4-12 players per question; 4 of 7 first guesses off again):** (1) **Muppet (q223):** Elmo 7, Kermit 4 (my #1): the Sesame
  Street puppets are what most players think of first for "a Jim Henson puppet", so for a Muppet list rank Elmo/Cookie Monster/Big Bird near the top, not
  at position 25. (2) **Potato dish (q221):** mashed potatoes 6, french fries 2 (my #1): "for dinner" in the wording steered players to a dinner side.
  (3) **Hotel (q222):** Marriott 5, Hilton 3 (my #1 Hilton): near tie, Marriott is typed first by travelers. (4) **Ariana Grande (q220):** "thank u,
  next" 4, my streams-#1 "7 rings" 2: the fifth song question in a row where the most iconic hit beats the most-streamed one. Matched: Rolex 12 of 12,
  reading 4 of 11 (golf 3), Simpsons tied with Griffins 2 each. Misses: "ring" (3, a partial "7 rings"), "family" (3, the category word), "hotel" (2),
  and animals/relatives for the TV-family question (cat, dog, friend, mom, pet: players read "family" literally): for a TV question, name the medium in the
  wording ("on the small screen").
- **2026-11-29 real data (2-5 players per answer, small):** matched: Blinding Lights, Statue of Liberty, Goodnight Moon 2 of 3, cactus 4 of 5.
  Off: airline q216 "American Airlines" 3, my #1 Delta 0 (for US players American Airlines is typed first: rank it above Delta); hairstyle q215 was
  scattered (bangs 2, afro, bob, buzz cut, fade once each; my #1 ponytail 0); soccer club q219 scattered (Chelsea, City, United once each, Real Madrid
  0). **Real list gap:** "the cat in the hat" (2 misses) on the children's book question: I left Dr. Seuss out because of an earlier Seuss question,
  but players type Seuss books for ANY children's-book question. Never exclude a famous answer just because it was used in an earlier question; add it.
- **2026-11-28 real data (3-5 players per question):** matched: Michael Phelps 5 of 5, George Washington 5 of 5, London 3 of 3, cotton 3 of 5.
  Off: Eminem q206 "Lose Yourself" 3, my streams-#1 "Without Me" 0 (fourth song question in a row where real players type the most ICONIC song, not the
  most streamed: Thriller over Billie Jean, Bad Guy over Birds of a Feather, Hello over Someone Like You, Lose Yourself over Without Me). The Spotify-streams
  rule is the owner's, so it stays, but the data is now consistent: flag this to the owner. Actress q212: Marilyn Monroe 2, my #1 Meryl Streep 0 (players
  go for the most iconic name of all time); toy q210 was scattered (Lego, Mr. Potato Head, skateboard, teddy bear, one each).
- **2026-11-27 real data (3-7 players per question):** matched: kangaroo 7 of 8, corn 6 of 7, jeans 4 of 5. Off: Adele q199 "Hello" 3, my streams-#1
  "Someone Like You" 1 (a third question in a row where players type the most iconic recent hit, not the most streamed one); Marvel villain q202 had
  Doctor Doom and Loki once each and my #1 Thanos 0; cartoon duo q205 "Batman and Robin" 3, my #1 Tom and Jerry 0 (players include live-action and
  comic duos, so for a "duo/couple/pair" question accept and rank famous pairs of any medium); baseball q201 had one answer (Ken Griffey Jr.). Misses:
  "pant" (5, the category word in the singular), "dress"/"skirt" (2 each, not pants), "joker" (2, a DC villain), "21" and "18" (Adele ALBUM
  titles typed as songs), "lion" and "steve": all noise.
- **2026-11-26 real data (Thanksgiving, very few players, 1-6 per question):** matched: Big Mac 6 of 6, Romeo and Juliet 4 of 5, Disney World 2 of 4,
  Vesuvius tied with Mount St. Helens (2 each, my #1 Vesuvius). Scattered (no first guess to compare): comedian (5 different names, one each),
  fictional cat (Cheshire Cat, Tigger, Tom: my #1 Garfield 0). Coldplay q192: "Wonderwall" (3) and "Don't Look Back in Anger" (2) were typed, which are
  OASIS songs: for a band question the wording must separate the band from other British bands (name a fact only that band has). Not enough data to
  conclude anything else.
- **2026-11-25 real data (another rough day: 4 of 7 first guesses off):** (1) **Famous street (q189): ZERO listed answers were typed.** Players typed
  "paris", "eiffel tower", "new york city", "nyc": the wording "a legendary thoroughfare worldwide that visitors snap photos of" read as a sightseeing
  question. Never use "worldwide", "visitors" or "photos" for a street/place list; say what a street is made of ("lined with ..."). (2) **Kitchen appliance
  (q186):** blender 3 and mixer 3, my #1 refrigerator 0: "plugs in or hums in a home chef's workspace" pointed to countertop gadgets. (3) **Wrestler
  (q187):** John Cena 3, my #1 Hulk Hogan 0: with "to today's roster" in the wording the mostly young players type the CURRENT star first (same as the DJ
  question q143). So when the wording says "today's", rank the current star #1; when it says "classic" or "legendary", rank the all-time name #1. This
  refines the Nov 17 rule: the era phrase in the wording does change who players type first. (4) Ties: Drake q185 One Dance 3 = God's Plan 3; beach
  q191 had 6 different beaches typed once each, so no #1 could be confirmed. Matched: cake chocolate 3 of 7, bear Winnie the Pooh 6 of 7.
- **2026-11-24 real data (a rough day: 4 of 7 first guesses off):** (1) **Famous poet (q182):** most players typed musicians (Mozart 4, Michael Jackson 3,
  Eminem, Jay-Z, Kanye, Taylor Swift 2 each) and only 1 typed a poet: the wording "a celebrated verse-writer, from the classic masters of the mic" is
  gone wrong: "masters", "voices" and "verse" read as songwriters. For writers say what they WRITE ON ("lines inked on pages", "stanzas and sonnets") and never
  borrow music words. (2) **Salty snack brand (q183):** Lay's 6, Doritos 1 (my #1): in a plain "brand of chips" question, Lay's is what players type first;
  check real data from similar brand questions before ranking Doritos. (3) **Billie Eilish (q178):** "bad guy" 6 vs my Spotify-streams #1 "Birds of a Feather"
  1: iconic beats most-streamed again, so for a song question prefer the bracket plus a wording hint when a newer track tops the streams. (4) **Famous ship
  (q184):** Mayflower 5, Titanic 4 (my #1): a US audience types the Pilgrim ship almost as often as Titanic, so a close call. Matched: glazed donut 4 of 6,
  dragon 4 of 9, skiing 7 of 10. Misses: "donut" (8, the category word) plus the musicians above.
- **2026-11-23 real data (Name a video game console, q174):** Xbox was typed 9 times and my #1 PlayStation 3 (12 players): the wording said "a plug-in-and-play
  box with joypads", and "box" steered players straight to Xbox. This is the q131 lesson again: a hint word in the wording ("box", "farm", "of today")
  moves the first guess, so test the first guess on the exact wording and, when the wording carries a word that echoes one answer, rank that answer first.
  The other six matched: Shape of You 6 of 9, Caesar 9 of 12, Hawaii 7 of 12, Sesame Street 5 of 7, Cinderella 4 of 9, ketchup 11 of 11.
  Misses were noise: "salad" (4, the category word) and "elmo" (2, a character, not a show).
- **2026-11-22 real data (best day so far, 5-9 players per question):** every most-typed answer matched my #1: Bohemian Rhapsody 4 of 5, chocolate
  chip 8 of 8, Sherlock Holmes 6 of 8, Niagara Falls 8 of 8, green tea 4 of 8, Empire State Building 4 of 6, Cinderella 2 of 5 (castle, a close
  call). The misses were the category word typed on its own ("castle" 4, "tea" 3, "cookie" 2) and noise ("plane"): nothing missing from the lists.
  What worked: stating the kind of answer in the wording and ranking the universally famous name first.
- **2026-11-21 real data (small samples, 4-9 players per question):** song question q157 (Michael Jackson, ranked by Spotify streams): "Thriller" was
  typed 3 times, "Billie Jean" (my #1, most streamed) 2 times: players type the most ICONIC song first, not the most streamed, so the Spotify rule
  deliberately costs a little here; the bracket in the wording is what tells them. q160 (Disney Channel): Jessie 2, my #1 Hannah Montana 0 of 4;
  with a tiny sample keep the answer that is famous across ages. The other five matched: apple 4 of 5, poker 5 of 6, karate 4 of 6, Scooby-Doo 2 of 5
  (tie-ish), Michigan 4 of 5. The only miss was "kickin it" (2), a Disney XD show, not Disney Channel.
- **2026-11-20 real data (Name a famous museum, q156):** The Met was typed 5 times and my #1 Louvre 3 (the Louvre is the most visited, but the
  players are mostly American and the wording carried no place). For a question with no stated country, the first guess of a mostly US audience
  wins: ask "what do Americans type first?", not "what is globally biggest". Also a tie: bird of prey (q154) eagle 4, hawk 4 (my #1 eagle). The other
  five matched: Coachella 6 of 8, Mona Lisa 7 of 9, Sahara 7 of 8, Gordon Ramsay 9 of 9, Rome 7 of 9. Misses: "desert" (4) and "italy" (2) were
  generic words, not answers.
- **2026-11-19 real data (Name a famous DJ, q143):** the most typed answer was John Summit (6 of 12) and my #1 David Guetta got 0, while
  Calvin Harris, Diplo and Marshmello got 2 each. The wording said "a headliner of today who makes festival crowds jump", and "of today" steered
  players to current names: for a trending field (DJs, YouTubers, rappers) the typed first answer follows the wording's era word, so test the
  first guess on the exact wording and put the current names first when the wording says "of today". The other 6 matched: sushi roll California
  roll (7 of 15), SpongeBob (11 of 17), Serena Williams (9 of 18), Gucci (10 of 14), Toronto (17 of 19), Naruto (9 of 14). Misses were generic
  words ("sushi", "canada", "anime", "tuna") or noise; "spicy tuna" is a real short form of "spicy tuna roll" worth an alias next time.
- **2026-11-18 real data (first full misses report):** the most-typed answer matched my #1 on all 7 questions (K-pop BTS 6 of 7, Netflix Stranger Things
  8 of 14, Mexican dish tacos 4 of 10, YouTuber MrBeast 11 of 12, Minecraft mob creeper 3 of 8, university Harvard 9 of 11; cat breed Siamese 2 of 3 is a
  tiny sample). Misses were mostly noise: "cat", "steve" and "dream" are not on-topic. "breaking bad" (6) was a real show but not a Netflix
  original: for streaming-service questions, say in the wording which kind of title is wanted or accept the big non-original hits.
- **2026-11-17 real data, Name a baby animal (q131) and Name a Christmas movie (q134):** my #1 was "puppy" but the most-typed answer was
  "calf" (7 of 17; puppy 1), because the wording said "a youngster of the wild or the farm" and that phrase steered players to farm
  animals. Run the first-guess test on the EXACT wording players read, not on the plain prompt: a hint word like "farm", "wild",
  "autumn", "streaming" or "celebrations" changes what people type first, so the #1 must be what THIS wording produces. Also
  q134: Elf (6) edged Home Alone (5), a near tie, so a close #1/#2 is worth a second look. Matching #1: rock vocalist (Mercury 5 of 7),
  sandwich (BLT 5 of 16), inventor (Edison 7 of 11), river (Nile 13 of 17), quarterback (Brady 18 of 19, while my #1 was Mahomes).
- **2026-11-18, misses logging:** the browser rejects not-listed answers itself, so the server never saw them and the `misses` table
  stayed empty. Fixed: the browser now reports each one (`/api/miss`, no player id). The misses report works from Nov 18 on.

- **2026-11-17, Name an NFL quarterback (q133), real data:** I put Patrick Mahomes #1 ("modern era", young players, recency), but 13 of 13
  real players typed Tom Brady first, so all of them got Average Joe instead of John Doe. Recency must not push the all-time face of a
  field out of #1: for a person list, the name an average player thinks of FIRST stays on top even when the wording says "modern" or
  "today" (Brady, Messi, Federer, Tiger Woods, Beethoven); put the current stars right behind it. Same day, the checks on the golfer
  (Tiger 14 of 16), composer (Beethoven 7 of 17), rock vocalist (Mercury 3 of 5) and inventor (Edison 4 of 7) all had the right #1.
  When in doubt, look at `answer_counts` for earlier people questions (`SELECT label, count FROM answer_counts WHERE qid = '...'`) to
  calibrate before choosing a #1.

- **2026-11-15, brackets:** the owner does not want brackets for anything except "(Spotify streams)". Put the clarification inside the
  wording itself, subtly, rather than in brackets.

- **2026-11-15, Name a country music singer (q115):** the top answers were all old legends, chosen from my own sense of fame, with no
  data and no hint in the question. Players skew young and know newer names; the question also gave no clue it wanted "og" artists.
  Fix: say the kind of answer wanted inside the wording (no brackets) for every people/artist question, and rank for the real audience.
  See "People and artists" above.

- **2026-11-14, Name a US state capital (q108):** the wording "a town housing a governor's mansion and the lawmakers' dome" never
  signalled the United States, so players could not tell which capitals were meant. Whenever the plain prompt names a place or a
  people (US, Europe, Africa, a city...), the wording must carry a coded hint of it. See "Carry the qualifier" above.

- **2026-11-12, Name a Beatles song (q94):** the #1 answer ("Hey Jude") was chosen by impact, not by Spotify streams, and nothing told
  the player which ranking applied. From now on every song question orders its answers by Spotify streams and says **(Spotify
  streams)** in brackets beside the question, or it says its basis inside the wording. See "Song questions" above.

- **2026-11-09, Name a type of vehicle, second try:** "a conveyance that travels" was too simple. Neutral does not mean trivial:
  keep the wording free of hints toward the #1 answer (no "passengers", "cargo", "wheels"), but still disguise the category with
  an indirect description so the player has to think.

- **2026-11-09, Name a Taylor Swift song (Nov 10):** "an earworm by the star whose multi-era world tour broke every box-office
  record" gave the player no way to know it was about Taylor Swift. When the answers all belong to ONE specific person, brand or
  franchise, the wording must carry a **well-known fact that points to them without being too obvious** (not their name, and not
  a vague "famous star"). Test: would most people who know that person think of them from the clue alone?
- **2026-11-09, Name a type of dinosaur (Nov 11):** "prehistoric", "giant", "reptile" and "bones in stone" are each an easy hint
  to dinosaurs, and together they hand it over. **One era or anatomy word that maps straight to the answer set is already a
  giveaway; never stack them.** Use an indirect angle instead (for example a famous film or a cultural fact).
- **2026-11-09, Name a type of vehicle (Nov 11):** "passengers or cargo" points straight at the most common answer (car), so
  everyone says car. **Check the likely #1 answer: the wording must not push toward it.** Don't list uses or examples; keep a
  broad topic's wording short and neutral, like "a conveyance that travels".

- **2026-11-09, Name an NBA player:** the wording said "professional basketball star ... top American league", so the category
  was obvious and nothing was coded. Never name the sport or the field; describe the thing indirectly.


## Answer lists must be thorough (since Nov 9, 2026)

The game now accepts ONLY answers on a question's list (plus aliases and small typos). Anything else just shakes off. So a
missing answer is a frustrated player. For every question include every common answer, nicknames, abbreviations and alternate
spellings as aliases (for example "ac/dc|acdc"), and aim for well over 38 answers (50-60 where the topic allows).
- (Dec 10 results, q290-q296) Matched: Jimmy Fallon 11 of 17, Ben & Jerry's 10 of 17, car 13 of 16, Aspen 4 of 13 (Vail 3). Missed: q290 Post Malone, "circles" got 5 and my #1 Sunflower 2, so the streams #1 lost to the iconic song again (twelfth time; the song-ranking question is still open with the owner). q291 Dunkin' order: players typed the plain "coffee" (5) and "latte" (4); my #1 iced coffee got 1, so for a chain-order question accept and rank the generic item first. q292 stadium: scattered across 8 stadiums (MetLife 3, Yankee 2), no real #1; avoid "name a stadium" questions without a narrowing hint. q296 "something with wheels": "wheel" (5) and "tire" (2) were typed because the wording said "circular parts"; never name the part in the wording. q295: "alp" (3) and "ski resort" (2) were noise/category words.
- (Dec 11 results, q297-q303, low traffic of 1 to 10 players per question) Matched: Chipotle 9 of 10, Mario 4 of 8 (Kirby 3), Shell 4 of 8 (Wawa 3, a regional chain typed by East Coast players), Ferris wheel 4 of 9, Duke 3 of 5. q297 Lady Gaga: "born this way" got 2 and my streams #1 "die with a smile" 0 (a duet new to players; iconic solo hits beat streams again, thirteenth song question). q300 Disney Channel movie: 1 each for a cinderella story / high school musical; "icarly" (2) is a series, noise. q303: "basketball" (2) is the category word typed alone. Note for gas-station and regional chains: players type the chain they pass daily (Wawa), so list regional chains at least in the top 10.
- (Dec 12 results, q304-q310, very low traffic of 1 to 4 players per question, so weak evidence) Matched: Charli D'Amelio 4 of 4, JanSport 3 of 4, SpongeBob 4 of 4. Missed: q305 Costco, "toilet paper" 2 vs my #1 rotisserie chicken 0; q306 Minecraft item, "pickaxe" 2 vs diamond 1 (the wording note: both were on the list, only the order differed); q309 Florida city, Orlando 2 vs Miami 1. No answers were typed that were missing from a list (nothing with 2 or more misses). Pattern: for "household staples" and "tools" questions, the practical everyday item tends to be typed before the glamorous one (toilet paper, pickaxe, Orlando) - rank the plainest everyday answer first when the evidence is thin.
- (Dec 13 results, q311-q317, 1 to 9 players per question) Matched: candy 7 of 9 (q313), cake 9 of 9 (q315). Missed: q311 Beyonce, "single ladies" got 5 and my streams #1 "crazy in love" 0 (fourteenth song question where the iconic hit beat streams; the open song-ranking question to the owner is more urgent each night). q312 Christmas decoration: mistletoe 3, tree 2, lights 2 (my #1 tree was second; "decoration" steered toward small hanging items). q314 something green: "tree" 4 and "slime" 2 vs my #1 grass 1; the wording said "fresh lawns and grassy hills", which pushed players AWAY from grass, so a wording that describes the #1 answer makes players avoid it. q317 road trip: "watch movies" 4 vs my #1 listen to music 1 (it was on the list; order only). q316 Cartoon Network show: four different shows once each, so no #1 can be confirmed. No answer reached 2 misses, so no list gaps were found.
- (Dec 14 results, q318-q324, very low traffic of 1 to 4 players per question, weak evidence) Matched: banana 2 of 3 (q319). Tied: q323 pizza, cheese 2 and pepperoni 2 (my #1 pepperoni, #2 cheese). Missed: q321 NFL team, Chiefs 2 vs my #1 Cowboys 1 (young players name the current champions first); q324 tech company, Google 2 vs my #1 Apple 0 (Apple was never typed; "corporation born in a valley famed for chips and startups" pointed at Google/Meta/Intel for them); q318 Maroon 5, "grenade" (1) is a Bruno Mars song, a player mix-up. Scattered with no clear #1: q320 NBA team (Bulls, Knicks, Lakers, Nets once each), q322 Lego theme (Batman, Star Wars once each). The only repeated miss was "lego" (2), the category word typed alone. For "famous team" questions, expect the current winners (Chiefs) to be typed first by young players; keep the all-time name #1 only when the wording does not say "champions" (my wording said "champions hoist the trophy", which pushed players toward recent winners).
- (Dec 15 results, q325-q331, 1 to 6 players per question; no answer reached 2 misses, so no list gaps) Matched: Tilted Towers 6 of 6 (q326), wheel 4 of 7 (q327, engine 3), camera 2 of 5 (q330), Forrest Gump 1 of 1 (q331). Missed: q325 Katy Perry, "firework" 2 vs my #1 "dark horse" 0 (fifteenth song question: the song a casual listener knows best beat my streams-based order; the open question to the owner is still unanswered). q328 philosopher, Aristotle 3 and Plato 3 vs my #1 Socrates 1 (the school-syllabus order is Plato/Aristotle; Socrates is famous but players think of the thinkers they were taught). q329 sports league, NBA 3 vs my #1 NFL 2 (young players type the league they watch; for league questions the order NBA/NFL is a coin flip, rank by the age of the likely player base). Pattern: for "famous X" questions answered mostly by school-age players, rank what they were taught or watch (Plato/Aristotle, NBA) ahead of what adults call the most famous.
- (Dec 16 results, q332-q338, 4 to 12 players per question) Matched: car 4 of 7 (q334), Neil Armstrong 6 of 8 (q335), Romeo and Juliet 5 of 8 (q336), pumpkin 4 of 8 (q338). Missed: q337 gym equipment, "bench press" 3 vs my #1 treadmill 2 and dumbbell 2 (a three-way scatter; bench press was on the list but low). q333 Gen Z slang: "sus" 2, then rizz/aura/bruh/fomo/lit once each (no real #1, slang questions scatter, avoid them). q332 Maroon 5: sugar, maps, sunday morning once each. List gaps from the misses table (2 each): q332 "adam levine" (a name typed for a song question because the wording pointed at the frontman; the wording should not make the person the obvious answer, point at the band), q333 "chopped", "lol", "yo", q334 "shoe" (singular of shoes; plural/singular gap again) and "trash" (bare form of trash can). Lesson: add singular and plural forms of everyday objects as aliases, and bare nouns for compound items ("trash" for "trash can").
- (Dec 17 results, q339-q345, 1 to 9 players per question) Matched: Hogwarts 5 of 6 (q340), bed 5 of 6 (q342), skydiving 3 of 5 (q344). Missed: q343 something in the sky, "sun" 5 vs my #1 clouds 1 (wording said "on a clear day", which hid the clouds; sun was my #2); q345 cleaning brand, Windex 3 vs my #1 Clorox 1 (the spray-bottle wording pointed at Windex); q341 bone, femur 2 vs my #1 skull 0 (skull was never typed; players named a specific long bone). q339 Imagine Dragons: only "love" (1). Misses (2 each): "skydive" (the verb form of skydiving; add verb forms of activities as aliases), "bone" (the category word typed alone), "kiss" (noise), "tornado" (noise or "storm chasing"). Lesson: the wording steers the first answer; test it by asking which item the description makes people picture first (clear day -> sun, spray bottles -> Windex), not just the item famous in general.

- **Owner decisions, Dec 21, 2026 (matching):** the game now ignores spaces and accepts a missing plural when matching ("rattle snake" =
  "rattlesnake", "star war" = "star wars", "box" = "boxes", "berry" = "berries"), so NEVER add space-less or singular/plural aliases. (Two
  different answers that share one loose spelling are not merged.) And "today's" in the wording means the current star ranks #1 (rule 2).
- (Dec 21 results, q367-q373, 2 to 6 players per question, weak evidence) Matched: smells like teen spirit 6, joker 6, dracula 5, phone 6, ford f-150 5.
  Mismatches: **q373 jewelry:** necklace 5, my #1 ring 0 (players type the first thing they picture around the neck, so rank necklace first for
  "piece of jewelry"). **q369 Chinese takeout:** orange chicken 2, my #1 fried rice 1 (tiny sample). **q372 pickup truck:** "ford" was typed 3 times
  as a miss: for MODEL questions, add the bare brand as an alias of the clear #1 when the brand's best-known model is that #1 ("ford" -> ford f-150),
  and say "model" in the wording. "nirvana" typed on a song question (2) is noise.
- (Dec 22 results, q374-q380, 1 to 4 correct answers per question, weak evidence) Matched: dreams (q374), goku (q379), casper (q380). Mismatches:
  **q375 famous robot:** c-3po 3, my #1 r2-d2 2 (a near tie: they are one pair, so either can lead). **q376 barbecue:** hot dogs 3 and s'mores 2, my #1
  hamburgers 0. **q377 currency:** euro 2, my #1 us dollar 1 (the wording hinted at the world, so players typed the euro first). **q378 salad dressing:**
  caesar 3, my #1 ranch 2. Misses (all 2 or more): "naruto" 4 (another franchise, noise), "money" 3, "ghost" 3, "food" 2, "et" 2 (all noise), "fire" 2 at a
  barbecue (borderline; "grill" was already listed). Pattern: when a question has two or three equally obvious answers, real players split between them, so
  the data cannot settle the order; do not read much into a 1 to 4 player day.
- (Dec 23 results, q381-q387, 2 to 6 players per question, weak evidence) Matched: don't stop believin' (q381), gas (q382), muhammad ali (q387).
  Mismatches: **q383 wedding:** rings 4, wedding dress 2, my #1 cake 0 (players type the object they picture first at the ceremony, so rank rings
  above cake). **q384 Zelda character:** zelda 5, my #1 link 1 (when a franchise is named after a character, players type the TITLE name first, even
  though the hero is someone else; rank the title name #1 on "character from <title>" questions). **q385 Lord of the Rings:** frodo baggins 2, my #1 gandalf 0.
  **q386 airport:** luggage 3, planes 2, my #1 planes. Misses (2 each): "hotel california" on the Journey song question (noise, another band's song) and
  "john" on the Lord of the Rings question (a bare first name, noise). Pattern: on "something at a place" questions, the most concrete object wins.
- (Dec 24 results, q388-q394, 2 to 6 players per question, weak evidence) Matched: all i want for christmas is you 6 (q388), shrek 3, yankees 3, santa claus 4.
  Mismatches: **q390 Caribbean island:** cuba 4, my #1 jamaica 1 (players picture the biggest island first; a tourist-vacation wording would favor
  jamaica, a plain "island" wording favors cuba). **q392 crime drama:** criminal minds 2 and ncis 2, my #1 law & order 0 (a tie between recent
  network shows; the long-running classics are not what younger players type). **q394 furniture:** bed 2, my #1 chair 1 (bed is the first piece of
  furniture many players picture; rank bed first on "piece of furniture"). Only miss with 2+: "toy story" on the DreamWorks question (noise, wrong studio).
- (Dec 25 results, q395-q401, 1 to 4 players per question, weak evidence) Matched my #1 on every question that had real answers: the notebook (q396), sushi (q397), paris (q398), sonic (q400), elmo (q401); augusta national and bethpage black tied at 1 on golf courses (q399); no real answers on q395. Only misses with 2+: "fish" on Japanese food and "tiger wood" on golf courses (both noise). Lesson: the checker's near-duplicate test is strict (it caught 5 repeats of exercise, weather, scientist, bathroom and condiment topics that I only found after writing them), so grep the bank for the topic BEFORE writing a list.
- (Dec 26 results, q402-q408, 1 to 3 players per question, weak evidence) Matched my #1: michael scott 3 (q403), berlin 3 (q405), bed 2 (q407). Polar bear and penguin tied at 2 (q406). Mismatches: **q402 Prince:** kiss 1, my #1 purple rain 0. **q404 Korean dish:** bulgogi 1, my #1 kimchi 0 (bulgogi is the main-course dish players picture; kimchi reads as a side). **q408 Monopoly:** go 2, my #1 boardwalk 1 (the corner space "go" is the first square players picture; it is in the list but ranked lower). Only miss with 2+: "sushi" on the Korean dish question (noise, wrong country).
- (Dec 27 results, q409-q415, only about 11 correct answers across all 7 questions, very weak evidence) Matched my #1: stayin' alive 2 (q409), naruto uzumaki 1, sydney 2, quarterback 2, batman 2. q414 box and crate tied at 1. Only mismatch: q411 Thai dish, drunken noodles 1 vs my #1 pad thai 0 (a single player; no pattern). No misses with 2+ on any question.
- (Dec 28 results, q416-q422, 1 to 4 players per question, weak evidence) Matched my #1: boston bruins 2 (q417), croissant 4 (q418), wayne gretzky 1 (q420). Ties at 1 on q421 (1984, the great gatsby, to kill a mockingbird) and q422 (cabo san lucas, mexico city). Mismatches: **q416 Elton John:** rocket man 1, my #1 your song 0 (rocket man is the song players name first when they picture the costumes and piano; both are on the list, weak evidence). **q419 supermodel:** gigi hadid 2, my #1 kate moss 0 (the wording said "legendary" but players typed the current famous names; for a people question where players type today's names first, rank the current star #1 only when the wording says "today's"). Only miss with 2+: "bahama" on the Mexico question (noise).
- (Dec 29 results, q423-q429, 1 to 5 players per question, weak evidence) Matched my #1: christopher columbus 5 (q426), frankenstein's monster 3 (q428), red wine 3 (q429); thoroughbred tied with pony at 1 (q424). Mismatches: **q425 cocktail:** martini 4, margarita 2 (players type the classic bar order first; martini is the first cocktail most people picture). **q427 movie director:** christopher nolan 3, spielberg 1, scorsese 1 (same pattern as the Dec 28 supermodel question: with "legendary" in the wording players still type today's most famous name; if a people question is likely to draw current names, put today's name #1 and say "famous" or "today's" in the wording). **q423 Stevie Wonder:** three-way tie at 1 (superstition, isn't she lovely, as), my #1 i just called to say i love you 0 (the song everyone knows but nobody names first). Only misses with 2+: "horse" x5 and "brown horse" x2 on the horse breed question (players typed the category word), and "wine" x2 on the wine question (all noise).
- (Dec 30 results, q430-q436, 1 to 4 players per question, weak evidence) Matched my #1: bed 2 tied with blood 2 (q431), time 2 (q432), fried rice 3 (q434), book 4 (q435). Mismatches: **q436 backyard:** pool 3, my #1 grill 1 (players picture the big feature first, the pool, before the grill; pool and grill are both on the list). **q433 circus:** monkey 1 and tightrope 1, no clown. **q430 Madonna:** no matched answers; the only misses with 2+ were other artists' songs ("toxic" 3, "poker face" 2, "wrecking ball" 2), all noise, which shows players guess songs from other pop stars when they do not know the artist's catalogue.
- (Dec 31 results, q437-q443, only 1 to 2 hits per question, very weak evidence) Matched my #1: hound dog 1 (q437), basil 2 (q440), banana 2 (q442). q438 comic strip: pearls before swine 1, my #1 peanuts 0. q439 seafood: oysters, salmon and tuna tied at 1, shrimp 0. q441 public transportation: bike share, rideshare and train tied at 1, bus 0. q443 cut of beef: ribs 2, my #1 ribeye 0 (players typed the generic "ribs" first; it is on the list). Only misses with 2+: "beef" x3 and "pork" x2 on the cut of beef question (noise; the category word and the wrong animal). Lesson: on "cut of beef" style questions players type the broad everyday words (ribs, steak) before the butcher's names.
- (Jan 1 results, q444-q450, only 1 to 3 correct players per question, very weak evidence) Matched my #1: jolene 2 (q444), syrup 3 (q447), saltines 1 (q448). q445 chip dip: salsa and guacamole tied at 1. q446 handle: paddle 2, bag 1, door 0. q449 parade: fire trucks 1, float 0. q450 Oreo: mint 1. Misses with 2+: "nacho" (q445, a short form of "nacho cheese"), "doorknob" (q446, a compound of "door"), "oreo" (q450, the brand echoed back; noise). Lesson: add the bare core noun of every multi-word entry ("nacho" for nacho cheese) and the knob/handle compounds; the gaps were aliases, not missing entries.
