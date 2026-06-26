'use client'

import { deleteGroupExpense } from '@/app/actions/groups'
import { Trash2 } from 'lucide-react'
import { useState } from 'react'


type GroupExpense = {
  id: string
  description: string
  amount: number
  category: string
  created_by_user_id: string
  paid_by_user_id: string
}


type Member = {
  user_id: string
  profiles:
  | {
    name: string
    email: string
  }
  | null
}



export function GroupExpenseList({
  expenses,
  currentUserId,
  groupId,
  members
}: {
  expenses: GroupExpense[]
  currentUserId: string
  groupId: string
  members: Member[]
}) {


  const [isDeleting, setIsDeleting] =
    useState<string | null>(null)



  function getName(id: string) {

    const member =
      members?.find(
        m => m.user_id === id
      )


    return (
      member?.profiles?.name ||
      member?.profiles?.email ||
      "User"
    )

  }




  async function handleDelete(id: string) {

    if (!confirm("Delete expense?"))
      return


    setIsDeleting(id)

    await deleteGroupExpense(
      id,
      groupId
    )

    setIsDeleting(null)

  }




  if (expenses.length === 0) {

    return (
      <div className="glass-card p-12 text-center">
        No group expenses recorded yet.
      </div>
    )

  }




  return (

    <div className="glass-card overflow-hidden">


      <div className="p-6">

        <h3 className="text-xl font-bold">
          Group Expenses
        </h3>

      </div>



      <table className="w-full">

        <thead>

          <tr className="border-b">

            <th className="p-4 text-left">
              Description
            </th>

            <th className="p-4 text-left">
              Who Paid
            </th>

            <th className="p-4 text-left">
              Amount
            </th>

            <th className="p-4 text-left">
              Category
            </th>

            <th />

          </tr>

        </thead>



        <tbody>


          {
            expenses.map(exp => (

              <tr
                key={exp.id}
                className="border-t"
              >


                <td className="p-4">
                  {exp.description}
                </td>



                <td className="p-4">

                  {getName(
                    exp.paid_by_user_id
                  )}

                </td>



                <td className="p-4 text-primary font-bold">

                  ₹
                  {Number(exp.amount)
                    .toLocaleString(
                      "en-IN",
                      {
                        minimumFractionDigits: 2
                      }
                    )}

                </td>



                <td className="p-4">
                  {exp.category}
                </td>



                <td className="p-4">


                  {
                    exp.created_by_user_id === currentUserId &&

                    <button
                      onClick={() =>
                        handleDelete(exp.id)
                      }
                      disabled={
                        isDeleting === exp.id
                      }
                    >

                      <Trash2 className="w-4 h-4" />

                    </button>

                  }


                </td>


              </tr>

            ))
          }


        </tbody>


      </table>


    </div>

  )

}