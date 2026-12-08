# model-size-parity Specification

## Purpose

A model drawn while 3D is on has the same width on screen as the sprite of the same model while 3D is off.

## Requirements

### Requirement: Model width parity
While 3D is on, the width on screen of a model relative to the ground under it SHALL equal the width that the same model has while 3D is off, at the same place and with equal camera settings, within 3 percent. This applies to the mechos of the player, to other mechos and to items.

#### Scenario: Chase camera at one spot
- **WHEN** the chase camera is on with a tilt of 30 degrees, the mechos stands still and 3D is switched
- **THEN** the width of the mechos on screen changes by at most 3 percent

#### Scenario: High ground
- **WHEN** the chase camera is on with a tilt of 30 degrees, the mechos stands still on ground at an altitude above 200 and 3D is switched
- **THEN** the width of the mechos on screen changes by at most 3 percent

#### Scenario: Native camera
- **WHEN** the chase camera is off, the mechos stands still and 3D is switched
- **THEN** the ratio between the width of the mechos and the width of a ground feature next to it changes by at most 3 percent

#### Scenario: Other mechos and items
- **WHEN** another mechos or an item is in view, stands still and 3D is switched
- **THEN** its width on screen relative to the ground under it changes by at most 3 percent

### Requirement: Model parts stay in place
While 3D is on, the wheels and the weapons of a mechos SHALL stay at their places on the body at any model size, and a mechos that stands on the ground SHALL touch the ground.

#### Scenario: Mechos on the ground
- **WHEN** 3D is on and a mechos with weapons stands on the ground at an altitude above 200
- **THEN** the wheels and the weapons are at the same places on the body as at an altitude below 50, and the wheels touch the ground
