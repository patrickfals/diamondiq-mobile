import { replayReducer } from '../useReplayEngine';

it('stops playing after the last pitch', () => {
  const state = { revealedCount: 9, isPlaying: true };
  const result = replayReducer(state, { type: 'TICK' }, 10);
  expect(result.isPlaying).toBe(false);
  expect(result.revealedCount).toBe(10);
});

it('does nothing when ticked at the end', () => {
  const state = { revealedCount: 10, isPlaying: true };
  const result = replayReducer(state, { type: 'TICK' }, 10);
  expect(result.isPlaying).toBe(false);
  expect(result.revealedCount).toBe(10);
});