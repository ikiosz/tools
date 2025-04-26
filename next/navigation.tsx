"use client"

// next/navigation.tsx
// next/navigation.tsx
// next/navigation.tsx
// next/navigation.tsx
// Bare minimum implementation to satisfy useRouter import

export function useRouter() {
  return {
    push: (url: string) => {
      window.location.href = url
    },
    replace: (url: string) => {
      window.location.replace(url)
    },
    prefetch: async (url: string) => {
      // No prefetching in this simplified version
      return Promise.resolve()
    },
    back: () => {
      window.history.back()
    },
    forward: () => {
      window.history.forward()
    },
    refresh: () => {
      window.location.reload()
    },
  }
}
