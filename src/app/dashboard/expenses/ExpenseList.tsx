'use client'

import { deletePersonalExpense } from '@/app/actions/expenses'
import { Trash2 } from 'lucide-react'
import { useState } from 'react'

type Expense = {
  id: string
  description: string
  amount: number
  category: string
  date: string
}

export function ExpenseList({ expenses }: { expenses: Expense[] }) {
  const [isDeleting, setIsDeleting] = useState<string | null>(null)

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this expense?')) return
    setIsDeleting(id)
    await deletePersonalExpense(id)
    setIsDeleting(null)
  }

  if (expenses.length === 0) {
    return (
      <div className="glass-card p-12 text-center">
        <p className="text-on-surface-variant">No personal expenses recorded yet.</p>
      </div>
    )
  }

  return (
    <div className="glass-card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[rgba(255,255,255,0.1)]">
              <th className="p-4 text-xs font-bold tracking-wider text-on-surface-variant uppercase">Date</th>
              <th className="p-4 text-xs font-bold tracking-wider text-on-surface-variant uppercase">Description</th>
              <th className="p-4 text-xs font-bold tracking-wider text-on-surface-variant uppercase">Category</th>
              <th className="p-4 text-xs font-bold tracking-wider text-on-surface-variant uppercase text-right">Amount</th>
              <th className="p-4 text-xs font-bold tracking-wider text-on-surface-variant uppercase text-center">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[rgba(255,255,255,0.05)]">
            {expenses.map((expense) => (
              <tr key={expense.id} className="hover:bg-[rgba(255,255,255,0.02)] transition-colors">
                <td className="p-4 text-sm text-on-surface whitespace-nowrap">{new Date(expense.date).toLocaleDateString()}</td>
                <td className="p-4 text-sm font-medium text-on-surface">{expense.description}</td>
                <td className="p-4">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary/10 text-primary">
                    {expense.category}
                  </span>
                </td>
                <td className="p-4 text-sm font-bold text-on-surface text-right">
                  ₹{Number(expense.amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </td>
                <td className="p-4 text-center">
                  <button
                    onClick={() => handleDelete(expense.id)}
                    disabled={isDeleting === expense.id}
                    className="p-2 rounded-lg text-error hover:bg-error/10 transition-colors disabled:opacity-50"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
