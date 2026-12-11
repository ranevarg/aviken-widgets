# Åviken Cabin — omdömen och Instagram

Det här repot ersätter Elfsights betalwidgetar **All-in-One Reviews** och **Instagram Feed** på [avikencabin.se](https://avikencabin.se). Allt är statiskt: GitHub Pages visar widgetarna, och GitHub Actions hämtar data på schema. Ingen server, ingen månadskostnad för widgetarna, inga tredjepartsskript och ingen spårning.

Det finns två widgetar:

1. **Omdömen** från Google, Airbnb och Booking.com.
2. **Instagram** för `#avikencabin` och, när kontot är kopplat, `@aviken_cabin`.

Båda kan bäddas in med en script-rad som ritar i en `div`, eller med en iframe om sidbyggaren bara tillåter det. Gränssnittet finns på svenska, engelska, tyska och nederländska (`sv`, `en`, `de`, `nl`). Typsnittet ärvs från sidan när du använder script. Det finns ljust läge, mörkt läge och en accentfärg.

Demonstrationen ligger i `index.html`. Så här ser den ut på svenska: tyska omdömen visas översatta, med knappen ”Visa original”. Instagram-flödet under omdömena är tomt tills Meta-hemligheterna finns.

![Demonstrationssida med omdömen på svenska och tomt Instagram-flöde](docs/demo.png)

Omdömena i `data/reviews.json` är kopierade ordagrant från de öppna sidorna på Airbnb, Booking.com och Google Maps den 8 december 2026. Rubriken visar plattformarnas egna betyg, inte ett påhittat medelvärde av alla tre.

Widgetarna har ingen knapp för att skriva ett omdöme och ingen AI-sammanfattning.

## Bädda in

Basadressen, när GitHub Pages är igång, är:

`https://ranevarg.github.io/aviken-widgets/`

Byt `sv` mot `en`, `de` eller `nl` på den språkversion där widgeten ska sitta. På Lodgify räcker svenska. På den kommande sajten i ChatGPT Sites lägger du en inbäddning per språk.

### Script

Scriptet ärver sidans typsnitt. Det är det som Elfsight inte gjorde.

Omdömen:

```html
<div id="aviken-reviews"></div>
<script src="https://ranevarg.github.io/aviken-widgets/widgets/reviews.js" data-target="#aviken-reviews" data-lang="sv" data-theme="light" data-accent="#2f5d50" data-layout="carousel"></script>
```

Instagram:

```html
<div id="aviken-instagram"></div>
<script src="https://ranevarg.github.io/aviken-widgets/widgets/instagram.js" data-target="#aviken-instagram" data-lang="sv" data-theme="light" data-accent="#2f5d50" data-layout="grid"></script>
```

### Iframe

En iframe kan inte ärva typsnitt från sidan runt omkring. Utan `font` används ett vanligt systemtypsnitt, så widgeten inte tar med sig ett eget webbtypsnitt. Vill du att den ska likna sidan skickar du med typsnittet, till exempel `font=Georgia,%20serif`.

Omdömen:

```html
<iframe title="Omdömen" src="https://ranevarg.github.io/aviken-widgets/widgets/reviews.html?lang=sv&theme=light&accent=%232f5d50&layout=carousel" style="width:100%;border:0;height:720px" loading="lazy"></iframe>
```

Instagram:

```html
<iframe title="Instagram" src="https://ranevarg.github.io/aviken-widgets/widgets/instagram.html?lang=sv&theme=light&accent=%232f5d50&layout=grid" style="width:100%;border:0;height:640px" loading="lazy"></iframe>
```

`#` i färgen måste skrivas `%23` i adressen. `title` bör följa språket: Reviews, Omdömen, Bewertungen, Beoordelingen.

Om byggaren tillåter ett litet script tillsammans med iframen kan höjden anpassas automatiskt, så att det inte blir en inre rullningslist:

```html
<script>
window.addEventListener("message", function (event) {
  var frames = document.querySelectorAll("iframe");
  for (var i = 0; i < frames.length; i++) {
    if (event.source === frames[i].contentWindow && event.data && event.data.source === "aviken-widget" && event.data.height) {
      frames[i].style.height = event.data.height + "px";
    }
  }
});
</script>
```

### Lodgify

I Lodgify, öppna sidbyggaren och lägg ett block för egen HTML / embed. Klistra in script-varianten först. Om blocket tar bort `<script>` när du sparar, använd iframe-varianten i stället. Det är samma widget.

### ChatGPT Sites

Gör en inbäddning per språkversion av sidan och sätt `lang` till `en`, `sv`, `de` eller `nl`. Om byggaren bara tillåter iframe, använd iframe-adresserna ovan. Script-varianten fungerar när egen HTML med script är tillåten.

### Utseende

| Parameter | Värden | Betydelse |
| --- | --- | --- |
| `lang` / `data-lang` | `sv` (standard), `en`, `de`, `nl` | Rubriker, knappar, datum |
| `theme` / `data-theme` | `light` (standard), `dark`, `auto` | `auto` följer besökarens system |
| `accent` / `data-accent` | CSS-färg, till exempel `#2f5d50` | Stjärnor och vald filterknapp |
| `layout` / `data-layout` | `carousel` eller `grid` | Omdömen är karusell som standard, Instagram är rutnät |
| `filter` / `data-filter` | `0` stänger av | Döljer källfiltret på omdömen |
| `source` / `data-source` | `google`, `airbnb`, `booking` | Börja på en källa |
| `sources` / `data-sources` | till exempel `airbnb,booking` | Visa bara de källorna |
| `min-rating` / `data-min-rating` | till exempel `4` | Dölj omdömen under betyget, räknat på en femgradig skala (Booking-betyget delat med två) |
| `max` / `data-max` | ett tal | Hur många kort som visas |
| `font` / `data-font` | till exempel `Georgia, serif` | Valfritt. Script ärver redan sidan |

Omdömet visas på sidans språk (`sv`, `en`, `de`, `nl`). Är texten redan på det språket visas originalet. Annars visas översättningen, med en rad som ”Översatt från tyska” och knappen ”Visa original”. Texter som Airbnb redan hade översatt till engelska märks ”Översatt (via Airbnbs engelska översättning)”. Datum och knappar följer samma språk.

## Himlen över Åviken

Widgeten visar norrskenschans och väder för stugan i Ängesträsk (66,0086° N, 22,1628° Ö). Ett jobb hämtar gratisdata varje timme och skriver `data/sky.json`. Väder och moln kommer från MET Norway Locationforecast, mörkret från MET Norway Sunrise, och norrskenet från NOAA SWPC (OVATION och Kp-prognosen). Open-Meteo används inte.

I maj, juni och juli står det att nätterna är ljusa, utan en procentsiffra. Övriga nätter får en chans i ord: låg, möjlig, god eller hög. Moln under de mörka timmarna drar ner chansen.

Script:

```html
<div id="aviken-sky"></div>
<script src="https://ranevarg.github.io/aviken-widgets/widgets/sky.js" data-target="#aviken-sky" data-lang="sv" data-theme="light" data-accent="#2f5d50"></script>
```

Iframe:

```html
<iframe title="Himlen över Åviken" src="https://ranevarg.github.io/aviken-widgets/widgets/sky.html?lang=sv&theme=light&accent=%232f5d50" style="width:100%;border:0;height:720px" loading="lazy"></iframe>
```

`lang` är `sv`, `en`, `de` eller `nl`. Jobbet heter **Fetch sky** och körs en gång i timmen. Om en källa inte svarar behålls den förra prognosen, och jobbet avslutas ändå utan fel så att sidan kan publiceras. Efter en lyckad körning publicerar **Deploy GitHub Pages** senaste `main`.

## Saker att göra runt Åviken

En karusell med tips per årstid. Innehållet ligger i `data/things.json` och bilderna i `assets/things/`. Vinter är december–mars, vår april–maj, sommar juni–augusti och höst september–november, räknat i stugans tidszon. Utan `data-season` visas den årstiden. Sätt `data-season` till `winter`, `spring`, `summer` eller `autumn` om sidan ska låsa en årstid. Små flikar i widgeten byter årstid. Om sidan redan har knappar med id `season-tab-winter` och så vidare följer widgeten dem, så länge `data-season` inte är satt.

Utan `data-lang` blir språket engelska. På den svenska sidan sätter du `sv`.

Script:

```html
<div id="aviken-things"></div>
<script src="https://ranevarg.github.io/aviken-widgets/widgets/things.js" data-target="#aviken-things" data-lang="sv" data-theme="light" data-accent="#123b30"></script>
```

Iframe:

```html
<iframe title="Saker att göra runt Åviken" src="https://ranevarg.github.io/aviken-widgets/widgets/things.html?lang=sv&theme=light&accent=%23123b30" style="width:100%;border:0;height:720px" loading="lazy"></iframe>
```

Korten länkar ut med `target="_blank"`. Där `credit` inte är tom visas en rad med fotograf och licens. Licensnamnet länkar till licenstexten.

## Lägga till omdömen

Airbnb och Booking.com har inget öppet API för omdömen. De skrivs in för hand i [`data/reviews.json`](data/reviews.json). Filen är redan fylld med gästomdömen från den 8 december 2026. Google kan ligga i samma fil, och kan dessutom hämtas automatiskt (se nästa avsnitt). Jobbet slår ihop API-svaret med den här filen och visar ett Google-omdöme bara en gång om texten redan finns.

Nya omdömen lägger du in som ett objekt i `reviews`. Kopiera texten ordagrant. Hitta inte på eller rätta gästens ord. Avklippt text markeras med `truncated: true` och ett uteslutningstecken `…` där sajten klippte. Svar från värden ligger i `hostReply` och visas hopfällt.

```json
{
  "id": "airbnb-2026-06",
  "source": "airbnb",
  "author": "Förnamn",
  "country": "DE",
  "date": "2026-06",
  "rating": 5,
  "ratingScale": 5,
  "text": "Klistra in omdömet här.",
  "language": "de",
  "translated": false,
  "hostReply": null,
  "url": "https://www.airbnb.com/rooms/1193509409807357655/reviews"
}
```

- `source` är `google`, `airbnb` eller `booking`. Källnamnet på kortet länkar till `aggregates`-adressen för den källan.
- `author` är förnamnet så som det står på sajten.
- `country` kan utelämnas. En landskod som `DE` visas på besökarens språk.
- `date` är `ÅÅÅÅ-MM-DD` när dagen är känd, och `ÅÅÅÅ-MM` när bara månaden är känd. `"approximate": true` används när datumet är uppskattat, som Googles ”3 months ago” räknat från den 8 december 2026 till `2026-09`.
- `ratingScale` är `5` för Google och Airbnb, och `10` för Booking.com. Widgeten ritar stjärnor på en femgradig skala (Booking-betyget delat med två) men visar alltid den ursprungliga skalan, till exempel `9,0 / 10`.
- `language` är språkkoden för texten, till exempel `de`, `en` eller `cs`. En text på två språk kan ha `"languages": ["de", "sv"]`.
- `"translated": true` betyder att den sparade texten är Airbnbs engelska översättning, inte gästens original. Översätt därifrån till de andra språken.
- `translations` har `sv`, `en`, `de` och `nl`. Varje språk har `text` och, om det finns ett värdsvar, `hostReply`. Originalet i `text` och `language` rörs inte. Avklippta meningar behåller `…` i varje språk.
- `url` måste börja med `https://`. Den blir en länk ”Visa på Airbnb”, inte en knapp för att skriva ett omdöme.

Saknas ett språk kan du fylla i det själv, eller köra `node scripts/translate-reviews.mjs` när miljövariabeln `DEEPL_API_KEY` finns. Utan nyckeln avslutas skriptet utan att ändra filen. Nyckeln läggs som Actions-hemlighet med samma namn, aldrig i repot. Under Actions kan du sedan starta **Translate reviews** för hand. Jobbet skriver bara in språk som saknas och skriver inte över översättningar som redan finns. Det är valfritt. Omdömena som ligger i filen nu är redan översatta.

`aggregates` är plattformarnas egna betyg och antal, inte ett medel av texterna i filen. Airbnb har 24 omdömen på sajten och 15 av dem ligger i filen. Rubriken blir till exempel `4,96 ★ på Airbnb (24) · 9,8/10 på Booking.com (9) · 4,0 ★ på Google (1)`. Widgeten räknar inte ihop de tre till ett gemensamt betyg.

```json
"aggregates": {
  "airbnb": { "rating": 4.96, "count": 24, "scale": 5, "url": "https://www.airbnb.com/rooms/1193509409807357655" },
  "booking": { "rating": 9.8, "count": 9, "scale": 10, "url": "https://www.booking.com/hotel/se/aviken-cabin.html" },
  "google": { "rating": 4.0, "count": 1, "scale": 5, "url": "https://www.google.com/maps/place/..." }
}
```

När Google-jobbet senare får ett betyg från Places API används det för Google-raden i stället för siffran här. De handinlagda texterna ligger kvar.

Committa filen till `main`. GitHub Pages publicerar den inom någon minut. Lägg aldrig nycklar eller lösenord i den här filen.

## Google Places

Google-omdömen kan alltså skrivas in för hand i `reviews.json`. Dessutom kan ett schemalagt jobb hämta betyget, antalet omdömen och högst fem omdömestexter från Place Details (Places API New).

Jobbet körs måndagar 05:15 UTC, ungefär fyra gånger i månaden, och kan också startas för hand under Actions → **Fetch Google reviews**. Det gör ett anrop per språk (`sv`, `en`, `de`, `nl`) så att Googles relativa tidsangivelse finns på alla fyra språk. Det är cirka 16–20 anrop per månad.

### Vad det kostar

Att be om fältet `reviews` ligger i SKU:n **Places API Place Details Enterprise + Atmosphere**.

- Sedan 1 mars 2025 har varje sådan SKU **1 000 gratis anrop per månad**. Den gamla månadskrediten på 200 dollar gäller inte längre.
- Över taket kostar den här SKU:n **25 dollar per 1 000 anrop** (upp till 100 000 anrop).
- API:t ger **högst fem omdömen**, valda av Google efter relevans. Det finns ingen sida 2.
- Ett veckoschema, även med fyra språk, ligger långt under gratistaket. Ett dagligt schema (omkring 120 anrop per månad) skulle också göra det.
- Google kräver ett **betalkonto** även när du håller dig inom gratistaket. Sätt en budgetvarning, till exempel 50 kronor, så att ett misstag inte kan dra iväg.
- Priser och tak står på [Google Maps Platform pricing](https://developers.google.com/maps/billing-and-pricing/pricing).

Sverige ligger i EES. För ett betalkonto med adress i EES gäller andra villkor än de globala. Läs dem innan du slår på API:t: [EEA FAQ](https://developers.google.com/maps/comms/eea/faq).

### Vad som sparas, och vad villkoren säger

Googles villkor säger att man inte ska spara recensionstext. En statisk sajt kan samtidigt inte anropa API:t från besökarens webbläsare utan att lägga API-nyckeln i sidan, och då kan vem som helst använda den och dra på sig kostnad.

Kompromissen i det här repot: varje lyckad körning **skriver över** [`data/google-places.json`](data/google-places.json) med det senaste svaret. Filen är en visningscache, inte ett arkiv, och den växer inte. Handinlagda omdömen i `reviews.json` är dina egna avskrifter och rörs inte. Widgeten slår ihop de två och visar ett Google-omdöme bara en gång om samma text finns i båda.

Du bör läsa [Places API policies](https://developers.google.com/maps/documentation/places/web-service/policies) och själv ta ställning. Vill du inte spara API-text alls låter du bli att lägga in hemligheterna. Då visas bara det du klistrat in själv, utan Google-logotyp.

När API-data finns visar widgeten Googles officiella betyg och `userRatingCount`, inte medelvärdet av de fem texterna. Rutan är visuellt skild från Airbnb och Booking. Där finns den oförändrade Google Maps-logotypen från Googles attributionspaket, länk till omdömet, författarens namn, porträtt och profil, en rapportlänk när Google skickar en, och en text om att Google väljer ut högst fem omdömen efter relevans medan listan här sorteras på datum. AI-fältet `reviewSummary` begärs inte och visas inte.

### Så skaffar du nyckel och Place ID

1. Öppna [Google Cloud Console](https://console.cloud.google.com/) och skapa ett projekt, till exempel `aviken-widgets`.
2. Koppla ett betalkonto. Sätt en budgetvarning. Läs EES-villkoren först om kontots adress är svensk.
3. Aktivera **Places API (New)**. Det räcker inte med det äldre Places API.
4. Skapa en API-nyckel under APIs & Services → Credentials.
5. Begränsa nyckeln till **Places API (New)** under API restrictions. Sätt inte HTTP-referrer som application restriction: anropet kommer från GitHub Actions, inte från en webbläsare, och skulle då stoppas. Nyckeln skyddas av API-begränsningen och av att den bara ligger som hemlighet.
6. Hitta Place ID för stugan. Öppna [Place ID Finder](https://developers.google.com/maps/documentation/javascript/examples/places-placeid-finder) eller stugans kort på Google Maps. ID:t ser ut ungefär som `ChIJ…`. Det är inte webbadressen.
7. Lägg in hemligheterna `GOOGLE_PLACES_API_KEY` och `GOOGLE_PLACE_ID` (se nedan).
8. Kör **Fetch Google reviews** för hand en gång och kontrollera att `data/google-places.json` fick ett betyg.

Saknas hemligheterna avslutas jobbet utan fel och utan att ändra filen. Widgeten visar då bara de handinlagda omdömena.

## Instagram

`#avikencabin` och kontot `@aviken_cabin` läses med Instagram Graph API, alltså Metas officiella API. Det finns inget sätt att läsa ett öppet hashtagflöde utan app och token.

Två begränsningar styr hur repot är byggt:

- `/{hashtag-id}/recent_media` ger bara **offentliga inlägg från de senaste 24 timmarna**. Därför körs jobbet var sjätte timme (`20 */6 * * *`) och **lägger till** nya inlägg i [`data/instagram.json`](data/instagram.json). Samma inlägg sparas bara en gång (samma `id`). De 50 senaste behålls.
- Du får söka på högst **30 unika hashtaggar per 7 dagar**. Vi söker bara `avikencabin`, så det är en hashtagg, även om jobbet körs flera gånger. Att anropa `recent_media` räknas som en sökning på den hashtaggen.
- Kontots egna inlägg hämtas från `/{ig-user-id}/media` och slås ihop med hashtagginläggen. Egna inlägg äldre än 24 timmar kan alltså fortfarande komma med, eftersom den ändpunkten inte har det dygnet som tak.

Hashtaggsökningen finns bara i **Instagram API with Facebook Login**, inte i inloggning med bara Instagram. Kontot måste vara ett professionellt konto (det är bekräftat) och kopplat till en Facebook-sida. Den kopplingen är inte gjord ännu.

### Varför bilderna sparas i repot

Adresser till bilder på Instagrams CDN slutar fungera, ofta inom några timmar eller dagar. Hashtagginlägg äldre än 24 timmar kan inte hämtas igen, så det går inte att bara fräscha länken nästa gång. Jobbet laddar därför ner en bild, förminskar den till högst 720 pixlar bred med ffmpeg och sparar den i `media/instagram/`. Widgeten använder den filen. Permalänken till inlägget sparas också, och den ursprungliga CDN-adressen ligger kvar i JSON som reserv om filen saknas. Videor bäddas inte in. Vi sparar tumnageln och länkar till Instagram. Filer som ramlar ur de 50 senaste tas bort.

### Token räcker ungefär 60 dagar, och den kan inte förnyas automatiskt

Hashtaggen kräver en **long-lived Facebook user token**. En sådan gäller omkring 60 dagar. Meta förlänger den inte bara för att en server anropar API:t. `ig_refresh_token` gäller en annan sorts token (Instagram Login) och den sorten kan inte söka hashtaggar. Därför finns ingen automatisk förnyelse som faktiskt skulle fungera.

Gör så här i stället: skapa en ny long-lived token innan den gamla går ut, och uppdatera hemligheten `IG_ACCESS_TOKEN`. Bilder som redan ligger i repot fortsätter att visas även om token hinner gå ut. Nya inlägg hämtas inte förrän token är bytt.

Vill du ha en påminnelse lägger du också in `META_APP_ID` och `META_APP_SECRET`. Jobbet anropar då `debug_token` och, när det är mindre än 14 dagar kvar, skriver en varning. Är varningen satt avslutas körningen med fel **efter** att nya inlägg har committats, så att GitHub kan mejla att workflowet blivit rött. App-hemligheten är kraftfull. Låt den stanna i GitHub Secrets. Vill du inte ha den där hoppar du över de två hemligheterna och byter token på kalendern, ungefär var 50:e dag.

### Så skapar du Meta-appen och token

1. Koppla `@aviken_cabin` till en Facebook-sida. I Instagram: Inställningar → Kontotyp och verktyg, eller via Meta Business Suite. Utan sida finns inget `instagram_business_account`.
2. Skapa en app på [developers.facebook.com/apps](https://developers.facebook.com/apps/). Välj en Business-app.
3. Lägg till produkten **Instagram** och välj **Instagram API with Facebook Login**. Inte bara Instagram Login. Hashtaggar finns bara på Facebook-varianten.
4. Lägg till dig själv som administratör eller testare på appen.
5. Behörigheter som brukar behövas för egna inlägg: `instagram_basic`, `pages_show_list`, `pages_read_engagement`. Namnen ändras ibland hos Meta. Följ den aktuella guiden för Instagram API with Facebook Login om ett namn inte finns kvar.
6. För **andras** inlägg med `#avikencabin` krävs funktionen **Instagram Public Content Access**, och den måste godkännas i App Review. Räkna med att Meta vill se en beskrivning av att du visar ett eget hashtagflöde på stugans webbplats. Innan det är godkänt kan egna inlägg från `@aviken_cabin` ändå fungera. Hashtaggen kan svara med ett fel. Jobbet sparar då det som gick att hämta och skriver felet i `data/instagram-state.json` (aldrig token).
7. I Graph API Explorer: hämta dina sidor med `GET /me/accounts`, och sedan `GET /{page-id}?fields=instagram_business_account`. ID:t där är `IG_USER_ID`.
8. Skapa en användartoken med behörigheterna ovan. Den är kortlivad, ungefär en timme. Byt den till en långlivad token **på din egen dator**, inte i en fil i repot:

```text
https://graph.facebook.com/v25.0/oauth/access_token?grant_type=fb_exchange_token&client_id=APP_ID&client_secret=APP_SECRET&fb_exchange_token=KORT_TOKEN
```

Svarets `access_token` är värdet för `IG_ACCESS_TOKEN`. Klistra inte in den i chatten, i en commit eller i en issue.

9. Lägg hemligheterna (nedan) och kör **Fetch Instagram** en gång för hand.
10. När Meta så småningom pensionerar Graph-versionen `v25.0` kan du sätta hemligheten `IG_GRAPH_VERSION` till den nya, till exempel `v27.0`, utan att ändra kod.

Saknas `IG_USER_ID` eller `IG_ACCESS_TOKEN` avslutas jobbet utan fel och widgeten visar ett tomt läge med länkar till `#avikencabin` och `@aviken_cabin`.

## Hemligheter

I repot på GitHub: **Settings → Secrets and variables → Actions → New repository secret**.

| Namn | Krävs | Innehåll |
| --- | --- | --- |
| `GOOGLE_PLACES_API_KEY` | för Google-hämtning | API-nyckeln |
| `GOOGLE_PLACE_ID` | för Google-hämtning | Place ID, `ChIJ…` |
| `IG_USER_ID` | för Instagram | Instagram-kontots ID |
| `IG_ACCESS_TOKEN` | för Instagram | Långlivad Facebook-användartoken |
| `META_APP_ID` | nej | Så att jobbet kan varna innan token går ut |
| `META_APP_SECRET` | nej | Samma varning. Kraftfull, bara som hemlighet |
| `IG_GRAPH_VERSION` | nej | Till exempel `v25.0`. Tomt betyder `v25.0` |
| `DEEPL_API_KEY` | nej | Bara om du senare vill fylla i saknade översättningar |

Skriv aldrig värdena i en fil, i README eller i en commit. GitHub maskerar hemligheter i loggarna, men jobben skriver inte ut dem ändå. Workflow-filerna läser bara `${{ secrets.… }}`.

De schemalagda jobben körs på `main` efter att den här ändringen är mergad. Innan dess händer inget automatiskt.

## GitHub Pages

Workflowet **Deploy GitHub Pages** publicerar `main` till `https://ranevarg.github.io/aviken-widgets/`.

Första gången behöver du slå på Pages: **Settings → Pages → Build and deployment → Source: GitHub Actions**. Utan det steget blir deploy-workflowet rött. En hämtning committar med Actions-token, och en sådan push startar inte andra workflow. **Deploy GitHub Pages** körs därför när **Fetch Instagram**, **Fetch Google reviews**, **Translate reviews** eller **Fetch sky** har lyckats, och publicerar då senaste `main`.

Om `main` är skyddad så att GitHub Actions inte får pusha, kan datajobben inte spara JSON-filerna. Tillåt då `github-actions[bot]` att skriva till `main`, eller stäng av den begränsningen för det här repot.

## Filer

| Sökväg | Roll |
| --- | --- |
| `index.html` | Demo med fyra språk och kod att kopiera |
| `widgets/reviews.js`, `reviews.css`, `reviews.html` | Omdömen, script och iframe |
| `widgets/instagram.js`, `instagram.css`, `instagram.html` | Instagram, script och iframe |
| `widgets/things.js`, `things.css`, `things.html` | Saker att göra, script och iframe |
| `data/things.json` | Godkända tips per årstid och språk |
| `assets/things/` | Bilder till karusellen, cirka 800 px breda |
| `data/reviews.json` | Handinlagda omdömen |
| `data/google-places.json` | Senaste Google-svaret, skrivs över |
| `data/instagram.json` | Samlade inlägg, högst 50 |
| `media/instagram/` | Nedladdade tumnaglar |
| `assets/google/` | Oförändrade Google Maps-logotyper för attribution |
| `.github/workflows/` | Pages, Google varje måndag, Instagram var sjätte timme, en kontroll |

Lokalt, från repots rot: `python3 -m http.server 8765` och öppna `http://127.0.0.1:8765/`. Öppna inte filen direkt från hårddisken. `fetch` fungerar inte på `file://`.

Kontrollen `node scripts/self-check.mjs` kollar dataformatet och att inga nycklar ligger i filerna. Den körs också i GitHub Actions vid varje push.
