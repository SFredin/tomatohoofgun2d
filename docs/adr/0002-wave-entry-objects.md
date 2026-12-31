# Wave entries are self-describing

A Wave's data in a Stage's `waves` array can be either a number (the count
of regular cacti) or an object that names an enemy type and its params
(e.g. a boss Wave: `{ count: 1, type: "boss", health: 30, scale: 5, speed: 60 }`).

We chose this over keeping `waves` a plain number array and storing enemy
kinds elsewhere (e.g. a separate `boss` field on the Stage), because it
keeps each Wave's enemies and their settings in one place and makes it
easy to add more enemy kinds later.

**Considered Options**:
- `waves` stays a plain number array; a separate Stage-level field
  (e.g. `boss`) describes the boss. Rejected because the Wave's data is
  split across two places.
