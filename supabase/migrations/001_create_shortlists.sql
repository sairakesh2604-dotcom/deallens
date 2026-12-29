CREATE TABLE public.shortlists (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    user_id UUID NOT NULL
        REFERENCES auth.users(id)
        ON DELETE CASCADE
        DEFAULT auth.uid(),

    property_id TEXT NOT NULL,

    slot SMALLINT NOT NULL
        CHECK (slot BETWEEN 1 AND 3),

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT unique_saved_property
        UNIQUE (user_id, property_id),

    CONSTRAINT unique_shortlist_slot
        UNIQUE (user_id, slot)
);

ALTER TABLE public.shortlists
ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.shortlists
FROM anon, authenticated;

GRANT SELECT, INSERT, DELETE
ON public.shortlists
TO authenticated;

CREATE POLICY "Read own shortlist"
ON public.shortlists
FOR SELECT
TO authenticated
USING (
    (SELECT auth.uid()) = user_id
);

CREATE POLICY "Add to own shortlist"
ON public.shortlists
FOR INSERT
TO authenticated
WITH CHECK (
    (SELECT auth.uid()) = user_id
);

CREATE POLICY "Remove from own shortlist"
ON public.shortlists
FOR DELETE
TO authenticated
USING (
    (SELECT auth.uid()) = user_id
);