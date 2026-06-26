'use client'

import { useActionState } from 'react'
import { createGroup } from '@/app/actions/groups'
import { useFormStatus } from 'react-dom'


function SubmitButton() {

    const { pending } = useFormStatus()

    return (
        <button
            disabled={pending}
            className="glass-button-primary"
        >
            {pending ? "Creating..." : "Create Group"}
        </button>
    )
}



export function CreateGroupForm() {

    const [state, formAction] = useActionState(
        createGroup,
        null
    )


    return (

        <div className="glass-card p-6">

            <h2 className="text-xl font-bold mb-4">
                Create Group
            </h2>


            {
                state?.error &&
                <p className="text-red-400">
                    {state.error}
                </p>
            }


            {
                state?.success &&
                <p className="text-green-400">
                    {state.success}
                </p>
            }



            <form
                action={formAction}
                className="space-y-4"
            >

                <input
                    name="name"
                    required
                    placeholder="Group name"
                    className="glass-input w-full"
                />


                <input
                    name="description"
                    placeholder="Description"
                    className="glass-input w-full"
                />


                <SubmitButton />

            </form>


        </div>

    )
}