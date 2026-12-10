export function coverCrop(width, height, imageWidth, imageHeight, objectPosition = '50% 50%') {
  const aspect = width / height;
  const imageAspect = imageWidth / imageHeight;
  const scale = [Math.min(1, aspect / imageAspect), Math.min(1, imageAspect / aspect)];
  // The shipped covers use percentage object-position; texture Y runs upwards.
  const position = objectPosition.split(/\s+/).map(value => value.endsWith('%') ? parseFloat(value) / 100 : .5);
  return { scale, offset: [(1 - scale[0]) * position[0], (1 - scale[1]) * (1 - (position[1] ?? .5))] };
}
