/**
 * The clip-path that shows the segmented control's highlight under the
 * pressed button. The highlight layer is inset 5px inside the track.
 */
export function segmentClip(
  trackWidth: number,
  buttonLeft: number,
  buttonWidth: number,
): string {
  const width = trackWidth - 10;
  const left = buttonLeft - 5;
  return `inset(0 ${width - left - buttonWidth}px 0 ${left}px round 999px)`;
}
