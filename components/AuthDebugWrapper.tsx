"use client"

import dynamic from "next/dynamic"

// Esse carregamento impede o SSR da AuthDebug
const AuthDebug = dynamic(() => import("./AuthDebug"), { ssr: false })

export default function AuthDebugWrapper() {
  return <AuthDebug />
}
