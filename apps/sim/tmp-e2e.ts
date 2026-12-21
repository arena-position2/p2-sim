import { asRecord, parseWorkflowCurls, withBlankSampleInputs, withoutSelectedOutputs, withInputs } from '@/lib/app-builder/curl'
const parsed = parseWorkflowCurls(process.env.CURL_CMD ?? '')
if (!parsed.ok) throw new Error(parsed.error)
const raw = parsed.endpoints[0]
const fixed = withBlankSampleInputs(withoutSelectedOutputs(raw))
const appInput = { action: 'list', email: 'anush.ms@position2.com' }
for (const [label, ep] of [['before', raw], ['after', fixed]] as const) {
  const res = await fetch(ep.url, { method: 'POST', headers: ep.headers, body: JSON.stringify(withInputs(ep, appInput)) })
  const out = asRecord(await res.json())
  console.log(label, res.status, '-> success:', out.success, '| message:', out.message, '| count:', out.count, '| error:', out.error)
}
