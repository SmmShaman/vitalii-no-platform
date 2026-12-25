---
name: feature-story
description: Write the scenario of one vitalii.no feature clip, story-<id>.json, before any narration or picture exists. Use when planning, writing or fixing the story of a feature clip.
---

# feature-story: first the scenario, then everything else

Every clip is one EPISODE of a long series about a father who builds small systems for his family and his
work. A stranger must follow the episode without knowing the product, and must remember it afterwards.
The feature text gives you FACTS. It is not your script: a retold feature text is a rejected scenario.

You write `vo-scripts/feature-vo/story-<id>.json`, then run until it prints nothing:
`node tools/check-story.cjs <id>` (exit 2 = the check itself broke, report it).

## The six questions. Answer them before you write a line

1. **Who** is in the scene, and what do they want RIGHT NOW? One person, one evening, one wish.
2. **What happens** that gets in the way?
3. **How did the old way fail?** Not "there was no limit": we watch it go wrong.
4. **What is the one change** we can SEE? One object does something it never did before.
5. **The same situation again.** Same place, same people, same wish. How does it end now?
6. **Which one picture** stays in the head, and has no other episode used it?

If the feature is invisible (a queue, a check, a cost), give the mechanism a body: the queue is a line of
people, the retry is somebody rattling a locked door. The body never hides the real thing: `b1` or `b2`
says in plain words what it stands for ("these are job applications, each waiting for a link"), and it keeps
a mark of the real thing on it. A tray of "slips" that nobody can name is a riddle, not a story. If it is about a screen, somebody uses that screen for
a reason. If it is about safety or health, stay calm and never show real readings. Nobody guesses, writes
down or decides a medical value: the wish is to look back, to sleep, to be ready for the doctor's questions.

## What the stage has

The film is acted by a drawn cast in ONE place that stays for the whole clip. Write `see` with these; a thing
that is not here cannot be filmed.

- **Places:** a living room with a kitchen corner (sink, dishes), a study, a street, a workshop. No second
  room, no doorway view, no crowd.
- **People:** man, woman, boy, girl, and a friendly robot as the helper or the program itself. They walk in and
  out, sit, stand, take, carry, put down, give, tap, work with both hands, dry hands, point, wave, shrug,
  read, sleep, change clothes; they look worried, puzzled, relieved, tired, surprised, sad, proud. They do not
  lean, creep, wipe or run.
- **Things:** TV, laptop, tablet, phone (video, loading, error, a short message, a list, a chart, a countdown
  ring, a red padlock); clock, calendar, ticket (stamped, counted down, burnt), door (opens, rattles, bolts),
  camera (asleep, awake, scans), big open logbook, box, jar, shelf, a queue of up to six letters on legs that
  moves up or gets stuck, gauge, lamp, bag, mailbox, short sign, server rack, small medical pump without a
  reading, plant, letter or envelope, key, parcel, mug, sofa, chair, desk, table.
- **Time:** the hours can fly by (clock, daylight, night), and the evening can be rewound and played again.

## The acts (each act = one beat of the clip, `b1`, `b2`…, 5 or 6 beats)

| role | beats | what the viewer sees |
|---|---|---|
| `want` | 1 | who, where, and the wish; one short sentence says what the product is |
| `old` | 1–2 | the wish fails the old way, step by step |
| `change` | 1 | the new object or rule appears and does its one thing |
| `again` | 1–2 | the SAME situation as in `want`/`old`, the change at work |
| `end` | 1 | how it ended for the person; the feature's number, if it has one |

**One case, one story.** A feature text often holds two or three fixes. Film the ONE that hurts a person most
and leave the others out; the page has the rest. Seven beats or two `change` beats mean you kept two.

**Then read it as a table**, `voice` on the left, `see` on the right. A viewer hears a line and looks: is it
happening right there? Any half of a sentence with nothing to look at goes out, or gets an act. Order counts:
what is said first is seen first. `end` is a person's sentence ("I just got the sofa to myself"), never one
about how the system is built ("two independent checks"). The name of the product is the given one: never
invent another.

Good episodes to read before you write: `story-b25.json`, `story-d20.json`, `story-j64.json`. Take the craft,
not the plots.

## The file

```json
{"id": "x00",
 "episode": "The Fern That Asked the Neighbour",
 "logline": "A family goes on holiday, and this time the plants survive.",
 "product": {"name": "Plantpal", "gloss": "tells you when your plants need water"},
 "who": "a mother with a suitcase", "want": "to leave for a week without killing her fern",
 "image": {"object": "fern", "what": "a fern that holds up a sign and gets water from next door"},
 "set": "a hallway with a window, a fern and a front door",
 "claims": [
  {"id": "c1", "say": "reminders went to one phone only", "quote": "the reminder was sent to the owner's phone only"},
  {"id": "c2", "say": "now a neighbour is asked", "quote": "falls back to a second contact after six hours"}],
 "staging": ["the mother, the suitcase and the talking sign are invented for the story"],
 "beats": [
  {"beat": "b1", "role": "want", "uses": [],
   "see": "Morning. The mother rolls a suitcase to the door, looks back at a green fern and waves.",
   "voice": "One week away. The fern stays home, and Plantpal, her plant reminder, stays on her phone."},
  {"beat": "b2", "role": "old", "uses": ["c1"],
   "see": "The phone buzzes on a beach towel, face down. At home the fern drops leaf after leaf.",
   "voice": "It did remind her. On a beach, an ocean away."},
  {"beat": "b3", "role": "change", "uses": ["c2"],
   "see": "The phone buzzes, waits, and a second phone lights up in the house next door.",
   "voice": "So now, if she can't answer, it asks somebody who can."},
  {"beat": "b4", "role": "again", "uses": ["c2"],
   "see": "Same hallway, same suitcase, she waves. The leaves begin to droop. The neighbour walks in with a can.",
   "voice": "Same holiday. Same thirsty fern. Different ending."},
  {"beat": "b5", "role": "end", "uses": [],
   "see": "She opens the door with her suitcase. The fern is bigger than before. She laughs.",
   "voice": "She came home to a taller plant, and one thank-you to buy."}]}
```

(An invented product: copy the shape, never the words, the plot or the sign.)

## Rules

1. **Facts only from the feature text.** Whatever says what the product does, did or achieved is a `claim`
   with a `quote` copied character by character from the text in your task. Numbers in `voice` or `see` that
   say something about the product must stand in a quote. Two triggers, two cases, two limits in the text stay
   two: never merge them into one, never rename them. If one case waits a day and the other is settled at
   once, show ONE of them all the way through `old`, `change` and `again`; the second gets a line or nothing. WHO does something is a fact too: if the
   text says a parent grants it, no child earns it.
2. **Staging is free, and declared.** People, the hour, the weather, metaphors: invent them and list them in
   `staging`. Never invent a result, a customer, a saving or a quarrel that "really happened". People have
   roles, not names ("the father", "his son"); no real names of children.
3. **`see` is something a camera can film.** A person or an object does a thing and something changes. Never
   "text appears", "a list shows", "an icon represents". No split screens of before and after.
4. **`voice` does not describe the picture and does not read the feature text.** It is a person telling a
   friend what happened: whole, natural sentences with somebody doing something, never clipped notes
   ("old pass, twelve hours, unstoppable"). Read it aloud once; whatever you would not say, rewrite. 65–85
   words for the whole clip, 20 at most in a beat. With the sound off the story must still work.
   `b1` names the product together with what it is: "Plantpal, her plant reminder".
5. **`again` really is the same situation**: same place, same person, same wish as in `want`.
6. **One tech word at most**, and only with a plain gloss. No file names, function names, model versions.
7. **One picture per episode.** Your task lists the images earlier episodes used. Take another object and
   another plot. Two episodes of one product share the home and the people, never the story.
8. The `end` beat is about the person, and holds the number only if the text has one.
9. English, warm, a little dry humour. Nobody is stupid, nobody is punished.
