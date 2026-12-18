/**
 * Local Mothership / Local Copilot surface for Arena Google Slides placeholder
 * writes. Implementation lives in tools/google_slides (new Arena file) so the
 * executable tool does not import local-copilot.
 */

export {
  buildArenaGoogleSlidesWriteRequests,
  buildFloatingTextBoxWriteRequests,
  buildPlaceholderFillWriteRequests,
  type PlaceholderWriteSlide,
  type PlaceholderWriteSlideElement,
  resolveSlidePlaceholderTargets,
  type SlidePlaceholderTargets,
  type SlideTitleBodyContent,
  shapeHasVisibleText,
  slideHasFillablePlaceholders,
  splitSlideTitleAndBody,
} from '@/tools/google_slides/placeholder-write-requests'
