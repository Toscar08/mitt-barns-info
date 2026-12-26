# Barnmappen – säkerhet, uppgifter och betalningar

*Så fungerar sidan i dag (december 2026). Skrivet för den som ska ansvara för tjänsten, inte för programmerare.*

---

## 1. Kort sammanfattning

- Barnmappen är en webbtjänst där föräldrar samlar uppgifter om sina barn: storlekar, skola, allergier, mediciner, dokument, kalender och anteckningar.
- Allt sparas i en databas hos Lovable Cloud. Man måste alltid logga in, och varje familj ser bara sina egna uppgifter. Det kontrolleras i databasen, inte bara på skärmen.
- Betalning sker med kort via Stripe. Barnmappen sparar aldrig kortnummer.
- Man kan bjuda in den andra vårdnadshavaren eller någon annan till familjens mappar.
- Man kan radera hela sitt konto själv. Då försvinner allt om barnen.

---

## 2. Säkerheten

**Inloggning.** Man loggar in med e-post. Utan inloggning syns ingenting.

**Varje familj för sig.** Databasen har regler som bara släpper fram en familjs egna rader. Även om någon försöker fråga databasen direkt, förbi sidan, får hen inte se andras barn.

**PIN-kod.** Man kan välja en PIN-kod på 4–8 siffror.
- När sidan är låst släpper databasen inte fram barnens uppgifter, dokument eller kalender förrän rätt kod har angetts. Låset är alltså inte bara ett skärmlås.
- Låset gäller per inloggning. Det öppnas i 15 minuter och förlängs så länge man är aktiv.
- Efter 5 fel försök spärras koden i 15 minuter. Spärren fördubblas vid varje ny felserie, upp till ett dygn.
- PIN-koden sparas inte i klartext, bara som en krypterad kontrollsumma.
- På mobilen kan man låsa upp med Face ID eller fingeravtryck i stället.

**AI-assistenten.** Assistenten och "Lägg till snabbt" skickar text till en AI-tjänst. Före varje anrop byts följande ut mot platshållare:
- barnens namn
- telefonnummer och e-post
- personnummer
- gatuadresser

Sedan sätts de tillbaka på servern. Allergier och mediciner skickas däremot som de är, eftersom det är dem frågan ofta gäller. Varje konto har ett tak för hur många AI-frågor som får ställas per dag.

**Länkar och kalendrar.** När sidan hämtar en kalenderlänk görs det på servern med en kontroll som stoppar länkar till interna adresser.

**Hälsouppgifter.** Allergier, mediciner och blodgrupp räknas som känsliga uppgifter enligt GDPR.
- Sidan frågar nu uttryckligen om samtycke innan sådant kan fyllas i: i barnmappen, i snabbstarten och i "Lägg till snabbt".
- Tidpunkten för samtycket sparas.
- Under *Inställningar → Hälsouppgifter* kan man se när samtycket gavs och återkalla det. Då raderas hälsouppgifterna i ens barns mappar.

---

## 3. Var uppgifterna sparas

| Vad | Var | Kommentar |
|---|---|---|
| Konto, barnens uppgifter, anteckningar, att göra, kalenderlänkar | Databas hos **Lovable Cloud** (bygger på Supabase) | Krypterad trafik, regler per familj |
| Uppladdade dokument (t.ex. pass, vaccinationskort) | Fillagring hos **Lovable Cloud** | Samma regler som databasen, plus PIN-låset |
| Text till AI-assistenten | Skickas via **Lovable AI** till en språkmodell från **OpenAI** (USA) | Namn och kontaktuppgifter maskeras. Sparas inte i Barnmappen. |
| Betalningar och kort | **Stripe** | Barnmappen sparar bara Stripes kvittonummer, belopp och period |
| Språk, tema, upplåsning | Webbläsaren på den egna enheten | Inga spårnings- eller reklamcookies |
| Säkerhetskopior som man själv laddar ner | Den egna datorn eller telefonen | Filen är inte krypterad, så man bör förvara den säkert |

---

## 4. Inbjudningar (familjedelning)

1. Ägaren av mapparna skapar en inbjudan och väljer en roll:
   - **Redigera:** får ändra uppgifter och anteckningar.
   - **Läsa:** får bara titta.
2. Sidan skapar en lång, slumpad länk. Den fungerar **en gång** och **i 7 dagar**. I databasen sparas bara en kontrollsumma av länken, inte länken själv.
3. Mottagaren loggar in med sitt eget konto och tar emot inbjudan.
4. Max 6 personer per familj, öppna inbjudningar inräknade.
5. Ägaren kan när som helst dra tillbaka en inbjudan, ta bort en medlem eller byta roll. En medlem kan själv lämna.

Bra att veta:
- **Länken är nyckeln.** Den som får länken inom sju dagar kan gå med, om hen har ett konto. Skicka den därför bara till rätt person.
- Sidan för inbjudningar berättar inte för andra webbplatser vilken länk man kom ifrån.
- Om något går fel precis när man tar emot en inbjudan kan länken nu användas igen. Förut blev den förbrukad.
- Ägarens abonnemang räcker för hela familjen. Medlemmar behöver inte betala.
- Allt som en medlem skriver in sparas i ägarens mappar.
- Ägarens PIN-kod gäller inte för medlemmarna. Varje person skyddas av sin egen inloggning och sin egen PIN-kod.

---

## 5. Radering av konto

Under *Inställningar → Radera konto* skriver man RADERA, och sin PIN-kod om man har en. Sedan händer detta i tur och ordning:

1. PIN-koden kontrolleras på servern.
2. **Nytt:** en pågående prenumeration i Stripe avslutas direkt, så att man inte debiteras igen.
   - Om Stripe inte svarar avbryts raderingen och ingenting tas bort. Man får ett meddelande om att försöka igen.
3. Alla uppladdade filer raderas.
4. Kalenderkopplingar, provperioden och eventuell gratisåtkomst raderas.
5. Inloggningen raderas. Med den försvinner också barnmapparna, anteckningar, att göra, PIN-koden, familjedelningen och den privata adressen.

Det här sparas med flit, utan något innehåll om barnen:
- **Betalningsposter** (belopp, datum och Stripes kvittonummer). Bokföringslagen kräver att de sparas i 7 år.
- **En krypterad kontrollsumma av e-postadressen**, så att samma person inte kan få en ny gratisperiod.

Bra att veta:
- Redan betald tid **återbetalas inte automatiskt** vid radering. Vill man återbetala görs det för hand i Stripe.
- Om ägaren raderar sitt konto förlorar de inbjudna tillgången till mapparna. Deras egna konton finns kvar.

---

## 6. Betalningar och återbetalningar

- **Priser:** 59 kr/månad eller 549 kr/år. Några tidiga kunder har betalt 499 kr en gång och har tillgång för alltid.
- **Så får man tillgång:** Stripe meddelar Barnmappen när en faktura är betald. Meddelandet kontrolleras med en hemlig signatur. Då öppnas tillgången till periodens slut, plus 3 dagar om förnyelsen skulle krångla.
- **Testbetalningar** ger aldrig tillgång, och inte heller gamla aktiveringskoder.
- **Avsluta:** kunden avslutar själv i Stripes kundportal. Tillgången finns kvar perioden ut.
- **Nytt – avslutad prenumeration:** när Stripe meddelar att en prenumeration har tagit slut stängs tillgången direkt. Det gäller även om den avslutas på en gång från Stripes kontrollpanel.
- **Nytt – återbetalning:** när en faktura återbetalas helt i Stripe stängs den betalda tillgången direkt. En delvis återbetalning stänger inte tillgången.
- **Betalningsposten raderas aldrig.** Den markeras bara som återkallad, för bokföringens skull.

---

## 7. Om mamma står på företaget och kopplar det till Stripe

*Det här är en praktisk genomgång, inte juridisk rådgivning. Stäm av med en redovisningskonsult eller jurist före lansering.*

**Hon blir säljaren.**
- Stripe-kontot öppnas i företagets namn och verifieras med hennes identitet och BankID.
- Pengarna betalas ut till företagets bankkonto.
- Det är företaget, och alltså hon, som säljer tjänsten till kunderna. Konsumentlagarna gäller mot henne, t.ex. ångerrätt vid köp på nätet och tydliga villkor och priser.

**Hon blir personuppgiftsansvarig.**
- Enligt GDPR är det företaget som ansvarar för uppgifterna om barnen, inklusive hälsouppgifterna.
- Integritetspolicyn och villkoren måste ange företagets namn, organisationsnummer och kontaktuppgifter. Där står i dag bara "Barnmappen".
- Hon behöver ingå biträdesavtal (DPA) i företagets namn med Lovable, OpenAI och Stripe. Det görs oftast genom att godkänna deras standardavtal i kontoinställningarna.
- Om något läcker är det hon som ska anmäla det till Integritetsskyddsmyndigheten (IMY) inom 72 timmar.

**Ekonomi och bokföring.**
- Företaget behöver F-skatt och bör vara momsregistrerat. Moms på digitala tjänster är 25 %.
- Varje betalning och återbetalning ska bokföras, och underlagen sparas i 7 år.
- Stripe tar en avgift per betalning.
- Med **enskild firma** ansvarar hon personligen för företagets skulder och eventuella skadestånd. Med ett **aktiebolag** är ansvaret i regel begränsat till bolaget.

**Det dagliga arbetet.**
- Hon (eller den hon ger behörighet) gör återbetalningar och tar hand om tvister i Stripes kontrollpanel. Barnmappen påverkas automatiskt av återbetalningar och avslutade prenumerationer.
- Stripes webbhook behöver ta emot tre händelser: `invoice.paid`, `customer.subscription.deleted` och `charge.refunded`.

**Svårt att byta senare.**
- Prenumerationer går inte enkelt att flytta till ett annat Stripe-konto.
- Om ett annat företag ska ta över behöver kunderna i praktiken teckna nytt.
- Därför bör man välja rätt företagsform innan de första kunderna betalar.

**Vad Barnmappen vet om henne:** ingenting, utöver att betalningarna kommer från hennes Stripe-konto. Hennes personuppgifter finns hos Stripe och Bolagsverket, inte i appen.

---

## 8. Det som fortfarande inte är löst

1. **Rättningarna är inte publicerade.** De ligger i en egen gren (branch) och behöver godkännas, slås ihop och publiceras.
2. **Databasändringen för PIN-koden är inte körd.** Den stänger för att PIN-uppgifterna går att läsa och ändra direkt från en inloggad session. Den behöver köras i Lovable.
   - Tills dess skulle någon med en stulen, låst session i teorin kunna ta bort PIN-koden.
   - Sidan själv använder redan den säkra vägen.
3. **Stripe måste ställas in** att skicka `customer.subscription.deleted` och `charge.refunded` till webbhooken. Annars märks inte avslut och återbetalningar.
4. **Tvister (chargebacks)** hanteras inte automatiskt. En kund som bestrider en betalning hos sin bank behåller tillgången tills någon gör en återbetalning eller stänger av den för hand.
5. **Ingen automatisk återbetalning** av återstående tid vid radering eller avslut. Det behöver beslutas vilken policy som gäller, inklusive ångerrätten på 14 dagar.
6. **Företaget finns inte på sidan ännu.** Organisationsnummer, adress och ansvarig saknas i integritetspolicy och villkor. Biträdesavtalen är inte tecknade i företagets namn.
7. **Samtycket kontrolleras i appen, inte i databasen.** Någon som går förbi sidan och skriver direkt till databasen kan spara hälsouppgifter utan samtycke, men bara i sina egna mappar.
8. **Hälsouppgifter som fylldes i före samtyckesrutan** ligger kvar. Fältet går inte att ändra förrän man har gett samtycke eller raderat uppgiften.
9. **AI-tjänsten finns i USA.** Allergier och mediciner skickas dit när man använder assistenten. Namn och kontaktuppgifter maskeras. Överföringen bygger på EU:s avtal med USA och OpenAI:s standardvillkor.
10. **Var databasen står** (vilket land) behöver kontrolleras i Lovable Cloud och skrivas in i integritetspolicyn.
11. **Säkerhetskopior** som man laddar ner är inte krypterade.
12. **Inbjudningslänken** är en nyckel i sig. Den som får tag på den inom 7 dagar kan gå med.
