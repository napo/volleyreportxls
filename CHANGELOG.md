<!--
SPDX-FileCopyrightText: 2026 Maurizio Napolitano <maurizio.napolitano@gmail.com>
SPDX-License-Identifier: CC-BY-4.0
-->

# Changelog

What changed in each version of VolleyReport, newest first, in plain words.

VolleyReport turns a volleyball match scouted on paper, on a tablet or on a phone into a DataVolley-style scoresheet and charts for your own team. Everything is processed on your device. Try it at https://report.volleyserve.it or download the apps from the [releases](https://github.com/napo/volleyreportxls/releases).

Version numbers: the middle number changes when something new arrives, the last one for fixes and small improvements. The installed apps tell you when a new version is out.

Detailed notes in Italian and English for each version are in [docs/releases](docs/releases).

## 0.31.0 — 2026-12-24

#### Pausing and resuming a match

- In the list, a match scouted on the screen and not finished is marked "not over" and has a "Resume" button: it opens the scouting again where you left it.
- A new match enters the list only when you tap "Start scouting": if you open it by mistake and go back, nothing is left behind.
- From the second match on, the sheet (columns, order, rows) starts as last time. "Change the sheet" lets you edit it.
- The "Scout on a tablet" button is now called "Scout on the screen", because it also works on computers and phones.

#### Photos of the sheets

- If you leave the page with sheets loaded, the app asks first: before, the work was lost.
- Before the match is created, a warning points out a score typed for one team only and the same shirt number on more than one row. Files that are not images are named.
- The match page opens on the first set with data, and missing shirt numbers are in a single warning for each set.

#### Easier to read

- Dark theme: the grid, the keypad and the table row under the pointer are clearly readable.
- Tables wider than the screen: a line and a shadow say that there are more columns. In the scoresheet the name stays in view while you scroll.
- Keypad on a laptop: the rows of the grid below stay readable and the grid scrolls.
- Analysis PDF: the name, table and first charts of each athlete are on the same page. If the charts go on to the next page, the name is repeated.

#### Also

- "Match details" on the match page has the format choice, best of 5 or best of 3 sets, also for matches from photos or entered by hand.
- The guide has a single "do not show again" box. The FAQ are up to date on offline use and languages.

## 0.30.0 — 2026-12-14

#### Best-of-three matches

- "Match details" (tap the match title) has a new "Match format" choice: best of 5 sets, as before, or best of 3 sets, handy for tournaments.
- In a best of three the match ends when a team wins 2 sets, and the third set is played to 15 points. The sheet shows only the sets that are possible.
- The choice is kept in the match files and backups. Share links carry the set results, but not the format.

#### Reception "/" is no longer a point for the opponent

- A reception "/" (the ball goes straight over, or forces a free ball) stays a negative touch, but it no longer counts among the point errors: only a reception "=" does.
- This applies to all figures: scoresheet, won-lost, points lost by skill, set points and errors. Matches already saved are recalculated on their own.

## 0.29.0 — 2026-12-14

#### The scoresheet at the end of each set (digital sheet)

- When you close a set on the digital sheet, the scoresheet of that set appears right away: result, players with their skills, set statistics and phases of play.
- From there you can download the set's PDF, then tap "Go to set" to carry on with the next one. At the end of the match you get "End of match" and a link to the full scoresheet.

## 0.28.0 — 2026-12-10

#### Light or dark theme

- "Accessibility" has a new "Theme" choice: System, Light or Dark. By default the app follows the device theme; the choice stays on that device.
- The dark theme covers the main screens. Charts stay on a light ground, and PDFs and exported images stay light, so the colours keep their meaning.
- Text on filled buttons is always clearly readable, also with high contrast and colours for colour blindness.

#### Offline use (web version)

- After the first visit the web version also opens without a connection.
- When a new version is out, a notice appears: "Update now" reloads the page, "Later" closes it. Saved data stays on the device. The installed apps do not change: they have their own updater.

#### Under the hood

- An automatic check verifies that the licences of the libraries in use are compatible with the project licence (AGPL-3.0 or later).

## 0.27.1 — 2026-12-08

#### Match list

- **Selection**: every match has a checkbox, and "Select all" picks the ones you see (also with a filter on). With one or more matches selected, "Export selected" and "Delete selected" appear: the export creates a single .vrp file with all the chosen matches, and deleting asks for one confirmation.
- **"Export" on each row**: a single button; when tapped, ".vrp" and ".dvw" appear to choose the format.

#### Guide and FAQ

- The guide explains, for paper and for digital, that the opponent’s points and errors can be recorded too: the "Opponent" strip on the form and the "Record the opponent’s points and errors" option in "Sheet".
- The FAQ and documentation about DVW remind that the file exists to synchronise the actions with the video in OpenVolleyScout (scout.volleyserve.it). Texts in Italian, English and German.

## 0.27.0 — 2026-12-08

#### Opponent points and errors

You can now also record the opponent’s points and errors; it is always optional.

- **On paper**: in the form download dialog you can add an "Opponents" strip with two rows, # (opponent point) and = (opponent error). It starts at 15 slots and goes up to 25. The strip sits on the right, next to the liberos, and the legend reminds you that a rally ends with one closing evaluation (= or #), never with an error on each side.
- **From photos**: the app reads the strip and compares it with the final score. If they do not match it proposes the score difference by default and asks, with a button, whether to take the value read.
- **On the keypad and the grid**: in "Sheet" turn on "Record the opponent’s points and errors". An "Opponent" key appears, as tall as the two rows of numbers: tap it, then choose # (point) or = (error). The key shows how many you have recorded and the score at the top becomes "Set 1 · 12–9". "Undo" takes the last one back.
- **A warning, not a ban**: if you tap "Opponent" right after a rally that has already ended (a reception error of ours, for example) the app reminds you that you are entering a new action and asks whether to go on.
- **At "Close set"** the score is filled in from the counts. If you write a different score, what you write is used and the opponent counts of that set are dropped.
- **In the scoresheet** the opponent’s points are always worked out as a difference from the score, and if you recorded points and errors the app checks that they match.
- **In the sharing link** the opponent’s points and errors of every set travel too.

#### German language

The app is now also available in German, with the printable form, the FAQ and the guide. You choose it from the language menu; at first start the app uses the device language if it is Italian or German, English otherwise. The pictures of the guide are redone in the three languages.

#### Accessibility

- New "Typeface for dyslexia" (OpenDyslexic) in the Accessibility menu, for the app’s texts.
- The printable form follows the accessibility choices: with the colours for colour blindness it uses blue and orange instead of green and red (and the legend says so), with the highly legible or the dyslexia typeface it uses Atkinson Hyperlegible, as narrow as the previous typeface, so the texts stay in their cells. Text sizes stay those of the form.

#### Data for the video (DVW)

- The DVW file also contains the opponent’s points and errors recorded with the keypad, placed in their rallies. The app warns that, if they were not collected carefully, the score in the file can contain errors.
- The box invites you to use OpenVolleyScout (scout.volleyserve.it) to match the data with the video.
- The match list has ".vrp" (native format) and ".dvw" (for DataVolley) buttons; DVW appears only for matches scouted with the keypad or the grid. In the scoresheet a button takes you to the DVW box.

#### Other

- Downloading the form with the opponent strip now really gives the form with the strip (before it could download the standard file).

## 0.26.0 — 2026-12-01

#### Set up the sheet when scouting starts

When you start a match on the tablet or with the keypad, right after the match details you choose what the sheet looks like: "!" and "/" columns, the order of the skills and the rows, from 6 to 13. It starts from your last choices; "Keep as it is" skips the step. During the match the same choices are under the "Sheet" button, which replaces "Columns". Removing rows only deletes empty ones. The number of rows is shared with the printable form.

#### New descriptions for serve / and reception /

Serve /: "straight back", the ball comes back into our court before the opponent can play more than one touch. Reception /: "unplayable", a reception sent straight into the opponent's court. On the printed form the labels become "Straight back" and "Unplayable"; the guide and the sample forms are updated.

#### Update notices easier to close

New-version notices have a × in the top right corner, easy to tap on a phone too.

## 0.25.0 — 2026-11-21

#### Live stats renewed

The "Live stats" panel of the keypad shows the serve, reception and attack evaluations of the set and of the match, the points and errors of the set by skill, and the performance of each shirt number (points, errors and difference). On a phone held sideways, when there is room, the statistics sit in a column next to the keys.

#### Guide and FAQ on the DVW file

The start guide has a new page, "Video analysis: download the data in DVW", explaining how to take the match into OpenVolleyScout to link the video. In About, the keypad steps describe zones and rotation, live stats, confirming who sets and the DVW file; the FAQ has the entry "What is Download data in DVW and when does it appear?".

#### Fixes

Fixed an internal problem between the keypad and the lineup window that could lose its state.

## 0.24.0 — 2026-11-15

#### Download data in DVW

Touches entered on screen, with the keypad or grid, retain their order and time. Download the match as a DataVolley file (.dvw) from the scoresheet: import the file into OpenVolleyScout to process it and link a video. The file contains your team; the score is rebuilt from the touch sequence, and differences from the written score are reported for each set. Touches from paper sheets have no sequence and are not exported.

The app suggests the setter: confirm or change the suggestion when closing a set or before downloading. Your choice is saved in the match.

#### Choose the number of rows

The printable form and on-screen grid can have 6 to 13 player rows, plus two libero rows. Photo reading recognises customised forms.

#### Fixes

Rally reconstruction recognises a substitute serving in the previous server’s place, without adding nonexistent points. Decreasing a count in the editor removes the latest matching touches from the exported sequence; manual increases stay in the counts and are reported as touches without a sequence.

## 0.23.0 — 2026-11-11

#### Side-out and break point on the scoresheet

For matches scouted with the keypad, the scoresheet and the PDF have a new section, as on the DataVolley scoresheet: attack on positive (#, +) and negative (!, -) reception, counter-attack, side-out points (rallies won receiving) and break points (rallies won serving), opponent errors included. The keypad follows the order of the touches in a rally: enter them in the order they happen. Paper sheets and touches made on the grid stay in the counts, but not in this section.

#### Whoever serves is always chosen

Tapping "Serve" you find whoever is due to serve already chosen, even when the keys do not rotate: after a reception or a missed serve of ours it is the next in the rotation; after an ace it is the same server. The option "Rotate when the serve changes" only decides whether the keys move.

#### Lineup window

The lineup window fits the screen on every device; the explanation of "Rotate when the serve changes" appears when you tap the "i" button.

## 0.22.0 — 2026-11-11

#### Keypad: court zones and rotation

The six keys of the numbers on court are laid out as the zones: 4 3 2 at the net, 5 6 1 behind, with the liberos on the right; the lineup is written zone by zone. In "Lineup" you can turn on "Rotate when the serve changes" (off at first): after a reception, at the next serve the keys rotate by one place and whoever serves is already chosen. If another number serves, tap it: it goes to zone 1 and the others rotate. "Undo" takes the rotation back too.

#### Number and skill in the order you prefer

On the keypad you can tap the number first and then the skill, or the other way round, for example "Reception" and then who receives; the evaluation stays last. The row still missing has an orange border.

#### Installing from Chrome

The web version can now be installed from Chrome ("Install app" or "Add to home screen") as a real app, with its own name and icons. If you had already created the icon from Chrome and it would not open, remove it, update Chrome and install it again.

## 0.21.0 — 2026-11-10

#### Live stats on the keypad

The "Live stats" button shows, without leaving the keypad, how serve, reception and attack are going in the set and in the match: percentage and balls played, with green, orange or red bars depending on the situation (blue, sky blue and orange with the colour-blind colours). Below, short facts about the set by shirt number, with the name when there is one: for example "Maria (#4) missed 3 serves" or "#15 conceded 3 aces".

#### Order of the skills on the printable form too

When you download the form you can choose the order of serve, block, attack and reception; set faults stay last on the right. The QR code remembers the order, so the photo is read by itself. If the QR cannot be read, the app asks in what order the skills are on the sheet and reads the photo again.

#### Two-step choices and a guide without scrolling

Choosing the columns, when downloading the form and while scouting, now takes two steps (columns, then order) that fit even a smartphone screen. The pages of the start guide no longer scroll on any screen: the text keeps its full size and the picture adapts. New FAQ on how the keypad works and on the order of the skills.

## 0.20.0 — 2026-11-09

#### Choose the order of the skills

In the "Columns" dialog of live scouting you can choose the order of serve, block, attack and reception, from left to right, on the grid and on the keypad. Set faults stay last on the right. The choice is kept on the device; the printable form does not change.

#### Legend on the keypad

When a skill is tapped, the keypad shows what each evaluation means, in the same colours as the buttons: on the right on wide screens, below the buttons when there is enough height, also on smartphones held upright.

## 0.19.2 — 2026-11-06

#### Scouting on smartphones and tablets without scrolling

Keypad and grid each occupy a full screen without scrolling. Use “Grid” and “Keypad” to switch views. In landscape, the eight keypad numbers fit on one row; the grid adapts to the available space. Italian and English instructions have been updated.

Fixed two substitution inconsistencies: undoing a substitution or editing the lineup clears the keypad selection, and manually typed numbers follow the same restrictions as the suggested options.

## 0.19.1 — 2026-11-06

#### Scouting on a tablet without scrolling

The live scouting grid fits the available screen space on tablets, including portrait orientation, without scrolling. Rows resize to keep the whole set visible.

## 0.19.0 — 2026-11-04

#### A simpler form to print

Tapping "Download the form to print (PDF)" you choose the columns to print. At first they are all selected and give the standard form as always. Removing the "!" and "/" evaluations that are not recorded, skill by skill, the app makes a form on the spot where the other columns get wider and the bubbles become ovals, easier to fill in.

- Buttons select or clear every column, or those of one skill.
- The QR code of the sheet remembers the columns removed: when the sheet is photographed the app reads it by itself and the match knows those data were not collected.
- Beside the QR a notice says "Do not write on the QR code". If the QR cannot be read, the app recognises the form from its grid; in the only case where two forms share the same grid (just one of the two block columns is missing) it asks which column is missing.
- Forms already printed are read as before.

#### Guide and documentation

- The start-up guide has a page on the simpler form and one on the keypad for smartphones; the tablet picture is updated.
- About covers the simpler form and has a "Scouting with the keypad" section; the FAQ has a new "Tablet and smartphone" group.

#### Fixes

- Choice windows sit above the site header and scroll when taller than the screen.
- In the live sheet the top bar wraps instead of covering the match title.

## 0.18.0 — 2026-11-04

#### Scout with the keypad, from a smartphone too

The live sheet gets a keypad: tap the number, then the skill, then the evaluation, and the mark goes by itself into the right cell of the sheet, which scrolls to show it. It is made for smartphones, where the grid does not fit the screen; on a tablet one tap switches between grid and keypad, and the device remembers the choice.

- Eight keys: the six on court and the two liberos. For a libero only reception and set light up.
- Evaluations follow the order and colours of the sheet’s columns, without those hidden with “Columns”.
- The last touch appears at the bottom, with “Undo”.
- At the start of a set the lineup is chosen, proposed from the previous set; numbers and liberos go on the rows of the sheet too. A name can be written under each number, and it appears small on the key.

#### Substitutions

The “Substitution” button puts on the left whoever leaves (the number tapped on the keypad) and on the right whoever comes in, with the up and down arrows or by typing a new number with its name.

- Whoever came in with a substitution can leave only for the one they replaced to come back: the app already proposes that pair and allows nothing else.
- After the return the pair is closed for the set; every set starts afresh.
- Numbers that already took part in a substitution are grey; “Undo” also takes back the last substitution.
- There is no limit on the number of substitutions: the rules differ from one competition to another.

## 0.17.0 — 2026-11-04

#### Live sheet: choose the columns to record

When scouting on a tablet or a computer, the new “Columns” button removes from the sheet the “!” and “/” evaluations that are not recorded, skill by skill. The “#”, “+”, “-” and “=” columns always stay. With fewer columns the cells are larger and taps go astray less often.

- The choice holds for every set and can be changed at any time, even once the match has started.
- A new match on the device starts with the last choice made.
- Hiding a column does not delete the touches already counted: they stay in the counts.
- The match remembers which columns were not recorded, also in .vrp files, in synchronisation and in shared links.

## 0.16.2 — 2026-11-04

#### No more doubled matches after synchronisation

A match saved again on two devices without any change was taken for a change made on both, and synchronisation kept two copies of it. Now two equal versions stay one, and the copies already made this way go away by themselves at the first synchronisation, on every device. Matches whose data really differ stay doubled, so that one can choose which to keep.

## 0.16.1 — 2026-11-04

#### Safer data

- A correction made in the match page is saved even when another page is opened right after.
- With synchronisation on, the match open in its page or in the live sheet is updated with the changes coming from the other devices, instead of overwriting them.
- When two devices save at the same moment, neither loses its changes, even if the clocks of the devices do not match.
- With the app open in several browser tabs, every tab shows the updated data.

#### Synchronisation

- “Cancel” stops at once a sign-in to Google Drive, Dropbox or OneDrive left halfway; before, the card stayed blocked for up to five minutes.
- If the file cannot be deleted from the service while disconnecting, synchronisation stays on and the app says so.

#### Security

- The web version accepts scripts and connections only from the site and from the services that can be connected.
- .vrp files and shared links too large to be real are refused.

## 0.16.0 — 2026-11-04

#### Trend by set

The trend has five lines, in the order of the rally: serve positivity, reception positivity and efficiency, attack positivity and efficiency. Solid line for positivity, dashed for efficiency; the same in the history, match by match, and in the PDF.

#### Libero reception performance

Under the comparison of points won and lost, a chart for who only receives: a bar as long as the receptions, split by evaluation (# perfect, = aces conceded), with positivity and efficiency at its end. Also in the PDF.

#### Charts page

The team charts are already open. At the top there are always competition, date and score with the set scores, such as 3-0 (25-16, 25-18, 25-22).

#### Shared links

New links start with report.volleyserve.it/r/ and on WhatsApp and the like show a preview made for shared reports. Links already sent still open.

## 0.15.0 — 2026-11-03

#### Serve and reception efficiency

Next to positivity there are now the serve efficiency (aces minus errors, over the total) and the reception efficiency (perfect minus errors, over the total), as DataVolley calculates them: for the team, in the table by athlete, in the cards, in the trends and in the PDF.

#### The libero and who only receives

Who neither serves, attacks nor blocks cannot score: they no longer have won minus lost and are left out of the comparison of points won and lost. Their card shows receptions, aces conceded, reception positivity and efficiency.

#### Fixes

On phones the History and Charts pages no longer scroll sideways as a whole: only the table scrolls, with the names always in view. Team indicators based on very few touches say so. Frequently asked questions updated, including one on accessibility.

## 0.14.0 — 2026-11-03

#### Accessibility

A new button next to the language opens the accessibility options: colours for colour blindness (blue and orange instead of green and red, in the PDFs too), larger text, high contrast, less motion, the highly legible Atkinson Hyperlegible Next typeface, chart data always as tables and explanations always in view. The choices stay on the device. For everyone, a triangle next to the colours tells whether a value is above or below the team.

#### Match charts like the history

The Charts page opens on the team, the direction of the last set and a table by athlete coloured against the team; a click on a name opens the card. The PDF and the link of a match start with the same summary. The “Create PDF” button lets you choose the blocks of the document.

#### Other

The privacy policy explains what shared reports contain; the guide covers sharing and PDFs.

## 0.13.3 — 2026-11-03

#### Shorter share links

Shared reports travel in a more compact format: the link of a match is about a third of its former length, the one of the history down to a quarter. Whoever receives it sees the same figures, and links created with earlier versions still open.

## 0.13.2 — 2026-11-02

#### Clearer team and athlete analysis

The history view now includes a team summary, a table for comparing athlete statistics, and individual cards with dedicated charts. The charts also show indicator trends and comparisons with the team. The report PDF export has been updated as well.

## 0.13.1 — 2026-11-02

Clearer sharing, including WhatsApp, with a guided copy of the link.

## 0.13.0 — 2026-11-02

Team history, athlete profiles, sharing, and a PDF where you choose which blocks to include.

## 0.12.2 — 2026-11-02

Fixed: syncing no longer duplicates matches.

## 0.12.1 — 2026-11-02

Language menu with flags (IT / EN).

## 0.12.0 — 2026-11-02

The match list can be filtered and sorted.

## 0.11.1 — 2026-11-01

#### Fewer unnecessary copies when synchronising

When another device changed the file on the service during an upload, or the upload failed, the next synchronisation could create unnecessary copies of matches. A change only received from the service is no longer mistaken for a change made on the device, and a real conflict produces a single copy. Changes not uploaded yet stay safe. Copies already created stay in the archive and can be deleted by hand.

## 0.11.0 — 2026-10-31

Sync with Dropbox and OneDrive as well as Google Drive.

## 0.10.3 — 2026-10-31

Google Drive sync works in the Android app too.

## 0.10.2 — 2026-10-31

#### FAQ in its own menu item

Frequently asked questions now have their own menu item, “FAQ”, next to About, and are divided by topic. There are new answers on correcting data, the history and joining matches, charts, the meaning of ratings and how the rating is calculated. On phones all the menu items stay visible.

#### The rating changes when there are ! ratings

DataVolley gives the ! rating no weight, so it counts 0. In VolleyReport’s rating it now has a weight that fits the scale of the skill: 5.5 in serve and 5 in attack; in reception it stays 0, which already fits. The rating can therefore differ from DataVolley’s, and it also changes in matches already saved, where it is calculated again. The counts do not change.

## 0.10.1 — 2026-10-30

#### Google Drive connection open to everyone

Google Drive sync now uses the final Google project: any Google account can connect from the website and from the apps for Windows, macOS and Linux. If you connected Drive with the previous version, you need to connect it again: the app creates a new file from the data on the device, while the old file stays in your Drive. The data on the device does not change.

#### Frequently asked questions

The About page has a new “Frequently asked questions” section: costs, where data goes, how to share it, where to download the app, forms already printed, security warnings, languages and requests. The Privacy section now states that data leaves the device only by your choice, when you export a file or connect your Drive.

A `CONTRIBUTING.md` guide on GitHub explains how to contribute a new language. The contact email address is shown only on request.

## 0.10.0 — 2026-10-29

#### Google Drive synchronisation

On the Matches page, the “Sync with Google Drive” box connects your own Google Drive. Before connecting, the app explains what happens and asks for confirmation; until you choose it, the app does not contact Google.

Once connected, the archive (matches, rosters, athletes and joined teams) is copied to the “VolleyReport.vrp” file in the “VolleyReport” folder of your Drive. The file is visible and can be downloaded and imported by hand. The app sees only the files it creates, not the rest of your Drive, and data go straight from the device to your Drive, with no server of the project in between.

With the same account connected on several devices, the data stay aligned: at start, a few seconds after every change, when you return to the app and every few minutes. Deletions reach the other devices too. If the same match is changed on two devices, the app keeps both versions. “Disconnect” keeps all the data on the device and, if requested, moves the file to the Drive bin.

Available in the web version and in the apps for Windows, macOS and Linux. On the web, Google access lasts one hour: when it expires, tap “Sync now”. Android and iOS will follow in a later version.

The privacy policy is at https://report.volleyserve.it/privacy.html and is linked in the footer.

## 0.9.1 — 2026-10-29

#### Teams and names on the tablet sheet

The scouting sheet for tablets and computers now also takes the two teams, the competition and the date. A new match opens “Match details” at once; they can be changed later by tapping the title at the top.

The first column becomes “No. and name”, as on the paper form: the name goes next to the shirt number. The name belongs to the number for the whole match, so when a set is closed the next one starts with the same numbers and names, libero included. For a team already scouted in the same competition, typing a number suggests the name used last time; a name already written in the match is not replaced. Names are the same as on the match page, including the link to the athlete.

The tutorial image and the instructions on the About page have been updated in Italian and English.

## 0.9.0 — 2026-10-29

#### Form v8: skills in rally order

The new v8 form lists the skills from left to right in rally order: serve, block, attack, reception, with setting faults still in the last column. Within each skill, ratings run from the most to the least favourable: serve # / + ! - =, the other skills # + ! - / =. The number of bubbles per rating is unchanged.

Headers use the chart colours, from green to red, lightened so that they remain readable in black and white. Rows alternate between white and light grey to make each row easier to follow across the sheet. The separators between skills are now light grey: the dark lines of earlier forms could be read as pen marks. The second libero block sits under the players’ reception and setting faults.

Previously printed sheets (v3–v7) are still read with the rules of their version. When the QR code cannot be read, the app also recognises the form version on filled-in sheets and tells v7 and v8 apart by the grey rows.

#### Tablet, charts and scoresheet match the form

The tablet sheet, the counts editor and the code legend follow the form order, with coloured headers and alternating rows. Charts list the skills in the same order, ratings run from the most to the least favourable, and each segment shows its symbol; the legend shows the colour scale.

The scoresheet “Set” column now lists only the sets played: a three-set match no longer shows sets four and five. The scoresheet keeps the DataVolley skill order.

When checking photos, the touch count next to each shirt number is no longer cut off. The tutorial, instructions and example images have been updated in Italian and English.

## 0.8.3 — 2026-10-23

The match roster menu now suggests only athletes already linked to the same team and competition. Suggestions update when these fields change, while existing selections remain visible. Names can still be entered manually.

After photo upload, the shirt-number warning now explains that handwritten numbers must be entered into the screen fields using the photo crops. The warning also respects corrected touch counts: removing a false touch clears the corresponding missing-number warning.

## 0.8.2 — 2026-10-23

Photo recognition now excludes continuous vertical separators near cell edges from both pen-stroke counting and bubble reading. In photos of slightly curved sheets, dark lines could extend into narrow columns and produce false touches, including in empty rows.

Regression tests cover displaced separators, pen marks next to lines and vertically aligned filled bubbles. Previously printed forms remain compatible and do not need reprinting. This fix concerns touch counts; detection of handwritten numbers and scores is unchanged.

## 0.8.1 — 2026-10-18

The coloured PDF headers now have visible vertical separators between every rating, including columns with the same colour. Lines are drawn over the backgrounds and remain distinguishable in black and white.

The Italian and English forms, filled-in example and tutorial images have been updated. The v7 form geometry and bubble counting remain unchanged; previously printed sheets remain compatible.

## 0.8.0 — 2026-10-18

The new v7 form places a short description below each rating symbol. Soft header colours depend on the skill: green for favourable outcomes, yellow for intermediate ones and pink for unfavourable ones. Symbols and descriptions also work in black and white.

Every bubble counts as one touch, including the last. When a cell is full, continue on another sheet with the same set, “Extra sheet” and shirt number: the app adds the counts. Previously printed forms remain supported under their original reading rules.

Selecting an archived athlete now fills in their name in the roster. Previously linked shirt numbers suggest the name for later matches of the same team and competition. Manually entered names are preserved.

The tutorial, instructions and example images have been updated in both languages.

## 0.7.1 — 2026-10-13

Form v6: empty bubbles, without numbers inside.

## 0.7.0 — 2026-10-10

Form v6: bigger bubbles and room for the name. A filled-in sample sheet and an updated introduction guide. Photos taken in portrait are read the right way round.

## 0.6.0 — 2026-10-09

Form v5: a single sheet for every set (mark the set at the top). The quick guide no longer opens at start unless you turn it on.

## 0.5.1 — 2026-10-08

Android and iOS apps with the logo as icon.

## 0.5.0 — 2026-10-08

Scouting on a tablet: the form on the screen as a sheet of counters, tap a cell to add one. Layout adapted to smartphones.

## 0.4.1 — 2026-10-08

New pictures in the guide; "Against" shown next to the score.

## 0.4.0 — 2026-10-08

History by team: names from the same club are merged, athletes with the same name are told apart.

## 0.3.0 — 2026-10-08

Several sheets of the same set are added up. History for each athlete across matches. Gender-neutral texts.

## 0.2.3 — 2026-10-07

On phones the form is downloaded as a plain file, without a save dialog that could leave it empty.

## 0.2.2 — 2026-10-07

Clearer descriptions of the serve and reception ratings, in Italian and English.

## 0.2.1 — 2026-10-07

On smartphones, a link to open the PDF when the download does not start by itself.

## 0.2.0 — 2026-10-07

A five-step guide opens when the app starts (you can turn it off), with pictures in English when the app is in English. The form to download is easier to find on the home page. Links shared on social media show a preview.

## 0.1.0 — 2026-10-06

First release. Scout the match with pen on a printable A4 form, photograph it, and get the scoresheet and statistics, all processed on your device. Available as a web app and as apps for Windows, macOS, Linux, Android and iPhone/iPad (unsigned).
