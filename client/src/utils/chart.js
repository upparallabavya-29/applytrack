export function niceTicks(max, maxTicks = 4) {
  const safeMax = Math.max(1, Math.ceil(max));
  const rawStep = safeMax / maxTicks;
  const magnitude = 10 ** Math.floor(Math.log10(rawStep));
  const step = [1, 2, 5, 10].map((factor) => factor * magnitude).find((candidate) => candidate >= rawStep);
  const wholeStep = Math.max(1, step);
  const top = Math.ceil(safeMax / wholeStep) * wholeStep;
  return Array.from({ length: top / wholeStep + 1 }, (_, index) => index * wholeStep);
}
