import { auth } from '@clerk/nextjs'
import { redirect } from 'next/navigation'

export async function getAuth() {
  const { userId } = await auth()
  
  if (!userId) {
    redirect('/sign-in')
  }
  
  return { userId }
}

export async function getOptionalAuth() {
  const { userId } = await auth()
  return { userId }
}

export function requireAuth() {
  return async () => {
    const { userId } = await auth()
    
    if (!userId) {
      redirect('/sign-in')
    }
    
    return { userId }
  }
}
