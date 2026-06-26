'use client'

import { useActionState } from 'react'
import { createGroup } from '@/app/actions/groups'
import { useFormStatus } from 'react-dom'
import { AlertCircle, CheckCircle2 } from 'lucide-react'

function SubmitButton() {
  const { pending } = useFormStatus()
  return (
    <button 
      type="submit" 
      disabled={pending}
      className="glass-button-primary w-full md:w-auto"
    >
      {pending ? 'Loading... ⏳' : 'Create Group'}
    </button>
  )
}

export function GroupForm() {
  const [state, formAction] = useActionState(createGroup, null)

  return (
    <div className="glass-card p-6 mb-8">
      <h2 className="text-xl font-bold text-primary mb-6">Create a New Group</h2>
      
      {state?.error && (
        <div className="mb-6 p-4 rounded-xl bg-error-container/20 border border-error/50 flex items-start gap-3 text-error">
          <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
          <p className="text-sm font-medium">{state.error}</p>
        </div>
      )}

      {state?.success && (
        <div className="mb-6 p-4 rounded-xl bg-tertiary-container/20 border border-tertiary/50 flex items-start gap-3 text-tertiary">
          <CheckCircle2 className="w-5 h-5 flex-shrink-0 mt-0.5" />
          <p className="text-sm font-medium">{state.success}</p>
        </div>
      )}

      <form action={formAction} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
        <div className="space-y-1.5 lg:col-span-1">
          <label className="text-xs font-bold tracking-wider text-on-surface-variant uppercase">Group Name</label>
          <input 
            name="name" 
            type="text" 
            required 
            placeholder="Trip name, roommates, etc."
            className="glass-input w-full"
          />
        </div>
        
        <div className="space-y-1.5 lg:col-span-2">
          <label className="text-xs font-bold tracking-wider text-on-surface-variant uppercase">Description</label>
          <input 
            name="description" 
            type="text" 
            placeholder="What's this group about?"
            className="glass-input w-full"
          />
        </div>

        <div className="lg:col-span-1">
          <SubmitButton />
        </div>
      </form>
    </div>
  )
}
