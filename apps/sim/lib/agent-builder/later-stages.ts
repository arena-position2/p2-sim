import { isRecordLike } from '@sim/utils/object'
import { judgeStageRun } from '@/lib/agent-builder/compile/example-judge'
import { readExecuteOutput } from '@/lib/agent-builder/compile/output-check'
import {
  type AgentSpec,
  type AgentSpecInput,
  type StageConfig,
  stageWorkflowId,
} from '@/lib/agent-builder/spec'
import {
  executeTestCase,
  retargetTestRun,
  type StoredTestCase,
  type StoredTestCasesResult,
  type TestRun,
} from '@/lib/agent-builder/test-case-run'
import {
  inputForTestRun,
  missingRealValues,
  type RealValueSpec,
} from '@/lib/agent-builder/test-inputs'

type StoredLaterStage = NonNullable<StoredTestCasesResult['laterStages']>[number]

interface LaterStageRunParams {
  run: TestRun
  spec: AgentSpec
  firstStageCases: readonly StoredTestCase[]
  specWorkflowIds: Record<string, string> | null
  linkedWorkflows: Array<{
    workflowId: string
    curlCommand: string | null
  }>
  stageInputs?: Record<string, Record<string, unknown>>
  confirmedStageIds?: readonly string[]
}

function firstPassingCase(testCases: readonly StoredTestCase[]): StoredTestCase | null {
  return (
    testCases.find(
      (testCase) =>
        testCase.status !== 'needs-input' &&
        testCase.verdict === 'pass' &&
        testCase.statusCode >= 200 &&
        testCase.statusCode < 300
    ) ?? null
  )
}

function stageSpec(spec: AgentSpec, stage: StageConfig): RealValueSpec {
  return {
    class: spec.class,
    goal: spec.goal,
    successCriteria: spec.successCriteria,
    inputs: stage.inputs,
  }
}

function stageHasTools(spec: AgentSpec, stage: StageConfig): boolean {
  const stepIds = new Set(stage.stepIds)
  return spec.steps.some((step) => stepIds.has(step.id) && step.toolIds.length > 0)
}

function inventOrdinaryValue(input: AgentSpecInput): unknown {
  if (input.example !== undefined) return input.example
  if (input.type === 'boolean') return true
  if (input.type === 'number') return 1
  if (input.type === 'select') return input.options?.[0] ?? 'Option'
  if (input.type === 'object') return {}
  if (input.type === 'array') return []
  if (input.type === 'files' || input.type === 'url') return null
  return input.label
}

function carriedValues(
  previousOutput: AgentSpec['output'] | StageConfig['output'],
  responseBody: string
): Record<string, unknown> {
  const read = readExecuteOutput(responseBody)
  if (!read.ok || !isRecordLike(read.output)) return {}
  const values: Record<string, unknown> = {}
  if (previousOutput.kind !== 'structured') return values
  for (const key of Object.keys(previousOutput.schema.properties ?? {})) {
    if (key in read.output) values[key] = read.output[key]
  }
  return values
}

function heldStage(
  stage: StageConfig,
  status: 'needs-input' | 'needs-confirm',
  input: Record<string, unknown>,
  missingInputs: string[],
  heldReason: string,
  workflowId?: string
): StoredLaterStage {
  return {
    stageId: stage.id,
    title: stage.title,
    inputPayload: JSON.stringify({ input }, null, 2),
    statusCode: 0,
    outputBody: '',
    inputFilePath: '',
    outputFilePath: '',
    status,
    missingInputs,
    heldReason,
    ...(workflowId ? { workflowId } : {}),
  }
}

function curlForWorkflow(
  workflowId: string,
  mainWorkflowId: string,
  mainCurl: string,
  linked: LaterStageRunParams['linkedWorkflows']
): string | null {
  if (workflowId === mainWorkflowId) return mainCurl
  const match = linked.find((item) => item.workflowId === workflowId)
  return match?.curlCommand?.trim() ? match.curlCommand : null
}

/**
 * Runs each later wizard stage once, chained from the first passing example. Ordinary settings
 * such as tone are filled from the stage example or invented. Real values pause the stage.
 * A stage with tools waits until the user confirms, because the run can send or publish.
 */
export async function runLaterStages(params: LaterStageRunParams): Promise<{
  laterStages: StoredLaterStage[]
  stageInputs: Record<string, Record<string, unknown>>
  confirmedStageIds: string[]
}> {
  const stages = params.spec.stages ?? []
  const later = stages.slice(1)
  const stageInputs = { ...(params.stageInputs ?? {}) }
  const confirmedStageIds = [...(params.confirmedStageIds ?? [])]
  const passing = firstPassingCase(params.firstStageCases)
  if (!passing || later.length === 0) {
    return { laterStages: [], stageInputs, confirmedStageIds }
  }

  const laterStages: StoredLaterStage[] = []
  let previousOutput: AgentSpec['output'] | StageConfig['output'] =
    stages[0]?.output ?? params.spec.output
  let previousBody = passing.outputBody

  for (const [offset, stage] of later.entries()) {
    const specId = stageWorkflowId(stage.id)
    const workflowId = params.specWorkflowIds?.[specId]
    const userValues = stageInputs[stage.id] ?? {}
    const filled: Record<string, unknown> = {
      ...carriedValues(previousOutput, previousBody),
    }
    const own = stageSpec(params.spec, stage)
    const exampleInput: Record<string, unknown> = {}
    for (const input of stage.inputs) {
      if (input.key in userValues) exampleInput[input.key] = userValues[input.key]
      else exampleInput[input.key] = inventOrdinaryValue(input)
    }
    const runInput = {
      ...filled,
      ...inputForTestRun(own, { input: exampleInput }),
    }
    stageInputs[stage.id] = Object.fromEntries(
      stage.inputs.map((input) => [input.key, runInput[input.key] ?? exampleInput[input.key]])
    )

    if (stageHasTools(params.spec, stage) && !confirmedStageIds.includes(stage.id)) {
      laterStages.push(
        heldStage(
          stage,
          'needs-confirm',
          runInput,
          [],
          'This stage uses tools, so Test waits until you confirm the run.',
          workflowId
        )
      )
      break
    }

    const missing = missingRealValues(own, runInput)
    if (missing.length > 0) {
      laterStages.push(
        heldStage(
          stage,
          'needs-input',
          runInput,
          missing,
          `Give a real value for ${missing.join(', ')}.`,
          workflowId
        )
      )
      break
    }

    if (!workflowId) {
      laterStages.push({
        stageId: stage.id,
        title: stage.title,
        inputPayload: JSON.stringify({ input: runInput }, null, 2),
        statusCode: 500,
        outputBody: JSON.stringify({ error: `The workflow for "${stage.title}" was not found.` }),
        inputFilePath: '',
        outputFilePath: '',
        verdict: 'fail',
        reason: `The workflow for "${stage.title}" was not found.`,
        failureKind: 'http',
        status: 'ran',
      })
      break
    }

    const curl = curlForWorkflow(
      workflowId,
      params.run.target.workflowId,
      params.run.target.curlCommand,
      params.linkedWorkflows
    )
    if (!curl) {
      laterStages.push({
        stageId: stage.id,
        title: stage.title,
        inputPayload: JSON.stringify({ input: runInput }, null, 2),
        statusCode: 500,
        outputBody: JSON.stringify({
          error: `The workflow "${stage.title}" failed to deploy.`,
        }),
        inputFilePath: '',
        outputFilePath: '',
        verdict: 'fail',
        reason: `The workflow "${stage.title}" failed to deploy.`,
        failureKind: 'http',
        status: 'ran',
        workflowId,
      })
      break
    }

    const stageRun = retargetTestRun(params.run, workflowId, curl)
    const ran = await executeTestCase(
      stageRun,
      {
        index: 100 + offset,
        title: stage.title,
        description: stage.purpose,
      },
      { executeInput: { input: runInput } }
    )
    const judged = judgeStageRun({
      output: stage.output,
      statusCode: ran.statusCode,
      responseBody: ran.outputBody,
    })
    laterStages.push({
      stageId: stage.id,
      title: stage.title,
      inputPayload: ran.inputPayload,
      statusCode: ran.statusCode,
      outputBody: ran.outputBody,
      inputFilePath: ran.inputFilePath,
      outputFilePath: ran.outputFilePath,
      status: 'ran',
      workflowId,
      ...judged,
    })
    if (judged.verdict !== 'pass') break
    previousOutput = stage.output
    previousBody = ran.outputBody
  }

  return { laterStages, stageInputs, confirmedStageIds }
}
