interface CoordinateLike {
  latitude: number;
  longitude: number;
}

export function isSameLocation(a: CoordinateLike, b: CoordinateLike): boolean {
  return Math.abs(a.latitude - b.latitude) < 0.01 && Math.abs(a.longitude - b.longitude) < 0.01;
}
