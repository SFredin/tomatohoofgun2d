# Game Domain

A top-down 2D game where the **Player** moves in four directions and fires bullets, is hunted by **Enemy**s grouped into **Wave**s, which are grouped into **Stage**s.

## Language

**Stage**:
A complete playable unit: the visuals plus the **Player**'s start position and its **Enemy** placements, grouped into **Wave**s.
_Avoid_: level

**Wave**:
A set of **Enemy** placements that make up one play session within a **Stage**.

**Enemy**:
An active chaser that must be destroyed for its **Wave** to be completed.
_Avoid_: bandit, bandit cactus

**Boss**:
An **Enemy** with its own hit count and visual scale (e.g. a mega-cactus needing 30 hits and drawn 5x larger).
_Avoid_: mega-cactus

**Player**:
The red tomato-shaped character of the game.
_Avoid_: tomato
