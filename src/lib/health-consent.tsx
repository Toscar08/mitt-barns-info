import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { HeartPulse } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { usePrefs } from "@/lib/prefs";

/**
 * Explicit consent for health data (GDPR art. 9.2 a). Allergies, medication and blood type are
 * health data, so they are only saved once the parent entering them has said yes. The consent is
 * stored on the parent's own login with the time and the version of the wording, and is withdrawn
 * under Settings, which also clears the health details from their own children.
 */
export const HEALTH_FIELDS = ["allergies", "medications", "blood_type"] as const;
export type HealthField = (typeof HEALTH_FIELDS)[number];
export const CONSENT_VERSION = 1;

export const isHealthField = (field: string): field is HealthField => (HEALTH_FIELDS as readonly string[]).includes(field);

export function useHealthConsent() {
  return useQuery({
    queryKey: ["health-consent"],
    queryFn: async () => {
      const { data } = await supabase.auth.getUser();
      const meta = data.user?.user_metadata as { health_consent_at?: string | null; health_consent_version?: number } | undefined;
      return meta?.health_consent_at && (meta.health_consent_version ?? 0) >= CONSENT_VERSION ? meta.health_consent_at : null;
    },
    staleTime: Infinity,
  });
}

export async function giveHealthConsent() {
  const { error } = await supabase.auth.updateUser({
    data: { health_consent_at: new Date().toISOString(), health_consent_version: CONSENT_VERSION },
  });
  if (error) throw error;
}

/** Withdraws consent and removes the health details from the parent's own children. */
export async function withdrawHealthConsent() {
  const { data } = await supabase.auth.getUser();
  const userId = data.user?.id;
  if (!userId) throw new Error("Inte inloggad.");
  const cleared = await supabase
    .from("children")
    .update({ allergies: null, medications: null, blood_type: null })
    .eq("user_id", userId);
  if (cleared.error) throw cleared.error;
  const { error } = await supabase.auth.updateUser({ data: { health_consent_at: null, health_consent_version: null } });
  if (error) throw error;
}

export const consentText = {
  sv: {
    title: "Samtycke för hälsouppgifter",
    body: "Allergier, mediciner och blodgrupp är hälsouppgifter, en känslig sorts personuppgifter. Jag är vårdnadshavare och samtycker till att Barnmappen sparar de hälsouppgifter jag skriver in om mina barn, och att de kan skickas till AI-tjänsten, utan barnens namn, när jag själv använder assistenten eller Lägg till snabbt.",
    withdraw: "Du kan återkalla samtycket när som helst under Inställningar. Då raderas hälsouppgifterna i dina barns mappar.",
    check: "Jag samtycker",
    button: "Spara samtycke",
    policy: "Läs integritetspolicyn",
    saved: "Tack. Nu kan du fylla i hälsouppgifter.",
  },
  en: {
    title: "Consent for health data",
    body: "Allergies, medication and blood type are health data, a sensitive kind of personal data. I am a guardian and consent to Barnmappen storing the health details I enter about my children, and to them being sent to the AI service, without the children's names, when I use the assistant or Quick add myself.",
    withdraw: "You can withdraw consent at any time in Settings. The health details in your children's folders are then deleted.",
    check: "I consent",
    button: "Save consent",
    policy: "Read the privacy policy",
    saved: "Thank you. You can now fill in health details.",
  },
} as const;

/** Asks for consent in place, where health details would otherwise be entered. */
export function HealthConsentCard({ className }: { className?: string }) {
  const { lang } = usePrefs();
  const c = consentText[lang];
  const queryClient = useQueryClient();
  const [checked, setChecked] = useState(false);
  const [busy, setBusy] = useState(false);

  async function save() {
    setBusy(true);
    try {
      await giveHealthConsent();
      await queryClient.invalidateQueries({ queryKey: ["health-consent"] });
      toast.success(c.saved);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={`well space-y-3 p-4 text-sm ${className ?? ""}`} role="group" aria-labelledby="health-consent-title">
      <p id="health-consent-title" className="flex items-center gap-2 font-medium">
        <HeartPulse className="size-4 text-accent" aria-hidden />
        {c.title}
      </p>
      <p className="text-muted-foreground">{c.body}</p>
      <p className="text-muted-foreground">
        {c.withdraw}{" "}
        <Link to="/integritetspolicy" className="link-line text-foreground">{c.policy}</Link>
      </p>
      <label className="flex items-center gap-2 font-medium">
        <input type="checkbox" className="size-4 accent-[var(--accent)]" checked={checked} onChange={(e) => setChecked(e.target.checked)} />
        {c.check}
      </label>
      <Button type="button" size="sm" disabled={!checked || busy} onClick={() => void save()}>
        {c.button}
      </Button>
    </div>
  );
}
