/**
 * @vitest-environment node
 */
import { describe, expect, it } from 'vitest'
import {
  getPrismaSchemaMigrationSafetyIssues,
  validateGeneratedAppStructure,
} from '@/lib/development/validate-generated-app-structure'

const originalSchema = `model Task {
  id String @id
  title String
}
`

describe('validateGeneratedAppStructure', () => {
  it('rejects an alias import whose file is not in the bundle', () => {
    const page = {
      path: 'app/page.tsx',
      content: `import { Card } from '@/components/card'\nexport default function Page() { return <Card /> }\n`,
    }
    const missing = validateGeneratedAppStructure([page])
    expect(missing.issues).toContain(
      'Missing file for import @/components/card (referenced in app/page.tsx)'
    )

    const present = validateGeneratedAppStructure([
      page,
      {
        path: 'components/card.tsx',
        content: 'export function Card() { return null }\n',
      },
    ])
    expect(present.issues).not.toContain(
      'Missing file for import @/components/card (referenced in app/page.tsx)'
    )
  })
})

describe('getPrismaSchemaMigrationSafetyIssues', () => {
  it('rejects a new required Prisma column without a default on a live table', () => {
    const issues = getPrismaSchemaMigrationSafetyIssues(
      [
        {
          path: 'prisma/schema.prisma',
          content: `model Task {
  id String @id
  title String
  note String
}
`,
        },
      ],
      originalSchema
    )
    expect(issues.some((issue) => issue.includes('new required field Task.note'))).toBe(true)
  })

  it('rejects dropping a Prisma column that already exists on a live table', () => {
    const issues = getPrismaSchemaMigrationSafetyIssues(
      [
        {
          path: 'prisma/schema.prisma',
          content: `model Task {
  id String @id
}
`,
        },
      ],
      originalSchema
    )
    expect(issues.some((issue) => issue.includes('field Task.title was removed'))).toBe(true)
  })

  it('rejects changing a Prisma column type against existing rows', () => {
    const issues = getPrismaSchemaMigrationSafetyIssues(
      [
        {
          path: 'prisma/schema.prisma',
          content: `model Task {
  id String @id
  title Int
}
`,
        },
      ],
      originalSchema
    )
    expect(issues.some((issue) => issue.includes('changed type String -> Int'))).toBe(true)
  })
})
