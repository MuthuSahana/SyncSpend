'use client'

import { useActionState } from 'react'
import { addGroupMember } from '@/app/actions/groups'
import { useFormStatus } from 'react-dom'
import { AlertCircle, CheckCircle2 } from 'lucide-react'

function SubmitButton() {
  const { pending } = useFormStatus()
  return (
    <button
      type="submit"
      disabled={pending}
      className="glass-button-primary w-full md:w-auto text-sm py-2"
    >
      {pending ? 'Loading...' : 'Add Member'}
    </button>
  )
}

export function AddMemberForm({ groupId }: { groupId: string }) {
  const addMemberWithId = addGroupMember.bind(null, groupId)
  const [state, formAction] = useActionState(addMemberWithId, null)

  return (
    <div className="glass-card p-6">
      <h3 className="text-lg font-bold text-on-surface mb-4">Add a Friend</h3>

      {state?.error && (
        <div className="mb-4 p-3 rounded-xl bg-error-container/20 border border-error/50 flex items-start gap-3 text-error">
          <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
          <p className="text-xs font-medium">{state.error}</p>
        </div>
      )}

      {state?.success && (
        <div className="mb-4 p-3 rounded-xl bg-tertiary-container/20 border border-tertiary/50 flex items-start gap-3 text-tertiary">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0 mt-0.5" />
          <p className="text-xs font-medium">{state.success}</p>
        </div>
      )}

      <form action={formAction} className="flex flex-col md:flex-row gap-3">
        <input
          name="email"
          type="email"
          required
          placeholder="Enter member email"
          className="glass-input flex-1 text-sm py-2"
        />
        <SubmitButton />
      </form>
    </div>
  )
}
