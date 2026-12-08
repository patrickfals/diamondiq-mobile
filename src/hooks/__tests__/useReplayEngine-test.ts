import { replayReducer } from '../useReplayEngine';

it('stops playing after the last pitch', () => {
  // Arrange: Start at pitch 9 of 10 with playback active.
  const state = { revealedCount: 9, isPlaying: true };
  // Act: Dispatch a TICK action to advance playback.
  const result = replayReducer(state, { type: 'TICK' }, 10);
  // Assert: Verify playback stops after reaching the final pitch.
  expect(result.isPlaying).toBe(false);
  expect(result.revealedCount).toBe(10);
});

it('does nothing when ticked at the end', () => {
  const state = { revealedCount: 10, isPlaying: true };
  const result = replayReducer(state, { type: 'TICK' }, 10);
  expect(result.isPlaying).toBe(false);
  expect(result.revealedCount).toBe(10);
});

it('does not advance when paused', () => {
  const state = { revealedCount: 4, isPlaying: false };
  const result = replayReducer(state, { type: 'TICK' }, 10);
  expect(result.isPlaying).toBe(false);
  expect(result.revealedCount).toBe(4);
});
