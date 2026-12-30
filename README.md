# scribble-random

**[Try the demo](https://iw-tv.github.io/scribble-random/)**

[![Test and deploy](https://github.com/iw-TV/scribble-random/actions/workflows/deploy.yml/badge.svg)](https://github.com/iw-TV/scribble-random/actions/workflows/deploy.yml)

Fair random numbers that people can follow. Someone scribbles, the line gives a number, the browser adds a surprise, and the sum is counted around a ring:

> Your scribble **23** + surprise **4** = **27** fields

Always new, impossible to aim, and simple enough to count along with a finger. One small file, no dependencies, MIT.

![The demo on two phones: scribble area with six fields, and the bars after 1,000 repeats](preview.jpg)

## Use it

```html
<div id="pad" style="width:300px;height:300px"></div>
<script type="module">
  import { scribble } from 'https://cdn.jsdelivr.net/gh/iw-TV/scribble-random@dd04dc3714177379c25ba4916e1ab60fbc8cf709/src/index.js';

  scribble(document.querySelector('#pad'), s => {
    s.int(1, 6);              // a die
    s.pick(['Ann', 'Ben']);   // who starts?
    s.degrees();              // 0 to 359, for a wheel
    s.random();               // like Math.random()
    console.log(s.last);      // { stroke, surprise, total, fields, field } of the latest result
  });
</script>
```

The long code in the link pins the file to one exact version, so it never changes under you.

Or copy `src/index.js` into your project, it is one file. With npm: `npm install github:iw-TV/scribble-random`.

| Function | What it does |
| --- | --- |
| `scribble(element, done, options)` | Lets people draw on an element with finger, pen, mouse or a held key. Returns a function that switches it off. Options: `draw(points)`, `tooShort()`, `minimum` |
| `count(stroke, fields)` | Only the sum, without drawing |
| `measure(points, size)` | Turns a line into its number |
| `below(n)` | Fair whole number from 0 to n - 1 |

## Why it is fair

The surprise is a whole number from 1 to the number of fields, each equally likely, from the browser's secure generator ([`crypto.getRandomValues`](https://developer.mozilla.org/en-US/docs/Web/API/Crypto/getRandomValues)). Wherever your scribble leads, the surprise moves on from there by 1, 2, 3 ... up to one full round, so it can end on every field with the same chance. In maths: if U is uniform on Z/n and independent of S, then S + U is uniform on Z/n.

Honest about the parts: the surprise alone makes it fair. The scribble makes it yours. It adds no measurable security, and that is fine for a game.

The tests repeat the same scribble 100,000 times and compare the counts with a chi-square test.

## What it is not for

- **Passwords, keys, encryption:** use `crypto.getRandomValues` directly.
- **Gambling for money or official draws:** the sum shows how a result came about, but it does not prove that a page has not been changed to cheat.
- **Repeatable results:** you can replay a result with `count(stroke, fields, surprise)` if you saved both numbers. The scribble alone is not enough.

## Work on it

```sh
npm ci
npx playwright install chromium   # once
npm test
```

## Contact

Tobias Vatheuer, Munich: [LinkedIn](https://de.linkedin.com/in/tobias-vatheuer-aa22851a0). A private project, not connected to my employer. Made for the word game [Wortwirbel](https://github.com/iw-TV/wortwirbel).

## License

Code: MIT, see [LICENSE](LICENSE). Fonts and other parts by third parties keep their own licences, listed in [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).

Vibe coded with Claude Opus 5.6.
