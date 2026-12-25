# Chess Wrapped

Type a Chess.com username and watch the year as animated cards: games, hours at the board, accuracy, win streak, worst hour, openings, rivals, and three of your games replayed on a board, including the loss you would rather forget.

Plain HTML, CSS and JavaScript. No build step, no key, no account. Your browser asks Chess.com for the player's public games and counts them itself.

## Use it

- Open `index.html`, type a username, press Enter.
- To link straight to someone's year, add `#` and the username to the address: `index.html#hikaru`.
- **Move around:** arrow keys, click or swipe. Hold, or press space, to pause.
- **Share it:** **S** or the share button turns the card on screen into a picture you can share, copy or download. If the card shows other people's names, **Hide names** there turns them into dots. The last card is one summary picture of everything, and it never includes other people's names.
- **Phone or desktop view:** on a computer it opens in a phone-shaped view. **V** or the screen button switches to full width, and the page remembers your choice.
- **Hide names:** press **H** or the eye button. It blurs your opponents, which is kind if you share your screen.
- **Change the music:** replace `music.mp3` with any track. **M** mutes it. The included track was made with ElevenLabs.

## Change it

| File | What it does |
|---|---|
| `chess.js` | Asks Chess.com for the games, counts them, unpacks the moves |
| `board.js` | Draws the board and pieces, and replays a game |
| `cards.js` | Turns the counts into cards. The titles, like Speed Addict, are here |
| `share.js` | The card and summary pictures, the share buttons and the view switch |
| `index.html` | The look, the animation and the controls |

## Good to know

- It covers the current calendar year. In January it shows the year that just ended.
- Days and hours are in your computer's time zone.
- Hours at the board run from the first move to the last. Daily games are not counted in them.
- The worst loss is the one with the biggest rating gap, and it includes casual (unrated) games. The card says so.
- Accuracy is Chess.com's own score, for the games it has scored. Games under 10 moves are left out. Brilliant and blunder counts are not in the public data.
- Chess.com only. Lichess has its own recap.

Not affiliated with Chess.com.
