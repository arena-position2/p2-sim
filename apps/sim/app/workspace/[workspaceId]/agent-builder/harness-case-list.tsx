'use client'

import { caseFailedUnexpectedly } from '@/lib/agent-builder/test-cases'

export interface HarnessCaseView {
  index: number
  title: string
  description: string
  inputPayload: string
  statusCode: number
  outputBody: string
  inputFilePath: string
  outputFilePath: string
  workflowId?: string
  status?: 'ran' | 'needs-input'
  passed?: boolean
  error?: string | null
  expectedFailure?: boolean
  expectedStatus?: '2xx' | 'non-2xx'
  expectedResult?: string
}

interface HarnessCaseListProps {
  cases: HarnessCaseView[]
}

export function HarnessCaseList({ cases }: HarnessCaseListProps) {
  return (
    <div className='grid grid-cols-1 gap-4 lg:grid-cols-2'>
      {cases.map((tc) => {
        const failed = tc.passed === false || caseFailedUnexpectedly(tc)
        return (
          <div
            key={tc.index}
            className='flex flex-col gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface-5)]/50 p-4'
          >
            <div className='flex items-start justify-between gap-2'>
              <div className='flex flex-col gap-0.5'>
                <span className='font-medium text-[var(--text-primary)] text-small'>
                  Test Case {tc.index}: {tc.title}
                </span>
                <span className='text-[var(--text-muted)] text-caption'>{tc.description}</span>
              </div>
              <span className='shrink-0 rounded-full border border-[var(--border)] bg-[var(--bg)] px-2 py-0.5 font-medium text-[var(--text-secondary)] text-caption'>
                {failed ? 'Failed' : 'Passed'}
              </span>
            </div>

            <div className='flex flex-col gap-1'>
              <span className='text-[var(--text-muted)] text-caption'>
                Expected status:{' '}
                <code className='text-[var(--text-primary)]'>
                  {tc.expectedStatus ?? (tc.expectedFailure ? 'non-2xx' : '2xx')}
                </code>
              </span>
              <span className='text-[var(--text-muted)] text-caption'>
                Expected result:{' '}
                <span className='text-[var(--text-primary)]'>
                  {tc.expectedResult ?? tc.description}
                </span>
              </span>
            </div>

            <div className='flex flex-col gap-1'>
              <span className='text-[var(--text-muted)] text-caption'>
                Input: <code className='text-[var(--text-primary)]'>{tc.inputFilePath}</code>
              </span>
              <pre className='max-h-40 overflow-auto rounded-lg border border-[var(--border)] bg-[var(--bg)] p-2.5 font-mono text-[var(--text-primary)] text-caption'>
                {tc.inputPayload}
              </pre>
            </div>

            <div className='flex flex-col gap-1'>
              <span className='font-medium text-[var(--text-secondary)] text-caption'>
                Obtained API response (HTTP {tc.statusCode})
              </span>
              <span className='text-[var(--text-muted)] text-caption'>
                Saved: <code className='text-[var(--text-primary)]'>{tc.outputFilePath}</code>
              </span>
              <pre className='max-h-96 min-h-32 overflow-auto whitespace-pre-wrap break-all rounded-lg border border-[var(--border)] bg-[var(--bg)] p-2.5 font-mono text-[var(--text-primary)] text-caption'>
                {tc.outputBody.trim() ? tc.outputBody : '(empty response body)'}
              </pre>
            </div>
          </div>
        )
      })}
    </div>
  )
}
