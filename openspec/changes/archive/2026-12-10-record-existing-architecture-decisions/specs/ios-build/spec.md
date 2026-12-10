# Spec Delta

## MODIFIED Requirements

### Requirement: The iOS app launches in the game orientation
The iOS build SHALL allow only landscape orientations, hide the system status bar and require fullscreen. The minimum iOS version SHALL be 15.2 or higher.

#### Scenario: Launch on an iPhone 8 with iOS 16
- **WHEN** the signed IPA is installed and launched on an iPhone 8 (iOS 16.x)
- **THEN** the app opens in landscape without a status bar and shows the mobile interface (as on Android)

#### Scenario: Rotating the device to portrait
- **WHEN** the user rotates the phone to portrait orientation
- **THEN** the interface stays in landscape
