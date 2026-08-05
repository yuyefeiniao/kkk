export function distance(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

export function buildPath(points) {
  const vectors = points.map(([x, y]) => ({ x, y }));
  const segments = [];
  let totalLength = 0;
  for (let index = 0; index < vectors.length - 1; index += 1) {
    const from = vectors[index];
    const to = vectors[index + 1];
    const length = distance(from, to);
    segments.push({ from, to, length, start: totalLength });
    totalLength += length;
  }
  return { points: vectors, segments, totalLength };
}

export function pointOnPath(path, progress) {
  const clamped = Math.max(0, Math.min(path.totalLength, progress));
  const segment = path.segments.find((item) => clamped <= item.start + item.length) || path.segments.at(-1);
  const ratio = segment.length === 0 ? 0 : (clamped - segment.start) / segment.length;
  return {
    x: segment.from.x + (segment.to.x - segment.from.x) * ratio,
    y: segment.from.y + (segment.to.y - segment.from.y) * ratio
  };
}
