'use client'

import { Fragment, type ReactNode, useEffect, useLayoutEffect, useMemo, useState } from 'react'
import type { RunGenerativeAppActionMeta } from '@/lib/arena-generative-ui/action-runtime'
import {
  collectionUsesApiPagination,
  isActionControlPending,
  isBoundPathPending,
  withAliasedProseState,
} from '@/lib/arena-generative-ui/binding-layout-plan'
import { getGenerativeAppConversationId } from '@/lib/arena-generative-ui/chat-protocol'
import {
  isFormFieldType,
  isTruthyFieldValue,
  snapshotFormValues,
} from '@/lib/arena-generative-ui/form-fields'
import { specHasPaginationControl } from '@/lib/arena-generative-ui/gui-pagination'
import {
  buildElementParents,
  type CollectionSort,
  collectionHasApiOwnedSort,
  collectionItemIdentity,
  collectKnownActionIds,
  collectLocalDiscoveryQuery,
  discoveryRegionId,
  dummyCollectionSeedFromSpec,
  filterCollectionItemsBySelection,
  hostStatePatchAtPath,
  implicitDummyTableStatePath,
  LOCAL_COLLECTION_PAGE_SIZE,
  paginateCollection,
  spliceVisibleCollectionItems,
  withDummyCollectionSeed,
  workspacePaneId,
} from '@/lib/arena-generative-ui/local-discovery'
import { paginationActionValues } from '@/lib/arena-generative-ui/pagination'
import {
  ARENA_GENERATIVE_SELECTED_ID_KEY,
  ARENA_GENERATIVE_SELECTED_KEY,
  collectionClickPromotesSelection,
  collectionFromBoundValue,
  interpolateElementProps,
  type RepeatItemScope,
  repeatItemActionValues,
  specHasSamePageSelectItem,
  splitNavTarget,
} from '@/lib/arena-generative-ui/types'
import { unboundCollections } from '@/lib/arena-generative-ui/unbound-collections'
import { specKeepsCollectionVisible } from '@/lib/arena-generative-ui/ux-compiler'
import { UX_DEFAULTS } from '@/lib/arena-generative-ui/ux-defaults'
import {
  asString,
  CollectionPageChrome,
  collectionPageKey,
  isEmptyStateValue,
  LoadingChromeContext,
  readStatePath,
  renderCatalogElement,
  type SpecElement,
  type SpecRendererProps,
  specFormFields,
  specUsesRelativeDates,
  submitButtonActionId,
  viewSwitchDefaultValues,
} from '@/app/(interfaces)/gui-apps/[identifier]/catalog-renderers'
import { GuiHostCollectionList } from '@/app/(interfaces)/gui-apps/[identifier]/gui-host-widgets'
import { useGenerativeAppHostState } from '@/app/(interfaces)/gui-apps/generative-app-host-state'

export function SpecRenderer({
  spec,
  state: rawState,
  pending,
  pendingActionIds,
  actionHostKeys,
  proseAliasKeys,
  actionHiddenInputs,
  actionChatProtocol,
  conversationStorageKey,
  uxPlan,
  currentPath,
  onNavigate,
  onRunAction,
  onSelectItem,
  onClearItem,
  onClearSelection,
  onCancelPending,
}: SpecRendererProps) {
  const dummySeed = useMemo(() => dummyCollectionSeedFromSpec(spec), [spec])
  const host = useGenerativeAppHostState()
  const state = withAliasedProseState(
    withDummyCollectionSeed({ ...rawState, ...host.state }, spec),
    proseAliasKeys ?? []
  )
  const elements = (spec.elements ?? {}) as Record<string, SpecElement>
  const suppressBoundSkeleton = Object.values(elements).some((element) => {
    if (element.type !== 'WorkingCard') return false
    return element.props?.skeleton !== false
  })
  useLayoutEffect(() => {
    const fill: Record<string, unknown> = {}
    for (const [key, value] of Object.entries(dummySeed)) {
      if (rawState[key] === undefined) fill[key] = value
    }
    host.fillMissingState(fill)
  }, [dummySeed, host.fillMissingState, rawState])
  const pageKey = currentPath ?? ''
  const [formValues, setFormValuesState] = useState<Record<string, unknown>>(() =>
    pageKey ? host.pageFormValues(pageKey) : {}
  )
  const [overlayFlags, setOverlayFlags] = useState<Record<string, unknown>>({})
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [localPages, setLocalPagesState] = useState<Record<string, number>>(() =>
    pageKey ? host.pageLocalPages(pageKey) : {}
  )
  const [disclosureOpen, setDisclosureOpen] = useState<Record<string, boolean>>({})
  const [regionSelection, setRegionSelection] = useState<
    Record<string, { id: string; item: unknown }>
  >({})
  const [tableSorts, setTableSorts] = useState<Record<string, CollectionSort>>({})
  const usesRelativeDates = specUsesRelativeDates(elements)
  const [nowMs, setNowMs] = useState(() => Date.now())
  useEffect(() => {
    if (!usesRelativeDates) return
    const timer = setInterval(() => setNowMs(Date.now()), 60_000)
    return () => clearInterval(timer)
  }, [usesRelativeDates])
  const setFormValues = (
    update:
      | Record<string, unknown>
      | ((current: Record<string, unknown>) => Record<string, unknown>)
  ) => {
    setFormValuesState((current) => {
      const next = typeof update === 'function' ? update(current) : update
      if (pageKey) host.setPageFormValues(pageKey, next)
      return next
    })
  }
  const setLocalPages = (
    update: Record<string, number> | ((current: Record<string, number>) => Record<string, number>)
  ) => {
    setLocalPagesState((current) => {
      const next = typeof update === 'function' ? update(current) : update
      if (pageKey) host.setPageLocalPages(pageKey, next)
      return next
    })
  }
  const toggleDisclosure = (key: string, defaultOpen: boolean) => {
    setDisclosureOpen((current) => ({
      ...current,
      [key]: !(key in current ? current[key] : defaultOpen),
    }))
  }
  const knownActionIds = collectKnownActionIds(
    actionHostKeys,
    actionHiddenInputs,
    actionChatProtocol,
    uxPlan?.actions
  )
  const headerSortDisabled = collectionHasApiOwnedSort(elements, knownActionIds)
  const elementParents = buildElementParents(elements)
  const discoveryForElement = (elementId: string) =>
    collectLocalDiscoveryQuery({
      formValues,
      elements,
      knownActionIds,
      scopeRootId: discoveryRegionId(elements, elementParents, elementId),
    })
  const localDiscovery = collectLocalDiscoveryQuery({
    formValues,
    elements,
    knownActionIds,
  })
  const discoverySignature = `${localDiscovery.search}\u0000${JSON.stringify(localDiscovery.filters)}`
  const collectionLengthSignature = Object.entries(elements)
    .filter(
      ([, element]) =>
        element.type === 'Table' ||
        element.type === 'Repeat' ||
        element.type === 'Calendar' ||
        element.type === 'Timeline' ||
        element.type === 'Map' ||
        element.type === 'Tree' ||
        element.type === 'Carousel' ||
        element.type === 'Kanban' ||
        element.type === 'Filmstrip' ||
        (element.type === 'List' && Boolean(asString(element.props?.statePath)))
    )
    .map(([id, element]) => {
      const statePath = asString(element.props?.statePath) || implicitDummyTableStatePath(spec, id)
      if (!statePath || statePath === 'item' || statePath.startsWith('item.')) {
        return `${id}:static`
      }
      const raw = collectionFromBoundValue(readStatePath(state, statePath))
      return `${id}:${raw?.length ?? 0}`
    })
    .join('|')
  const pageResetSignature = `${discoverySignature}\u0001${collectionLengthSignature}`
  useEffect(() => {
    setLocalPages({})
  }, [pageResetSignature])
  const selectedIdSet = isTruthyFieldValue(state[ARENA_GENERATIVE_SELECTED_ID_KEY])
  const hideListForSelection =
    selectedIdSet &&
    specHasSamePageSelectItem(spec, currentPath) &&
    !specKeepsCollectionVisible(spec)
  const collectionOnSelect = (elementId: string, statePath: string) => {
    if (!collectionClickPromotesSelection(state, statePath)) return undefined
    const paneId = workspacePaneId(elements, elementParents, elementId)
    if (!paneId) return onSelectItem
    const workspaceId = elementParents.get(paneId)
    const navigatorId = elements[workspaceId ?? '']?.children?.[0]
    if (paneId === navigatorId) return onSelectItem
    return (item: unknown) => {
      const itemId = collectionItemIdentity(item)
      if (!itemId) return
      setRegionSelection((current) => ({
        ...current,
        [paneId]: { id: itemId, item },
      }))
    }
  }
  const applySelectionFilter = (elementId: string, items: unknown[]) => {
    const paneId = workspacePaneId(elements, elementParents, elementId)
    const picked = paneId ? regionSelection[paneId] : undefined
    if (picked) return filterCollectionItemsBySelection(items, picked.id, picked.item)
    if ((paneId || specKeepsCollectionVisible(spec)) && selectedIdSet) {
      return filterCollectionItemsBySelection(
        items,
        state[ARENA_GENERATIVE_SELECTED_ID_KEY],
        state[ARENA_GENERATIVE_SELECTED_KEY]
      )
    }
    return items
  }

  const boundPending = (statePath: string) => {
    if (suppressBoundSkeleton) return false
    return pendingActionIds
      ? isBoundPathPending(statePath, pendingActionIds, actionHostKeys ?? {})
      : pending
  }

  const hideCatalogEmptyWhilePending = (() => {
    if (pending) return true
    for (const element of Object.values(elements)) {
      if (
        element.type !== 'Repeat' &&
        element.type !== 'Table' &&
        element.type !== 'Calendar' &&
        element.type !== 'Timeline' &&
        element.type !== 'Map' &&
        element.type !== 'Tree' &&
        element.type !== 'Carousel' &&
        element.type !== 'Kanban' &&
        element.type !== 'Filmstrip' &&
        !(element.type === 'List' && asString(element.props?.statePath)) &&
        element.type !== 'KeyValue'
      ) {
        continue
      }
      const path = asString(element.props?.statePath)
      if (!path) continue
      if (boundPending(path) && isEmptyStateValue(readStatePath(state, path))) return true
    }
    return false
  })()

  const controlPending = (actionId: string) => {
    if (!UX_DEFAULTS.Button.disabledWhileLoading) return false
    if (uxPlan && actionId && !(actionId in uxPlan.actions)) return false
    return isActionControlPending(actionId, pendingActionIds, pending)
  }

  const loaderPending = (actionId: string) => {
    if (!actionId) return pending
    return isActionControlPending(actionId, pendingActionIds, pending)
  }

  const confirmAction = (actionId: string, fallbackDestructive = false) => {
    if (!actionId) return false
    const plan = uxPlan?.actions[actionId]
    return plan ? plan.confirm : fallbackDestructive
  }

  const confirmMeta = (
    actionId: string,
    fallbackDestructive = false
  ): RunGenerativeAppActionMeta | undefined =>
    confirmAction(actionId, fallbackDestructive) ? { destructive: true } : undefined

  const omitHiddenInputs = (actionId: string, values: Record<string, unknown>) => {
    const hidden = actionHiddenInputs?.[actionId]
    if (!hidden || hidden.length === 0) return values
    const drop = new Set(hidden)
    const next: Record<string, unknown> = {}
    for (const [key, value] of Object.entries(values)) {
      if (!drop.has(key)) next[key] = value
    }
    return next
  }

  const dispatchAction = (
    actionId: string,
    values: Record<string, unknown>,
    meta?: RunGenerativeAppActionMeta
  ) => {
    let next = omitHiddenInputs(actionId, values)
    const protocol = actionChatProtocol?.[actionId]
    if (protocol?.input || protocol?.conversationId) {
      next = {
        ...next,
        conversationId: getGenerativeAppConversationId(conversationStorageKey ?? ''),
      }
    }
    if (meta) return onRunAction(actionId, next, meta)
    return onRunAction(actionId, next)
  }

  const requestNavigate = (target: string, options?: { keepSelection?: boolean }) => {
    const path = splitNavTarget(target).path
    if (currentPath && path === currentPath && selectedIdSet) {
      onClearItem?.()
      return
    }
    if (path !== currentPath && !options?.keepSelection) {
      onClearSelection?.()
    }
    onNavigate(target)
  }

  function pageCollection<T>(
    elementId: string,
    items: readonly T[],
    statePath: string,
    itemScope?: RepeatItemScope
  ): { visible: readonly T[]; chrome: ReactNode } {
    const apiOwned = statePath.length > 0 && collectionUsesApiPagination(statePath, actionHostKeys)
    if (apiOwned || items.length <= LOCAL_COLLECTION_PAGE_SIZE) {
      return { visible: items, chrome: null }
    }
    const key = collectionPageKey(elementId, statePath, itemScope)
    const paged = paginateCollection(items, localPages[key] ?? 1)
    if (specHasPaginationControl(elements, statePath)) {
      return { visible: paged.items, chrome: null }
    }
    return {
      visible: paged.items,
      chrome: (
        <CollectionPageChrome
          paged={paged}
          onPageChange={(page) =>
            setLocalPages((current) => ({
              ...current,
              [key]: page,
            }))
          }
        />
      ),
    }
  }

  const applyCollectionReorder = (
    statePath: string,
    fullItems: readonly unknown[],
    visibleItems: readonly unknown[],
    fromIndex: number,
    toIndex: number
  ) => {
    if (!statePath) return
    const next = spliceVisibleCollectionItems(fullItems, visibleItems, fromIndex, toIndex)
    host.mergeState(hostStatePatchAtPath(state, statePath, next))
  }

  const applyItemField = (
    statePath: string,
    source: readonly unknown[],
    index: number,
    field: string,
    value: string
  ) => {
    if (!statePath) return
    const target = source[index]
    if (!target || typeof target !== 'object' || Array.isArray(target)) return
    const next = source.map((item, itemIndex) =>
      itemIndex === index ? { ...(item as Record<string, unknown>), [field]: value } : item
    )
    host.mergeState(hostStatePatchAtPath(state, statePath, next))
  }

  /**
   * Chrome hoisted out of Section is rendered once at Page, then skipped when
   * the Section walks the same child id.
   */
  const chromeSkipIds = new Set<string>()

  /**
   * `withinForm` tracks whether an ancestor is a `Form`. A `SubmitButton` outside one
   * submits nothing, so it needs its `actionId` wired to a click instead. `formActionId`
   * is the enclosing Form's action so submit and fields pending is per that CTA.
   * `withinCard` skips the host task surface on Form/SearchField already on a Card.
   */
  const renderNode = (
    id: string,
    scope?: RepeatItemScope,
    withinForm = false,
    formActionId = '',
    withinCard = false
  ): ReactNode => {
    if (chromeSkipIds.has(id)) return null
    const element = elements[id]
    if (!element) return null
    const props = interpolateElementProps(element.props ?? {}, { state, scope, pending })
    const childIds = element.children ?? []
    const childWithinForm = withinForm || element.type === 'Form'
    const childWithinCard =
      withinCard ||
      element.type === 'Card' ||
      element.type === 'Stat' ||
      element.type === 'WorkingCard' ||
      element.type === 'EmptyState'
    const nextFormActionId =
      element.type === 'Form'
        ? asString(props.actionId) || submitButtonActionId(elements, childIds)
        : formActionId
    const fieldActionId = asString(props.actionId) || nextFormActionId
    if (
      isFormFieldType(element.type) &&
      asString(props.name) &&
      (actionHiddenInputs?.[fieldActionId] ?? []).includes(asString(props.name))
    ) {
      return null
    }
    const children = childIds.map((childId) => (
      <Fragment key={childId}>
        {renderNode(childId, scope, childWithinForm, nextFormActionId, childWithinCard)}
      </Fragment>
    ))
    const hasChildren = childIds.length > 0
    const fieldBusy = controlPending(formActionId)
    const fieldSnapshot = snapshotFormValues(specFormFields(elements), formValues, state, scope)
    const actionValues = {
      ...paginationActionValues(state),
      ...formValues,
      ...(scope ? repeatItemActionValues(scope.item, scope.index) : {}),
    }
    const visibilityValues = {
      ...state,
      ...formValues,
      ...(scope ? repeatItemActionValues(scope.item, scope.index) : {}),
      ...overlayFlags,
      ...viewSwitchDefaultValues(elements, spec.root, {
        ...state,
        ...formValues,
        ...(scope ? repeatItemActionValues(scope.item, scope.index) : {}),
        ...overlayFlags,
      }),
    }

    const applyOverlayPatch = (patch: Record<string, unknown>) => {
      setOverlayFlags((current) => ({ ...current, ...patch }))
    }

    const setNamedValue = (name: string, value: unknown) => {
      setFormValues((current) => ({ ...current, [name]: value }))
      setFieldErrors((current) => {
        if (!current[name]) return current
        const next = { ...current }
        delete next[name]
        return next
      })
    }

    const renderChildNodes = (ids: string[]) =>
      ids.map((childId) => (
        <Fragment key={childId}>
          {renderNode(childId, scope, childWithinForm, nextFormActionId, childWithinCard)}
        </Fragment>
      ))

    return renderCatalogElement({
      actionChatProtocol,
      actionHostKeys,
      actionValues,
      applyCollectionReorder,
      applyItemField,
      applyOverlayPatch,
      applySelectionFilter,
      boundPending,
      childIds,
      childWithinCard,
      childWithinForm,
      children,
      chromeSkipIds,
      collectionOnSelect,
      confirmAction,
      confirmMeta,
      controlPending,
      conversationStorageKey,
      currentPath,
      disclosureOpen,
      discoveryForElement,
      dispatchAction,
      element,
      id,
      elementParents,
      elements,
      fieldBusy,
      fieldErrors,
      fieldSnapshot,
      formActionId,
      formValues,
      hasChildren,
      headerSortDisabled,
      hideCatalogEmptyWhilePending,
      hideListForSelection,
      loaderPending,
      localPages,
      nextFormActionId,
      nowMs,
      onCancelPending,
      onClearItem,
      onNavigate,
      onSelectItem,
      pageCollection,
      pending,
      props,
      regionSelection,
      renderChildNodes,
      renderNode,
      requestNavigate,
      scope,
      selectedIdSet,
      setFieldErrors,
      setFormValues,
      setLocalPages,
      setNamedValue,
      setTableSorts,
      spec,
      state,
      tableSorts,
      toggleDisclosure,
      visibilityValues,
      withinCard,
      withinForm,
    })
  }

  return (
    <LoadingChromeContext.Provider
      value={uxPlan?.loadingChrome === 'spinner' ? 'spinner' : 'skeleton'}
    >
      {renderNode(spec.root)}
      {unboundCollections(spec, state).map((entry) => (
        <section
          key={entry.key}
          data-testid='unbound-collection'
          className='mx-auto w-full max-w-3xl px-4 py-4'
        >
          <GuiHostCollectionList items={entry.items} emptyText='No rows' />
        </section>
      ))}
    </LoadingChromeContext.Provider>
  )
}
