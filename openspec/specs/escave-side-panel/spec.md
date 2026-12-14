# escave-side-panel Specification

## Purpose

Defines the side panel that the mobile UI shows beside the 800x600 2D screen: when it shows, where it stands, and what it shows on the Escave advisor screen, the Escave shop screen and the story screen of a new game.

## Requirements

### Requirement: The side panel shows when the window has room beside the 2D screen
The system SHALL show the side panel on the Escave advisor screen, the Escave shop screen and the story screen of a new game when the mobile UI is active, the panels setting is on, and the free width beside the drawn 2D screen is at least half of the window height. In every other case the system SHALL keep the 2D screen at the window center and show the on-screen buttons that these screens have without the panel.

#### Scenario: Wide window
- **WHEN** the window is 1600x720, the 2D screen is drawn 960x720, and the user enters an Escave
- **THEN** the side panel shows and is 640 pixels wide

#### Scenario: Narrow window
- **WHEN** the window is 1280x720, the 2D screen is drawn 960x720, and the user enters an Escave
- **THEN** no side panel shows, the 2D screen is at the window center, and the on-screen buttons of the Escave show

#### Scenario: Panels turned off
- **WHEN** the panels setting is off and the window is 1600x720
- **THEN** no side panel shows on the advisor screen, the shop screen and the story screen, and the 2D screen is at the window center

#### Scenario: Panels turned on again
- **WHEN** the user turns the panels setting on and opens the advisor screen in a 1600x720 window
- **THEN** the side panel shows without a restart of the app

### Requirement: The side panel touches the drawn 2D screen
While the side panel shows, the system SHALL move the 2D screen to the window edge that the side setting selects (the left edge by default) and SHALL give the panel all the width that the drawn 2D screen leaves free, so that the panel edge is the edge of the drawn 2D screen, with no gap and no overlap, at every window size and after every resize. When the panel leaves the screen, the system SHALL move the 2D screen back to the window center.

#### Scenario: Side left
- **WHEN** the side setting is left and the side panel shows in a 1600x720 window
- **THEN** the 2D screen covers the window from x 0 to x 960 and the panel covers it from x 960 to x 1600

#### Scenario: Side right
- **WHEN** the side setting is right and the side panel shows in a 1600x720 window
- **THEN** the panel covers the window from x 0 to x 640 and the 2D screen covers it from x 640 to x 1600

#### Scenario: Resize in the game
- **WHEN** the window is resized to 2000x1043 in the game and the engine draws the 2D screen 1250 pixels wide
- **THEN** the panel is 750 pixels wide and starts at the edge of the drawn 2D screen

#### Scenario: Leaving the screen
- **WHEN** the user drives out of the Escave onto the road
- **THEN** the panel is gone and the engine draws at the window center

### Requirement: The panel text scales with the panel width
The text size of the side panel SHALL be the panel width divided by 13.85, and at most one twelfth of the window height. The buttons of the panel SHALL be at least 44 pixels in size.

#### Scenario: Panel of 640 pixels
- **WHEN** the panel is 640 pixels wide in a window 720 pixels high
- **THEN** the text size is 46 pixels

#### Scenario: Very wide window
- **WHEN** the panel is 1800 pixels wide in a window 720 pixels high
- **THEN** the text size is 60 pixels

### Requirement: Long panel content scrolls like a browser page
The system SHALL scroll panel content that is longer than its area by a touch swipe with the native scroll of the browser, and by a drag with the left mouse button. The panel text SHALL NOT be selectable, and the content SHALL NOT go under a button of the panel. A drag SHALL NOT activate the item under the pointer.

#### Scenario: Swipe over a long text
- **WHEN** the user swipes up over a text that is longer than the panel
- **THEN** the text scrolls, and no text is selected

#### Scenario: Drag over the list of subjects
- **WHEN** the user drags the list of question subjects with the mouse
- **THEN** the list scrolls and the selected subject does not change

### Requirement: The advisor panel shows the phrase of the advisor
The advisor panel SHALL show the phrase that the engine shows on the 2D screen at this moment, with centered lines over the full panel width, and one button at its bottom right corner. Without a question choice this button is the menu button, and it SHALL have the effect of the Escape key: it opens and closes the pause screen.

#### Scenario: Next phrase from the 2D screen
- **WHEN** the user taps the next phrase button on the 2D screen
- **THEN** the panel shows the new phrase

#### Scenario: Menu button
- **WHEN** the user presses the menu button of the panel
- **THEN** the pause screen opens on the 2D screen

### Requirement: The advisor panel shows the question choice of the engine
While the engine has a question menu, the advisor panel SHALL show the lines of this menu below the phrase, SHALL mark the subject that the engine has selected, SHALL select a subject in the engine by a tap on its line, and SHALL show the ask button in place of the menu button. The ask button SHALL have the effect of the Enter key: the engine answers the selected subject. The ask button SHALL be disabled and send nothing while the engine does not accept the question.

#### Scenario: Questions button of the 2D screen
- **WHEN** the user taps the questions button on the 2D screen and the advisor has subjects
- **THEN** the panel shows the list of subjects and the ask button, and the menu button is hidden

#### Scenario: Tap on a subject
- **WHEN** the user taps another subject in the panel
- **THEN** the panel and the question menu on the 2D screen mark this subject

#### Scenario: Ask
- **WHEN** the user presses the ask button
- **THEN** the panel shows the answer of the advisor to the selected subject

### Requirement: The question choice ends on a second press and after an answer
While the advisor panel shows, the engine SHALL close its question menu when the user presses the questions button while the menu is open, and after the advisor gives an answer. The panel then SHALL hide the list of subjects and the ask button and SHALL show the menu button again. Without the advisor panel the engine SHALL keep the original behavior: the questions button builds the menu again, and the menu stays after an answer.

#### Scenario: Second press of the questions button
- **WHEN** the list of subjects shows and the user taps the questions button on the 2D screen
- **THEN** the question menu on the 2D screen and the list in the panel are gone, and the menu button shows

#### Scenario: After an answer
- **WHEN** the user presses the ask button
- **THEN** after the answer the question menu on the 2D screen and the list in the panel are gone, and the menu button shows

#### Scenario: Next phrase
- **WHEN** the list of subjects shows and the user taps the next phrase button on the 2D screen
- **THEN** the question menu and the list are gone

#### Scenario: Without the panel
- **WHEN** no side panel shows, the question menu is open, and the user taps the questions button on the 2D screen
- **THEN** the question menu stays open

### Requirement: The shop panel shows the item characteristics in the colors of the engine
While the item clip of the 2D screen shows the picture of the item, the shop panel SHALL show the lines of the price panel of the selected item from its top left corner, one line for each line of the engine. The name line SHALL be yellow. In each other line the digits and the `$` sign SHALL be yellow and the other characters white, which is the rule of the engine for these lines.

#### Scenario: Item with a price
- **WHEN** the selected item has the name line and the line `Cost: 1500 $`
- **THEN** the panel shows the name in yellow, `Cost:` in white, and `1500` and `$` in yellow

#### Scenario: Broken mechos
- **WHEN** the selected mechos is broken
- **THEN** the line `Broken...` is white

#### Scenario: Mechos deal
- **WHEN** the mechos deal is open and the item clip is not on the 2D screen
- **THEN** the panel shows the characteristics of the mechos and the description button is disabled

### Requirement: The description button switches the item clip
The shop panel SHALL have one button, at its bottom right corner, that switches the item clip of the 2D screen between the picture and the description text of the item. While the clip shows the description and the panel can draw the clip at least 1.25 times larger than the 2D screen draws it, the panel SHALL show the rectangle of the clip in place of the characteristics, from the panel top over the panel width, and never under the button. The state SHALL come from the engine.

#### Scenario: Description in a 1600x720 window
- **WHEN** the window is 1600x720 and the user presses the description button
- **THEN** the clip on the 2D screen shows the description text, and the panel shows the clip 612 pixels wide in place of the characteristics

#### Scenario: Second press
- **WHEN** the description shows and the user presses the description button
- **THEN** the clip on the 2D screen shows the picture of the item, and the panel shows the characteristics

#### Scenario: No enlargement
- **WHEN** the 2D screen is drawn 1391 pixels wide, the panel is 609 pixels wide, and the user presses the description button
- **THEN** the clip on the 2D screen shows the description text, and the panel keeps the characteristics

#### Scenario: New visit of the shop
- **WHEN** the description shows, and the user leaves the shop and enters it again
- **THEN** the clip on the 2D screen shows the picture of the item, and the panel shows the characteristics

### Requirement: The story panel shows the story page of the engine
On the story screen of a new game the side panel SHALL show the title and the paragraphs of the page that the engine shows, with centered lines, and three buttons with the effect of the controls of the 2D screen: previous page, next page and start of the game. On the first page of the first text the previous page button SHALL return to the main menu. A button that the engine does not accept at this moment SHALL be disabled and send nothing.

#### Scenario: Next page
- **WHEN** the user presses the next page button
- **THEN** the 2D screen and the panel show the next page, and the panel text starts at its top

#### Scenario: Previous page on the first page
- **WHEN** the first page of the first text shows and the user presses the previous page button
- **THEN** the main menu shows

#### Scenario: Start
- **WHEN** the user presses the start button
- **THEN** the game loads

#### Scenario: Slide between two texts
- **WHEN** the 2D screen slides from one text to the next
- **THEN** the three buttons are disabled until the slide ends

### Requirement: The side panel shows the state of the drawn frame
The system SHALL take the content of the side panel and the states of its buttons from the engine for each frame of the 2D screen that the engine draws, and SHALL show a change no later than the next repaint of the page after that frame. An action of the user in the panel SHALL reach the engine no later than the next frame of the 2D screen. Actions SHALL reach the engine in the order in which the user made them, and the system SHALL NOT keep an action after the run of the app ends. The system SHALL drop an action that the engine did not take before the 2D screens end.

#### Scenario: New phrase
- **WHEN** the advisor panel shows and the user presses the next phrase button of the 2D screen
- **THEN** the panel shows the new phrase in the repaint of the page that follows the first frame with the new phrase

#### Scenario: Button state
- **WHEN** the story panel shows and the engine starts the slide to the next text screen
- **THEN** the buttons of the panel are dimmed in the repaint of the page that follows the first frame of the slide

#### Scenario: Question subject
- **WHEN** the advisor panel shows the question choice and the user taps a subject in the panel
- **THEN** the engine selects this subject in the next frame of the 2D screen, the frame after it shows the subject selected, and the panel marks the same subject

#### Scenario: Two taps before one frame
- **WHEN** the advisor panel shows the question choice and the user taps two subjects before the next frame of the 2D screen
- **THEN** the engine selects the first subject and then the second, and the panel marks the second subject

#### Scenario: Restart after an action
- **WHEN** the user presses the description button of the shop panel and then starts the app again
- **THEN** the shop shows the picture of the item, as on every new visit
