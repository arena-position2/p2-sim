import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { RequirementExample } from '@/lib/agent-builder/requirements'
import type { AgentSpec } from '@/lib/agent-builder/spec'
import { requestJson } from '@/lib/api/client/request'
import {
  type AgentBuilderChatBody,
  type AgentBuilderUiResult,
  type CreateAgentBuilderBody,
  compileAgentBuilderUiContract,
  createAgentBuilderContract,
  createAgentBuilderWorkflowContract,
  deleteAgentBuilderContract,
  deployAndTestAgentBuilderContract,
  generateAgentBuilderPrdContract,
  generateAgentBuilderRequirementExamplesContract,
  generateAgentBuilderTestCasesContract,
  getAgentBuilderChatContract,
  getAgentBuilderContract,
  getAgentBuilderPrdContract,
  getAgentBuilderScheduleContract,
  getAgentBuilderSpecContract,
  getAgentBuilderTestCasesContract,
  getAgentBuilderToolsContract,
  getAgentBuilderUiContract,
  getDeployAndTestAgentBuilderContract,
  listAgentBuildersContract,
  listAgentBuilderUiVersionsContract,
  postAgentBuilderChatContract,
  restoreAgentBuilderUiVersionContract,
  reviseAgentBuilderUiContract,
  type SaveAgentBuilderUiBody,
  saveAgentBuilderRequirementExamplesContract,
  saveAgentBuilderUiContract,
  setAgentBuilderScheduleContract,
  type UpdateAgentBuilderBody,
  type UpdateAgentBuilderTestCaseBody,
  updateAgentBuilderContract,
  updateAgentBuilderPrdContract,
  updateAgentBuilderSpecContract,
  updateAgentBuilderTestCaseContract,
} from '@/lib/api/contracts/agent-builder'
import type { ContractJsonResponse } from '@/lib/api/contracts/types'

export const agentBuilderKeys = {
  all: ['agent-builder'] as const,
  list: (workspaceId: string) => [...agentBuilderKeys.all, 'list', workspaceId] as const,
  detail: (workspaceId: string, agentId: string) =>
    [...agentBuilderKeys.all, 'detail', workspaceId, agentId] as const,
  chat: (workspaceId: string, agentId: string) =>
    [...agentBuilderKeys.all, 'chat', workspaceId, agentId] as const,
  prd: (workspaceId: string, agentId: string) =>
    [...agentBuilderKeys.all, 'prd', workspaceId, agentId] as const,
  spec: (workspaceId: string, agentId: string) =>
    [...agentBuilderKeys.all, 'spec', workspaceId, agentId] as const,
  tools: (workspaceId: string, agentId: string) =>
    [...agentBuilderKeys.all, 'tools', workspaceId, agentId] as const,
  deployResult: (workspaceId: string, agentId: string) =>
    [...agentBuilderKeys.all, 'deploy-result', workspaceId, agentId] as const,
  testCases: (workspaceId: string, agentId: string) =>
    [...agentBuilderKeys.all, 'test-cases', workspaceId, agentId] as const,
  ui: (workspaceId: string, agentId: string) =>
    [...agentBuilderKeys.all, 'ui', workspaceId, agentId] as const,
  uiVersions: (workspaceId: string, agentId: string) =>
    [...agentBuilderKeys.all, 'ui-versions', workspaceId, agentId] as const,
  schedule: (workspaceId: string, agentId: string) =>
    [...agentBuilderKeys.all, 'schedule', workspaceId, agentId] as const,
}

const AGENT_BUILDER_SCHEDULE_STALE_TIME = 30 * 1000

/** A background agent's schedule, next run, and recent runs; refreshed while the page is open. */
export function useAgentBuilderSchedule(workspaceId: string, agentId: string, enabled: boolean) {
  return useQuery({
    queryKey: agentBuilderKeys.schedule(workspaceId, agentId),
    queryFn: ({ signal }) =>
      requestJson(getAgentBuilderScheduleContract, {
        params: { agentId },
        query: { workspaceId },
        signal,
      }),
    enabled: Boolean(workspaceId && agentId && enabled),
    staleTime: AGENT_BUILDER_SCHEDULE_STALE_TIME,
    refetchInterval: 60_000,
  })
}

export function useAgentBuilders(workspaceId: string) {
  return useQuery({
    queryKey: agentBuilderKeys.list(workspaceId),
    queryFn: ({ signal }) =>
      requestJson(listAgentBuildersContract, { query: { workspaceId }, signal }),
    enabled: Boolean(workspaceId),
  })
}

export function useAgentBuilder(workspaceId: string, agentId?: string) {
  return useQuery({
    queryKey: agentBuilderKeys.detail(workspaceId, agentId ?? ''),
    queryFn: ({ signal }) =>
      requestJson(getAgentBuilderContract, {
        params: { agentId: agentId ?? '' },
        query: { workspaceId },
        signal,
      }),
    enabled: Boolean(workspaceId && agentId),
  })
}

export function useCreateAgentBuilder() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (body: CreateAgentBuilderBody) => requestJson(createAgentBuilderContract, { body }),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({
        queryKey: agentBuilderKeys.list(variables.workspaceId),
      })
    },
  })
}

export function useUpdateAgentBuilder() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ agentId, body }: { agentId: string; body: UpdateAgentBuilderBody }) =>
      requestJson(updateAgentBuilderContract, { params: { agentId }, body }),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({
        queryKey: agentBuilderKeys.list(variables.body.workspaceId),
      })
      void queryClient.invalidateQueries({
        queryKey: agentBuilderKeys.detail(variables.body.workspaceId, variables.agentId),
      })
    },
  })
}

export function useDeleteAgentBuilder() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ agentId, workspaceId }: { agentId: string; workspaceId: string }) =>
      requestJson(deleteAgentBuilderContract, {
        params: { agentId },
        query: { workspaceId },
      }),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({
        queryKey: agentBuilderKeys.list(variables.workspaceId),
      })
      queryClient.removeQueries({
        queryKey: agentBuilderKeys.detail(variables.workspaceId, variables.agentId),
      })
    },
  })
}

export function useAgentBuilderChat(workspaceId: string, agentId?: string) {
  return useQuery({
    queryKey: agentBuilderKeys.chat(workspaceId, agentId ?? ''),
    queryFn: ({ signal }) =>
      requestJson(getAgentBuilderChatContract, {
        params: { agentId: agentId ?? '' },
        query: { workspaceId },
        signal,
      }),
    enabled: Boolean(workspaceId && agentId),
    refetchOnWindowFocus: false,
  })
}

export function useSendAgentBuilderChat() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ agentId, body }: { agentId: string; body: AgentBuilderChatBody }) =>
      requestJson(postAgentBuilderChatContract, { params: { agentId }, body }),
    onSuccess: (data, variables) => {
      queryClient.setQueryData(
        agentBuilderKeys.chat(variables.body.workspaceId, variables.agentId),
        {
          conversationId: data.conversationId,
          currentStage: data.currentStage,
          messages: data.messages,
          readyForPrd: data.readyForPrd,
        }
      )
      void queryClient.invalidateQueries({
        queryKey: agentBuilderKeys.detail(variables.body.workspaceId, variables.agentId),
      })
    },
  })
}

/** Saves the real example values collected on Clarify & plan. */
export function useSaveAgentBuilderRequirementExamples() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      agentId,
      workspaceId,
      examples,
    }: {
      agentId: string
      workspaceId: string
      examples: RequirementExample[]
    }) =>
      requestJson(saveAgentBuilderRequirementExamplesContract, {
        params: { agentId },
        body: { workspaceId, examples },
      }),
    onSuccess: (data, variables) => {
      queryClient.setQueryData<ContractJsonResponse<typeof getAgentBuilderChatContract>>(
        agentBuilderKeys.chat(variables.workspaceId, variables.agentId),
        (current) =>
          current
            ? {
                ...current,
                requirements: data.requirements,
                readyForPrd: data.readyForPrd,
                messages: [
                  ...current.messages,
                  {
                    id: `examples-recap-${data.requirements.messageCount}`,
                    role: 'assistant' as const,
                    text: data.recap,
                    createdAt: new Date().toISOString(),
                  },
                ],
              }
            : current
      )
    },
  })
}

/** Proposes example drafts for the optional Clarify form. Does not save them. */
export function useGenerateAgentBuilderRequirementExamples() {
  return useMutation({
    mutationFn: ({ agentId, workspaceId }: { agentId: string; workspaceId: string }) =>
      requestJson(generateAgentBuilderRequirementExamplesContract, {
        params: { agentId },
        body: { workspaceId },
      }),
  })
}

export function useAgentBuilderPrd(workspaceId: string, agentId?: string, enabled = true) {
  return useQuery({
    queryKey: agentBuilderKeys.prd(workspaceId, agentId ?? ''),
    queryFn: ({ signal }) =>
      requestJson(getAgentBuilderPrdContract, {
        params: { agentId: agentId ?? '' },
        query: { workspaceId },
        signal,
      }),
    enabled: Boolean(workspaceId && agentId && enabled),
  })
}

export function useGenerateAgentBuilderPrd() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ agentId, workspaceId }: { agentId: string; workspaceId: string }) =>
      requestJson(generateAgentBuilderPrdContract, {
        params: { agentId },
        body: { workspaceId },
      }),
    onSuccess: (data, variables) => {
      queryClient.setQueryData(agentBuilderKeys.prd(variables.workspaceId, variables.agentId), {
        prdPath: data.prdPath,
        fileName: data.fileName,
        content: data.content,
      })
      void queryClient.invalidateQueries({
        queryKey: agentBuilderKeys.detail(variables.workspaceId, variables.agentId),
      })
      void queryClient.invalidateQueries({
        queryKey: agentBuilderKeys.list(variables.workspaceId),
      })
    },
  })
}

export function useUpdateAgentBuilderPrd() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      agentId,
      workspaceId,
      content,
    }: {
      agentId: string
      workspaceId: string
      content: string
    }) =>
      requestJson(updateAgentBuilderPrdContract, {
        params: { agentId },
        body: { workspaceId, content },
      }),
    onSuccess: (data, variables) => {
      queryClient.setQueryData(agentBuilderKeys.prd(variables.workspaceId, variables.agentId), {
        prdPath: data.prdPath,
        fileName: data.fileName,
        content: data.content,
      })
      void queryClient.invalidateQueries({
        queryKey: agentBuilderKeys.tools(variables.workspaceId, variables.agentId),
      })
      void queryClient.invalidateQueries({
        queryKey: agentBuilderKeys.detail(variables.workspaceId, variables.agentId),
      })
    },
  })
}

export function useAgentBuilderSpec(workspaceId: string, agentId?: string, enabled = true) {
  return useQuery({
    queryKey: agentBuilderKeys.spec(workspaceId, agentId ?? ''),
    queryFn: ({ signal }) =>
      requestJson(getAgentBuilderSpecContract, {
        params: { agentId: agentId ?? '' },
        query: { workspaceId },
        signal,
      }),
    enabled: Boolean(workspaceId && agentId && enabled),
  })
}

/** Saves a whole spec against the revision it was read at; a stale revision fails with 409. */
export function useUpdateAgentBuilderSpec() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      agentId,
      workspaceId,
      spec,
      expectedRevision,
    }: {
      agentId: string
      workspaceId: string
      spec: AgentSpec
      expectedRevision: number
    }) =>
      requestJson(updateAgentBuilderSpecContract, {
        params: { agentId },
        body: { workspaceId, spec, expectedRevision },
      }),
    onSuccess: (data, variables) => {
      queryClient.setQueryData(
        agentBuilderKeys.spec(variables.workspaceId, variables.agentId),
        data
      )
      void queryClient.invalidateQueries({
        queryKey: agentBuilderKeys.prd(variables.workspaceId, variables.agentId),
      })
      void queryClient.invalidateQueries({
        queryKey: agentBuilderKeys.tools(variables.workspaceId, variables.agentId),
      })
      void queryClient.invalidateQueries({
        queryKey: agentBuilderKeys.detail(variables.workspaceId, variables.agentId),
      })
    },
  })
}

export function useCreateAgentBuilderWorkflow() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      agentId,
      workspaceId,
      updateFromPrd,
    }: {
      agentId: string
      workspaceId: string
      updateFromPrd?: boolean
    }) =>
      requestJson(createAgentBuilderWorkflowContract, {
        params: { agentId },
        body: { workspaceId, ...(updateFromPrd ? { updateFromPrd: true } : {}) },
      }),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({
        queryKey: agentBuilderKeys.detail(variables.workspaceId, variables.agentId),
      })
      void queryClient.invalidateQueries({
        queryKey: agentBuilderKeys.list(variables.workspaceId),
      })
      void queryClient.invalidateQueries({
        queryKey: agentBuilderKeys.tools(variables.workspaceId, variables.agentId),
      })
    },
  })
}

/**
 * Connection status for the agent's tools. OAuth completes in a separate tab, so
 * this refetches on window focus (the default is off on the web) and the step
 * reflects the new connection as soon as the user returns to the builder.
 */
export function useAgentBuilderTools(workspaceId: string, agentId?: string, enabled = true) {
  return useQuery({
    queryKey: agentBuilderKeys.tools(workspaceId, agentId ?? ''),
    queryFn: ({ signal }) =>
      requestJson(getAgentBuilderToolsContract, {
        params: { agentId: agentId ?? '' },
        query: { workspaceId },
        signal,
      }),
    enabled: Boolean(workspaceId && agentId && enabled),
    staleTime: 0,
    refetchOnWindowFocus: true,
  })
}

/** Re-derives the agent's required tools from its current spec or PRD, replacing the saved list. */
export function useRefreshAgentBuilderTools() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ agentId, workspaceId }: { agentId: string; workspaceId: string }) =>
      requestJson(getAgentBuilderToolsContract, {
        params: { agentId },
        query: { workspaceId, refresh: 'true' },
      }),
    onSuccess: (data, variables) => {
      queryClient.setQueryData(
        agentBuilderKeys.tools(variables.workspaceId, variables.agentId),
        data
      )
      void queryClient.invalidateQueries({
        queryKey: agentBuilderKeys.detail(variables.workspaceId, variables.agentId),
      })
    },
  })
}

export function useAgentBuilderDeployResult(workspaceId: string, agentId?: string, enabled = true) {
  return useQuery({
    queryKey: agentBuilderKeys.deployResult(workspaceId, agentId ?? ''),
    queryFn: ({ signal }) =>
      requestJson(getDeployAndTestAgentBuilderContract, {
        params: { agentId: agentId ?? '' },
        query: { workspaceId },
        signal,
      }),
    enabled: Boolean(workspaceId && agentId && enabled),
  })
}

export function useAgentBuilderTestCases(
  workspaceId: string,
  agentId: string | undefined,
  enabled = true
) {
  return useQuery({
    queryKey: agentBuilderKeys.testCases(workspaceId, agentId ?? ''),
    queryFn: ({ signal }) =>
      requestJson(getAgentBuilderTestCasesContract, {
        params: { agentId: agentId as string },
        query: { workspaceId },
        signal,
      }),
    enabled: Boolean(workspaceId && agentId && enabled),
  })
}

export function useGenerateAgentBuilderTestCases() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      agentId,
      workspaceId,
      confirmStageIds,
      stageInputs,
    }: {
      agentId: string
      workspaceId: string
      confirmStageIds?: string[]
      stageInputs?: Record<string, Record<string, unknown>>
    }) =>
      requestJson(generateAgentBuilderTestCasesContract, {
        params: { agentId },
        body: { workspaceId, confirmStageIds, stageInputs },
      }),
    onSuccess: (data, variables) => {
      queryClient.setQueryData(
        agentBuilderKeys.testCases(variables.workspaceId, variables.agentId),
        { result: data }
      )
      invalidateAfterExampleSave(queryClient, variables.workspaceId, variables.agentId)
    },
  })
}

/** A test run can save generated examples into the spec, which rewrites the PRD. */
function invalidateAfterExampleSave(
  queryClient: ReturnType<typeof useQueryClient>,
  workspaceId: string,
  agentId: string
) {
  void queryClient.invalidateQueries({ queryKey: agentBuilderKeys.spec(workspaceId, agentId) })
  void queryClient.invalidateQueries({ queryKey: agentBuilderKeys.prd(workspaceId, agentId) })
  void queryClient.invalidateQueries({ queryKey: agentBuilderKeys.detail(workspaceId, agentId) })
}

/**
 * Saves one example's input and expectation and re-runs only that case. When a link does not
 * answer the response lists it in `linkIssues` and nothing is saved.
 */
export function useUpdateAgentBuilderTestCase() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ agentId, ...body }: UpdateAgentBuilderTestCaseBody & { agentId: string }) =>
      requestJson(updateAgentBuilderTestCaseContract, { params: { agentId }, body }),
    onSuccess: (data, variables) => {
      if (data.linkIssues.length > 0) return
      queryClient.setQueryData(
        agentBuilderKeys.testCases(variables.workspaceId, variables.agentId),
        { result: data.result }
      )
      invalidateAfterExampleSave(queryClient, variables.workspaceId, variables.agentId)
    },
  })
}

export function useAgentBuilderUi(workspaceId: string, agentId?: string, enabled = true) {
  return useQuery({
    queryKey: agentBuilderKeys.ui(workspaceId, agentId ?? ''),
    queryFn: ({ signal }) =>
      requestJson(getAgentBuilderUiContract, {
        params: { agentId: agentId ?? '' },
        query: { workspaceId },
        signal,
      }),
    enabled: Boolean(workspaceId && agentId && enabled),
  })
}

export function useSaveAgentBuilderUi() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      agentId,
      body,
    }: {
      agentId: string
      body: SaveAgentBuilderUiBody
    }): Promise<{ result: AgentBuilderUiResult | null }> =>
      requestJson(saveAgentBuilderUiContract, { params: { agentId }, body }),
    onSuccess: (data, variables) => {
      queryClient.setQueryData(agentBuilderKeys.ui(variables.body.workspaceId, variables.agentId), {
        result: data.result,
      })
      void queryClient.invalidateQueries({
        queryKey: agentBuilderKeys.detail(variables.body.workspaceId, variables.agentId),
      })
    },
  })
}

type AgentUiWriteVariables = { agentId: string; workspaceId: string }

function useSettleAgentUiWrite() {
  const queryClient = useQueryClient()
  return (result: AgentBuilderUiResult | null, variables: AgentUiWriteVariables) => {
    queryClient.setQueryData(agentBuilderKeys.ui(variables.workspaceId, variables.agentId), {
      result,
    })
    void queryClient.invalidateQueries({
      queryKey: agentBuilderKeys.uiVersions(variables.workspaceId, variables.agentId),
    })
    void queryClient.invalidateQueries({
      queryKey: agentBuilderKeys.spec(variables.workspaceId, variables.agentId),
    })
    void queryClient.invalidateQueries({
      queryKey: agentBuilderKeys.detail(variables.workspaceId, variables.agentId),
    })
  }
}

/** Compiles the agent's UI from its saved spec and saves it as a new UI version. */
export function useCompileAgentBuilderUi() {
  const settle = useSettleAgentUiWrite()
  return useMutation({
    mutationFn: ({
      agentId,
      workspaceId,
      refillCopy = false,
    }: AgentUiWriteVariables & { refillCopy?: boolean }) =>
      requestJson(compileAgentBuilderUiContract, {
        params: { agentId },
        body: { workspaceId, refillCopy },
      }),
    onSuccess: (data, variables) => settle(data.result, variables),
  })
}

/** Sends one revision-chat request; a saved revision replaces the cached UI. */
export function useReviseAgentBuilderUi() {
  const settle = useSettleAgentUiWrite()
  return useMutation({
    mutationFn: ({
      agentId,
      workspaceId,
      message,
      history,
      baseVersion,
    }: AgentUiWriteVariables & {
      message: string
      history: Array<{ role: 'user' | 'assistant'; content: string }>
      baseVersion: number
    }) =>
      requestJson(reviseAgentBuilderUiContract, {
        params: { agentId },
        body: { workspaceId, message, history, baseVersion },
      }),
    onSuccess: (data, variables) => {
      if (data.result && data.result.version !== variables.baseVersion) {
        settle(data.result, variables)
      }
    },
  })
}

export function useAgentBuilderUiVersions(workspaceId: string, agentId?: string, enabled = true) {
  return useQuery({
    queryKey: agentBuilderKeys.uiVersions(workspaceId, agentId ?? ''),
    queryFn: ({ signal }) =>
      requestJson(listAgentBuilderUiVersionsContract, {
        params: { agentId: agentId ?? '' },
        query: { workspaceId },
        signal,
      }),
    enabled: Boolean(workspaceId && agentId && enabled),
  })
}

/** Makes an earlier UI version current again, saved as a new version. */
export function useRestoreAgentBuilderUiVersion() {
  const settle = useSettleAgentUiWrite()
  return useMutation({
    mutationFn: ({ agentId, workspaceId, version }: AgentUiWriteVariables & { version: number }) =>
      requestJson(restoreAgentBuilderUiVersionContract, {
        params: { agentId },
        body: { workspaceId, version },
      }),
    onSuccess: (data, variables) => settle(data.result, variables),
  })
}

/** Turns a background agent's schedule on or off; the workflow is redeployed either way. */
export function useSetAgentBuilderSchedule() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      agentId,
      workspaceId,
      enabled,
    }: {
      agentId: string
      workspaceId: string
      enabled: boolean
    }) =>
      requestJson(setAgentBuilderScheduleContract, {
        params: { agentId },
        body: { workspaceId, enabled },
      }),
    onSettled: (_data, _error, variables) => {
      void queryClient.invalidateQueries({
        queryKey: agentBuilderKeys.detail(variables.workspaceId, variables.agentId),
      })
      void queryClient.invalidateQueries({
        queryKey: agentBuilderKeys.schedule(variables.workspaceId, variables.agentId),
      })
    },
  })
}

export function useDeployAndTestAgentBuilder() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      agentId,
      workspaceId,
      regenerate = false,
    }: {
      agentId: string
      workspaceId: string
      regenerate?: boolean
    }) =>
      requestJson(deployAndTestAgentBuilderContract, {
        params: { agentId },
        body: { workspaceId, ...(regenerate ? { regenerate: true } : {}) },
      }),
    onSuccess: (data, variables) => {
      queryClient.setQueryData(
        agentBuilderKeys.deployResult(variables.workspaceId, variables.agentId),
        { result: data }
      )
      void queryClient.invalidateQueries({
        queryKey: agentBuilderKeys.detail(variables.workspaceId, variables.agentId),
      })
      void queryClient.invalidateQueries({
        queryKey: agentBuilderKeys.list(variables.workspaceId),
      })
    },
    onError: (_error, variables) => {
      void queryClient.invalidateQueries({
        queryKey: agentBuilderKeys.deployResult(variables.workspaceId, variables.agentId),
      })
    },
  })
}
