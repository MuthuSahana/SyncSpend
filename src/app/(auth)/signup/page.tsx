'use client'

import { useActionState } from 'react'
import { signup } from '@/app/actions/auth'
import Link from 'next/link'
import { AlertCircle } from 'lucide-react'
import { useFormStatus } from 'react-dom'

function SubmitButton() {
  const { pending } = useFormStatus()
  return (
    <button 
      type="submit" 
      disabled={pending}
      className="glass-button-primary w-full mt-4"
    >
      {pending ? 'Loading... ⏳' : 'Create Account'}
    </button>
  )
}

export default function SignupPage() {
  const [state, formAction] = useActionState(signup, null)

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    const formData = new FormData(e.currentTarget)
    if (formData.get('password') !== formData.get('confirm-password')) {
      e.preventDefault()
      alert("Passwords do not match. Please try again.")
    } else if ((formData.get('password') as string).length < 8) {
      e.preventDefault()
      alert("Password must be at least 8 characters long.")
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-[url('https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=2564&auto=format&fit=crop')] bg-cover bg-center">
      <div className="absolute inset-0 bg-background/80 backdrop-blur-[2px]"></div>
      
      <div className="glass-overlay w-full max-w-md p-8 relative z-10">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-extrabold text-primary mb-2 tracking-tight">SyncSpend</h1>
          <h2 className="text-2xl font-bold text-on-surface">Create Your Account</h2>
        </div>

        {state?.error && (
          <div className="mb-6 p-4 rounded-xl bg-error-container/20 border border-error/50 flex items-start gap-3 text-error">
            <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <p className="text-sm font-medium">{state.error}</p>
          </div>
        )}

        <form action={formAction} onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-sm font-bold tracking-wider text-on-surface-variant uppercase">Full Name</label>
            <input 
              name="name" 
              type="text" 
              required 
              placeholder="Enter your full name"
              className="glass-input w-full"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-bold tracking-wider text-on-surface-variant uppercase">Email</label>
            <input 
              name="email" 
              type="email" 
              required 
              placeholder="Enter your email address"
              className="glass-input w-full"
            />
          </div>
          
          <div className="space-y-1.5">
            <label className="text-sm font-bold tracking-wider text-on-surface-variant uppercase">Password</label>
            <input 
              name="password" 
              type="password" 
              required 
              placeholder="Create a password"
              className="glass-input w-full"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-bold tracking-wider text-on-surface-variant uppercase">Confirm Password</label>
            <input 
              name="confirm-password" 
              type="password" 
              required 
              placeholder="Confirm your password"
              className="glass-input w-full"
            />
            <p className="text-xs text-on-surface-variant/70 mt-1">At least 8 characters</p>
          </div>

          <SubmitButton />
        </form>

        <div className="mt-8 text-center">
          <p className="text-on-surface-variant text-sm">
            Already have an account?{' '}
            <Link href="/login" className="text-primary hover:text-primary-container transition-colors font-medium">
              Sign in here
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
