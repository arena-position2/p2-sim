import type { ToolResponse } from '@/tools/types'

interface GoogleSlidesMetadata {
  presentationId: string
  title: string
  pageSize?: {
    width: number
    height: number
  }
  mimeType?: string
  createdTime?: string
  modifiedTime?: string
  url?: string
  revisionId?: string | null
  locale?: string | null
  structureOnly?: boolean
  slideCount?: number
}

interface GoogleSlidesSlideContent {
  objectId: string | null
  index: number
  text: string
  speakerNotes: string
  isSkipped: boolean
}

export interface GoogleSlidesReadResponse extends ToolResponse {
  output: {
    slides: any[]
    slideContents?: GoogleSlidesSlideContent[]
    metadata: GoogleSlidesMetadata
  }
}

export interface GoogleSlidesWriteResponse extends ToolResponse {
  output: {
    updatedContent: boolean
    metadata: GoogleSlidesMetadata
  }
}

export interface GoogleSlidesCreateResponse extends ToolResponse {
  output: {
    metadata: GoogleSlidesMetadata
  }
}

export interface GoogleSlidesToolParams {
  accessToken: string
  presentationId?: string
  manualPresentationId?: string
  title?: string
  content?: string
  slideIndex?: number
  folderId?: string
  folderSelector?: string
  /**
   * When true, `google_slides_read` returns titles + slide ids + indices only
   * (cheap TOC). Use before loading a slide range for edit.
   */
  structureOnly?: boolean
  /**
   * Optional 1-based inclusive slide range (e.g. startSlide=15, endSlide=20).
   * When set, only those slides' text is returned (full content for the range).
   */
  startSlide?: number
  endSlide?: number
}
