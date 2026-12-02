import { hasAgentEmailAccess } from '@/lib/chat/agent-email-access'

export interface GenericAgentAccessFields {
  showToAllUsers?: boolean | null
  private?: boolean | null
  specificUsers?: unknown
  allowedEmails?: unknown
}

/**
 * Arena seam — generic-workspace audience/visibility rules for agentsList (chat + app).
 * Exclusive Arena module; upstream has no equivalent. Keep on sync; do not inline into routes.
 * Returns null when the agent should not appear for this viewer.
 *
 * 1. show_to_all + public  → visible, disabled=false
 * 2. show_to_all + private → visible, disabled=true until email is in allowedEmails
 *    (request-access approval adds the email → disabled=false)
 * 3. specific + public  → visible only if email in specific_users; disabled=false
 *    when email is also in allowedEmails
 * 4. specific + private → visible only if email in specific_users; disabled=true
 *    when email is not yet in allowedEmails (request-access → disabled=false)
 */
export function resolveGenericAgentAccess(
  row: GenericAgentAccessFields,
  emailId: string
): { disabled: boolean } | null {
  const showToAllUsers = row.showToAllUsers !== false
  const isPrivate = row.private === true
  const inAllowedEmails = hasAgentEmailAccess(row.allowedEmails, emailId)

  if (showToAllUsers) {
    if (!isPrivate) {
      return { disabled: false }
    }
    return { disabled: !inAllowedEmails }
  }

  if (!hasAgentEmailAccess(row.specificUsers, emailId)) {
    return null
  }

  return { disabled: !inAllowedEmails }
}
