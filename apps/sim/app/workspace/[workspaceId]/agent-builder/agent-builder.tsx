'use client'

import { useEffect, useRef, useState } from 'react'
import { Button, ChipInput, ChipTextarea, cn, Loader } from '@sim/emcn'
import { ChevronRight, PanelLeft } from '@sim/emcn/icons'
import { useQueryClient } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import { type AgentBuilderStaleStep, staleStepNumber } from '@/lib/agent-builder/stale-step'
import { caseFailedUnexpectedly } from '@/lib/agent-builder/test-cases'
import { AgentStep } from '@/app/workspace/[workspaceId]/agent-builder/agent-step'
import { ClarifyChat } from '@/app/workspace/[workspaceId]/agent-builder/clarify-chat'
import type { HarnessActivityItem } from '@/app/workspace/[workspaceId]/agent-builder/harness-activity'
import { HarnessChat } from '@/app/workspace/[workspaceId]/agent-builder/harness-chat'
import { PrdPreviewPanel } from '@/app/workspace/[workspaceId]/agent-builder/prd-preview-panel'
import { TestStep } from '@/app/workspace/[workspaceId]/agent-builder/test-step'
import { ToolsStep } from '@/app/workspace/[workspaceId]/agent-builder/tools-step'
import { UiStep } from '@/app/workspace/[workspaceId]/agent-builder/ui-step'
import {
  useAgentBuilder,
  useAgentBuilderDeployResult,
  useAgentBuilderPrd,
  useAgentBuilderTestCases,
  useAgentBuilderTools,
  useCreateAgentBuilder,
  useDeployAndTestAgentBuilder,
  useGenerateAgentBuilderTestCases,
  useUpdateAgentBuilder,
  useUpdateAgentBuilderPrd,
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
  const [currentStep, setCurrentStep] = useState<number>(1)
  const [agentName, setAgentName] = useState('')
  const [agentGoal, setAgentGoal] = useState('')
  const [activeAgentId, setActiveAgentId] = useState<string | undefined>(agentId)
  const [initialized, setInitialized] = useState(!agentId)
  const [shouldStartChat, setShouldStartChat] = useState(false)
  const [shouldGenerateUi, setShouldGenerateUi] = useState(false)
  const [isGeneratingPrd, setIsGeneratingPrd] = useState(false)
  const [streamingPrdThinking, setStreamingPrdThinking] = useState('')
  const [streamingPrdContent, setStreamingPrdContent] = useState('')
  const [prdStreamError, setPrdStreamError] = useState<string | null>(null)
  const [generatedPrdResult, setGeneratedPrdResult] = useState<{
    prdPath: string
    fileName: string
    content: string
    status: string
    confirmed?: boolean
  } | null>(null)
  const [isCreatingWorkflow, setIsCreatingWorkflow] = useState(false)
  const [streamingWorkflowThinking, setStreamingWorkflowThinking] = useState('')
  const [streamingWorkflowSteps, setStreamingWorkflowSteps] = useState<string[]>([])
  const [harnessActivity, setHarnessActivity] = useState<HarnessActivityItem[]>([])
  const [workflowStreamError, setWorkflowStreamError] = useState<string | null>(null)
  const [createdWorkflowResult, setCreatedWorkflowResult] = useState<{
    workflowId: string
    status: string
    summary: string
    thinking?: string
  } | null>(null)

  const existingAgent = useAgentBuilder(workspaceId, agentId)
  const createAgentBuilder = useCreateAgentBuilder()
  const updateAgentBuilder = useUpdateAgentBuilder()
  const updatePrd = useUpdateAgentBuilderPrd()
  const deployAndTest = useDeployAndTestAgentBuilder()
  const generateTestCases = useGenerateAgentBuilderTestCases()
  const prdQuery = useAgentBuilderPrd(
    workspaceId,
    activeAgentId,
    Boolean(
      activeAgentId &&
        (currentStep === 2 || currentStep === 4 || currentStep === 5 || currentStep === 6)
    )
  )
  const deployResultQuery = useAgentBuilderDeployResult(
    workspaceId,
    activeAgentId,
    Boolean(activeAgentId && (currentStep === 4 || currentStep === 5 || currentStep === 6))
  )
  const testCasesQuery = useAgentBuilderTestCases(
    workspaceId,
    activeAgentId,
    Boolean(activeAgentId && (currentStep === 4 || currentStep === 5 || currentStep === 6))
  )
  const toolsQuery = useAgentBuilderTools(workspaceId, activeAgentId, Boolean(activeAgentId))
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
      const nextStep = stale
        ? staleStepNumber(stale)
        : status === 'UI_GENERATED' || stage === 'UI_GENERATED' || Boolean(agent.uiResult)
          ? 6
          : status === 'DEPLOYED' ||
              stage === 'DEPLOYED' ||
              status === 'WORKFLOW_CREATED' ||
              stage === 'WORKFLOW_CREATED' ||
              Boolean(agent.workflowId)
            ? 4
            : status === 'PRD_GENERATED' || stage === 'PRD_GENERATED' || Boolean(agent.prdPath)
              ? 3
              : stage === 'CONVERSATION_STARTED' || Boolean(agent.conversationId)
                ? 2
                : 1

      setCurrentStep(nextStep)
      setInitialized(true)
    }
  }, [agentId, existingAgent.data, initialized])

  const isSaving = createAgentBuilder.isPending || updateAgentBuilder.isPending
  const mutationError = updateAgentBuilder.error ?? createAgentBuilder.error

  const prdContent = generatedPrdResult?.content ?? prdQuery.data?.content ?? null
  const prdConfirmed = Boolean(generatedPrdResult?.confirmed ?? prdQuery.data?.confirmed)
  const savedDeploy =
    existingAgent.data?.agent.status === 'DEPLOYED'
      ? existingAgent.data.agent.deployResult
      : null
  const workflowApi =
    deployAndTest.data ??
    deployResultQuery.data?.result ??
    (savedDeploy
      ? {
          apiKeyName: savedDeploy.apiKeyName,
          curlCommand: savedDeploy.curlCommand,
          executeStatus: savedDeploy.executeStatus,
          responseBody: '',
          linkedWorkflows: savedDeploy.linkedWorkflows ?? [],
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
  const staleFromStep: AgentBuilderStaleStep | null =
    existingAgent.data?.agent.staleFromStep ?? null
  const showPrdPanel = Boolean(
    currentStep === 2 &&
      activeAgentId &&
      (isGeneratingPrd || prdContent || prdPath || prdStreamError)
  )

  const handleGeneratePrd = async (options?: { regenerate?: boolean }) => {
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
        }),
      })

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
            confirmed?: boolean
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
              confirmed: event.confirmed === true,
            })
            queryClient.setQueryData(['agent-builder', 'prd', workspaceId, activeAgentId], {
              prdPath: event.prdPath,
              fileName: event.fileName,
              content: event.content,
              confirmed: event.confirmed === true,
            })
            void queryClient.invalidateQueries({
              queryKey: ['agent-builder', 'detail', workspaceId, activeAgentId],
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

  const handleConfirmPrd = async () => {
    if (!activeAgentId) return
    try {
      const saved = await updatePrd.mutateAsync({
        agentId: activeAgentId,
        workspaceId,
        confirm: true,
      })
      setGeneratedPrdResult((prev) => ({
        prdPath: saved.prdPath,
        fileName: saved.fileName,
        content: saved.content,
        status: prev?.status ?? agentStatus ?? 'PRD_GENERATED',
        confirmed: true,
      }))
      setPrdStreamError(null)
      void queryClient.invalidateQueries({
        queryKey: ['agent-builder', 'prd', workspaceId, activeAgentId],
      })
      void queryClient.invalidateQueries({
        queryKey: ['agent-builder', 'tools', workspaceId, activeAgentId],
      })
      setCurrentStep(3)
    } catch (err) {
      setPrdStreamError(err instanceof Error ? err.message : 'Failed to confirm PRD')
    }
  }

  const executedTestCases = testCasesQuery.data?.result ?? generateTestCases.data ?? null
  const leftoverBlocksUi = executedTestCases?.harness
    ? executedTestCases.harness.leftover.length > 0
    : Boolean(executedTestCases?.testCases.some((item) => caseFailedUnexpectedly(item)))

  const goToStep = (stepId: number) => {
    if (stepId > 2 && !prdConfirmed) {
      setCurrentStep(2)
      return
    }
    if (stepId > 3 && !toolsAllowLaterSteps) {
      if (toolsKnownDisconnected) setCurrentStep(3)
      return
    }
    if (stepId >= 5 && (!workflowApi?.curlCommand.trim() || leftoverBlocksUi)) {
      if (!workflowApi?.curlCommand.trim()) setCurrentStep(4)
      else setCurrentStep(5)
      return
    }
    if (stepId === 6 && (!workflowApi?.curlCommand.trim() || leftoverBlocksUi)) {
      if (!workflowApi?.curlCommand.trim()) setCurrentStep(4)
      else setCurrentStep(5)
      return
    }
    setCurrentStep(stepId)
  }

  useEffect(() => {
    if (currentStep > 2 && prdQuery.isSuccess && !prdConfirmed) {
      setCurrentStep(2)
    }
  }, [currentStep, prdConfirmed, prdQuery.isSuccess])

  useEffect(() => {
    if (toolsKnownDisconnected && currentStep > 3) {
      setCurrentStep(3)
    }
  }, [currentStep, toolsKnownDisconnected])

  useEffect(() => {
    if (currentStep !== 6 || !leftoverBlocksUi) return
    if (existingAgent.data?.agent.uiResult) return
    setCurrentStep(5)
  }, [currentStep, existingAgent.data?.agent.uiResult, leftoverBlocksUi])

  const handleCreateWorkflow = async (options?: {
    fix?: boolean
    errorContext?: string
    updateFromPrd?: boolean
    stay?: boolean
  }) => {
    if (!activeAgentId || isCreatingWorkflow) return
    if (!toolsAllowLaterSteps) {
      if (toolsKnownDisconnected) setCurrentStep(3)
      return
    }
    if (!options?.stay) setCurrentStep(4)
    setIsCreatingWorkflow(true)
    setStreamingWorkflowThinking('')
    setHarnessActivity([])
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

    const maxAttempts = 3
    try {
      for (let attempt = 1; attempt <= maxAttempts; attempt++) {
        if (attempt > 1) {
          setStreamingWorkflowSteps((prev) => [
            ...prev,
            `Retrying workflow ${options?.fix ? 'fix' : 'generation'} (attempt ${attempt} of ${maxAttempts})...`,
          ])
          await new Promise((resolve) => window.setTimeout(resolve, 2000))
        }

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
            throw new Error(`Request failed (${response.status})`)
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
              toolCallId?: string
              toolName?: string
              args?: Record<string, unknown>
              success?: boolean
              result?: string
            }

            if (event.type === 'thinking' && event.content) {
              fullThinking += event.content
              setStreamingWorkflowThinking(fullThinking)
            } else if (event.type === 'tool_call_start' && event.toolCallId && event.toolName) {
              const toolCallId = event.toolCallId
              const toolName = event.toolName
              setHarnessActivity((prev) => [
                ...prev,
                {
                  id: toolCallId,
                  toolName,
                  args: event.args,
                  status: 'running',
                },
              ])
            } else if (event.type === 'tool_call_result' && event.toolCallId) {
              const toolCallId = event.toolCallId
              setHarnessActivity((prev) =>
                prev.map((item) =>
                  item.id === toolCallId
                    ? {
                        ...item,
                        status: event.success ? 'success' : 'error',
                        result: event.result,
                      }
                    : item
                )
              )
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
              })
              void queryClient.invalidateQueries({
                queryKey: ['agent-builder', 'detail', workspaceId, activeAgentId],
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

          if (completed) {
            setWorkflowStreamError(null)
            return
          }
          throw new Error('Workflow generation ended before completion')
        } catch (err) {
          if (attempt === maxAttempts) {
            setWorkflowStreamError(
              err instanceof Error ? err.message : 'Failed to generate workflow'
            )
          }
        }
      }
    } finally {
      setIsCreatingWorkflow(false)
    }
  }

  const handleDeployAndTest = (options?: { regenerate?: boolean; stay?: boolean }) => {
    if (!activeAgentId || deployAndTest.isPending) return
    if (!toolsAllowLaterSteps) {
      if (toolsKnownDisconnected) setCurrentStep(3)
      return
    }
    const regenerate = options?.regenerate === true
    if (!options?.stay) setCurrentStep(4)
    deployAndTest.mutate(
      { agentId: activeAgentId, workspaceId, regenerate },
      {
        onSuccess: () => {
          // Stay on Agent after regenerate so the new curl/response can be reviewed.
          if (!regenerate && !options?.stay) {
            goToStep(5)
          }
        },
      }
    )
  }

  const handleGenerateTestCases = () => {
    if (!activeAgentId || generateTestCases.isPending) return
    if (!workflowApi?.curlCommand.trim()) return
    generateTestCases.mutate({ agentId: activeAgentId, workspaceId })
  }

  const handleOpenWorkflow = (targetWorkflowId: string) => {
    if (!toolsAllowLaterSteps) return
    router.push(`/workspace/${workspaceId}/w/${targetWorkflowId}`)
  }

  const handleResolveStale = () => {
    if (staleFromStep === 'prd') setCurrentStep(2)
    else if (staleFromStep === 'tools') setCurrentStep(3)
    else if (staleFromStep === 'workflow') void handleCreateWorkflow({ updateFromPrd: true })
  }

  const repairStartedRef = useRef(false)
  const testStartedRef = useRef(false)
  const needsWorkflowRepair = existingAgent.data?.agent.needsWorkflowRepair === true

  useEffect(() => {
    if (currentStep !== 4) {
      repairStartedRef.current = false
      return
    }
    if (
      repairStartedRef.current ||
      isCreatingWorkflow ||
      !toolsAllowLaterSteps ||
      !(staleFromStep === 'workflow' || needsWorkflowRepair)
    ) {
      return
    }
    repairStartedRef.current = true
    void handleCreateWorkflow({ updateFromPrd: true })
  }, [
    currentStep,
    isCreatingWorkflow,
    needsWorkflowRepair,
    staleFromStep,
    toolsAllowLaterSteps,
  ])

  useEffect(() => {
    if (currentStep !== 5) {
      testStartedRef.current = false
      return
    }
    if (
      testStartedRef.current ||
      generateTestCases.isPending ||
      testCasesQuery.isLoading ||
      testCasesQuery.data?.result ||
      !workflowApi?.curlCommand.trim() ||
      staleFromStep === 'prd' ||
      staleFromStep === 'tools' ||
      staleFromStep === 'workflow'
    ) {
      return
    }
    testStartedRef.current = true
    handleGenerateTestCases()
  }, [
    currentStep,
    generateTestCases.isPending,
    staleFromStep,
    testCasesQuery.data?.result,
    testCasesQuery.isLoading,
    workflowApi?.curlCommand,
  ])

  const handleHarnessTurnComplete = async (result: { needsRedeploy: boolean }) => {
    if (!activeAgentId) return
    void queryClient.invalidateQueries({
      queryKey: ['agent-builder', 'detail', workspaceId, activeAgentId],
    })
    void queryClient.invalidateQueries({
      queryKey: ['agent-builder', 'prd', workspaceId, activeAgentId],
    })
    void queryClient.invalidateQueries({
      queryKey: ['agent-builder', 'test-cases', workspaceId, activeAgentId],
    })
    void queryClient.invalidateQueries({
      queryKey: ['workflows'],
    })
    if (!result.needsRedeploy) return

    const stayOnTest = currentStep === 5
    const detail = await existingAgent.refetch()
    const stale = detail.data?.agent.staleFromStep ?? null
    if (stale === 'tools') {
      setCurrentStep(3)
      return
    }
    if (stale === 'workflow' || detail.data?.agent.needsWorkflowRepair) {
      await handleCreateWorkflow({ updateFromPrd: true, stay: stayOnTest })
    }
    await deployAndTest.mutateAsync({
      agentId: activeAgentId,
      workspaceId,
      regenerate: true,
    })
    if (stayOnTest) {
      setCurrentStep(5)
    }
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
        ? Boolean(prdContent) && prdConfirmed
        : currentStep === 3
          ? toolsAllowLaterSteps
          : currentStep === 4
            ? Boolean(workflowApi?.curlCommand.trim()) && !leftoverBlocksUi
            : currentStep === 5
              ? !leftoverBlocksUi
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
                  disabled={
                    (step.id > 2 && !prdConfirmed) ||
                    (step.id > 3 && !toolsAllowLaterSteps) ||
                    (step.id === 6 && (!workflowApi?.curlCommand.trim() || leftoverBlocksUi))
                  }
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

        <button
          type='button'
          aria-label='Toggle panel'
          className='flex size-7 items-center justify-center rounded-md text-[var(--text-icon)] transition-colors hover:bg-[var(--surface-5)] hover:text-[var(--text-primary)]'
        >
          <PanelLeft className='size-[14px]' />
        </button>
      </header>

      {currentStep !== 6 && (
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

          <div className='h-1 w-32 overflow-hidden rounded-full bg-[var(--surface-5)]'>
            <div
              className='h-full rounded-full bg-[var(--border)] transition-all'
              style={{ width: `${(currentStep / AGENT_BUILDER_STEPS.length) * 100}%` }}
            />
          </div>
        </div>
      )}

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
              prdConfirmed={prdConfirmed}
              workflowId={workflowId}
              staleFromStep={staleFromStep}
              onAutoStartHandled={() => setShouldStartChat(false)}
              onGeneratePrd={() => void handleGeneratePrd({ regenerate: staleFromStep === 'prd' })}
              toolsReady={toolsAllowLaterSteps}
              onContinueToTools={() => {
                if (!prdConfirmed) return
                setCurrentStep(3)
              }}
              onUpdateWorkflow={() => void handleCreateWorkflow({ updateFromPrd: true })}
              onContinueToTest={() => goToStep(5)}
              onRegenerateUi={() => {
                if (!toolsAllowLaterSteps) {
                  if (toolsKnownDisconnected) setCurrentStep(3)
                  return
                }
                if (leftoverBlocksUi) {
                  goToStep(5)
                  return
                }
                setShouldGenerateUi(true)
                goToStep(6)
              }}
              onOpenWorkflow={handleOpenWorkflow}
              onPrdUpdated={(updated) => {
                setGeneratedPrdResult((prev) => ({
                  prdPath: updated.prdPath,
                  fileName: updated.fileName,
                  content: updated.content,
                  status: prev?.status ?? agentStatus ?? 'PRD_GENERATED',
                  confirmed: false,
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
                confirmed={prdConfirmed}
                onConfirm={handleConfirmPrd}
                error={prdStreamError ?? prdQuery.error?.message ?? null}
              />
            </div>
          )}
        </div>
      ) : (currentStep === 4 || currentStep === 5) && activeAgentId ? (
        <div className='flex min-h-0 w-full flex-1 overflow-hidden'>
          <main className='min-h-0 min-w-0 flex-1 overflow-y-auto px-7 py-10'>
            {agentId && existingAgent.isLoading ? (
              <div className='flex h-48 items-center justify-center'>
                <Loader className='size-5 animate-spin text-[var(--text-muted)]' />
              </div>
            ) : agentId && existingAgent.error ? (
              <div className='rounded-lg border border-[var(--border)] bg-[var(--surface-5)] p-4 text-[var(--text-error)] text-small'>
                {existingAgent.error.message}
              </div>
            ) : currentStep === 4 ? (
              <AgentStep
                workspaceId={workspaceId}
                agentName={agentName || breadcrumbName}
                workflowId={workflowId}
                workflows={existingAgent.data?.agent.workflows}
                workflowSummary={createdWorkflowResult?.summary ?? null}
                workflowThinking={
                  isCreatingWorkflow
                    ? streamingWorkflowThinking
                    : (createdWorkflowResult?.thinking ?? (streamingWorkflowThinking || null))
                }
                workflowSteps={streamingWorkflowSteps}
                harnessActivity={harnessActivity}
                testCasesResult={testCasesQuery.data?.result ?? generateTestCases.data ?? null}
                isCreatingWorkflow={isCreatingWorkflow}
                workflowError={workflowStreamError}
                isDeploying={deployAndTest.isPending}
                deployError={deployAndTest.error?.message ?? null}
                deployResult={deployAndTest.data ?? deployResultQuery.data?.result ?? null}
                onRetryCreateWorkflow={() => void handleCreateWorkflow()}
                staleFromStep={staleFromStep}
                onResolveStale={handleResolveStale}
                onDeployAndTest={handleDeployAndTest}
                onContinueToTest={() => goToStep(5)}
              />
            ) : (
              <TestStep
                agentName={agentName || breadcrumbName}
                workflowId={workflowId}
                isLoadingExisting={testCasesQuery.isLoading}
                isGeneratingTestCases={generateTestCases.isPending}
                testCasesError={generateTestCases.error?.message ?? null}
                testCasesResult={testCasesQuery.data?.result ?? generateTestCases.data ?? null}
                staleFromStep={staleFromStep}
                onResolveStale={handleResolveStale}
                onGenerateTestCases={handleGenerateTestCases}
                canGenerateUi={Boolean(workflowApi?.curlCommand.trim()) && !leftoverBlocksUi}
                deployed={Boolean(workflowApi?.curlCommand.trim())}
                onGenerateUi={() => {
                  if (!toolsAllowLaterSteps) {
                    if (toolsKnownDisconnected) setCurrentStep(3)
                    return
                  }
                  if (!workflowApi?.curlCommand.trim()) {
                    goToStep(4)
                    return
                  }
                  if (leftoverBlocksUi) {
                    return
                  }
                  if (!existingAgent.data?.agent.uiResult) {
                    setShouldGenerateUi(true)
                  }
                  setCurrentStep(6)
                }}
              />
            )}
          </main>
          {currentStep === 4 || workflowId ? (
            <HarnessChat
              workspaceId={workspaceId}
              agentId={activeAgentId}
              disabled={
                currentStep === 4
                  ? isCreatingWorkflow || deployAndTest.isPending
                  : generateTestCases.isPending
              }
              onTurnComplete={(result) => void handleHarnessTurnComplete(result)}
            />
          ) : null}
        </div>
      ) : currentStep === 6 && activeAgentId ? (
        <main className='flex min-h-0 flex-1 flex-col overflow-hidden'>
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
            onRetestWorkflow={async () => {
              if (!activeAgentId) return null
              const result = await generateTestCases.mutateAsync({
                agentId: activeAgentId,
                workspaceId,
              })
              return result
            }}
          />
        </main>
      ) : (
        <main className='flex-1 overflow-y-auto px-7 py-10'>
          <div
            className={cn(
              currentStep === 3 ? 'w-full' : 'max-w-[760px]'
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
                onCreateWorkflow={() => void handleCreateWorkflow()}
                onUpdateWorkflow={() => void handleCreateWorkflow({ updateFromPrd: true })}
                onViewWorkflow={() => goToStep(4)}
                onOpenWorkflow={handleOpenWorkflow}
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
