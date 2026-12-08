# Economia Bolt și Uber: cerere și ofertă

Aplicație web interactivă care explică lucrarea **„Economia platformelor de ride-hailing: Bolt și Uber prin prisma cererii și ofertei”**. În loc de teorie, fiecare capitol e un mic laborator: miști un slider sau apeși un buton și vezi efectul economic.

**Aplicația online:** https://NUMELE-CONTULUI.github.io/economia-bolt-uber/ *(se completează după publicare)*

**Autori:** *[Nume Prenume]*, *[Nume Prenume]*. *[Facultatea]*, *[Universitatea]*

---

## Ce conține

| Capitol | Ce poți face |
|---|---|
| Simulatorul de pe prima pagină | Șoc de cerere, comisionul platformei și preț dinamic pornit/oprit: vezi noul echilibru, comenzile neacoperite și cât îi rămâne șoferului |
| 01 Modelul | Pornești 8 factori (ploaie, bonus pentru șoferi, combustibil scump etc.) și vezi cum se mută curbele |
| 02 Platforma | Hartă de cartier: potrivire „pe rând” vs. „pe loturi”, cu număr variabil de șoferi și cereri |
| 03 Comanda | Telefon simulat care parcurge cei 10 pași ai unei curse, de la destinație la evaluare |
| 04 Date | Graficul Trips Uber 2021–2024 și ce raportează fiecare companie |
| 05 Studii | Elasticitatea cererii și a ofertei, surplusul consumatorului, timpul util al șoferilor |
| 06 România | Costul autorizării vs. încrederea pasagerilor, aplicate pe grafic |
| 07 Concluzii | Quiz de 6 întrebări, cu explicații, și concluziile lucrării |

## Cum o rulezi

**Doar ca s-o folosești:** deschide `docs/index.html` cu dublu-clic. Este toată aplicația într-un singur fișier și merge fără internet.

**Ca s-o modifici** (ai nevoie de [Node.js](https://nodejs.org) 20.19 sau mai nou):

```bash
npm install        # instalează bibliotecile (o singură dată)
npm run dev        # pornește aplicația pe http://localhost:5173, se reîncarcă la fiecare salvare
npm run typecheck  # verifică tipurile TypeScript
npm run build      # produce docs/index.html (versiunea publicată)
```

După `npm run build`, urcă noul `docs/index.html` pe GitHub. GitHub Pages îl publică automat în câteva minute.

## Structura codului

```
index.html                 pagina de pornire (titlu, descriere, iconiță)
src/
  main.tsx                 punctul de intrare: montează aplicația
  index.css                tema: culori (cerere = roșu, ofertă = turcoaz), fonturi, animații, mod întunecat
  data/proiect.ts          TOT conținutul: datele din lucrare, factorii, pașii comenzii, quizul, bibliografia
  lib/econ.ts              modelul economic: curbele, echilibrul, formatarea numerelor în română
  pages/home.tsx           pagina: simulatorul și laboratoarele din fiecare capitol
  components/
    app-shell.tsx          meniul de sus, meniul pe telefon, subsolul
    labs/sd-chart.tsx      graficul cerere–ofertă (SVG desenat de mână, animat)
    labs/matching-lab.tsx  harta cartierului și algoritmii de potrivire
    labs/order-lab.tsx     telefonul cu cei 10 pași
    labs/quiz-lab.tsx      quizul
    labs/slider-field.tsx  sliderul cu etichetă, folosit peste tot
    live-status.tsx        anunță schimbările pentru cititoarele de ecran
    ui/*                   componente standard de interfață (butoane, comutatoare, meniuri) din shadcn/ui
  hooks/use-width.ts       măsoară lățimea unui element (graficele se adaptează la ecran)
  lib/utils.ts             combină clase CSS
scripts/inline.mjs         după build, lipește JS și CSS într-un singur docs/index.html
docs/index.html            aplicația gata de publicat
```

**Ordinea recomandată de citire:** `lib/econ.ts` → `data/proiect.ts` → `labs/sd-chart.tsx` → `pages/home.tsx` → `labs/matching-lab.tsx` → `labs/order-lab.tsx`.

## Tehnologii

| Rol | Tehnologie | Versiune |
|---|---|---|
| Limbaj | TypeScript | 5.8 |
| Interfață | React | 19.2 |
| Build și server de dezvoltare | Vite | 7.3 |
| Stil | Tailwind CSS | 4.2 |
| Componente accesibile | Radix UI (prin shadcn/ui), class-variance-authority, clsx, tailwind-merge | 1.6 |
| Animații | Motion (fost Framer Motion) | 12.38 |
| Graficul Trips | Recharts | 3.8 |
| Iconițe | Lucide | 1.14 |
| Font | Geist (inclus în fișier, nu se descarcă de pe internet) | 5.2 |
| Navigare | React Router | 7.18 |

Toate sunt gratuite și open-source. Aplicația nu are server sau bază de date și nu colectează date despre utilizatori.

## Modelul economic, pe scurt

- Cererea: **Q = a − b·P**. Oferta: **Q = c + d·(1 − τ)·P**, unde τ este comisionul platformei. Șoferul răspunde doar la partea din preț care îi rămâne.
- Prețul de echilibru: **P\* = (a − c) / (b + d·(1 − τ))**.
- Pantele sunt alese astfel încât, în punctul de pornire (P = 1, Q = 100, τ = 20%), elasticitățile să fie cele din studii: **−0,55** pentru cerere și **+0,50** pentru ofertă.
- **Potrivirea pe hartă:** „pe rând” dă fiecărei cereri cel mai apropiat șofer liber (algoritm greedy). „Pe loturi” caută combinația cu cea mai mică așteptare totală pentru tot grupul (programare dinamică pe submulțimi). Distanța se măsoară în cvartale, pe străzi (distanța Manhattan).

**Notă:** cifrele din simulatoare sunt unități de model (indice 100 = o oră obișnuită). Mărimile efectelor din laboratorul 01, cartierul generat și destinațiile din telefon sunt ilustrative. Datele reale (Trips Uber, elasticitățile, surplusul consumatorului, comisioanele) provin din lucrare și din sursele citate în ea.

---

*Codul a fost generat cu asistență AI (Microsoft Copilot), pornind de la lucrarea autorilor.*
