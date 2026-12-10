GAYATHRI'S BIRTHDAY SITE  (v2)
==============================

PUT IT ONLINE (free, 2 minutes)
1. Go to app.netlify.com/drop (or Cloudflare Pages / GitHub Pages)
2. Drag this whole folder onto the page
3. You get a link. Turn it into a QR code or send it at midnight.
(Open it through that link, not by double-clicking index.html:
 the music and sound effects need a web address.)

THE FLOW
envelope -> hero -> 4 photo chapters -> five flip cards -> mirror photo
with the typed message -> night sky: press and hold the lantern ->
fireworks write her name -> her photos form a heart -> the close-up,
balloons and confetti.

THINGS YOU CAN EDIT
- Captions under photos: index.html, the <figcaption> lines.
  They are placeholders based on what is in each photo. Rewrite them
  with real memories and inside jokes.
- The main message: script.js, CONFIG.message (top of the file)
- Lock until midnight on her birthday: script.js, CONFIG.unlockAt
  e.g.  unlockAt: '2026-12-22T00:00:00+05:30'
  (leave null while testing)
- Which photos go in the heart: script.js, HEART_PHOTOS
- Song: replace audio/song.mp3 with any other mp3.
- Photos: img/ folder (keep the same file names).

Tip: the mute button (bottom right) also mutes the firework sounds.
