import type { ScheduleConfig } from '@/lib/agent-builder/spec/schema'

const DAY_NAMES: Record<string, string> = {
  MON: 'Monday',
  TUE: 'Tuesday',
  WED: 'Wednesday',
  THU: 'Thursday',
  FRI: 'Friday',
  SAT: 'Saturday',
  SUN: 'Sunday',
}

/** A plain-language sentence for when a background agent runs, such as "Every day at 09:00". */
export function describeSchedule(schedule: ScheduleConfig): string {
  switch (schedule.kind) {
    case 'minutes':
      return `Every ${schedule.every} minutes`
    case 'hourly':
      return `Every hour at minute ${schedule.minute}`
    case 'daily':
      return `Every day at ${schedule.time} (${schedule.timezone})`
    case 'weekly':
      return `Every ${DAY_NAMES[schedule.day]} at ${schedule.time} (${schedule.timezone})`
    case 'monthly':
      return `On day ${schedule.day} of every month at ${schedule.time} (${schedule.timezone})`
    case 'custom':
      return `On the cron schedule ${schedule.cron} (${schedule.timezone})`
  }
}

/** Where each result goes, such as "Email to lead@acme.io"; null when it stays in the run history. */
export function describeDelivery(
  delivery: { channel: 'email' | 'slack'; to: string } | undefined
): string | null {
  if (!delivery) return null
  return `${delivery.channel === 'email' ? 'Email' : 'Slack'} to ${delivery.to}`
}
