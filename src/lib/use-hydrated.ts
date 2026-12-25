'use client'

import { useSyncExternalStore } from 'react'

const never = () => () => {}

/** 브라우저에만 있는 값을 써도 되는지. 서버가 그린 화면을 이어받는 동안에는 false 라 두 화면이 어긋나지 않는다. */
export const useHydrated = (): boolean => useSyncExternalStore(never, () => true, () => false)
