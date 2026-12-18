import { replayReducer, deriveReplayValues } from '../useReplayEngine';
import type { Pitch } from '../../types/atbat';

function createPitch(
  number: number,
  balls: number,
  strikes: number,
  result: string
): Pitch {
  return {
    number: number,
    type: 'Fastball',
    result: result,
    velocity_mph: 95,
    plate_x: 0.2,
    plate_z: 2.5,
    count_after_pitch: {
      balls: balls,
      strikes: strikes,
      outs: 0,
    },
  };
}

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

it('derives replay values when pitches are partially revealed', () => {
  // Arrange
  const pitch1 = createPitch(1, 1, 0, 'Ball');
  const pitch2 = createPitch(2, 1, 1, 'Strike');
  const pitch3 = createPitch(3, 2, 1, 'Ball');
  const pitch4 = createPitch(4, 2, 2, 'Strike');

  const allPitches: Pitch[] = [pitch1, pitch2, pitch3, pitch4];
  const revealedCount = 2;
  // Act
  const result = deriveReplayValues(allPitches, revealedCount);

  // Assert
  expect(result.revealedPitches).toEqual([pitch1, pitch2]);
  expect(result.isComplete).toBe(false);
  expect(result.currentBalls).toBe(1);
  expect(result.currentStrikes).toBe(1);
  expect(result.progressLabel).toBe('Pitch 2');
});

it('derives initial replay values before any pitches are revealed', () => {
  // Arrange
  const pitch1 = createPitch(1, 1, 0, 'Ball');
  const pitch2 = createPitch(2, 1, 1, 'Strike');
  const pitch3 = createPitch(3, 2, 1, 'Ball');
  const pitch4 = createPitch(4, 2, 2, 'Strike');

  const allPitches: Pitch[] = [pitch1, pitch2, pitch3, pitch4];
  const revealedCount = 0;
  // Act
  const result = deriveReplayValues(allPitches, revealedCount);
  // Assert
  expect(result.revealedPitches).toEqual([]);
  expect(result.isComplete).toBe(false);
  expect(result.currentBalls).toBe(0);
  expect(result.currentStrikes).toBe(0);
  expect(result.progressLabel).toBe('Ready to Replay');
});

it('derives replay values when all pitches are revealed', () => {
  // Arrange
  const pitch1 = createPitch(1, 1, 0, 'Ball');
  const pitch2 = createPitch(2, 1, 1, 'Strike');
  const pitch3 = createPitch(3, 2, 1, 'Ball');
  const pitch4 = createPitch(4, 2, 2, 'Strike');

  const allPitches: Pitch[] = [pitch1, pitch2, pitch3, pitch4];
  const revealedCount = 4;

  // Act
  const result = deriveReplayValues(allPitches, revealedCount);

  // Assert
  expect(result.revealedPitches).toEqual(allPitches);
  expect(result.isComplete).toBe(true);
  expect(result.currentBalls).toBe(2);
  expect(result.currentStrikes).toBe(2);
  expect(result.progressLabel).toBe('Pitch 4 of 4');
});

it('derives safe replay values when no pitches are available', () => {
  // Arrange
  const allPitches: Pitch[] = [];
  const revealedCount = 0;

  // Act
  const result = deriveReplayValues(allPitches, revealedCount);

  // Assert
  expect(result.revealedPitches).toEqual([]);
  expect(result.isComplete).toBe(false);
  expect(result.currentBalls).toBe(0);
  expect(result.currentStrikes).toBe(0);
  expect(result.progressLabel).toBe('Ready to Replay');
});
