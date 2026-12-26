import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { HealthConsentCard, useHealthConsent, withdrawHealthConsent } from "@/lib/health-consent";
import { usePrefs } from "@/lib/prefs";

/** Shows when consent for health data was given, and lets the parent withdraw it. */
export function HealthConsentSettings() {
  const { lang, locale } = usePrefs();
  const sv = lang === "sv";
  const consent = useHealthConsent();
  const queryClient = useQueryClient();
  const [busy, setBusy] = useState(false);

  async function withdraw() {
    const question = sv
      ? "Återkalla samtycket? Allergier, mediciner och blodgrupp raderas i alla dina barns mappar. Det går inte att ångra."
      : "Withdraw consent? Allergies, medication and blood type are deleted from all your children's folders. This cannot be undone.";
    if (!confirm(question)) return;
    setBusy(true);
    try {
      await withdrawHealthConsent();
      await queryClient.invalidateQueries();
      toast.success(sv ? "Samtycket är återkallat och hälsouppgifterna raderade." : "Consent withdrawn and health details deleted.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setBusy(false);
    }
  }

  if (!consent.isSuccess) return null;
  return (
    <section className="surface space-y-3 p-6">
      <h2 className="text-xl">{sv ? "Hälsouppgifter" : "Health details"}</h2>
      {consent.data ? (
        <>
          <p className="text-sm text-muted-foreground">
            {sv ? "Du gav samtycke till att spara hälsouppgifter " : "You consented to storing health details on "}
            {new Date(consent.data).toLocaleString(locale, { dateStyle: "long", timeStyle: "short" })}.
          </p>
          <Button variant="outline" onClick={() => void withdraw()} disabled={busy}>
            {sv ? "Återkalla samtycket" : "Withdraw consent"}
          </Button>
        </>
      ) : (
        <HealthConsentCard />
      )}
    </section>
  );
}
