import { UPGRADE_REASON_COPY, type UpgradeReason } from '@/lib/billing/upgrade-reasons'
import { getBrandConfig } from '@/ee/whitelabeling'

/** Email subject type for all supported email templates */
export type EmailSubjectType =
  | 'sign-in'
  | 'email-verification'
  | 'change-email'
  | 'forget-password'
  | 'reset-password'
  | 'existing-account'
  | 'invitation'
  | 'enterprise-owner-invitation'
  | 'batch-invitation'
  | 'workspace-added'
  | 'permission-access-request-created'
  | 'permission-access-request-decided'
  | 'enterprise-subscription'
  | 'usage-threshold'
  | 'free-tier-upgrade'
  | 'payment-failed'
  | 'credit-purchase'
  | 'abandoned-checkout'
  | 'free-tier-exhausted'
  | 'schedule-disabled'
  | 'subprocessor-change'
  | 'onboarding-followup'
  | 'welcome'

/**
 * Returns the email subject line for a given email type.
 * Arena seam: {@link getBrandConfig}.name instead of hardcoded "Sim".
 * Re-apply when merging subjects.ts with upstream.
 */
export function getEmailSubject(type: EmailSubjectType): string {
  const brand = getBrandConfig().name
  switch (type) {
    case 'sign-in':
      return `Sign in to ${brand}`
    case 'email-verification':
      return `Verify your email for ${brand}`
    case 'change-email':
      return `Verify your new email for ${brand}`
    case 'forget-password':
      return `Reset your ${brand} password`
    case 'reset-password':
      return `Reset your ${brand} password`
    case 'existing-account':
      return `Sign-up attempt with your ${brand} email`
    case 'invitation':
      return `You've been invited to join a team on ${brand}`
    case 'enterprise-owner-invitation':
      return `Activate your Enterprise organization on ${brand}`
    case 'batch-invitation':
      return `You've been invited to join a team and workspaces on ${brand}`
    case 'workspace-added':
      return `You've been added to a workspace on ${brand}`
    case 'permission-access-request-created':
      return `An access request needs review on ${brand}`
    case 'permission-access-request-decided':
      return `Your access request was updated on ${brand}`
    case 'enterprise-subscription':
      return `Your Enterprise Plan is now active on ${brand}`
    case 'usage-threshold':
      return `You're nearing your monthly budget on ${brand}`
    case 'free-tier-upgrade':
      return `You're at 80% of your free credits on ${brand}`
    case 'payment-failed':
      return `Payment failed on ${brand} — action required`
    case 'credit-purchase':
      return `Credits added to your ${brand} account`
    case 'abandoned-checkout':
      return `Quick question`
    case 'free-tier-exhausted':
      return `You've run out of free credits on ${brand}`
    case 'schedule-disabled':
      return `A schedule was turned off on ${brand}`
    case 'subprocessor-change':
      return `Upcoming change to ${brand} sub-processors`
    case 'onboarding-followup':
      return `Quick question about ${brand}`
    case 'welcome':
      return `Welcome to ${brand}`
    default:
      return brand
  }
}

/**
 * Subject line for a per-category usage-limit email. Reuses the shared
 * {@link UPGRADE_REASON_COPY} so the subject matches the email body and the
 * upgrade-page header the user lands on.
 */
export function getLimitEmailSubject(reason: UpgradeReason, kind: 'warning' | 'reached'): string {
  const copy = UPGRADE_REASON_COPY[reason]
  const subject = kind === 'reached' ? copy.reachedSubject : copy.warningSubject
  return `${subject} on ${getBrandConfig().name}`
}

/** The plan's display name is resolved at send time; it carries tier qualifiers. */
export function getPlanWelcomeSubject(planDisplayName: string): string {
  return `Your ${planDisplayName} plan is now active on ${getBrandConfig().name}`
}

/** Echoes the sender's own subject line so the reply threads correctly. */
export function getRequestConfirmationSubject(userSubject: string, requestType?: string): string {
  return requestType
    ? `Your ${requestType} request has been received: ${userSubject}`
    : `We've received your message: ${userSubject}`
}

/** Names the resource being unlocked rather than the brand — that is what the recipient opened. */
export function getOtpSubject(resourceLabel: string): string {
  return `Verification code for ${resourceLabel}`
}

/**
 * Names the workspace so an external recipient can identify the request, and the
 * inviter when there is one — a workflow-issued invitation has no person to name.
 */
export function getCredentialGroupInvitationSubject(
  inviterName: string | undefined,
  workspaceName: string
): string {
  const brand = getBrandConfig().name
  return inviterName
    ? `${inviterName} invited you to connect accounts for ${workspaceName} on ${brand}`
    : `You have been invited to connect accounts for ${workspaceName} on ${brand}`
}
