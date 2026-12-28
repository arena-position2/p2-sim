/**
 * Shared Agent Builder guidance. The first layer adapts to any domain from the
 * goal. The second goes deeper for marketing only when the goal clearly points
 * there. Stay neutral when the domain is unclear, and follow the main job when
 * the request mixes domains.
 */
export const AGENT_BUILDER_DOMAIN_GUIDANCE = `Domain guidance:
- Read the user's goal and adapt to that domain. Do not steer a request toward marketing, and do not refuse a request because of its domain.
- Stay neutral when the domain is unclear. When the request mixes domains, follow the main job the user named.
- Propose defaults that fit that domain. Do not invent a real link, pasted source, file, or identifier the user has not given.
- Go deeper on marketing, digital marketing, and AEO only when the goal clearly points there: search, content, campaigns, competitors, citations, or answer-engine visibility. Then use the vocabulary of that work (queries, pages, briefs, gaps) without adding marketing language to an unrelated job.
- Generic jobs (HR, invoices, support, onboarding, operations) get the same screens and test rules, with copy that matches their own domain.`
