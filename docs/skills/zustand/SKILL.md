---
name: zustand
description: |
  Zustand 5 stores: State / Actions split, create<Store>(), persist + createJSONStorage + partialize,
  selectors, getState() outside React, and what belongs in a store versus TanStack Query.

  Use when: adding or changing a store, persisted UI state, or state shared by sibling components.

  Keywords: zustand, create, store, persist, partialize, createJSONStorage, selector, getState, useUserStore,
  useLoadingStore
---

# Zustand

Stores: `loading.store.ts` (in-flight request count), `user.store.ts` (signed-in profile, persisted),
`session-timer.store.ts` (screen-time seconds, persisted to sessionStorage), `watch-break.store.ts` (seconds
of video played and the rest-break end time, persisted to localStorage with `skipHydration` so a reload
can't skip a break).

## The rules

1. **Client/UI state only.** Anything fetched from an API lives in TanStack Query (`api-client`). The user
   profile is the one exception: it hydrates guards instantly on reload.
2. **Shape:** `interface <Name>State`, `interface <Name>Actions`, `type <Name>Store = State & Actions`, an
   `initialState` const, `export const use<Name>Store = create<Store>()(...)`.
3. **Persist** only with `persist(…, { name: CONST.<KEY>, storage: createJSONStorage(() => localStorage),
   partialize })`. `partialize` lists exactly the fields to keep — never functions or secrets. The key lives in
   `CONST`. State that must last only for the browser-tab session uses `sessionStorage` instead, with
   `skipHydration: true` and a `persist.rehydrate()` after mount so server and first client render agree.
4. **Read with selectors** (`useUserStore(selectUser)`), exported next to the store as `select<Field>`. Don't
   destructure the whole store in a component. *Why:* a component re-renders only when its slice changes.
5. **Outside React** (services, `apiClient`) use `use<Name>Store.getState()`.
6. **File:** `stores/<kebab>.store.ts`, exported from `stores/index.ts`.

## Legacy and drift

None yet.

## Checklist before shipping

- [ ] No server data duplicated into a store
- [ ] State/Actions split, `initialState`, selectors exported
- [ ] Persisted stores use a `CONST` key and a `partialize` with no secrets
- [ ] Barrel updated

## Related skills

[`api-client`](../api-client/SKILL.md), [`authentication`](../authentication/SKILL.md)
