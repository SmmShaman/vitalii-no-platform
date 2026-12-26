---
name: feature-stage
description: Direct one feature clip, write shots/<id>.stage.json (who does what, when) from an approved story and its measured voice. Use when staging or fixing an acted episode.
---
# feature-stage: direct the episode

Read `story-<id>.json` (each beat's `see` is what must HAPPEN) and `vo-scripts/feature-vo/vo-<id>.json` (exact words and times).
Write `src/compositions/feature-demos/shots/<id>.stage.json`, then run `node tools/check-stage.cjs <id>` until it prints nothing. Every line names the field and the fix. Exit 2 = the check broke: report it, do not edit the kit.

## Directing
1. One world for the whole clip. No slides: a beat changes the state of people and things already there.
2. With the sound off a stranger must follow it. If an idea exists only in a caption, give it a body: a thing that opens, fills, droops, burns, stays shut.
3. Stage the FAILURE: somebody wants it, does it, and we see it go wrong (nothing comes, door rattles, page is blank), then a face.
   A failure that is a small thing (a line fades, a number drops) happens TWICE, with the cause and the effect in one close shot. Once, in a wide shot, nobody notices.
4. Stage the CHANGE: one object does something it never did before. Camera on it, nothing else moves.
5. REPLAY: `rewind`, then the same person makes the same moves from the same side as in the old way. Only the end differs. `keep` the prop that is new or changed.
   `rewind` puts everybody back where `cast` and `props` have them, so open the film IN the situation: the father already at the sink, the boy already on the sofa. Then the replay costs no walking.
   What happens "by itself" happens with nobody near it: people are busy elsewhere, backs turned, or gone.
6. Cause before effect: start the cause early enough to have landed (a walk 1-2 s, a `scan` locks after 65 %), then the effect. What the voice says happens FIRST is seen first.
7. Camera: wide for who is where, close on what matters or must be read, wide for the consequence. One or two moves a beat, over 1 s apart.
8. After every turn somebody reacts (`feel`, `look`). End on a person, not on a screen.
9. Shut off what nobody uses, send away who has no part. Two or three people, five to seven props.

## File
Top: `id`, `episode` ≤34 chars, `product` {name, gloss: what it does, ≤48 chars}, `set`, `mood` dawn/sand/slate/mint/violet, `time` "HH:MM" at the start, `cast`, `props`, `beats`. All text plain English, no real children's names.
- Sets, with the anchors where tall things may stand: livingroom (f1 f2 f5), study (f1 f5), street (f1 f2 f3 f4 f5), workshop (f1 f5).
- Floor anchors f1..f5 from left to right, wall w1 w2 w3. Never two things at one anchor; put tv, sofa, desk and sink at f1, f3, f5 and leave f2, f4 for people.
- cast {id, kind man/woman/boy/girl/robot, at: anchor, prop id (beside it, or on its seat) or "off", mood?, look?}. Look: top rust/teal/mustard/navy/plum/green/red/sky/cream/grey; hair brown/dark/blond/ginger/grey; skin light/tan/brown/dark; wear none/beard/glasses/cap/apron/postman/pajamas.
- props {id, kind, at: anchor, "hand:<cast>" or "on:<desk, table or tv listed before>", state?, hidden?: true until `appear`}. `on:` things stand left to right in the order listed.
- beats {beat, do[], caption? ≤40 chars, time?}. At most ONE caption in the film, usually none: never the voice in short form. Each act: `who`, `act`, its arguments and a start: `"on"`: a word of THIS beat's voice (`"word#2"` = second time) or `"t"`: 0..1 of the beat. Acts marked * also take `"until"` (word or number).

## People
- enter(from, to, pace?) walks in from "left" or "right"
- exit(to, pace?) walks out of the picture
- walk(to, pace?) to an anchor, or beside a prop or person, within reach
- sit(at) on a sofa or chair it stands beside (`walk` first)
- stand gets up
- take(prop) picks up something within reach
- put(at, prop?) what it holds: on a desk, table, tv or the floor, into a box, bag, shelf, mailbox or open door
- give(to, prop?) hands it to somebody within reach
- tap(prop) touches a prop within reach or in its own hand
- work*(at) both hands busy at it: washing, typing, packing, repairing
- dry* rubs its hands (with a towel if it holds one)
- point*(at) arm out towards it
- wave* hand up, waving
- shrug* both palms up
- read* lifts what it holds to its eyes
- look(at) turns and looks
- feel(mood neutral/happy/worried/puzzled/relieved/tired/surprised/sad/proud) face and posture change, and stay
- say*(text ≤28) speech bubble
- think*(icon question/clock/tv/letter/heart/book/phone/lock/check/cross/sleep/money) thought cloud with a drawing
- sleep eyes shut, head down, until the next `feel`
- dress(wear none/beard/glasses/cap/apron/postman/pajamas) changes clothes; only while out of the picture
`pace` slow/fast. One body act at a time, two hands. A walk across the stage takes 3 s, fast 2 s; other acts under 1 s. Seated people stand up by themselves when they walk or exit. Walk to a thing before using it.

## Things (every one also: appear, leave, shake, glow*)
`?` = optional, `≤n` = characters, `item`: parcel/book/film/letter/dish.
- clock [wall, top] always shows the time of the stage | spin*(to "HH:MM"; the time it already shows = no turn, for a whole day aim ten minutes short)
- calendar [wall] tear-off calendar with a big day number | state day? 1-31, month? ≤3 | flip*(to 1-31), mark
- ticket [hand, top, wall] a pass; `value` is a number or "∞" | state value? ≤3, unit? ≤5 | stamp(value 0-999, unit? ≤5), count*(to 0-999), burn, tear
- door [floor; tall] `handle` "no" is a blank door nobody can open | state open? 0-1, handle? yes/no, number? ≤3 | open, close, rattle, bolt
- camera [wall] an eyelid and a beam; `awake` 0 = asleep | state awake? 0-1 | scan*(target), wake, doze
- book [top, hand] big open logbook, facing us | state lines? 0-8, label? ≤12 | openAt*(label ≤12, lines 0-8), write*(lines 0-8), vanish*
- box [floor, top, hand] open cardboard box; `item` says what is in it | state n? 0-6, item? | fill*(to 0-6), empty
- jar [top, floor] glass jar of coins | state n? 0-10 | fill*(to 0-10), empty
- shelf [floor; tall] tall rack with 12 places; `item` says for what | state n? 0-12, item? | fill*(to 0-12), empty
- queue [floor] up to 6 letters on legs in line; the first at the anchor, the rest to its left; they leave to the right, so a door stands at the NEXT anchor. `odd` "yes": the first is grey with a question mark, it has nowhere to go | state n? 0-6, odd? yes/no | add*(n 1-6), advance*(n? 1-6), aside*(to a prop, e.g. a box: the first letter jumps out of line; `fill` the box as it lands), stuck, go
- gauge [wall, floor] dial, green on the `good` side of `limit`, red on the other | state value? 0-1, limit? 0-1, label? ≤6, good? below/above | set*(to 0-1), limit(to 0-1)
- lamp [floor, top] small lamp | state on? 0-1 | on, off
- bag [floor, hand, top] things stick out as it fills | state n? 0-4 | fill*(to 0-4), empty
- mailbox [floor] letter box on a post | state n? 0-5 | deliver(n? 1-5), empty
- sign [wall, floor] a board with one or two words | state text? ≤16 | say(text ≤16)
- server [floor; tall] a rack with lights | state mode? ok/busy/fail | set(mode ok/busy/fail)
- pump [hand, top] small medical device, shows no reading | state mode? idle/send/alert | send*, alert, calm
- sink [floor] kitchen corner with a pile of `n` dishes | state on? 0-1, n? 0-6 | on, off, fill*(to 0-6)
- plant [floor, top] something cared for or forgotten | state droop? 0-1, size? 0.4-1.4 | droop*(to? 0-1), grow*(to? 0.4-1.4)
- letter [hand, top] a sheet of paper; `sealed` 1 is an envelope | state lines? 0-6, sealed? 0-1 | write*(lines 1-6), seal, open
- sofa [floor] two seats
- chair [floor] one seat, pulled up to the desk beside it
- desk [floor] holds two or three things
- table [floor] small round table, one or two small things
- No acts of their own: towel [hand, top], film [hand, top], key [hand, top, wall], parcel [hand, top, floor], mug [hand, top]
- Screens tv [floor], laptop [top], tablet [hand, top], phone [hand, top]: show*(view, fill? 0-1), lock, off, fill*(to 0-1), timer(value 0-999, unit? ≤5), dim*(to? 0-1), untimer, count*(to 0-999). `timer` puts a ring in the corner of what plays (view `timer` = ring over the whole screen); in min or h (default min) its `count` moves the clock. State: view?, timer?. `locked` = steel shutter, red padlock.
  view = {"type": …}: off · locked · video · empty · loading · timer · ok {text? ≤16} · error {text? ≤16} · message {title? ≤14, text ≤36} · chat* {lines [1-4 texts ≤22]} · list* {title? ≤16, rows [1-5 texts ≤18]} · form* {title? ≤16, fields [1-4 texts ≤14]} · chart* {title? ≤16} · calendar* {title? ≤12} · number {value ≤6, label? ≤16}. Views with words need `cam` on that screen for 1 s or more.

## World (no `who`)
- cam to: "wide", an id or a list of ids that are in the picture
- time to "HH:MM"*: daylight, lamps and clock follow. `count` in min or h and `spin` move it too.
- rewind keep?: [prop ids]: 1.5 s backwards, at t 0 of the replay beat; first act after it at about t 0.25, nobody may still be busy. People and things are again as in `cast` and `props` (screens off, burnt things whole); a kept prop stays as it is now.

## The check also refuses
A beat where no thing or person visibly changes; 4 s with nothing new; over 8 words a beat outside screens (caption + bubbles + signs); somebody standing in front of a prop; words the camera never makes readable; acts running past their beat.

## Example (invented product: copy the craft, not the story)
Voice: b1 "Nora loves her fern, but today she has a train to catch." b2 "Nobody was told about the water. After nine days the leaves hung over the pot." b3 "Leafline is a helper with one job. When the soil runs dry, it gets the alarm and comes." b4 "Same train, same fern. She takes her bag and goes. This time the helper walks in and gives it a drink." b5 "Nora comes home, and her fern is taller than the day she left."
```json
{"id":"ex","episode":"The Fern That Stayed Home","product":{"name":"Leafline","gloss":"waters the plants of people who travel"},
"set":"livingroom","mood":"mint","time":"10:00",
"cast":[{"id":"nora","kind":"woman","at":"fern","mood":"happy","look":{"top":"mustard","hair":"ginger"}},{"id":"helper","kind":"robot","at":"off"}],
"props":[{"id":"desk","kind":"desk","at":"f3"},{"id":"tab","kind":"tablet","at":"on:desk"},{"id":"fern","kind":"plant","at":"on:desk"},{"id":"bag","kind":"bag","at":"f1","state":{"n":3}},{"id":"days","kind":"calendar","at":"w1","state":{"day":2,"month":"JUN"}},{"id":"cup","kind":"mug","at":"hand:helper"}],
"beats":[
{"beat":"b1","do":[
 {"on":"loves","who":"nora","act":"tap","prop":"fern"},
 {"on":"today","who":"nora","act":"walk","to":"bag"},
 {"on":"train","who":"nora","act":"take","prop":"bag"}]},
{"beat":"b2","do":[
 {"t":0,"who":"nora","act":"exit","to":"left"},
 {"on":"water","who":"days","act":"flip","to":11,"until":"leaves"},
 {"on":"nine","act":"cam","to":["fern","days"]},
 {"on":"nine","who":"fern","act":"droop","until":"pot"}]},
{"beat":"b3","do":[
 {"on":"helper","who":"tab","act":"show","view":{"type":"loading"}},
 {"on":"dry","act":"cam","to":["fern","tab"]},
 {"on":"alarm","who":"tab","act":"show","view":{"type":"error"}},
 {"on":"alarm","who":"tab","act":"shake"},
 {"on":"comes","act":"cam","to":"wide"},
 {"t":0.86,"who":"helper","act":"enter","from":"right","to":"fern","pace":"fast"}]},
{"beat":"b4","do":[
 {"t":0,"act":"rewind"},
 {"t":0.24,"who":"nora","act":"walk","to":"bag","pace":"fast"},
 {"t":0.6,"who":"nora","act":"take","prop":"bag"},
 {"t":0.72,"who":"nora","act":"exit","to":"left"},
 {"on":"walks","who":"days","act":"flip","to":5,"until":"gives"},
 {"on":"walks","who":"fern","act":"droop","to":0.5,"until":"gives"},
 {"on":"helper","who":"helper","act":"enter","from":"right","to":"fern","pace":"fast"},
 {"on":"drink","who":"helper","act":"tap","prop":"fern"}]},
{"beat":"b5","do":[
 {"t":0.02,"who":"fern","act":"grow","to":1.4},
 {"t":0.05,"act":"cam","to":["helper","fern"]},
 {"on":"home","who":"days","act":"flip","to":11},
 {"on":"home","act":"cam","to":"wide"},
 {"on":"home","who":"nora","act":"enter","from":"left","to":"desk"},
 {"on":"day","who":"nora","act":"feel","mood":"surprised"}]}]}
```
