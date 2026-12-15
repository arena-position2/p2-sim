import { Text } from '@react-email/components'
import { baseStyles } from '@/components/emails/_styles'
import { EmailButton, EmailLayout, EmailStrong } from '@/components/emails/components'

interface WorkspaceAddedEmailProps {
  /** Name of the workspace the recipient was added to. */
  workspaceName?: string
  /** Name of the person who added the recipient. */
  inviterName?: string
  /** Direct link to the workspace (no acceptance required). */
  workspaceLink?: string
}

export function WorkspaceAddedEmail({
  workspaceName = 'Workspace',
  inviterName = 'Someone',
  workspaceLink = '',
}: WorkspaceAddedEmailProps) {
  // Arena branding (re-apply on invitation email sync). Upstream: "on Sim"
  const preview = `You've been added to the "${workspaceName}" workspace on Arena`

  return (
    <EmailLayout preview={preview} showUnsubscribe={false}>
      <Text style={baseStyles.greeting}>Hello,</Text>
      <Text style={baseStyles.paragraph}>
        <EmailStrong>{inviterName}</EmailStrong> added you to the{' '}
        {/* Arena branding — upstream: "workspace on Sim." */}
        <EmailStrong>{workspaceName}</EmailStrong> workspace on Arena.
      </Text>

      <EmailButton href={workspaceLink}>Open workspace</EmailButton>

      <div style={baseStyles.divider} />

      <Text style={baseStyles.footnote}>If this was unexpected, contact a workspace admin.</Text>
    </EmailLayout>
  )
}

export default WorkspaceAddedEmail
