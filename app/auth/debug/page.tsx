import dynamic from "next/dynamic"

const AuthDebug = dynamic(() => import("@/components/AuthDebug"), {
  ssr: false,
})

export default function Page() {
  return <AuthDebug />
}
