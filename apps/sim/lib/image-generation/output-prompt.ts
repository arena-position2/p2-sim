/**
 * Returned when a Copilot turn has already reserved every image the user asked for.
 * A later `generate_image` call must not start another generation.
 */
export const IMAGE_GENERATION_BUDGET_EXHAUSTED_MESSAGE =
  'Already generated the requested images this turn.'

/**
 * One provider call paints every variation into a single frame.
 * When the prompt asks for several images, each call must be one variation.
 */
export function promptForOutputImage(prompt: string, index: number, imageCount: number): string {
  if (imageCount <= 1) return prompt
  return `Generate exactly one image. This is variation ${index + 1} of ${imageCount}. Do not combine multiple variations, panels, or scenes into one image.\n\n${prompt}`
}
