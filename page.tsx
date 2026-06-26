import { createClient } from '@/utils/supabase/server'
import { AddMemberForm } from './AddMemberForm'
import { AddGroupExpenseForm } from './AddGroupExpenseForm'
import { GroupExpenseList } from './GroupExpenseList'
import { notFound } from 'next/navigation'
import { ArrowRight } from 'lucide-react'

// Minimum Transaction Algorithm
function calculateSettlements(members: any[], expenses: any[]) {
    const balances: Record<string, number> = {}

    // Initialize balances
    members.forEach(m => {
        balances[m.user_id] = 0
    })

    // Calculate net balances
    expenses.forEach(exp => {
        const amount = Number(exp.amount)
        const paidBy = exp.paid_by_user_id
        const splitAmount = amount / members.length

        // The person who paid is owed the total minus their own share
        balances[paidBy] += (amount - splitAmount)

        // Everyone else owes their share
        members.forEach(m => {
            if (m.user_id !== paidBy) {
                balances[m.user_id] -= splitAmount
            }
        })
    })

    // Convert to arrays of debtors and creditors
    const debtors = []
    const creditors = []

    for (const [userId, balance] of Object.entries(balances)) {
        const memberName = members.find(m => m.user_id === userId)?.users?.name || 'Unknown'
        if (balance < -0.01) debtors.push({ userId, name: memberName, amount: Math.abs(balance) })
        else if (balance > 0.01) creditors.push({ userId, name: memberName, amount: balance })
    }

    // Sort by amount descending
    debtors.sort((a, b) => b.amount - a.amount)
    creditors.sort((a, b) => b.amount - a.amount)

    const transactions = []

    let i = 0 // debtors index
    let j = 0 // creditors index

    while (i < debtors.length && j < creditors.length) {
        const debtor = debtors[i]
        const creditor = creditors[j]

        const amount = Math.min(debtor.amount, creditor.amount)

        transactions.push({
            from: debtor.name,
            to: creditor.name,
            amount
        })

        debtor.amount -= amount
        creditor.amount -= amount

        if (debtor.amount < 0.01) i++
        if (creditor.amount < 0.01) j++
    }

    return { balances, transactions }
}

export default async function GroupDetailsPage({ params }: { params: { groupId: string } }) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) return notFound()

    const groupId = params.groupId

    // Fetch group details
    const { data: group } = await supabase
        .from('shared_groups')
        .select('*')
        .eq('id', groupId)
        .single()

    if (!group) return notFound()

    const isCreator = group.created_by_user_id === user.id

    // Fetch members
    const { data: members } = await supabase
        .from('group_members')
        .select('user_id, joined_at, users(name, email)')
        .eq('group_id', groupId)

    const typedMembers = members || []

    // Verify user is member
    const isMember = typedMembers.some(m => m.user_id === user.id)
    if (!isMember) return notFound()

    // Fetch expenses
    const { data: expenses } = await supabase
        .from('group_expenses')
        .select('*, users!group_expenses_paid_by_user_id_fkey(name)')
        .eq('group_id', groupId)
        .order('created_at', { ascending: false })

    const typedExpenses = expenses || []

    const totalSpent = typedExpenses.reduce((sum, exp) => sum + Number(exp.amount), 0)

    const { balances, transactions } = calculateSettlements(typedMembers, typedExpenses)

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            {/* Group Header */}
            <div className="glass-card p-8 border-t-[rgba(0,229,255,0.2)] border-t-2 relative overflow-hidden">
                <div className="absolute -right-20 -top-20 w-64 h-64 bg-primary/10 rounded-full blur-3xl pointer-events-none"></div>
                <h1 className="text-4xl font-extrabold text-on-surface tracking-tight mb-2 relative z-10">{group.name}</h1>
                <p className="text-on-surface-variant mb-6 relative z-10">{group.description || 'No description'}</p>

                <div className="flex flex-col sm:flex-row sm:items-center gap-6 relative z-10">
                    <div>
                        <p className="text-sm font-bold tracking-wider text-on-surface-variant uppercase mb-1">Members</p>
                        <p className="text-xl font-bold text-on-surface">{typedMembers.length}</p>
                    </div>
                    <div className="hidden sm:block w-px h-10 bg-[rgba(255,255,255,0.1)]"></div>
                    <div>
                        <p className="text-sm font-bold tracking-wider text-on-surface-variant uppercase mb-1">Total Spent</p>
                        <p className="text-2xl font-bold text-primary">₹{totalSpent.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</p>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
                <div className="xl:col-span-2 space-y-8">
                    <AddGroupExpenseForm groupId={groupId} members={typedMembers} />
                    <GroupExpenseList expenses={typedExpenses} currentUserId={user.id} groupId={groupId} />
                </div>

                <div className="space-y-8">
                    {/* Settlements */}
                    <div className="glass-card p-6">
                        <h3 className="text-xl font-bold text-on-surface mb-6">Who Owes Whom</h3>

                        {transactions.length === 0 ? (
                            <p className="text-on-surface-variant text-center py-4">Everyone is settled up!</p>
                        ) : (
                            <div className="space-y-4">
                                {transactions.map((t, i) => (
                                    <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-[rgba(255,255,255,0.02)] border border-[rgba(255,255,255,0.05)]">
                                        <span className="font-medium text-on-surface">{t.from}</span>
                                        <div className="flex flex-col items-center flex-1 px-4">
                                            <span className="text-primary font-bold">₹{t.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                                            <ArrowRight className="w-4 h-4 text-on-surface-variant mt-1" />
                                        </div>
                                        <span className="font-medium text-on-surface">{t.to}</span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Member Management */}
                    {isCreator && (
                        <AddMemberForm groupId={groupId} />
                    )}

                    {/* Members List */}
                    <div className="glass-card p-6">
                        <h3 className="text-lg font-bold text-on-surface mb-4">Group Members</h3>
                        <div className="space-y-3">
                            {typedMembers.map(m => (
                                <div key={m.user_id} className="flex items-center justify-between p-2">
                                    <div>
                                        <p className="font-medium text-on-surface">{m.users.name}</p>
                                        <p className="text-xs text-on-surface-variant">{m.users.email}</p>
                                    </div>
                                    {group.created_by_user_id === m.user_id && (
                                        <span className="text-xs font-bold text-tertiary bg-tertiary/10 px-2 py-1 rounded">Owner</span>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
