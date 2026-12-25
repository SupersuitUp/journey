# Changelog

Version convention: below 1.0, an addition is a patch and a breaking change is a minor (npm reads `^0.1.2` as 0.1.x only, so an app takes a patch on its own and holds a minor for a person).

## 0.3.0 (2026-12-24)

The screens are drawn with the component library's parts (`@supersuit/components` 0.9.0, a new peer), so they look like the
rest of their app and change between day and night with it. What they do, and every address they call, is unchanged.

- **The list of days** is raised cards: the date, the day's first line, its pictures, how many items. `openDay` marks the
  day that is open beside the list.
- **One day** reads as a page: the account in reading type, then each group under its name with how many it holds, beside
  the account where there is room. Photos and videos stand apart at their own shapes. Remove is a small cross in place of
  a word on every row, and asks what it asked before. `heading={false}` leaves the date to the app's header.
- **What was removed** opens in the library's sheet.
- **Colours.** With no theme the screens take the library's roles. `<JourneyProvider theme>` lays an app's own over them.
- **An app must** install `@supersuit/components` ^0.9.0. The Tailwind `@source` line over this package can go: the screens
  bring their own stylesheet. They no longer add side margins of their own; the screen around them gives them.
- **A test must know:** a group's heading also says its count ("Calls 2"), and Remove has no words, only its name.

## 0.2.0

- **A photo or video carries a scene, a video a transcript.** A contributed photo or video may carry `scene` (what a model on the contributor's own machine saw, up to 600 characters, `SCENE_MAX`), and a video may also carry `transcript` (what was said, up to 20,000 characters, `TRANSCRIPT_MAX`). A transcript on anything but a video, a scene on anything but a photo or video, and either over its length are answered `invalid`. The day page shows the scene under the picture and the transcript collapsed under the video; the agent day and `searchDay` carry both. Neither is ever trimmed: an item that would take the day past 900,000 bytes is answered `invalid`, as before. Older clients ignore both fields. Minor rather than patch because it adds two names to the root entry.

## 0.1.1

- **A text says who wrote it.** A contributed text may carry `from: "me"` or `from: "other"`. The item stores the member's key as `from`, the day page shows it as the text's author, and the agent day and `searchDay` carry it. Before this a text was shown as from whose machine sent it, so one machine sending both halves of a shared thread filed the other person's messages as its own. `"other"` resolves through the host's new optional `members`; without them it answers `invalid`, and the rest of the call still lands.

## 0.1.0

First release.

- **Days.** One record per calendar date in the zone the app names. Each person's machine contributes calls, photos, video, texts and shipped work; the same key again changes nothing; the same call from two machines becomes one item with both contributors and both summaries. If either machine says other people were present, the call is narrowed to a title and one line, and search forgets the item and the day's account.
- **Keys.** 1 to 300 characters, spaces and any script allowed, with no control character, no whitespace at either end and never the form `__name__`.
- **Contributing.** One row comes back for every item sent, in order, carrying its `index`, its `key` and one of six statuses: `added`, `merged`, `present`, `refused`, `invalid`, `failed`. One item that cannot be kept never refuses the rest of the call.
- **Caps.** 60 items in a call, 300 on a day, 900,000 bytes for a day's record, 8 other keys for one call.
- **Removal hides, it never deletes.** Either person can remove any item. It leaves every read and the day's hash, its key is refused from then on, and it can be seen and restored from the day page. The second recording of a removed call is refused too, and still narrows it when it says others were present.
- **A forget that fails stays owed.** The write that hides or narrows an item records what search owes. Search is asked before the request answers, and again by every later write to that day until it confirms. A removal that search could not follow answers 409 with `removed: true`, with the item hidden all the same. Nothing that owes a forget is indexed.
- **`searchDay(day)`.** The one read a search indexer should use: visible items and the account, with nothing removed, withheld or still owing a forget.
- **The account.** Written by an agent route against the hash of the day it was read from; refused with a 409 and the current hash when the day has moved. The first time a day is written up is the one moment anyone is told, and that announcement is waited for before the write answers. The agent day read carries the host's time zone.
- **Media through the app's own upload pipeline**, by the app's own tickets. An upload the pipeline refuses or cannot read fails its own item.
- **Route handlers** for members and for each member's agent key, which never open for each other's credential.
- **Screens:** `JourneyProvider`, `JourneyHome`, `JourneyDay`. The look and the addresses reach the screens through the provider alone. Remove asks one confirmation, and the page says what happened on the row it happened to.
- **Three entry points**, each a fixed list of names: the root (types, validators, formatters, statuses, caps), `/server`, and `/client` (components and types only).
