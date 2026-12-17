import { Body, Container, Font, Head, Html, Img, Preview, Text } from '@react-email/components'
import { baseStyles } from '@/components/emails/_styles'
import { EmailFooter } from '@/components/emails/components/email-footer'
import { EMAIL_WORDMARK_SIZE } from '@/lib/branding'
import { getBaseUrl } from '@/lib/core/utils/urls'
import { getBrandConfig } from '@/ee/whitelabeling'

interface EmailLayoutProps {
  /** Preview text shown in email client list view */
  preview: string
  /** Email content to render inside the layout */
  children: React.ReactNode
  /** Greets the recipient by name. Blank or absent greets them without one. */
  recipientName?: string
  /** Who the email is from, when it is a person rather than the team. */
  signOff?: React.ReactNode
  /**
   * Whether to show unsubscribe link in footer.
   * Set to false for transactional emails where unsubscribe doesn't apply.
   */
  showUnsubscribe: boolean
}

/**
 * The shell every branded email shares: one plain column with the logo, greeting,
 * message, sign-off, and footer. Templates supply only the message.
 *
 * Arena branding: header mark from brand config, falling back to the local wordmark.
 */
export function EmailLayout({
  preview,
  children,
  recipientName,
  signOff = 'The Arena team',
  showUnsubscribe,
}: EmailLayoutProps) {
  const baseUrl = getBaseUrl()
  const brand = getBrandConfig()
  const brandName = brand.isWhitelabeled ? brand.name : 'Arena'
  const logoSrc =
    brand.logoUrlBlacktext ||
    brand.logoUrl ||
    brand.wordmarkUrl ||
    `${baseUrl}/brand/color/email/wordmark.png`

  return (
    <Html>
      <Head>
        {/*
          `fallbackFontFamily` only accepts react-email's fixed union, so it
          cannot express the full chain (`system-ui`, `Segoe UI`,
          `Roboto`, …) — this is the closest allowed subset. The complete chain
          lives on `typography.fontFamily`, which is applied inline to every
          element and is what clients that strip `@font-face` actually use.
        */}
        <Font
          fontFamily='Geist'
          fallbackFontFamily={['Helvetica', 'Arial', 'sans-serif']}
          webFont={{
            url: `${baseUrl}/brand/fonts/geist-variable.woff2`,
            format: 'woff2',
          }}
          fontWeight='100 900'
          fontStyle='normal'
        />
      </Head>
      <Preview>{preview}</Preview>
      <Body style={baseStyles.main}>
        <Container style={baseStyles.container}>
          <Img
            src={logoSrc}
            alt={brandName}
            width={EMAIL_WORDMARK_SIZE.width}
            height={EMAIL_WORDMARK_SIZE.height}
            style={baseStyles.logo}
          />
          <Text style={baseStyles.paragraph}>{recipientName ? `Hi ${recipientName},` : 'Hi,'}</Text>
          {children}
          <Text style={baseStyles.paragraph}>
            Best,
            <br />
            {signOff}
          </Text>
          <EmailFooter baseUrl={baseUrl} showUnsubscribe={showUnsubscribe} />
        </Container>
      </Body>
    </Html>
  )
}

export default EmailLayout
