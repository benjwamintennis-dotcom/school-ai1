import { cookies } from "next/headers"
import { auth } from "@clerk/nextjs/server"
import { clerkConfigured, demoAuthCookieName, demoUserId } from "@/lib/auth-mode"

export async function getAuthenticatedUserId() {
  if (clerkConfigured) {
    const { userId } = await auth()
    return userId
  }

  const cookieStore = await cookies()
  return cookieStore.get(demoAuthCookieName)?.value === "1" ? demoUserId : null
}
