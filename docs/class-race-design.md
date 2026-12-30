# Class race: design

**Why:** Review Grade 6 Semester 1 words as a live class competition. The first version was predictable: 30 words, each used twice.

**Approved by the teacher (2026-12-28)**
- No AI voice anywhere.
- Words come only from the Grade 6 handbook, pages 1-7.
- 20-29 students, one iPad each. Random groups of 5-6. Everyone in a group gets the same questions.
- A live leaderboard per group. After each round, new random groups, avoiding earlier groupmates where possible.
- 8 questions a round: 3 easy, 3 medium, 2 hard. No student gets the same word twice in one game.
- Faster answers earn more. Wrong taps cost points. Default 3 rounds, then the class top 3.
- A student who drops out can rejoin with the same name and keep the points.
- Solo lessons and the speed round stay.

**Approaches**
1. *Firebase Realtime Database, shared with Word Buzz (picked):* the project and teacher account already exist; setup is one paste of new rules.
2. A new online database: same result, more setup.
3. No database, scores read out by hand: no live leaderboard.

**How it works**
- `js/words.js` words, clues, sentences. `js/logic.js` questions, points, groups (no screen, no network). `js/net.js` Firebase over plain web requests. `js/game.js` screens.
- The teacher's device makes the groups and the questions and writes them to `wordtrip/rooms/<code>`. Only the teacher account can write there; a student can only add a player and send a score for the current round.
- The words are split between the rounds first, so a student who changes groups cannot meet a word again.
- Each question is timed on the student's own iPad, so slow Wi-Fi does not cost points.
- Every question has a time limit (12, 25 or 45 seconds). Nobody can hold up a round for long.
- The room, with the names in it, is deleted when the teacher ends the game.

**Limits**
- A student who knows how to write web requests could fake a score. Accepted for a classroom.

**Update, same day (asked for by the teacher)**
- Quicksand font, colours from the Teacher Cris logo, logo on every main screen, a bird mascot made with Canva AI.
- Students join with a QR code. The web address is not shown.
- Race settings: lessons, rounds, group size, question level, answer time. Rounds are limited to what the chosen lessons can fill without repeating a word.
- Sound effects (tones, no voice) are off until someone turns them on in Settings.
- The published Firebase rules did not change. "Harder" scores are scaled so they stay under the limit in those rules.

**Update, 2026-12-29 (asked for by the teacher)**
- The teacher page opens with three quick taps on the logo of the home page. There is no teacher button.
- The speed round is off until the teacher switches it on. The switch is stored online at `wordtrip/rooms/config/speed`, so the published rules already protect it and one switch works for all iPads.
- A wrong answer takes away a fifth of the question's points at once and locks the answers for 3 seconds while the clock runs. A round's score never goes below zero. Reloading the page does not remove the penalty.
- The teacher sets the number of groups (default 6). A group stays together for 3 rounds (can be changed), then new groups are made with as few old groupmates as possible. New students join the smallest group in the next round.
- There is no fixed number of rounds. When all words were used, the words of the first round come back in new questions. This replaces "no student gets the same word twice in one game".
- The live leaderboard is a race track. The leader of a group is as far along the track as the three rounds are; the others follow by points.
- **End game** shows the final leaderboard: everybody, all rounds added up.

**Update, Semester 2 (asked for by the teacher)**
- Six more lessons from handbook pages 11-19, in the same format. A word that is in two lessons of one semester is listed once, because a game must not ask it twice.
- The teacher page has a semester switch, stored online at `wordtrip/rooms/config/semester`. The published rules already protect it. Until it is set, every device uses semester 1.
- A device can choose the other semester in its own Settings. That lasts until the teacher changes the switch.
- A race, its wrong choices and the speed round use words of one semester only.

**Grade 5 version, 2026-12-30**
- Copied from the Grade 6 game (`reviewgrade6`). The notes above are its history; where they give a path, Grade 5 adds `g5-`: `wordtrip/rooms/g5-<code>` and `wordtrip/rooms/g5-config`. The published rules accept any room name, so they did not change.
- Both games are on the same web address, so stars and settings use their own keys on the iPad (`wordtrip5`, `wt5_...`). The teacher sign-in is shared.
- Eight lessons in each semester. A word that is in two lessons of one semester is listed once.
- Bold words in the dialogues (degrees, recommend) and in the MRT rules (mask, seat, straps) are words too.
