import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { requestJson } from '@/lib/api/client/request'
import {
  type AgentBuilderChatBody,
  type AgentBuilderUiCodeResult,
  type AgentBuilderUiResult,
  type CreateAgentBuilderBody,
  createAgentBuilderContract,
  createAgentBuilderWorkflowContract,
  deleteAgentBuilderContract,
  deployAndTestAgentBuilderContract,
  type GenerateAgentBuilderUiCodeBody,
  generateAgentBuilderPrdContract,
  generateAgentBuilderTestCasesContract,
  generateAgentBuilderUiCodeContract,
  getAgentBuilderChatContract,
  getAgentBuilderContract,
  getAgentBuilderPrdContract,
  getAgentBuilderTestCasesContract,
  getAgentBuilderToolsContract,
  getAgentBuilderUiContract,
  getDeployAndTestAgentBuilderContract,
  listAgentBuildersContract,
  postAgentBuilderChatContract,
  type SaveAgentBuilderUiBody,
  saveAgentBuilderUiContract,
  type UpdateAgentBuilderBody,
  updateAgentBuilderContract,
  updateAgentBuilderPrdContract,
} from '@/lib/api/contracts/agent-builder'

const agentBuilderKeys = {
  all: ['agent-builder'] as const,
  list: (workspaceId: string) => [...agentBuilderKeys.all, 'list', workspaceId] as const,
  detail: (workspaceId: string, agentId: string) =>
    [...agentBuilderKeys.all, 'detail', workspaceId, agentId] as const,
  chat: (workspaceId: string, agentId: string) =>
    [...agentBuilderKeys.all, 'chat', workspaceId, agentId] as const,
  prd: (workspaceId: string, agentId: string) =>
    [...agentBuilderKeys.all, 'prd', workspaceId, agentId] as const,
  tools: (workspaceId: string, agentId: string) =>
    [...agentBuilderKeys.all, 'tools', workspaceId, agentId] as const,
  deployResult: (workspaceId: string, agentId: string) =>
    [...agentBuilderKeys.all, 'deploy-result', workspaceId, agentId] as const,
  testCases: (workspaceId: string, agentId: string) =>
    [...agentBuilderKeys.all, 'test-cases', workspaceId, agentId] as const,
  ui: (workspaceId: string, agentId: string) =>
    [...agentBuilderKeys.all, 'ui', workspaceId, agentId] as const,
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
    },
  })
}

export function useCreateAgentBuilderWorkflow() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ agentId, workspaceId }: { agentId: string; workspaceId: string }) =>
      requestJson(createAgentBuilderWorkflowContract, {
        params: { agentId },
        body: { workspaceId },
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
    mutationFn: ({ agentId, workspaceId }: { agentId: string; workspaceId: string }) =>
      requestJson(generateAgentBuilderTestCasesContract, {
        params: { agentId },
        body: { workspaceId },
      }),
    onSuccess: (data, variables) => {
      queryClient.setQueryData(
        agentBuilderKeys.testCases(variables.workspaceId, variables.agentId),
        { result: data }
      )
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

interface GenerateUiCodeVariables {
  agentId: string
  body: GenerateAgentBuilderUiCodeBody
  onProgress: (text: string) => void
  signal?: AbortSignal
}

async function streamUiCode({
  agentId,
  body,
  onProgress,
  signal,
}: GenerateUiCodeVariables): Promise<AgentBuilderUiCodeResult> {
  // boundary-raw-fetch: the code UI route streams NDJSON progress for several minutes
  const response = await fetch(
    generateAgentBuilderUiCodeContract.path.replace('[agentId]', agentId),
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal,
    }
  )
  if (!response.ok || !response.body) {
    const errorBody: unknown = await response.json().catch(() => null)
    const message =
      errorBody && typeof errorBody === 'object' && 'error' in errorBody
        ? String(errorBody.error)
        : `Request failed with status ${response.status}`
    throw new Error(message)
  }
  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''
  while (true) {
    const { done, value } = await reader.read()
    buffer += decoder.decode(value, { stream: !done })
    const lines = buffer.split('\n')
    buffer = done ? '' : (lines.pop() ?? '')
    for (const line of lines) {
      if (!line.trim()) continue
      const event = JSON.parse(line) as
        | { type: 'progress'; text: string }
        | { type: 'done'; result: AgentBuilderUiCodeResult }
        | { type: 'error'; message: string }
      if (event.type === 'progress') onProgress(event.text)
      else if (event.type === 'done') return event.result
      else if (event.type === 'error') throw new Error(event.message)
    }
    if (done) break
  }
  throw new Error('The UI build ended without a result.')
}

/** Builds the agent UI with Gemini CLI or Claude Code, streaming progress, and caches the saved result. */
export function useGenerateAgentBuilderUiCode() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: streamUiCode,
    onSuccess: (result, variables) => {
      queryClient.setQueryData(agentBuilderKeys.ui(variables.body.workspaceId, variables.agentId), {
        result,
      })
      void queryClient.invalidateQueries({
        queryKey: agentBuilderKeys.detail(variables.body.workspaceId, variables.agentId),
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
  })
}
