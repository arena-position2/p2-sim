'use client'

import { useRef, useState } from 'react'
import { CheckCircle2, Clock, Play, XCircle } from 'lucide-react'
import {
  AtomCard,
  type AtomProps,
  EmptyNote,
  isRec,
  list,
  num,
  optNum,
  Pill,
  pick,
  rec,
  safeMediaUrl,
  text,
} from '../shared'
import { embeddableUrl, SafeIframe, youtubeId } from '../shared/embed'

const DIRECT_VIDEO_RE = /\.(mp4|webm|ogg|mov|m4v)(\?.*)?$/i

interface CheckpointItem {
  atSeconds: number
  timeLabel: string
  question: string
  options: string[]
  correct: number
  explanation: string
}

function parseSeconds(cp: Record<string, unknown>): number {
  const sec = optNum(cp.at_seconds)
  if (sec !== undefined && sec >= 0) return Math.floor(sec)
  const rawTime = text(cp.time).trim()
  if (rawTime) {
    const parts = rawTime.split(':').map((p) => Number(p))
    if (parts.every((p) => Number.isFinite(p) && p >= 0)) {
      if (parts.length === 2) return parts[0] * 60 + parts[1]
      if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2]
    }
    const fallbackNum = optNum(rawTime)
    if (fallbackNum !== undefined && fallbackNum >= 0) return Math.floor(fallbackNum)
  }
  return 0
}

function formatTime(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds))
  const mins = Math.floor(s / 60)
  const rem = s % 60
  return `${mins}:${rem.toString().padStart(2, '0')}`
}

function parseCheckpoints(raw: unknown): CheckpointItem[] {
  if (!Array.isArray(raw)) return []
  return raw
    .filter(isRec)
    .map((cp) => {
      const atSeconds = parseSeconds(cp)
      const timeLabel = text(cp.time).trim() || formatTime(atSeconds)
      const question = pick(cp, 'question', 'prompt', 'title', 'label')
      const options = list(cp.options)
        .map((o) => text(o))
        .filter(Boolean)
      const correct = Math.max(0, Math.floor(num(cp.correct, 0)))
      const explanation = pick(cp, 'explanation', 'feedback', 'note')
      return { atSeconds, timeLabel, question, options, correct, explanation }
    })
    .filter((cp) => Boolean(cp.question || cp.options.length))
}

export default function VideoCheckpoint({ props, emit }: AtomProps<'video_checkpoint'>) {
  const raw = rec(props)
  const videoSource = pick(raw, 'youtube_id', 'video_url', 'url')
  const title = text(props.title).trim()
  const checkpoints = parseCheckpoints(props.checkpoints)

  const yt = youtubeId(videoSource)
  const directVideo =
    videoSource && DIRECT_VIDEO_RE.test(videoSource) ? safeMediaUrl(videoSource) : undefined
  const embedBase = yt
    ? `https://www.youtube.com/embed/${yt}?rel=0&modestbranding=1`
    : embeddableUrl(videoSource)

  const videoRef = useRef<HTMLVideoElement | null>(null)
  const [activeIndex, setActiveIndex] = useState<number>(0)
  const [answers, setAnswers] = useState<Record<number, number>>({})
  const [completed, setCompleted] = useState<Record<number, boolean>>({})
  const [seekStart, setSeekStart] = useState<number | null>(null)

  if (!videoSource && !checkpoints.length) {
    return <EmptyNote>No video or checkpoints provided.</EmptyNote>
  }

  const embedSrc = yt && seekStart !== null ? `${embedBase}&start=${seekStart}` : embedBase
  const current = checkpoints[activeIndex]
  const selectedOpt = current ? answers[activeIndex] : undefined
  const isAnswered = selectedOpt !== undefined
  const isCorrect = isAnswered && current ? selectedOpt === current.correct : false

  const handleSelectCheckpoint = (index: number) => {
    setActiveIndex(index)
    const target = checkpoints[index]
    if (target) {
      if (directVideo && videoRef.current) {
        videoRef.current.currentTime = target.atSeconds
      } else if (yt) {
        setSeekStart(target.atSeconds)
      }
    }
    emit('press')
  }

  const handleTimeUpdate = () => {
    const el = videoRef.current
    if (!el) return
    const now = el.currentTime
    const hitIndex = checkpoints.findIndex(
      (cp, idx) =>
        !completed[idx] && cp.atSeconds > 0 && now >= cp.atSeconds && now < cp.atSeconds + 1.5
    )
    if (hitIndex !== -1) {
      el.pause()
      setActiveIndex(hitIndex)
    }
  }

  const handleAnswer = (optIdx: number) => {
    setAnswers((prev) => ({ ...prev, [activeIndex]: optIdx }))
    setCompleted((prev) => ({ ...prev, [activeIndex]: true }))
    emit('change')
  }

  const handleContinue = () => {
    if (directVideo && videoRef.current) {
      void videoRef.current.play().catch(() => {})
    }
    if (activeIndex + 1 < checkpoints.length) {
      setActiveIndex(activeIndex + 1)
    }
    emit('press')
  }

  const completedCount = Object.keys(completed).length

  return (
    <AtomCard
      eyebrow='Video Checkpoint'
      title={title || undefined}
      actions={
        checkpoints.length > 0 ? (
          <Pill tone={completedCount === checkpoints.length ? 'success' : 'accent'}>
            {completedCount}/{checkpoints.length} done
          </Pill>
        ) : undefined
      }
      bodyClassName='flex flex-col gap-4'
    >
      {directVideo ? (
        <div className='aspect-video w-full overflow-hidden rounded-xl border border-[var(--aurora-line)] bg-black'>
          <video
            ref={videoRef}
            src={directVideo}
            controls
            playsInline
            onTimeUpdate={handleTimeUpdate}
            className='size-full object-contain'
          >
            <track kind='captions' />
          </video>
        </div>
      ) : (
        <SafeIframe src={embedSrc ?? videoSource} title={title || 'Video checkpoint'} />
      )}

      {checkpoints.length > 0 ? (
        <>
          <div
            className='flex flex-wrap items-center gap-2'
            role='tablist'
            aria-label='Video checkpoints'
          >
            {checkpoints.map((cp, idx) => {
              const active = idx === activeIndex
              const done = Boolean(completed[idx])
              return (
                <button
                  key={idx}
                  type='button'
                  role='tab'
                  aria-selected={active}
                  onClick={() => handleSelectCheckpoint(idx)}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 font-semibold text-[12px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)] ${
                    active
                      ? 'border-[var(--aurora-accent)] bg-[var(--aurora-selected)] text-[var(--aurora-accent)]'
                      : done
                        ? 'border-[var(--aurora-done)]/40 bg-[var(--aurora-done-bg)] text-[var(--aurora-done)]'
                        : 'border-[var(--aurora-line)] bg-[var(--aurora-glass2)] text-[var(--aurora-text2)] hover:border-[var(--aurora-line2)]'
                  }`}
                >
                  {done ? (
                    <CheckCircle2 aria-hidden className='size-3.5' />
                  ) : (
                    <Clock aria-hidden className='size-3.5' />
                  )}
                  <span>{cp.timeLabel}</span>
                </button>
              )
            })}
          </div>

          {current ? (
            <div className='rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-inset)] p-4'>
              <div className='mb-1.5 flex items-center gap-2 font-semibold text-[11px] text-[var(--aurora-warn-text)] uppercase tracking-wider'>
                <span>Checkpoint {activeIndex + 1}</span>
                <span>·</span>
                <span>{current.timeLabel}</span>
              </div>
              <div className='font-semibold text-[14px] text-[var(--aurora-text)]'>
                {current.question}
              </div>

              {current.options.length > 0 ? (
                <div className='mt-3 flex flex-col gap-2'>
                  {current.options.map((opt, optIdx) => {
                    const chosen = selectedOpt === optIdx
                    const rightOpt = optIdx === current.correct
                    let cls =
                      'border-[var(--aurora-line)] bg-[var(--aurora-glass2)] text-[var(--aurora-text)] hover:border-[var(--aurora-line2)]'
                    if (isAnswered) {
                      if (rightOpt) {
                        cls =
                          'border-[var(--aurora-done)]/50 bg-[var(--aurora-done-bg)] text-[var(--aurora-done)]'
                      } else if (chosen) {
                        cls =
                          'border-[var(--aurora-bad-text)]/50 bg-[var(--aurora-bad-bg)] text-[var(--aurora-bad-text)]'
                      } else {
                        cls =
                          'border-[var(--aurora-line)] bg-[var(--aurora-glass2)] text-[var(--aurora-text3)] opacity-60'
                      }
                    }

                    return (
                      <button
                        key={optIdx}
                        type='button'
                        disabled={isAnswered}
                        onClick={() => handleAnswer(optIdx)}
                        className={`flex w-full cursor-pointer items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-left font-medium text-[13px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)] disabled:cursor-default ${cls}`}
                      >
                        <span className='inline-flex size-5 shrink-0 items-center justify-center rounded-md border border-current/25 font-bold font-mono text-[11px]'>
                          {String.fromCharCode(65 + optIdx)}
                        </span>
                        <span className='min-w-0 flex-1'>{opt}</span>
                      </button>
                    )
                  })}
                </div>
              ) : null}

              {isAnswered ? (
                <div className='mt-3 flex flex-col gap-2.5'>
                  <div
                    className={`flex items-start gap-2 rounded-xl border px-3.5 py-2.5 text-[13px] ${
                      isCorrect
                        ? 'border-[var(--aurora-done)]/30 bg-[var(--aurora-done-bg)] text-[var(--aurora-done)]'
                        : 'border-[var(--aurora-bad-text)]/30 bg-[var(--aurora-bad-bg)] text-[var(--aurora-bad-text)]'
                    }`}
                  >
                    {isCorrect ? (
                      <CheckCircle2 aria-hidden className='mt-0.5 size-4 shrink-0' />
                    ) : (
                      <XCircle aria-hidden className='mt-0.5 size-4 shrink-0' />
                    )}
                    <div className='min-w-0 flex-1'>
                      <span className='font-semibold'>{isCorrect ? 'Correct!' : 'Not quite.'}</span>
                      {current.explanation ? (
                        <span className='ml-1.5'>{current.explanation}</span>
                      ) : null}
                    </div>
                  </div>
                  <div className='flex justify-end'>
                    <button
                      type='button'
                      onClick={handleContinue}
                      className='inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[var(--aurora-accent)] px-3.5 py-1.5 font-semibold text-[12px] text-white transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
                    >
                      <Play aria-hidden className='size-3.5 fill-current' />
                      {activeIndex + 1 < checkpoints.length ? 'Next checkpoint' : 'Continue'}
                    </button>
                  </div>
                </div>
              ) : null}
            </div>
          ) : null}
        </>
      ) : null}
    </AtomCard>
  )
}
