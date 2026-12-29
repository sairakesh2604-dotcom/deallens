import { supabase } from "./client";

export interface ShortlistItem {
  property_id: string;
  slot: number;
}

let pendingSignIn: Promise<string> | null = null;

async function signInVisitor(): Promise<string> {
  const { data, error } =
    await supabase.auth.signInAnonymously();

  if (error) {
    throw error;
  }

  if (!data.user) {
    throw new Error("Unable to create visitor session.");
  }

  return data.user.id;
}

async function getVisitorId(): Promise<string> {
  const { data, error } =
    await supabase.auth.getSession();

  if (error) {
    throw error;
  }

  if (data.session?.user) {
    return data.session.user.id;
  }

  if (!pendingSignIn) {
    pendingSignIn = signInVisitor().finally(() => {
      pendingSignIn = null;
    });
  }

  return pendingSignIn;
}

export async function loadShortlist(): Promise<
  ShortlistItem[]
> {
  const userId = await getVisitorId();

  const { data, error } = await supabase
    .from("shortlists")
    .select("property_id, slot")
    .eq("user_id", userId)
    .order("slot", { ascending: true });

  if (error) {
    throw error;
  }

  return data ?? [];
}

export async function addToShortlist(
  propertyId: string
): Promise<void> {
  const userId = await getVisitorId();

  const currentItems = await loadShortlist();

  const alreadySaved = currentItems.some(
    (item) => item.property_id === propertyId
  );

  if (alreadySaved) {
    return;
  }

  const occupiedSlots = currentItems.map(
    (item) => item.slot
  );

  const availableSlot = [1, 2, 3].find(
    (slot) => !occupiedSlots.includes(slot)
  );

  if (availableSlot === undefined) {
    throw new Error(
      "Your shortlist already contains three properties."
    );
  }

  const { error } = await supabase
    .from("shortlists")
    .insert({
      user_id: userId,
      property_id: propertyId,
      slot: availableSlot,
    });

  if (error) {
    throw error;
  }
}

export async function removeFromShortlist(
  propertyId: string
): Promise<void> {
  const userId = await getVisitorId();

  const { error } = await supabase
    .from("shortlists")
    .delete()
    .eq("user_id", userId)
    .eq("property_id", propertyId);

  if (error) {
    throw error;
  }
}