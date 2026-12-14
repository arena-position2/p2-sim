import { createLogger } from '@sim/logger'
import type { NextRequest } from 'next/server'
import { NextResponse } from 'next/server'
import { figmaGenerateDesignToolContract } from '@/lib/api/contracts/tools/figma'
import { getValidationErrorMessage, parseRequest } from '@/lib/api/server'
import { checkInternalAuth } from '@/lib/auth/hybrid'
import { withRouteHandler } from '@/lib/core/utils/with-route-handler'
import { generateFigmaDesign } from '@/lib/figma-design-generator'

const logger = createLogger('FigmaGenerateDesignAPI')

export const dynamic = 'force-dynamic'
export const maxDuration = 300

/**
 * POST /api/tools/figma/generate-design
 *
 * Same work as /api/figma/generate-design-json, under /api/tools so the
 * tool runner can turn the relative path into an absolute internal URL.
 */
export const POST = withRouteHandler(async (request: NextRequest) => {
  const authResult = await checkInternalAuth(request, { requireWorkflowId: false })
  if (!authResult.success) {
    logger.error('Authentication failed for Figma generate design', { error: authResult.error })
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const parsed = await parseRequest(
    figmaGenerateDesignToolContract,
    request,
    {},
    {
      validationErrorResponse: (error) =>
        NextResponse.json(
          {
            success: false,
            error: getValidationErrorMessage(
              error,
              'Missing required fields: projectId, fileName, and prompt are required'
            ),
          },
          { status: 400 }
        ),
    }
  )
  if (!parsed.success) return parsed.response

  const body = parsed.data.body
  const designTargetsInput = body.designTargets
  const designTargets = Array.isArray(designTargetsInput)
    ? designTargetsInput
    : typeof designTargetsInput === 'string' && designTargetsInput.length > 0
      ? designTargetsInput
          .split(',')
          .map((target) => target.trim())
          .filter(Boolean)
      : undefined

  try {
    const result = await generateFigmaDesign({
      projectId: body.projectId,
      fileName: body.fileName,
      prompt: body.prompt,
      brandGuidelinesFile: body.brandGuidelinesFile,
      wireframesFile: body.wireframesFile,
      additionalDataFile: body.additionalDataFile,
      additionalInfo: body.additionalInfo,
      description: body.description,
      designTargets,
    })
    return NextResponse.json(result)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error occurred'
    logger.error('Figma generate design failed', { error: message })
    return NextResponse.json({ success: false, error: message }, { status: 500 })
  }
})
