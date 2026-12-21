'use client'

import { defineRegistry } from '@json-render/react'
import { A2UI_COMPONENTS } from '@/components/a2ui/registry.generated'
import { auroraActions } from './actions'
import { auroraCatalog } from './catalog'

/** The live registry: every A2UI atom, and nothing else. */
export const { registry, handlers } = defineRegistry(auroraCatalog, {
  components: A2UI_COMPONENTS,
  actions: auroraActions,
})
