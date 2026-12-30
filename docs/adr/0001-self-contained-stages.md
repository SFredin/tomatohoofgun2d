# Self-contained stages

After Stage 1, we introduced a Stage manager that owns the ordered list of Stages: each Stage is a plain data object (id, playerStart, waves, waveDelayMs, visuals) defined in its own file under `src/stages/` and registered explicitly via `registerStage` from a central index. A Stage is cleared when its own last Wave is done, and moving to the next Stage restarts the scene from scratch.

## Considered Options

- **Shared wave config** (all Stages share one wave table, as `src/waves.js` did): rejected because Stages are meant to be independently addable and to look different.
- **No contract validation**: stage files are duck-typed. Rejected because `registerStage` validates definitions against the Stage contract, so bad data fails loudly at registration.
