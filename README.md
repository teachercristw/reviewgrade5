# Word trip · Grade 5

A Grade 5 English review game for iPads, with the words from the handbook: Semester 1 (pages 1-8) and Semester 2 (pages 12-19). It is the sister of the [Grade 6 game](https://teachercristw.github.io/reviewgrade6/).

- **Class race:** random groups get the same questions. Right and fast answers earn points. The live leaderboard shows each student as a child running to the goal. A group plays three rounds together, then the game makes new groups. The final leaderboard counts all rounds.
- **No guessing:** a wrong answer costs points, and the student must wait 3 seconds.
- **Practice alone:** eight lessons in each semester. Stars and coins are saved on each iPad. The 60-second speed round shows only when the teacher switches it on.

## Class race: one-time setup

**If the Grade 6 race already works, do nothing.** Grade 5 uses the same Firebase project, rules and teacher account. Its races and switches are stored under names that start with `g5-`, so the two games never mix.

Only for a new Firebase project:

1. Open <https://console.firebase.google.com> and choose the Word Buzz project.
2. **Authentication → Users**: copy your **User UID**.
3. **Realtime Database → Rules**: replace everything with the content of [`firebase-rules.json`](firebase-rules.json). It also holds the Word Buzz rules, so Word Buzz keeps working.
4. Replace `PASTE_TEACHER_USER_UID_HERE` with your User UID. It is there **two times**. Then publish.

## Class race: in class

1. On the big screen open the game, tap the **logo three times** quickly, and sign in.
2. Choose the **semester**. It changes the race and the home page of every iPad, the next time its home page opens. Then choose lessons, number of groups (normally 6), rounds in a group (normally 3), question level and answer time. Then tap **Make a race**. The device remembers your choices.
3. Students scan the QR code with the iPad camera and write their first name. Or they open the game, tap **Join the class race** and type the code.
4. Tap **Start**. A round ends when everyone is finished, or when you tap **End round**.
5. Tap **Next round**. After three rounds the button is **New groups**. Play as long as you like: words come back only after all words were used.
6. Tap **End game** to show the final leaderboard.
7. Tap **Finish**. This deletes the names and points.

The **60-second speed round** switch is on the same teacher page. It works for every iPad, the next time its home page opens.

For practice, one iPad can also use the other semester: tap the settings button on its home page. It keeps that choice until you change the semester on the teacher page.

If an iPad stops, open the game again. On another iPad, tap **Show code** on the big screen, scan, and use the same name. The points stay.

Anyone who has the code can read the names during a game, so use first names or nicknames only.

## Change words

Edit [`js/words.js`](js/words.js). The top of the file explains how.

## For developers

Plain HTML, CSS and JavaScript, no build step. Design: [`docs/class-race-design.md`](docs/class-race-design.md).

```bash
node --test tests/logic.test.js
```

`tests/playtest.js` plays a full race with 23 students against the Firebase emulator. Its first lines explain how to run it. It needs a `firebase.json` that starts the database on port 9000 and auth on port 9099.

## Credits

- Logo: Teacher Cris.
- Bird mascot (`assets/bird.webp`, `bird-win.webp`, `bird-book.webp`): made with Canva AI for this game on 2026-12-28, backgrounds removed in Canva.
- Background (`assets/scene.svg`): original vector drawing.
- Font: Quicksand, SIL Open Font License 1.1.
- QR code: `js/vendor/qrcode.js` by Kazuhiko Arase, MIT License.
