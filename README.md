# Word Sprouts

A reading and word-skills practice app for kids from pre-readers up to strong readers. Each kid gets their own player, reading level, and stars. It installs to a phone or iPad home screen and works offline.

## Reading levels

Pick each player's level when you make them, or tap ✏️ to change it later. A player sees only the games for their level.

| Level | Who it's for | Games |
|---|---|---|
| 🌰 Seed | Not reading yet | Letter Match, Letter Sounds, First Sounds, Rhyme Time, Clap the Syllables, Opposites |
| 🌱 Sprout | Learning to read | Long & Short Vowels, Sight Words, Rhyme Time, Clap the Syllables, Opposites, Compound Words, ABC Order, Super Sentences |
| 🌿 Sapling | Reading words | More Than One (-s/-es), Compound Words, ABC Order, Super Sentences, Contractions, Same Meaning, Prefixes & Suffixes, Tricky Words |
| 🌳 Tree | Reading sentences | Contractions, Same Meaning, Prefixes & Suffixes, Tricky Words, Sound-Alikes, Parts of Speech, Word Power |
| 🌲 Mighty Oak | Strong reader | Sound-Alikes, Parts of Speech, Word Power, Word Roots, Idioms, Figurative Language |

**Letter Sounds** teaches before it tests. Each round covers 3 letters. Every letter starts with a teaching card showing the letter and three picture words that start with it, all read aloud. Then come practice questions that compare only the letters just taught. Teaching cards don't count toward stars.

Roughly, Seed is preschool, Sprout is K–1st, Sapling is 2nd, Tree is 3rd, and Mighty Oak is 4th–5th. Go by how your kid reads, not their grade.

Every question is read aloud, and the 🔊 button repeats it with the choices. For Seed players, the choices are read aloud automatically too. A wrong answer shows why and comes back once at the end of the round. A round is 10 questions. Stars go by first-try score: 3 stars for 9–10 right, 2 stars for 7–8, and 1 star for finishing.

Tap **+ New player** on the "Who's playing?" screen to add a kid. To rename or delete a kid, tap ✏️ on their game screen.

## Run it on this Mac

```bash
python3 word-sprouts/serve.py
```

Then open http://localhost:8765 in Safari or Chrome. Read-aloud doesn't work in the Claude app's browser pane.

## Put it on the kids' devices

The app needs an https address before a phone will install it. Two free options:

1. **Netlify Drop.** Drag the `word-sprouts` folder onto https://app.netlify.com/drop to get a URL.
2. **GitHub Pages.** Push the folder to a repo and turn on Pages.

On each iPhone or iPad, open the URL in Safari, tap Share, then tap **Add to Home Screen**. On Android, open it in Chrome and tap **Install app**.

Players are saved on the device they were made on. On a shared tablet, make both kids there. If each twin has their own device, make one player on each.

## Add words

All content lives in the word lists at the top of `skills.js`. To add a new skill, add an entry to `SKILLS` with a `make()` function that returns `{ prompt, say, choices, answer, explain }`. After changing any file, bump `VERSION` in `sw.js` so installed copies update.
