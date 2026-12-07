import { DeployedResponseLoader } from '@/app/(interfaces)/chat/components/message/components/deployed-response-loader'
import { ARENA_QUERY_THEME_BOOT_SCRIPT } from '@/lib/core/utils/theme'

export default function ChatLoading() {
  return (
    <div className='fixed inset-0 z-[100] flex items-center justify-center bg-[var(--bg)]'>
      <script dangerouslySetInnerHTML={{ __html: ARENA_QUERY_THEME_BOOT_SCRIPT }} />
      <DeployedResponseLoader size={160} className='py-0' />
    </div>
  )
}
