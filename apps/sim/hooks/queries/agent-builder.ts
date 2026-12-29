import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { requestJson } from '@/lib/api/client/request'
import {
  type AgentBuilderChatBody,
  type AgentBuilderUiResult,
  type CreateAgentBuilderBody,
  createAgentBuilderContract,
  createAgentBuilderWorkflowContract,
  deleteAgentBuilderContract,
  deployAndTestAgentBuilderContract,
  generateAgentBuilderPrdContract,
  generateAgentBuilderTestCasesContract,
  getAgentBuilderChatContract,
  getAgentBuilderContract,
  getAgentBuilderHarnessContract,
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
  harness: (workspaceId: string, agentId: string) =>
    [...agentBuilderKeys.all, 'harness', workspaceId, agentId] as const,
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
        confirmed: data.confirmed,
        fingerprint: data.fingerprint,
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
      confirm,
    }: {
      agentId: string
      workspaceId: string
      content?: string
      confirm?: boolean
    }) =>
      requestJson(updateAgentBuilderPrdContract, {
        params: { agentId },
        body: { workspaceId, content, confirm },
      }),
    onSuccess: (data, variables) => {
      queryClient.setQueryData(agentBuilderKeys.prd(variables.workspaceId, variables.agentId), {
        prdPath: data.prdPath,
        fileName: data.fileName,
        content: data.content,
        confirmed: data.confirmed,
        fingerprint: data.fingerprint,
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

export function useAgentBuilderHarness(workspaceId: string, agentId?: string, enabled = true) {
  return useQuery({
    queryKey: agentBuilderKeys.harness(workspaceId, agentId ?? ''),
    queryFn: ({ signal }) =>
      requestJson(getAgentBuilderHarnessContract, {
        params: { agentId: agentId ?? '' },
        query: { workspaceId },
        signal,
      }),
    enabled: Boolean(workspaceId && agentId && enabled),
    refetchOnWindowFocus: false,
  })
}

export type AgentBuilderHarnessStreamEvent = {
  type: string
  content?: string
  toolCallId?: string
  toolName?: string
  args?: Record<string, unknown>
  success?: boolean
  result?: string
  message?: string
}

export function useSendAgentBuilderHarness() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({
      agentId,
      workspaceId,
      message,
      onEvent,
      signal,
    }: {
      agentId: string
      workspaceId: string
      message: string
      onEvent?: (event: AgentBuilderHarnessStreamEvent) => void
      signal?: AbortSignal
    }) => {
      // boundary-raw-fetch: streaming SSE response from agent-builder harness chat
      const response = await fetch(`/api/agent-builder/${agentId}/harness`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'text/event-stream',
        },
        body: JSON.stringify({ workspaceId, message }),
        signal,
      })
      if (!response.ok || !response.body) {
        throw new Error(`Request failed (${response.status})`)
      }

      const reader = response.body.getReader()
      const cancelReader = () => {
        void reader.cancel()
      }
      signal?.addEventListener('abort', cancelReader, { once: true })
      const decoder = new TextDecoder()
      let buffer = ''
      const doneState: {
        payload: {
          conversationId: string
          messages: Array<{
            id: string
            role: 'user' | 'assistant'
            text: string
            createdAt: string
          }>
          reply: string
          needsRedeploy: boolean
          testCasesResult: unknown
        } | null
      } = { payload: null }

      const consume = (rawEvent: string) => {
        const line = rawEvent.trim()
        if (!line.startsWith('data:')) return
        const jsonStr = line.slice(5).trim()
        if (!jsonStr) return
        const event = JSON.parse(jsonStr) as AgentBuilderHarnessStreamEvent & {
          conversationId?: string
          messages?: Array<{
            id: string
            role: 'user' | 'assistant'
            text: string
            createdAt: string
          }>
          reply?: string
          needsRedeploy?: boolean
          testCasesResult?: unknown
        }
        if (
          event.type === 'done' &&
          event.conversationId &&
          event.messages &&
          event.reply != null
        ) {
          doneState.payload = {
            conversationId: event.conversationId,
            messages: event.messages,
            reply: event.reply,
            needsRedeploy: event.needsRedeploy === true,
            testCasesResult: event.testCasesResult ?? null,
          }
          return
        }
        if (event.type === 'error') {
          throw new Error(event.message || 'Failed to run the harness chat')
        }
        onEvent?.(event)
      }

      try {
        while (true) {
          signal?.throwIfAborted()
          const { done, value } = await reader.read()
          if (done) {
            buffer += decoder.decode()
            if (buffer.trim()) consume(buffer)
            break
          }
          buffer += decoder.decode(value, { stream: true })
          const events = buffer.split('\n\n')
          buffer = events.pop() ?? ''
          for (const rawEvent of events) consume(rawEvent)
        }
      } catch (error) {
        if (signal?.aborted) throw new DOMException('Stopped.', 'AbortError')
        throw error
      } finally {
        signal?.removeEventListener('abort', cancelReader)
      }

      if (signal?.aborted) {
        throw new DOMException('Stopped.', 'AbortError')
      }
      if (!doneState.payload) throw new Error('Harness chat ended before completion')
      return doneState.payload
    },
    onSuccess: (data, variables) => {
      queryClient.setQueryData(agentBuilderKeys.harness(variables.workspaceId, variables.agentId), {
        conversationId: data.conversationId,
        messages: data.messages,
      })
      if (data.testCasesResult) {
        queryClient.setQueryData(
          agentBuilderKeys.testCases(variables.workspaceId, variables.agentId),
          { result: data.testCasesResult }
        )
      }
      void queryClient.invalidateQueries({
        queryKey: agentBuilderKeys.detail(variables.workspaceId, variables.agentId),
      })
      void queryClient.invalidateQueries({
        queryKey: agentBuilderKeys.prd(variables.workspaceId, variables.agentId),
      })
      void queryClient.invalidateQueries({
        queryKey: agentBuilderKeys.deployResult(variables.workspaceId, variables.agentId),
      })
      void queryClient.invalidateQueries({
        queryKey: agentBuilderKeys.testCases(variables.workspaceId, variables.agentId),
      })
    },
    onError: (error, variables) => {
      if (!(error instanceof Error) || error.name !== 'AbortError') return
      void queryClient.invalidateQueries({
        queryKey: agentBuilderKeys.harness(variables.workspaceId, variables.agentId),
      })
      void queryClient.invalidateQueries({
        queryKey: agentBuilderKeys.detail(variables.workspaceId, variables.agentId),
      })
      void queryClient.invalidateQueries({
        queryKey: agentBuilderKeys.testCases(variables.workspaceId, variables.agentId),
      })
    },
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
      void queryClient.invalidateQueries({
        queryKey: agentBuilderKeys.deployResult(variables.workspaceId, variables.agentId),
      })
      void queryClient.invalidateQueries({
        queryKey: agentBuilderKeys.detail(variables.workspaceId, variables.agentId),
      })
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
        queryKey: agentBuilderKeys.testCases(variables.workspaceId, variables.agentId),
      })
      void queryClient.invalidateQueries({
        queryKey: agentBuilderKeys.list(variables.workspaceId),
      })
    },
  })
}
