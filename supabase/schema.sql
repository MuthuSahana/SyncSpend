-- ==========================================
-- CLEAN OLD POLICIES
-- ==========================================

DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;

DROP POLICY IF EXISTS "Users can view own expenses" ON public.personal_expenses;
DROP POLICY IF EXISTS "Users can create own expenses" ON public.personal_expenses;
DROP POLICY IF EXISTS "Users can delete own expenses" ON public.personal_expenses;

DROP POLICY IF EXISTS "Users can view memberships" ON public.group_members;
DROP POLICY IF EXISTS "Group creators can add members" ON public.group_members;
DROP POLICY IF EXISTS "Group creators can remove members" ON public.group_members;

DROP POLICY IF EXISTS "Members can view groups" ON public.shared_groups;
DROP POLICY IF EXISTS "Users can create groups" ON public.shared_groups;
DROP POLICY IF EXISTS "Owners can update groups" ON public.shared_groups;
DROP POLICY IF EXISTS "Owners can delete groups" ON public.shared_groups;

DROP POLICY IF EXISTS "Members can view group expenses" ON public.group_expenses;
DROP POLICY IF EXISTS "Members can create group expenses" ON public.group_expenses;
DROP POLICY IF EXISTS "Creator can delete own group expense" ON public.group_expenses;


-- ==========================================
-- PROFILES
-- ==========================================

CREATE POLICY "profile select"
ON public.profiles
FOR SELECT
TO authenticated
USING (auth.uid() = id);

CREATE POLICY "profile insert"
ON public.profiles
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = id);


-- ==========================================
-- PERSONAL EXPENSES
-- ==========================================

CREATE POLICY "expense select"
ON public.personal_expenses
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "expense insert"
ON public.personal_expenses
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "expense delete"
ON public.personal_expenses
FOR DELETE
TO authenticated
USING (auth.uid() = user_id);



-- ==========================================
-- SHARED GROUPS
-- ==========================================

CREATE POLICY "group select"
ON public.shared_groups
FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "group insert"
ON public.shared_groups
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = created_by_user_id);

CREATE POLICY "group update"
ON public.shared_groups
FOR UPDATE
TO authenticated
USING (auth.uid() = created_by_user_id);

CREATE POLICY "group delete"
ON public.shared_groups
FOR DELETE
TO authenticated
USING (auth.uid() = created_by_user_id);



-- ==========================================
-- GROUP MEMBERS
-- ==========================================

CREATE POLICY "member select"
ON public.group_members
FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "member insert"
ON public.group_members
FOR INSERT
TO authenticated
WITH CHECK (true);

CREATE POLICY "member delete"
ON public.group_members
FOR DELETE
TO authenticated
USING (true);



-- ==========================================
-- GROUP EXPENSES
-- ==========================================

CREATE POLICY "group expense select"
ON public.group_expenses
FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "group expense insert"
ON public.group_expenses
FOR INSERT
TO authenticated
WITH CHECK (true);

CREATE POLICY "group expense delete"
ON public.group_expenses
FOR DELETE
TO authenticated
USING (auth.uid() = created_by_user_id);