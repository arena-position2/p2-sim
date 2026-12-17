import { Text } from '@react-email/components'
import { formatDateTime } from '@sim/utils/formatting'
import { baseStyles } from '@/components/emails/_styles'
import { EmailButton, EmailLayout, EmailStrong } from '@/components/emails/components'

interface WorkspaceInvitationEmailProps {
  /** Workspaces this invitation grants access to (one entry per workspace). */
  workspaceNames?: string[]
  inviterName?: string
  invitationLink?: string
  expiresAt: Date
}

export function WorkspaceInvitationEmail({
  workspaceNames = ['Workspace'],
  inviterName = 'Someone',
  invitationLink = '',
  expiresAt,
}: WorkspaceInvitationEmailProps) {
  const isMultiple = workspaceNames.length > 1
  // Arena branding (re-apply on invitation email sync). Upstream used "on Sim".
  const preview = isMultiple
    ? `You've been invited to join ${workspaceNames.length} workspaces on Arena`
    : `You've been invited to join the "${workspaceNames[0]}" workspace on Arena`

  return (
    <EmailLayout preview={preview} showUnsubscribe={false}>
      <Text style={baseStyles.paragraph}>
        <EmailStrong>{inviterName}</EmailStrong> invited you to join the{' '}
        {workspaceNames.map((name, index) => (
          <span key={`${name}-${index}`}>
            {index > 0 &&
              (index === workspaceNames.length - 1
                ? workspaceNames.length > 2
                  ? ', and '
                  : ' and '
                : ', ')}
            <EmailStrong>{name}</EmailStrong>
          </span>
        ))}{' '}
        {/* Arena branding — upstream: "on Sim." */}
        {isMultiple ? 'workspaces' : 'workspace'} on Arena.
      </Text>

      <EmailButton href={invitationLink}>Accept invitation</EmailButton>

      <Text style={baseStyles.paragraph}>
        This invitation expires on {formatDateTime(expiresAt, 'UTC')}. If you weren&apos;t expecting
        it, you can ignore this email.
      </Text>
    </EmailLayout>
  )
}

export default WorkspaceInvitationEmail
