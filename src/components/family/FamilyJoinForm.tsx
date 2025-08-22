'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import Link from 'next/link'
import { CheckCircle, AlertCircle } from 'lucide-react'

const joinSchema = z.object({
  invitationCode: z.string().min(1, 'Invitation code is required'),
  name: z.string().min(2, 'Name must be at least 2 characters').max(255, 'Name is too long'),
})

type JoinFormData = z.infer<typeof joinSchema>

interface FamilyJoinFormProps {
  userId: string
}

export function FamilyJoinForm({ userId }: FamilyJoinFormProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [invitationDetails, setInvitationDetails] = useState<{
    familyName: string
    familyDescription: string
    expiresAt: string
  } | null>(null)
  const [isLoadingInvitation, setIsLoadingInvitation] = useState(false)

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<JoinFormData>({
    resolver: zodResolver(joinSchema),
  })

  // Load invitation details if code is provided in URL
  useEffect(() => {
    const code = searchParams.get('code')
    if (code) {
      setValue('invitationCode', code)
      loadInvitationDetails(code)
    }
  }, [searchParams, setValue])

  const loadInvitationDetails = async (code: string) => {
    setIsLoadingInvitation(true)
    try {
      const response = await fetch(`/api/families/join/invite?code=${code}`)
      const data = await response.json()
      
      if (response.ok && data.success) {
        setInvitationDetails(data.invitation)
      } else {
        setError(data.error || 'Invalid invitation code')
      }
    } catch (err) {
      setError('Failed to load invitation details')
    } finally {
      setIsLoadingInvitation(false)
    }
  }

  const onSubmit = async (data: JoinFormData) => {
    setIsSubmitting(true)
    setError(null)

    try {
      const response = await fetch('/api/families/join/invite', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          inviteCode: data.invitationCode,
          userName: data.name,
        }),
      })

      const responseData = await response.json()

      if (!response.ok) {
        throw new Error(responseData.error || 'Failed to join family')
      }

      router.push(`/family/${responseData.familyId}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-md p-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <AlertCircle className="h-5 w-5 text-red-400" />
            </div>
            <div className="ml-3">
              <p className="text-sm text-red-800">{error}</p>
            </div>
          </div>
        </div>
      )}

      {invitationDetails && (
        <div className="bg-blue-50 border border-blue-200 rounded-md p-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <CheckCircle className="h-5 w-5 text-blue-400" />
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-blue-800">
                You're invited to join: {invitationDetails.familyName}
              </h3>
              {invitationDetails.familyDescription && (
                <p className="text-sm text-blue-700 mt-1">
                  {invitationDetails.familyDescription}
                </p>
              )}
              <p className="text-xs text-blue-600 mt-2">
                Invitation expires: {new Date(invitationDetails.expiresAt).toLocaleDateString()}
              </p>
            </div>
          </div>
        </div>
      )}

      <div>
        <label htmlFor="invitationCode" className="block text-sm font-medium text-gray-700 mb-2">
          Invitation Code *
        </label>
        <input
          type="text"
          id="invitationCode"
          {...register('invitationCode')}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="Enter the 6-character invitation code"
          maxLength={6}
          style={{ textTransform: 'uppercase' }}
        />
        {errors.invitationCode && (
          <p className="mt-1 text-sm text-red-600">{errors.invitationCode.message}</p>
        )}
        <p className="mt-1 text-sm text-gray-500">
          Enter the 6-character invitation code provided by your family admin
        </p>
      </div>

      <div>
        <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
          Your Name *
        </label>
        <input
          type="text"
          id="name"
          {...register('name')}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="Enter your name as it will appear in the family"
        />
        {errors.name && (
          <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>
        )}
      </div>

      <div className="flex items-center justify-between pt-6">
        <Link
          href="/dashboard"
          className="btn-secondary"
        >
          Cancel
        </Link>
        <button
          type="submit"
          disabled={isSubmitting}
          className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSubmitting ? 'Joining...' : 'Join Family'}
        </button>
      </div>
    </form>
  )
}
