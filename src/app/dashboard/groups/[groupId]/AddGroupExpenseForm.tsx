'use client'

import { useActionState } from 'react'
import { addGroupExpense } from '@/app/actions/groups'
import { useFormStatus } from 'react-dom'
import { AlertCircle, CheckCircle2 } from 'lucide-react'


function SubmitButton() {

  const { pending } = useFormStatus()

  return (
    <button
      type="submit"
      disabled={pending}
      className="glass-button-primary w-full md:w-auto mt-4"
    >
      {pending ? "Loading..." : "Add to Group"}
    </button>
  )
}



type Member = {
  user_id: string
  profiles: {
    name: string
    email: string
  } | null
}



export function AddGroupExpenseForm({
  groupId,
  members
}: {
  groupId: string
  members: Member[]
}) {


  const addExpenseWithId =
    addGroupExpense.bind(null, groupId)


  const [state, formAction] =
    useActionState(addExpenseWithId, null)



  return (

    <div className="glass-card p-6 mb-8">


      <h3 className="text-xl font-bold text-primary mb-6">
        Add Group Expense
      </h3>



      {state?.error && (

        <div className="mb-4 text-error">

          <AlertCircle className="inline mr-2" />

          {state.error}

        </div>

      )}



      {state?.success && (

        <div className="mb-4 text-tertiary">

          <CheckCircle2 className="inline mr-2" />

          {state.success}

        </div>

      )}





      <form
        action={formAction}
        className="grid grid-cols-1 md:grid-cols-2 gap-4"
      >




        <div>

          <label>
            Amount
          </label>


          <input

            name="amount"

            type="number"

            step="0.01"

            min="0"

            required

            placeholder="0.00"

            className="glass-input w-full"

          />


        </div>







        <div>

          <label>
            Who Paid
          </label>



          <select

            name="paid_by_user_id"

            required

            className="glass-input w-full"

          >


            {
              members.map(member => (

                <option

                  key={member.user_id}

                  value={member.user_id}

                >

                  {member.profiles?.name ||
                    member.profiles?.email ||
                    "User"}

                </option>

              ))
            }


          </select>


        </div>








        <div>

          <label>
            Description
          </label>


          <input

            name="description"

            required

            placeholder="What was this for?"

            className="glass-input w-full"

          />


        </div>








        <div>

          <label>
            Category
          </label>



          <select

            name="category"

            className="glass-input w-full"

          >

            <option value="Food">
              Food
            </option>

            <option value="Lodging">
              Lodging
            </option>

            <option value="Transport">
              Transport
            </option>

            <option value="Entertainment">
              Entertainment
            </option>

            <option value="Other">
              Other
            </option>


          </select>


        </div>







        <div className="md:col-span-2">

          <SubmitButton />

        </div>





      </form>


    </div>

  )
}