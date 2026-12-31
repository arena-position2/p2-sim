'use client'

import { useEffect, useState } from 'react'
import { Button, ChipInput, ChipTextarea, cn, Loader } from '@sim/emcn'
import { ChevronRight } from '@sim/emcn/icons'
import { isRecordLike } from '@sim/utils/object'
import { useQueryClient } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import { parseAsInteger, useQueryState } from 'nuqs'
import { runBlockedReason } from '@/lib/agent-builder/build-status'
import { failedLinkedDeploy, isSuccessfulDeploy } from '@/lib/agent-builder/deploy-success'
import type { AgentSpec } from '@/lib/agent-builder/spec'
import { describeSchedule } from '@/lib/agent-builder/spec/background'
import { type AgentBuilderStaleStep, staleStepNumber } from '@/lib/agent-builder/stale-step'
import { testsBlockUi } from '@/lib/agent-builder/test-gate'
import { agentBuilderRequirementsGapSchema } from '@/lib/api/contracts/agent-builder'
import {
  AgentStep,
  type WorkflowVerifyOutcome,
} from '@/app/workspace/[workspaceId]/agent-builder/agent-step'
import { ClarifyChat } from '@/app/workspace/[workspaceId]/agent-builder/clarify-chat'
import { PrdPreviewPanel } from '@/app/workspace/[workspaceId]/agent-builder/prd-preview-panel'
import { SpecUiStep } from '@/app/workspace/[workspaceId]/agent-builder/spec-ui-step'
import { TestStep } from '@/app/workspace/[workspaceId]/agent-builder/test-step'
import { ToolsStep } from '@/app/workspace/[workspaceId]/agent-builder/tools-step'
import { UiStep } from '@/app/workspace/[workspaceId]/agent-builder/ui-step'
import {
  useAgentBuilder,
  useAgentBuilderDeployResult,
  useAgentBuilderPrd,
  useAgentBuilderSpec,
  useAgentBuilderTestCases,
  useAgentBuilderTools,
  useCreateAgentBuilder,
  useDeployAndTestAgentBuilder,
  useGenerateAgentBuilderTestCases,
  useRefreshAgentBuilderTools,
  useUpdateAgentBuilder,
  useUpdateAgentBuilderPrd,
  useUpdateAgentBuilderSpec,
} from '@/hooks/queries/agent-builder'

const AGENT_BUILDER_STEPS = [
  { id: 1, label: 'Purpose' },
  { id: 2, label: 'Clarify & plan' },
  { id: 3, label: 'Tools' },
  { id: 4, label: 'Agent' },
  { id: 5, label: 'Test' },
  { id: 6, label: 'UI' },
] as const

interface AgentBuilderProps {
  workspaceId: string
  agentId?: string
}

export function AgentBuilder({ workspaceId, agentId }: AgentBuilderProps) {
  const router = useRouter()
  const queryClient = useQueryClient()
  const [stepParam, setStepParam] = useQueryState('step', parseAsInteger)
  const [currentStep, setCurrentStepState] = useState<number>(1)
  const setCurrentStep = (step: number | ((prev: number) => number)) => {
    setCurrentStepState((prev) => {
      const next = typeof step === 'function' ? step(prev) : step
      void setStepParam(next)
      return next
    })
  }
  const [agentName, setAgentName] = useState('')
  const [agentGoal, setAgentGoal] = useState('')
  const [activeAgentId, setActiveAgentId] = useState<string | undefined>(agentId)
  const [initialized, setInitialized] = useState(!agentId)
  const [shouldStartChat, setShouldStartChat] = useState(false)
  const [shouldGenerateUi, setShouldGenerateUi] = useState(false)
  const [returnedForDisconnect, setReturnedForDisconnect] = useState(false)
  const [isGeneratingPrd, setIsGeneratingPrd] = useState(false)
  const [streamingPrdThinking, setStreamingPrdThinking] = useState('')
  const [streamingPrdContent, setStreamingPrdContent] = useState('')
  const [prdStreamError, setPrdStreamError] = useState<string | null>(null)
  const [generatedPrdResult, setGeneratedPrdResult] = useState<{
    prdPath: string
    fileName: string
    content: string
    status: string
  } | null>(null)
  const [isCreatingWorkflow, setIsCreatingWorkflow] = useState(false)
  const [streamingWorkflowThinking, setStreamingWorkflowThinking] = useState('')
  const [streamingWorkflowSteps, setStreamingWorkflowSteps] = useState<string[]>([])
  const [workflowStreamError, setWorkflowStreamError] = useState<string | null>(null)
  const [createdWorkflowResult, setCreatedWorkflowResult] = useState<{
    workflowId: string
    status: string
    summary: string
    thinking?: string
    verify: WorkflowVerifyOutcome | null
  } | null>(null)

  const existingAgent = useAgentBuilder(workspaceId, activeAgentId)
  const createAgentBuilder = useCreateAgentBuilder()
  const updateAgentBuilder = useUpdateAgentBuilder()
  const updatePrd = useUpdateAgentBuilderPrd()
  const deployAndTest = useDeployAndTestAgentBuilder()
  const generateTestCases = useGenerateAgentBuilderTestCases()
  const prdQuery = useAgentBuilderPrd(
    workspaceId,
    activeAgentId,
    Boolean(activeAgentId && (currentStep === 2 || currentStep === 6))
  )
  const specQuery = useAgentBuilderSpec(workspaceId, activeAgentId, Boolean(activeAgentId))
  const updateSpec = useUpdateAgentBuilderSpec()
  const deployResultQuery = useAgentBuilderDeployResult(
    workspaceId,
    activeAgentId,
    Boolean(activeAgentId && (currentStep === 4 || currentStep === 5 || currentStep === 6))
  )
  const testCasesQuery = useAgentBuilderTestCases(
    workspaceId,
    activeAgentId,
    Boolean(activeAgentId)
  )
  const toolsQuery = useAgentBuilderTools(workspaceId, activeAgentId, Boolean(activeAgentId))
  const refreshTools = useRefreshAgentBuilderTools()
  const toolsAllowLaterSteps = toolsQuery.isSuccess && toolsQuery.data.allConnected === true
  const toolsKnownDisconnected = toolsQuery.isSuccess && toolsQuery.data.allConnected === false

  useEffect(() => {
    if (agentId && existingAgent.data?.agent && !initialized) {
      setAgentName(existingAgent.data.agent.agentName)
      setAgentGoal(existingAgent.data.agent.goals)
      const agent = existingAgent.data.agent
      const stage = agent.currentStage
      const status = agent.status

      const stale = agent.staleFromStep
      const hasConversation = stage === 'CONVERSATION_STARTED' || Boolean(agent.conversationId)
      const milestone =
        status === 'UI_GENERATED' || stage === 'UI_GENERATED' || Boolean(agent.uiResult)
          ? 6
          : agent.hasTestResults
            ? 5
            : agent.buildStatus === 'succeeded' ||
                Boolean(agent.deployResult) ||
                status === 'DEPLOYED' ||
                stage === 'DEPLOYED' ||
                status === 'WORKFLOW_CREATED' ||
                stage === 'WORKFLOW_CREATED' ||
                Boolean(agent.workflowId)
              ? 4
              : agent.prdPath
                ? 3
                : hasConversation
                  ? 2
                  : 1
      const resumeStep = stale ? staleStepNumber(stale) : milestone

      const resumed = agent.prdPath || resumeStep < 3 ? resumeStep : hasConversation ? 2 : 1
      const fromUrl =
        stepParam !== null && stepParam >= 1 && stepParam <= 6 && (stepParam < 3 || agent.prdPath)
          ? stepParam
          : resumed
      setCurrentStep(fromUrl)
      setInitialized(true)
    }
  }, [agentId, existingAgent.data, initialized])

  const isSaving = createAgentBuilder.isPending || updateAgentBuilder.isPending
  const mutationError = updateAgentBuilder.error ?? createAgentBuilder.error

  const prdContent = generatedPrdResult?.content ?? prdQuery.data?.content ?? null
  const savedDeploy = existingAgent.data?.agent.deployResult
  const workflowApi =
    deployAndTest.data ??
    deployResultQuery.data?.result ??
    (savedDeploy
      ? {
          apiKeyName: savedDeploy.apiKeyName,
          curlCommand: savedDeploy.curlCommand,
          executeStatus: savedDeploy.executeStatus,
          responseBody: '',
        }
      : null)
  const uiSourcesLoading = Boolean(
    currentStep === 6 &&
      activeAgentId &&
      (existingAgent.isLoading ||
        prdQuery.isLoading ||
        deployResultQuery.isLoading ||
        testCasesQuery.isLoading)
  )
  const prdPath =
    generatedPrdResult?.prdPath ??
    prdQuery.data?.prdPath ??
    existingAgent.data?.agent.prdPath ??
    null
  const prdFileName = generatedPrdResult?.fileName ?? prdQuery.data?.fileName ?? null
  const agentStatus =
    createdWorkflowResult?.status ??
    generatedPrdResult?.status ??
    updateAgentBuilder.data?.agent.status ??
    createAgentBuilder.data?.agent.status ??
    existingAgent.data?.agent.status
  const workflowId =
    createdWorkflowResult?.workflowId ?? existingAgent.data?.agent.workflowId ?? null
  const testDeploy =
    deployAndTest.data ??
    deployResultQuery.data?.result ??
    existingAgent.data?.agent.deployResult ??
    null
  const staleFromStep: AgentBuilderStaleStep | null =
    existingAgent.data?.agent.staleFromStep ?? null
  const savedBuildError =
    !isCreatingWorkflow && existingAgent.data?.agent.buildStatus === 'failed'
      ? (existingAgent.data.agent.buildError ?? 'The last workflow build did not finish.')
      : null
  const showPrdPanel = Boolean(
    currentStep === 2 &&
      activeAgentId &&
      (isGeneratingPrd || prdContent || prdPath || prdStreamError)
  )

  const handleGeneratePrd = async (options?: {
    regenerate?: boolean
    acceptDefaults?: boolean
  }) => {
    if (!activeAgentId || isGeneratingPrd) return
    setIsGeneratingPrd(true)
    setStreamingPrdThinking('')
    setStreamingPrdContent('')
    setPrdStreamError(null)

    try {
      // boundary-raw-fetch: streaming SSE response from agent-builder PRD generation endpoint
      const response = await fetch(`/api/agent-builder/${activeAgentId}/prd`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'text/event-stream',
        },
        body: JSON.stringify({
          workspaceId,
          ...(options?.regenerate ? { regenerate: true } : {}),
          ...(options?.acceptDefaults ? { acceptDefaults: true } : {}),
        }),
      })

      if (response.status === 409) {
        const gap = agentBuilderRequirementsGapSchema.safeParse(await response.json())
        void queryClient.invalidateQueries({
          queryKey: ['agent-builder', 'chat', workspaceId, activeAgentId],
        })
        throw new Error(
          gap.success && gap.data.missing.length > 0
            ? `Still open: ${gap.data.missing.map((item) => item.label.toLowerCase()).join('; ')}. Answer these in the chat first.`
            : 'Some decisions are still open. Answer them in the chat first.'
        )
      }
      if (!response.ok || !response.body) {
        throw new Error(`Request failed (${response.status})`)
      }

      const reader = response.body.getReader()
      const decoder = new TextDecoder()
      let buffer = ''
      let fullThinking = ''
      let fullText = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        buffer += decoder.decode(value, { stream: true })
        const events = buffer.split('\n\n')
        buffer = events.pop() ?? ''

        for (const rawEvent of events) {
          const line = rawEvent.trim()
          if (!line.startsWith('data:')) continue
          const jsonStr = line.slice(5).trim()
          if (!jsonStr) continue

          const event = JSON.parse(jsonStr) as {
            type: string
            content?: string
            prdPath?: string
            fileName?: string
            status?: string
            message?: string
          }

          if (event.type === 'thinking' && event.content) {
            fullThinking += event.content
            setStreamingPrdThinking(fullThinking)
          } else if (event.type === 'text' && event.content) {
            fullText += event.content
            setStreamingPrdContent(fullText)
          } else if (event.type === 'done' && event.prdPath && event.fileName && event.content) {
            setGeneratedPrdResult({
              prdPath: event.prdPath,
              fileName: event.fileName,
              content: event.content,
              status: event.status ?? 'PRD_GENERATED',
            })
            queryClient.setQueryData(['agent-builder', 'prd', workspaceId, activeAgentId], {
              prdPath: event.prdPath,
              fileName: event.fileName,
              content: event.content,
            })
            void queryClient.invalidateQueries({
              queryKey: ['agent-builder', 'detail', workspaceId, activeAgentId],
            })
            void queryClient.invalidateQueries({
              queryKey: ['agent-builder', 'spec', workspaceId, activeAgentId],
            })
          } else if (event.type === 'error') {
            throw new Error(event.message || 'Failed to generate PRD')
          }
        }
      }
    } catch (err) {
      setPrdStreamError(err instanceof Error ? err.message : 'Failed to generate PRD')
    } finally {
      setIsGeneratingPrd(false)
    }
  }

  const handleSaveSpec = async (nextSpec: AgentSpec) => {
    if (!activeAgentId || !specQuery.data) return
    const saved = await updateSpec.mutateAsync({
      agentId: activeAgentId,
      workspaceId,
      spec: nextSpec,
      expectedRevision: specQuery.data.revision,
    })
    setGeneratedPrdResult((prev) =>
      prev && saved.prdMarkdown ? { ...prev, content: saved.prdMarkdown } : prev
    )
  }

  const handleSavePrd = async (nextContent: string) => {
    if (!activeAgentId) return
    const saved = await updatePrd.mutateAsync({
      agentId: activeAgentId,
      workspaceId,
      content: nextContent,
    })
    setGeneratedPrdResult((prev) => ({
      prdPath: saved.prdPath,
      fileName: saved.fileName,
      content: saved.content,
      status: prev?.status ?? agentStatus ?? 'PRD_GENERATED',
    }))
  }

  const returnToTools = () => {
    setReturnedForDisconnect(true)
    setCurrentStep(3)
  }

  const goToStep = (stepId: number) => {
    if (stepId >= 3 && !prdPath) return
    if (stepId > 3 && !toolsAllowLaterSteps) {
      if (toolsKnownDisconnected) returnToTools()
      return
    }
    if (stepId === 6 && !existingAgent.data?.agent.uiResult) {
      const spec = specQuery.data?.spec ?? null
      if (
        testsBlockUi({
          spec,
          staleFromStep,
          testCasesResult: testCasesQuery.data?.result ?? generateTestCases.data ?? null,
        })
      ) {
        return
      }
    }
    setCurrentStep(stepId)
  }

  useEffect(() => {
    if (toolsKnownDisconnected && currentStep > 3) {
      setReturnedForDisconnect(true)
      setCurrentStep(3)
    }
  }, [currentStep, toolsKnownDisconnected])

  useEffect(() => {
    if (!initialized || currentStep !== 6) return
    if (existingAgent.data?.agent.uiResult) return
    if (specQuery.isLoading || testCasesQuery.isLoading) return
    if (
      testsBlockUi({
        spec: specQuery.data?.spec ?? null,
        staleFromStep,
        testCasesResult: testCasesQuery.data?.result ?? generateTestCases.data ?? null,
      })
    ) {
      setCurrentStep(5)
    }
  }, [
    currentStep,
    existingAgent.data?.agent.uiResult,
    generateTestCases.data,
    initialized,
    specQuery.data?.spec,
    specQuery.isLoading,
    staleFromStep,
    testCasesQuery.data?.result,
    testCasesQuery.isLoading,
  ])

  const handleCreateWorkflow = async (options?: {
    fix?: boolean
    errorContext?: string
    updateFromPrd?: boolean
  }) => {
    if (!activeAgentId || isCreatingWorkflow) return
    if (!toolsAllowLaterSteps) {
      if (toolsKnownDisconnected) returnToTools()
      return
    }
    setCurrentStep(4)
    setIsCreatingWorkflow(true)
    setStreamingWorkflowThinking('')
    setStreamingWorkflowSteps(
      options?.updateFromPrd
        ? ['Updating the workflow to match the PRD...']
        : options?.fix
          ? ['Inspecting existing workflow to fix issues...']
          : []
    )
    setWorkflowStreamError(null)
    if (options?.fix || options?.updateFromPrd) {
      deployAndTest.reset()
      generateTestCases.reset()
    }

    // One attempt: a failed build already did model work and may have saved a partial draft, so
    // retrying is the user's call (the Retry button), never automatic.
    try {
      // boundary-raw-fetch: streaming SSE response from agent-builder workflow generation endpoint
      const response = await fetch(`/api/agent-builder/${activeAgentId}/workflow`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'text/event-stream',
        },
        body: JSON.stringify({
          workspaceId,
          ...(prdContent ? { prdContent } : {}),
          ...(options?.fix ? { fix: true } : {}),
          ...(options?.updateFromPrd ? { updateFromPrd: true } : {}),
          ...(options?.errorContext ? { errorContext: options.errorContext } : {}),
        }),
      })

      if (!response.ok || !response.body) {
        const body: unknown = await response.json().catch(() => null)
        throw new Error(
          isRecordLike(body) && typeof body.error === 'string'
            ? body.error
            : `Request failed (${response.status})`
        )
      }

      const reader = response.body.getReader()
      const decoder = new TextDecoder()
      let buffer = ''
      let fullThinking = ''
      let completed = false

      const processRawEvent = (rawEvent: string) => {
        const line = rawEvent.trim()
        if (!line.startsWith('data:')) return
        const jsonStr = line.slice(5).trim()
        if (!jsonStr) return

        const event = JSON.parse(jsonStr) as {
          type: string
          content?: string
          label?: string
          workflowId?: string
          status?: string
          summary?: string
          thinking?: string
          message?: string
          verify?: WorkflowVerifyOutcome | null
        }

        if (event.type === 'thinking' && event.content) {
          fullThinking += event.content
          setStreamingWorkflowThinking(fullThinking)
        } else if (event.type === 'step' && event.label) {
          const label = event.label
          setStreamingWorkflowSteps((prev) => {
            if (prev[prev.length - 1] === label) return prev
            // Collapse repeats from tool loops (metadata/artifact calls fire many times).
            if (prev.includes(label)) {
              return [...prev.filter((step) => step !== label), label]
            }
            return [...prev, label]
          })
        } else if (event.type === 'done' && event.workflowId) {
          completed = true
          setCreatedWorkflowResult({
            workflowId: event.workflowId,
            status: event.status ?? 'WORKFLOW_CREATED',
            summary: event.summary ?? 'Workflow created successfully.',
            thinking: event.thinking ?? (fullThinking.trim() || undefined),
            verify: event.verify ?? null,
          })
          void queryClient.invalidateQueries({
            queryKey: ['agent-builder', 'list', workspaceId],
          })
          void queryClient.invalidateQueries({
            queryKey: ['agent-builder', 'tools', workspaceId, activeAgentId],
          })
          void queryClient.invalidateQueries({
            queryKey: ['agent-builder', 'deploy-result', workspaceId, activeAgentId],
          })
          void queryClient.invalidateQueries({
            queryKey: ['agent-builder', 'test-cases', workspaceId, activeAgentId],
          })
          void queryClient.invalidateQueries({
            queryKey: ['agent-builder', 'ui', workspaceId, activeAgentId],
          })
          void queryClient.invalidateQueries({
            queryKey: ['workflows'],
          })
          void queryClient.refetchQueries({
            queryKey: ['workflows', 'state', event.workflowId],
          })
        } else if (event.type === 'error') {
          throw new Error(event.message || 'Failed to generate workflow')
        }
      }

      while (true) {
        const { done, value } = await reader.read()
        if (done) {
          buffer += decoder.decode()
          if (buffer.trim()) {
            processRawEvent(buffer)
          }
          break
        }

        buffer += decoder.decode(value, { stream: true })
        const events = buffer.split('\n\n')
        buffer = events.pop() ?? ''

        for (const rawEvent of events) {
          processRawEvent(rawEvent)
        }
      }

      if (!completed) throw new Error('Workflow generation ended before completion')
      setWorkflowStreamError(null)
    } catch (err) {
      setWorkflowStreamError(err instanceof Error ? err.message : 'Failed to generate workflow')
    } finally {
      setIsCreatingWorkflow(false)
      void queryClient.invalidateQueries({
        queryKey: ['agent-builder', 'detail', workspaceId, activeAgentId],
      })
    }
  }

  const handleDeployAndTest = (options?: { regenerate?: boolean }) => {
    if (!activeAgentId || deployAndTest.isPending) return
    if (!toolsAllowLaterSteps) {
      if (toolsKnownDisconnected) returnToTools()
      return
    }
    setCurrentStep(4)
    deployAndTest.mutate({
      agentId: activeAgentId,
      workspaceId,
      regenerate: options?.regenerate === true,
    })
  }

  const handleGenerateTestCases = (options?: {
    confirmStageIds?: string[]
    stageInputs?: Record<string, Record<string, unknown>>
  }) => {
    if (!activeAgentId || generateTestCases.isPending) return
    generateTestCases.mutate({
      agentId: activeAgentId,
      workspaceId,
      confirmStageIds: options?.confirmStageIds,
      stageInputs: options?.stageInputs,
    })
  }

  const handleOpenWorkflow = (targetWorkflowId: string) => {
    if (!toolsAllowLaterSteps) return
    router.push(`/workspace/${workspaceId}/w/${targetWorkflowId}`)
  }

  const handleResolveStale = () => {
    if (staleFromStep === 'prd') setCurrentStep(2)
    else if (staleFromStep === 'tools') setCurrentStep(3)
    else if (staleFromStep === 'workflow') void handleCreateWorkflow({ updateFromPrd: true })
    else if (staleFromStep === 'test') setCurrentStep(5)
    else if (staleFromStep === 'ui') setCurrentStep(6)
  }

  const breadcrumbName =
    updateAgentBuilder.data?.agent.agentName ??
    createAgentBuilder.data?.agent.agentName ??
    existingAgent.data?.agent.agentName ??
    'New agent'

  const canContinue =
    currentStep === 1
      ? agentName.trim().length > 0 && agentGoal.trim().length > 0 && !isSaving
      : currentStep === 2
        ? Boolean(prdPath)
        : true

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep((prev) => prev - 1)
      return
    }
    router.push(`/workspace/${workspaceId}/agent-builder`)
  }

  const handleContinue = async () => {
    if (currentStep === 1) {
      try {
        let savedConversationId: string | null
        if (activeAgentId) {
          const updated = await updateAgentBuilder.mutateAsync({
            agentId: activeAgentId,
            body: {
              workspaceId,
              agentName: agentName.trim(),
              goals: agentGoal.trim(),
            },
          })
          savedConversationId = updated.agent.conversationId ?? null
        } else {
          const created = await createAgentBuilder.mutateAsync({
            workspaceId,
            agentName: agentName.trim(),
            goals: agentGoal.trim(),
          })
          setActiveAgentId(created.agent.id)
          window.history.replaceState(
            null,
            '',
            `/workspace/${workspaceId}/agent-builder/${created.agent.id}`
          )
          savedConversationId = created.agent.conversationId ?? null
        }

        if (!savedConversationId) {
          setShouldStartChat(true)
        }

        setCurrentStep(2)
      } catch {
        // Error state is surfaced via mutationError
      }
      return
    }

    if (currentStep < AGENT_BUILDER_STEPS.length) {
      goToStep(currentStep + 1)
    }
  }

  return (
    <div className='flex h-full flex-col bg-[var(--bg)]'>
      <header className='flex items-center justify-between border-[var(--border)] border-b px-6 py-2.5'>
        <nav aria-label='Agent builder steps' className='flex items-center gap-2'>
          {AGENT_BUILDER_STEPS.map((step, index) => {
            const isActive = step.id === currentStep
            const isCompleted = step.id < currentStep
            const needsRedo =
              staleFromStep != null && step.id >= staleStepNumber(staleFromStep) && !isActive

            return (
              <div key={step.id} className='flex items-center gap-2'>
                <button
                  type='button'
                  disabled={(step.id >= 3 && !prdPath) || (step.id > 3 && !toolsAllowLaterSteps)}
                  onClick={() => goToStep(step.id)}
                  className={cn(
                    'flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-small transition-colors disabled:cursor-not-allowed disabled:opacity-50',
                    isActive
                      ? 'bg-[var(--surface-5)] font-medium text-[var(--text-primary)]'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-body)]'
                  )}
                >
                  <span
                    className={cn(
                      'flex size-5 items-center justify-center rounded-full border text-caption',
                      isActive
                        ? 'border-[var(--text-primary)] font-medium text-[var(--text-primary)]'
                        : needsRedo
                          ? 'border-[var(--text-error)] text-[var(--text-error)]'
                          : isCompleted
                            ? 'border-[var(--brand-blue)] text-[var(--brand-blue)]'
                            : 'border-[var(--border)] text-[var(--text-muted)]'
                    )}
                  >
                    {step.id}
                  </span>
                  <span>{step.label}</span>
                  {needsRedo ? <span className='sr-only'>Needs update</span> : null}
                </button>
                {index < AGENT_BUILDER_STEPS.length - 1 && (
                  <div className='h-px w-5 bg-[var(--border)]' aria-hidden='true' />
                )}
              </div>
            )
          })}
        </nav>
      </header>

      <div className='flex items-center justify-between border-[var(--border)] border-b px-7 py-2.5'>
        <div className='flex items-center gap-1.5 text-caption'>
          <button
            type='button'
            onClick={() => router.push(`/workspace/${workspaceId}/agent-builder`)}
            className='text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)]'
          >
            Agents
          </button>
          <ChevronRight className='size-3 text-[var(--text-muted)]' />
          <span className='font-medium text-[var(--text-primary)]'>{breadcrumbName}</span>
        </div>

        {currentStep !== 6 ? (
          <div className='h-1 w-32 overflow-hidden rounded-full bg-[var(--surface-5)]'>
            <div
              className='h-full rounded-full bg-[var(--border)] transition-all'
              style={{ width: `${(currentStep / AGENT_BUILDER_STEPS.length) * 100}%` }}
            />
          </div>
        ) : null}
      </div>

      {currentStep === 2 && activeAgentId ? (
        <div className='flex min-h-0 w-full flex-1 overflow-hidden'>
          <main className='flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden'>
            <ClarifyChat
              workspaceId={workspaceId}
              agentId={activeAgentId}
              agentName={agentName || breadcrumbName}
              agentGoal={agentGoal}
              shouldAutoStart={shouldStartChat}
              isGeneratingPrd={isGeneratingPrd}
              hasPrd={Boolean(prdContent || prdPath)}
              workflowId={workflowId}
              staleFromStep={staleFromStep}
              onAutoStartHandled={() => setShouldStartChat(false)}
              onGeneratePrd={(acceptDefaults) =>
                void handleGeneratePrd({ regenerate: staleFromStep === 'prd', acceptDefaults })
              }
              toolsReady={toolsAllowLaterSteps}
              onContinueToTools={() => setCurrentStep(3)}
              isRecalculatingTools={refreshTools.isPending}
              onRecalculateTools={() =>
                refreshTools.mutate(
                  { agentId: activeAgentId, workspaceId },
                  { onSettled: () => setCurrentStep(3) }
                )
              }
              onContinueToAgent={() => goToStep(4)}
              onUpdateWorkflow={() => void handleCreateWorkflow({ updateFromPrd: true })}
              onContinueToTest={() => goToStep(5)}
              onRegenerateUi={() => {
                if (!toolsAllowLaterSteps) {
                  if (toolsKnownDisconnected) returnToTools()
                  return
                }
                setShouldGenerateUi(true)
                setCurrentStep(6)
              }}
              onOpenWorkflow={handleOpenWorkflow}
              onPrdUpdated={(updated) => {
                setGeneratedPrdResult((prev) => ({
                  prdPath: updated.prdPath,
                  fileName: updated.fileName,
                  content: updated.content,
                  status: prev?.status ?? agentStatus ?? 'PRD_GENERATED',
                }))
                void queryClient.invalidateQueries({
                  queryKey: ['agent-builder', 'prd', workspaceId, activeAgentId],
                })
                void queryClient.invalidateQueries({
                  queryKey: ['agent-builder', 'tools', workspaceId, activeAgentId],
                })
                void queryClient.invalidateQueries({
                  queryKey: ['agent-builder', 'detail', workspaceId, activeAgentId],
                })
                void queryClient.invalidateQueries({
                  queryKey: ['agent-builder', 'spec', workspaceId, activeAgentId],
                })
              }}
            />
          </main>
          {showPrdPanel && (
            <div className='flex h-full min-h-0 w-[46%] min-w-[380px] max-w-[720px] shrink-0 flex-col'>
              <PrdPreviewPanel
                fileName={prdFileName}
                prdPath={prdPath}
                content={prdContent}
                streamingThinking={streamingPrdThinking}
                streamingContent={streamingPrdContent}
                status={agentStatus}
                isLoading={prdQuery.isLoading}
                isGenerating={isGeneratingPrd}
                isSaving={updatePrd.isPending}
                onSave={specQuery.data?.spec ? undefined : handleSavePrd}
                spec={specQuery.data?.spec ?? null}
                specRevision={specQuery.data?.revision ?? 0}
                isSavingSpec={updateSpec.isPending}
                onSaveSpec={handleSaveSpec}
                error={prdStreamError ?? prdQuery.error?.message ?? null}
              />
            </div>
          )}
        </div>
      ) : currentStep === 6 && activeAgentId ? (
        <main className='flex min-h-0 flex-1 flex-col overflow-hidden'>
          {specQuery.isLoading ? (
            <div className='flex h-48 items-center justify-center'>
              <Loader className='size-5 animate-spin text-[var(--text-muted)]' />
            </div>
          ) : specQuery.data?.spec ? (
            <SpecUiStep
              workspaceId={workspaceId}
              agentId={activeAgentId}
              agentName={agentName || breadcrumbName}
              specRevision={specQuery.data.revision}
              staleFromStep={staleFromStep}
              spec={specQuery.data.spec}
              testCasesResult={testCasesQuery.data?.result ?? generateTestCases.data ?? null}
              schedule={
                specQuery.data.spec.class === 'background' && specQuery.data.spec.background
                  ? {
                      description: describeSchedule(specQuery.data.spec.background.schedule),
                      delivery: specQuery.data.spec.background.delivery?.to ?? null,
                      failureDelivery: specQuery.data.spec.background.failureDelivery?.to ?? null,
                      enabled: existingAgent.data?.agent.scheduleEnabled === true,
                    }
                  : null
              }
              autoGenerate={shouldGenerateUi}
              onAutoGenerateHandled={() => setShouldGenerateUi(false)}
            />
          ) : (
            <UiStep
              workspaceId={workspaceId}
              agentId={activeAgentId}
              agentName={agentName || breadcrumbName}
              agentGoal={agentGoal}
              prdContent={prdContent}
              deployResult={workflowApi}
              testCasesResult={testCasesQuery.data?.result ?? generateTestCases.data ?? null}
              sourcesLoading={uiSourcesLoading}
              savedUi={existingAgent.data?.agent.uiResult ?? null}
              autoGenerate={shouldGenerateUi}
              staleFromStep={staleFromStep}
              onAutoGenerateHandled={() => setShouldGenerateUi(false)}
            />
          )}
        </main>
      ) : (
        <main className='flex-1 overflow-y-auto px-7 py-10'>
          <div
            className={cn(
              currentStep === 3 || currentStep === 4 || currentStep === 5
                ? 'w-full'
                : 'max-w-[760px]'
            )}
          >
            {agentId && existingAgent.isLoading ? (
              <div className='flex h-48 items-center justify-center'>
                <Loader className='size-5 animate-spin text-[var(--text-muted)]' />
              </div>
            ) : agentId && existingAgent.error ? (
              <div className='rounded-lg border border-[var(--border)] bg-[var(--surface-5)] p-4 text-[var(--text-error)] text-small'>
                {existingAgent.error.message}
              </div>
            ) : currentStep === 1 ? (
              <>
                <h1 className='text-2xl text-[var(--text-primary)] tracking-tight'>
                  <span className='font-semibold'>What should your agent</span>{' '}
                  <span className='font-normal'>do for you?</span>
                </h1>
                <p className='mt-2 text-[var(--text-muted)] text-sm'>
                  Give your agent a name and describe what you want it to accomplish.
                </p>

                <div className='mt-8 flex flex-col gap-6'>
                  <div className='flex flex-col gap-2'>
                    <div className='flex flex-col gap-0.5'>
                      <label
                        htmlFor='agent-builder-name'
                        className='font-semibold text-[var(--text-primary)] text-small'
                      >
                        Agent name
                      </label>
                      <p className='text-[var(--text-muted)] text-caption'>
                        Shown in your workspace and in notifications it sends.
                      </p>
                    </div>
                    <ChipInput
                      id='agent-builder-name'
                      value={agentName}
                      onChange={(e) => setAgentName(e.target.value)}
                      placeholder='e.g. Meeting summarizer'
                      className='w-full'
                    />
                  </div>

                  <div className='flex flex-col gap-2'>
                    <div className='flex flex-col gap-0.5'>
                      <label
                        htmlFor='agent-builder-goal'
                        className='font-semibold text-[var(--text-primary)] text-small'
                      >
                        Describe the goal in your own words
                      </label>
                      <p className='text-[var(--text-muted)] text-caption'>
                        Be specific about what it should monitor, analyze, or deliver.
                      </p>
                    </div>
                    <ChipTextarea
                      id='agent-builder-goal'
                      value={agentGoal}
                      onChange={(e) => setAgentGoal(e.target.value)}
                      placeholder='e.g. Turns meeting transcripts into structured notes, key decisions, and action items with owners.'
                      rows={4}
                      className='w-full'
                    />
                  </div>

                  {mutationError && (
                    <p className='text-[var(--text-error)] text-caption'>{mutationError.message}</p>
                  )}
                </div>
              </>
            ) : currentStep === 3 && activeAgentId ? (
              <ToolsStep
                workspaceId={workspaceId}
                agentId={activeAgentId}
                agentName={agentName || breadcrumbName}
                workflowId={workflowId}
                isCreatingWorkflow={isCreatingWorkflow}
                staleFromStep={staleFromStep}
                returnedForDisconnect={returnedForDisconnect}
                onGoToClarify={() => setCurrentStep(2)}
                onCreateWorkflow={() => void handleCreateWorkflow()}
                onUpdateWorkflow={() => void handleCreateWorkflow({ updateFromPrd: true })}
                onViewWorkflow={() => goToStep(4)}
                onOpenWorkflow={handleOpenWorkflow}
              />
            ) : currentStep === 4 && activeAgentId ? (
              <AgentStep
                workspaceId={workspaceId}
                agentName={agentName || breadcrumbName}
                workflowId={workflowId}
                workflowSummary={createdWorkflowResult?.summary ?? null}
                workflowThinking={
                  isCreatingWorkflow
                    ? streamingWorkflowThinking
                    : (createdWorkflowResult?.thinking ?? (streamingWorkflowThinking || null))
                }
                workflowSteps={streamingWorkflowSteps}
                isCreatingWorkflow={isCreatingWorkflow}
                workflowError={workflowStreamError ?? savedBuildError}
                verify={createdWorkflowResult?.verify ?? null}
                deployBlockedReason={
                  isCreatingWorkflow || !existingAgent.data?.agent
                    ? null
                    : (runBlockedReason({
                        buildStatus: existingAgent.data.agent.buildStatus ?? null,
                        staleFromStep,
                        scheduleEnabled: existingAgent.data.agent.scheduleEnabled === true,
                      })?.message ?? null)
                }
                isDeploying={deployAndTest.isPending}
                deployError={deployAndTest.error?.message ?? null}
                deployResult={deployAndTest.data ?? deployResultQuery.data?.result ?? null}
                hasLaterResults={Boolean(
                  deployAndTest.data ??
                    existingAgent.data?.agent.deployResult ??
                    testCasesQuery.data?.result ??
                    generateTestCases.data ??
                    existingAgent.data?.agent.uiResult
                )}
                onRetryCreateWorkflow={() => void handleCreateWorkflow()}
                onFixWorkflow={(fixInstructions) => {
                  const activeDeploy = deployAndTest.data ?? deployResultQuery.data?.result ?? null
                  const deployFailure =
                    deployAndTest.error?.message ??
                    (activeDeploy && !isSuccessfulDeploy(activeDeploy)
                      ? (activeDeploy.error ??
                        `HTTP ${activeDeploy.executeStatus}: ${activeDeploy.responseBody}`)
                      : undefined)
                  const parts = [
                    fixInstructions ? `User Fix Instructions:\n${fixInstructions}` : '',
                    deployFailure ? `Last Deploy/Execution Error:\n${deployFailure}` : '',
                  ].filter(Boolean)
                  const rawErrorContext = parts.length > 0 ? parts.join('\n\n') : undefined
                  const errorContext = rawErrorContext ? rawErrorContext.slice(0, 8000) : undefined
                  void handleCreateWorkflow({ fix: true, errorContext })
                }}
                staleFromStep={staleFromStep}
                onResolveStale={handleResolveStale}
                onDeployAndTest={handleDeployAndTest}
                onContinueToTest={() => goToStep(5)}
              />
            ) : currentStep === 5 && activeAgentId ? (
              <TestStep
                workspaceId={workspaceId}
                agentId={activeAgentId}
                agentName={agentName || breadcrumbName}
                workflowId={workflowId}
                deploySucceeded={isSuccessfulDeploy(testDeploy) && !failedLinkedDeploy(testDeploy)}
                spec={specQuery.data?.spec ?? null}
                specRevision={specQuery.data?.revision ?? null}
                specRefreshing={specQuery.isFetching}
                isLoadingExisting={testCasesQuery.isLoading}
                isGeneratingTestCases={generateTestCases.isPending}
                testCasesError={generateTestCases.error?.message ?? null}
                testCasesResult={testCasesQuery.data?.result ?? generateTestCases.data ?? null}
                staleFromStep={staleFromStep}
                onResolveStale={handleResolveStale}
                onGenerateTestCases={handleGenerateTestCases}
                onOpenWorkflow={handleOpenWorkflow}
                onGenerateUi={() => {
                  if (!toolsAllowLaterSteps) {
                    if (toolsKnownDisconnected) returnToTools()
                    return
                  }
                  if (
                    testsBlockUi({
                      spec: specQuery.data?.spec ?? null,
                      staleFromStep,
                      testCasesResult:
                        testCasesQuery.data?.result ?? generateTestCases.data ?? null,
                    })
                  ) {
                    return
                  }
                  if (!existingAgent.data?.agent.uiResult) {
                    setShouldGenerateUi(true)
                  }
                  setCurrentStep(6)
                }}
              />
            ) : (
              <div className='flex flex-col gap-2'>
                <h1 className='font-semibold text-2xl text-[var(--text-primary)] tracking-tight'>
                  {AGENT_BUILDER_STEPS[currentStep - 1]?.label}
                </h1>
                <p className='text-[var(--text-muted)] text-sm'>
                  {agentName
                    ? `Configuring "${agentName}".`
                    : 'Complete step 1 to define your agent purpose.'}
                </p>
              </div>
            )}
          </div>
        </main>
      )}

      {currentStep === 1 && (
        <footer className='flex items-center justify-between border-[var(--border)] border-t px-7 py-4'>
          <Button variant='outline' onClick={handleBack}>
            Back
          </Button>
          <Button variant='primary' disabled={!canContinue} onClick={handleContinue}>
            {isSaving ? 'Saving...' : 'Continue'}
          </Button>
        </footer>
      )}
    </div>
  )
}
