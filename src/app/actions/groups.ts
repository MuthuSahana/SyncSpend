'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'



export async function createGroup(
  prevState: any,
  formData: FormData
) {

  const name =
    formData.get('name') as string

  const description =
    formData.get('description') as string



  if (!name) {
    return {
      error: 'Please enter a group name.'
    }
  }



  const supabase =
    await createClient()



  const {
    data: { user }
  } =
    await supabase.auth.getUser()



  if (!user) {
    return {
      error: 'You must be logged in.'
    }
  }



  const {
    data: group,
    error
  } =
    await supabase
      .from('shared_groups')
      .insert({

        name,

        description,

        created_by_user_id:
          user.id

      })
      .select()
      .single()



  if (error || !group) {

    return {
      error:
        error?.message ||
        "Failed creating group"
    }

  }



  await supabase
    .from('group_members')
    .insert({

      group_id:
        group.id,

      user_id:
        user.id

    })



  revalidatePath(
    "/dashboard/groups"
  )


  return {
    success:
      "Group created successfully!"
  }

}







export async function addGroupMember(
  groupId: string,
  prevState: any,
  formData: FormData
) {


  const email =
    String(
      formData.get("email")
    )
      .trim()
      .toLowerCase()



  if (!email) {

    return {
      error:
        "Enter email"
    }

  }



  const supabase =
    await createClient()



  const {
    data: { user }
  } =
    await supabase.auth.getUser()



  if (!user) {

    return {
      error:
        "Not logged in"
    }

  }



  const {
    data: member,
    error
  } =
    await supabase
      .from("profiles")
      .select(
        "id,email"
      )
      .eq(
        "email",
        email
      )
      .single()



  if (error || !member) {

    return {
      error:
        "We couldn't find a user with this email."
    }

  }



  const {
    data: exists
  } =
    await supabase
      .from("group_members")
      .select("id")
      .eq(
        "group_id",
        groupId
      )
      .eq(
        "user_id",
        member.id
      )
      .maybeSingle()



  if (exists) {

    return {
      error:
        "This person is already a member."
    }

  }



  const {
    error: insertError
  } =
    await supabase
      .from("group_members")
      .insert({

        group_id:
          groupId,

        user_id:
          member.id

      })



  if (insertError) {

    return {
      error:
        insertError.message
    }

  }



  revalidatePath(
    `/dashboard/groups/${groupId}`
  )



  return {
    success:
      "Friend added!"
  }

}









export async function addGroupExpense(
  groupId: string,
  prevState: any,
  formData: FormData
) {


  const amount =
    Number(
      formData.get("amount")
    )


  const description =
    String(
      formData.get("description")
    )


  const category =
    String(
      formData.get("category")
    )


  const paidByUserId =
    String(
      formData.get(
        "paid_by_user_id"
      )
    )



  if (!amount || !description) {

    return {
      error:
        "Enter amount and description"
    }

  }



  const supabase =
    await createClient()



  const {
    data: { user },
    error: authError
  } =
    await supabase.auth.getUser()



  if (authError || !user) {

    return {
      error:
        "Not logged in"
    }

  }




  const {
    data,
    error
  } =
    await supabase
      .from("group_expenses")
      .insert({

        group_id:
          groupId,

        paid_by_user_id:
          paidByUserId,

        description,

        amount,

        category,

        created_by_user_id:
          user.id

      })
      .select()
      .single()




  if (error) {

    console.log(
      "EXPENSE ERROR:",
      error
    )


    return {
      error:
        error.message
    }

  }



  console.log(
    "EXPENSE ADDED:",
    data
  )



  revalidatePath(
    `/dashboard/groups/${groupId}`
  )



  return {
    success:
      "Expense added to group successfully!"
  }

}









export async function deleteGroupExpense(
  id: string,
  groupId: string
) {


  const supabase =
    await createClient()



  const {
    error
  } =
    await supabase
      .from("group_expenses")
      .delete()
      .eq(
        "id",
        id
      )



  if (error) {

    return {
      error:
        error.message
    }

  }



  revalidatePath(
    `/dashboard/groups/${groupId}`
  )



  return {
    success:
      "Expense removed!"
  }

}