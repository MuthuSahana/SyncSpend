import { createClient } from '@/utils/supabase/server'
import { GroupForm } from './GroupForm'
import Link from 'next/link'
import { Users } from 'lucide-react'

export default async function GroupsPage() {
  const supabase = await createClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  
  // Fetch groups created by user
  const { data: createdGroups } = await supabase
    .from('shared_groups')
    .select('*, group_members(count)')
    .eq('created_by_user_id', user?.id)
    .order('created_at', { ascending: false })

  // Fetch groups user is a member of (but didn't create)
  const { data: memberGroups } = await supabase
    .from('shared_groups')
    .select('*, group_members!inner(count, user_id)')
    .eq('group_members.user_id', user?.id)
    .neq('created_by_user_id', user?.id)
    .order('created_at', { ascending: false })

  const typedCreatedGroups = createdGroups || []
  const typedMemberGroups = memberGroups || []

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-extrabold text-on-surface tracking-tight mb-2">Groups</h1>
        <p className="text-on-surface-variant">Manage your shared expenses with friends.</p>
      </div>

      <GroupForm />
      
      <div className="space-y-6">
        <div>
          <h2 className="text-xl font-bold text-on-surface mb-4">Groups I Created</h2>
          {typedCreatedGroups.length === 0 ? (
            <div className="glass-card p-8 text-center">
              <p className="text-on-surface-variant">You haven't created any groups yet.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {typedCreatedGroups.map(group => (
                <div key={group.id} className="glass-card p-6 flex flex-col h-full">
                  <h3 className="text-xl font-bold text-primary mb-1">{group.name}</h3>
                  <div className="flex items-center gap-2 text-on-surface-variant text-sm mb-4">
                    <Users className="w-4 h-4" />
                    <span>{group.group_members[0]?.count || 1} members</span>
                  </div>
                  <p className="text-sm text-on-surface-variant mb-6 flex-grow">{group.description || 'No description'}</p>
                  
                  <div className="flex gap-2 mt-auto">
                    <Link href={`/dashboard/groups/${group.id}`} className="glass-button-primary py-2 px-4 text-sm text-center w-full">
                      View Details
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div>
          <h2 className="text-xl font-bold text-on-surface mb-4 mt-8">Groups I'm a Member Of</h2>
          {typedMemberGroups.length === 0 ? (
            <div className="glass-card p-8 text-center">
              <p className="text-on-surface-variant">You aren't a member of any other groups.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {typedMemberGroups.map(group => (
                <div key={group.id} className="glass-card p-6 flex flex-col h-full">
                  <h3 className="text-xl font-bold text-primary mb-1">{group.name}</h3>
                  <div className="flex items-center gap-2 text-on-surface-variant text-sm mb-4">
                    <Users className="w-4 h-4" />
                    <span>{group.group_members[0]?.count || 1} members</span>
                  </div>
                  <p className="text-sm text-on-surface-variant mb-6 flex-grow">{group.description || 'No description'}</p>
                  
                  <div className="flex gap-2 mt-auto">
                    <Link href={`/dashboard/groups/${group.id}`} className="glass-button-secondary py-2 px-4 text-sm text-center w-full">
                      View Details
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
