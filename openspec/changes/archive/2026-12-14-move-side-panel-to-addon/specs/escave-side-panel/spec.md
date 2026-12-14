# Spec Delta

## ADDED Requirements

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
