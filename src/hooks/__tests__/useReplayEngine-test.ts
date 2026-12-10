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

it('clamps JUMP_TO above the total pitch count', () => {
  // Arrange - start at pitch 4
  const state = { revealedCount: 4, isPlaying: true };

  // Act - try to jump to pitch number 11
  const result = replayReducer(state, { type: 'JUMP_TO', count: 11 }, 10);

  // Assert - verify playback stops and count is capped at 10
  expect(result.isPlaying).toBe(false);
  expect(result.revealedCount).toBe(10);
});

it('clamps JUMP_TO below zero', () => {
  // Arrange - start at pitch 4
  const state = { revealedCount: 4, isPlaying: true };

  // Act - try to jump to pitch number -1
  const result = replayReducer(state, { type: 'JUMP_TO', count: -1 }, 10);

  // Assert - verify playback stops and pitch count min boundary is 0
  expect(result.isPlaying).toBe(false);
  expect(result.revealedCount).toBe(0);
});

it('does not play when replay is complete', () => {
  // Arrange - start with a completed replay
  const state = { revealedCount: 10, isPlaying: false };

  // Act - attempt to play a completed replay
  const result = replayReducer(state, { type: 'PLAY' }, 10);

  // Assert - verify playback remains stopped at the final pitch
  expect(result.isPlaying).toBe(false);
  expect(result.revealedCount).toBe(10);
});

it('returns the same state object when restarting from initial state', () => {
  // Arrange - start at pitch 0 with playback stopped
  const state = { revealedCount: 0, isPlaying: false };

  // Act - attempt to restart from the initial state
  const result = replayReducer(state, { type: 'RESTART' }, 10);

  // Assert - verify the original state object is returned
  expect(result).toBe(state);
});
