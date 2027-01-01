/**
 * Position reached from `current` with a key, in a horizontal group where one item is reachable with
 * Tab. Arrows wrap around; disabled items are skipped. Undefined when the key moves nothing.
 */
export function nextIndex(
  key: string,
  current: number,
  disabled: readonly boolean[],
): number | undefined {
  const count = disabled.length;
  const steps: Record<string, [start: number, step: number]> = {
    ArrowRight: [current + 1, 1],
    ArrowLeft: [current - 1, -1],
    Home: [0, 1],
    End: [count - 1, -1],
  };
  const move = Object.hasOwn(steps, key) ? steps[key] : undefined;
  if (!move) return undefined;
  const [start, step] = move;
  for (let i = 0; i < count; i++) {
    const index = (start + i * step + count) % count;
    if (!disabled[index]) return index === current ? undefined : index;
  }
  return undefined;
}
