import { createContext, useContext, useEffect, useMemo, useState } from "react"
import type { DBSession, DBUser } from "@/lib/db/schema"
import { authClient } from "@/lib/auth-client"
import { toast } from "sonner"

interface IAuthContext {
  session: DBSession | null
  user: DBUser | null
}

const AuthContext = createContext<IAuthContext | undefined>(undefined)

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [session, setSession] = useState<DBSession | null>(null)
  const [user, setUser] = useState<DBUser | null>(null)

  useEffect(() => {
    async function fetchSession() {
      const { data, error } = await authClient.getSession()

      if (error) {
        toast.error(error.message)
        return
      }

      setSession(data?.session as DBSession | null)
      setUser(data?.user as DBUser | null)
    }

    fetchSession()

    const interval = setInterval(fetchSession, 1000 * 60 * 5)

    return () => clearInterval(interval)
  }, [])

  const value = useMemo(() => ({ session, user }), [session, user])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
