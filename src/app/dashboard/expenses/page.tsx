import { createClient } from '@/utils/supabase/server'
import { ExpenseForm } from './ExpenseForm'
import { ExpenseList } from './ExpenseList'

export default async function ExpensesPage() {
  const supabase = await createClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  
  // Fetch expenses
  const { data: expenses } = await supabase
    .from('personal_expenses')
    .select('*')
    .eq('user_id', user?.id)
    .order('date', { ascending: false })
    .order('created_at', { ascending: false })

  const typedExpenses = expenses || []
  
  // Calculate stats
  const totalSpent = typedExpenses.reduce((sum, exp) => sum + Number(exp.amount), 0)
  
  const currentMonth = new Date().getMonth()
  const currentYear = new Date().getFullYear()
  const thisMonthSpent = typedExpenses
    .filter(exp => {
      const expDate = new Date(exp.date)
      return expDate.getMonth() === currentMonth && expDate.getFullYear() === currentYear
    })
    .reduce((sum, exp) => sum + Number(exp.amount), 0)
    
  const count = typedExpenses.length
  const average = count > 0 ? totalSpent / count : 0

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-extrabold text-on-surface tracking-tight mb-2">My Expenses</h1>
        <p className="text-on-surface-variant">Track and manage your personal spending.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-card p-6 border-t-[rgba(255,255,255,0.2)]">
          <p className="text-sm font-bold tracking-wider text-on-surface-variant uppercase mb-2">Total Spent</p>
          <p className="text-3xl font-bold text-primary">₹{totalSpent.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</p>
        </div>
        <div className="glass-card p-6">
          <p className="text-sm font-bold tracking-wider text-on-surface-variant uppercase mb-2">This Month</p>
          <p className="text-3xl font-bold text-on-surface">₹{thisMonthSpent.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</p>
        </div>
        <div className="glass-card p-6">
          <p className="text-sm font-bold tracking-wider text-on-surface-variant uppercase mb-2">Count</p>
          <p className="text-3xl font-bold text-on-surface">{count}</p>
        </div>
        <div className="glass-card p-6">
          <p className="text-sm font-bold tracking-wider text-on-surface-variant uppercase mb-2">Average</p>
          <p className="text-3xl font-bold text-on-surface">₹{average.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</p>
        </div>
      </div>

      <ExpenseForm />
      
      <ExpenseList expenses={typedExpenses} />
    </div>
  )
}
