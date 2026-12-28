/** Replaces a workspace API key in a stored curl so a browser response never carries it. */
export function redactCurlKey(curlCommand: string): string {
  return curlCommand.replace(/X-API-Key: [^"\\]+/g, 'X-API-Key: <API_KEY>')
}

export function redactDeployKey<
  T extends {
    curlCommand: string
    linkedWorkflows?: Array<{ curlCommand: string | null }>
  },
>(deploy: T): T {
  return {
    ...deploy,
    curlCommand: redactCurlKey(deploy.curlCommand),
    ...(deploy.linkedWorkflows
      ? {
          linkedWorkflows: deploy.linkedWorkflows.map((linked) => ({
            ...linked,
            curlCommand: linked.curlCommand ? redactCurlKey(linked.curlCommand) : null,
          })),
        }
      : {}),
  }
}
