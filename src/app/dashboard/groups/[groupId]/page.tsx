import { createClient } from '@/utils/supabase/server'
import { AddMemberForm } from './AddMemberForm'
import { AddGroupExpenseForm } from './AddGroupExpenseForm'
import { GroupExpenseList } from './GroupExpenseList'
import { notFound } from 'next/navigation'
import { ArrowRight } from 'lucide-react'

export const dynamic = "force-dynamic"
export const revalidate = 0


function getProfile(member: any) {

  return member?.profiles || {
    name: "User",
    email: ""
  }

}



function calculateSettlements(
  members: any[],
  expenses: any[]
) {

  const balances: Record<string, number> = {}


  members.forEach(m => {
    balances[m.user_id] = 0
  })


  expenses.forEach(exp => {

    const amount = Number(exp.amount)

    const split =
      amount / members.length


    balances[exp.paid_by_user_id]
      += amount - split


    members.forEach(m => {

      if (m.user_id !== exp.paid_by_user_id) {

        balances[m.user_id] -= split

      }

    })

  })



  const result: any[] = []


  let debtors: any[] = []
  let creditors: any[] = []


  Object.entries(balances).forEach(([id, b]) => {

    const member =
      members.find(
        m => m.user_id === id
      )

    const profile = getProfile(member)


    if (b < -0.01) {

      debtors.push({
        name: profile.name || profile.email,
        amount: Math.abs(b)
      })

    }


    if (b > 0.01) {

      creditors.push({
        name: profile.name || profile.email,
        amount: b
      })

    }

  })



  let i = 0
  let j = 0


  while (
    i < debtors.length &&
    j < creditors.length
  ) {

    const amount = Math.min(
      debtors[i].amount,
      creditors[j].amount
    )


    result.push({

      from: debtors[i].name,
      to: creditors[j].name,
      amount

    })


    debtors[i].amount -= amount
    creditors[j].amount -= amount


    if (debtors[i].amount < 0.01) i++

    if (creditors[j].amount < 0.01) j++

  }


  return result

}





export default async function GroupDetailsPage(
  {
    params
  }: {
    params: Promise<{ groupId: string }>
  }
) {


  const { groupId } = await params


  const supabase = await createClient()



  const {
    data: { user }
  } = await supabase.auth.getUser()


  if (!user)
    return notFound()





  const { data: group } = await supabase
    .from("shared_groups")
    .select("*")
    .eq("id", groupId)
    .single()


  if (!group)
    return notFound()






  // GET MEMBERS
  const { data: rawMembers } = await supabase
    .from("group_members")
    .select("user_id")
    .eq("group_id", groupId)



  const ids =
    rawMembers?.map(m => m.user_id) || []



  // GET PROFILES MANUALLY
  const { data: profiles } = await supabase
    .from("profiles")
    .select("id,name,email")
    .in("id", ids)



  const typedMembers =
    (rawMembers || []).map(m => ({

      user_id: m.user_id,

      profiles:
        profiles?.find(
          p => p.id === m.user_id
        ) || null

    }))






  const { data: expenses } = await supabase
    .from("group_expenses")
    .select("*")
    .eq("group_id", groupId)
    .order("created_at", { ascending: false })



  const typedExpenses = expenses || []



  const totalSpent =
    typedExpenses.reduce(
      (sum, e) => sum + Number(e.amount),
      0
    )



  const transactions =
    calculateSettlements(
      typedMembers,
      typedExpenses
    )



  const isCreator =
    group.created_by_user_id === user.id





  return (

    <div className="space-y-8">



      <div className="glass-card p-8">

        <h1 className="text-4xl font-bold">
          {group.name}
        </h1>


        <p>
          {group.description || "No description"}
        </p>



        <div className="flex gap-10 mt-5">


          <div>

            <p>Members</p>

            <p className="text-xl font-bold">
              {typedMembers.length}
            </p>

          </div>


          <div>

            <p>Total Spent</p>

            <p className="text-xl font-bold text-primary">

              ₹
              {totalSpent.toLocaleString("en-IN",
                {
                  minimumFractionDigits: 2
                })}

            </p>

          </div>


        </div>

      </div>





      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">



        <div className="xl:col-span-2 space-y-8">


          <AddGroupExpenseForm

            groupId={groupId}

            members={typedMembers}

          />



          <GroupExpenseList

            expenses={typedExpenses}

            currentUserId={user.id}

            groupId={groupId}

            members={typedMembers}

          />


        </div>





        <div className="space-y-8">



          <div className="glass-card p-6">


            <h3 className="text-xl font-bold">
              Who Owes Whom
            </h3>


            {
              transactions.length === 0 ?

                <p>
                  Everyone is settled up!
                </p>


                :

                transactions.map((t, i) => (

                  <div key={i}
                    className="flex gap-3 p-3">


                    <span>{t.from}</span>

                    <ArrowRight className="w-4 h-4" />

                    <span>{t.to}</span>


                    <span className="text-primary">

                      ₹{t.amount}

                    </span>


                  </div>

                ))

            }


          </div>





          {
            isCreator &&
            <AddMemberForm groupId={groupId} />
          }






          <div className="glass-card p-6">

            <h3 className="font-bold mb-4">
              Group Members
            </h3>


            {
              typedMembers.map(m => {

                const profile = getProfile(m)


                return (

                  <div key={m.user_id}
                    className="mb-3">


                    <p className="font-bold">

                      {profile.name || profile.email}

                    </p>


                    <p className="text-sm">

                      {profile.email}

                    </p>


                  </div>

                )

              })

            }


          </div>



        </div>



      </div>



    </div>


  )

}