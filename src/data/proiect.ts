// Conținutul lucrării „Economia platformelor de ride-hailing: Bolt și Uber prin
// prisma cererii și ofertei”. Toate cifrele provin din lucrare; modelul din
// simulator folosește unități convenționale, calibrate pe elasticitățile citate.

export const PAPER = {
  title:
    "Economia platformelor de ride-hailing: Bolt și Uber prin prisma cererii și ofertei",
  keywords: ["cerere", "ofertă", "ride-hailing", "prețuri dinamice", "piețe cu două fețe"],
};

export type NavItem = { id: string; label: string };

export const NAV: NavItem[] = [
  { id: "model", label: "Modelul" },
  { id: "platforma", label: "Platforma" },
  { id: "comanda", label: "Comanda" },
  { id: "date", label: "Date" },
  { id: "studii", label: "Studii" },
  { id: "romania", label: "România" },
  { id: "concluzii", label: "Concluzii" },
];

/** Fiecare secțiune a paginii → capitolul din meniu căruia îi aparține. */
export const SECTION_TO_NAV: Record<string, string> = {
  continut: "",
  model: "model",
  platforma: "platforma",
  comanda: "comanda",
  date: "date",
  studii: "studii",
  capacitate: "studii",
  romania: "romania",
  concluzii: "concluzii",
};

export function goToSection(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  el.focus({ preventScroll: true });
}

/* ---------- Modelul ---------- */

export const MODEL = { A: 155, B: 55, C: 50, D: 62.5 };

export const EQUATIONS = [
  { n: 1, name: "Cererea" },
  { n: 2, name: "Oferta" },
  { n: 3, name: "Echilibrul" },
  { n: 4, name: "Oferta după comision" },
];

/** Factori care mută curbele (unități de model; direcția urmează lucrarea). */
export type Factor = { id: string; side: "demand" | "supply"; label: string; shift: number; note: string };

export const FACTORS: Factor[] = [
  { id: "ploaie", side: "demand", label: "Plouă", shift: 25, note: "Ploaia mută cererea spre dreapta: la același preț, mai mulți oameni vor o cursă." },
  { id: "concert", side: "demand", label: "Se termină un concert", shift: 20, note: "Un eveniment adună cererea într-o singură zonă și la aceeași oră." },
  { id: "taxi", side: "demand", label: "Taxiul se scumpește", shift: 10, note: "Când alternativa se scumpește, mai mulți aleg aplicația." },
  { id: "estimare", side: "demand", label: "Prețul se vede înainte", shift: 8, note: "Prețul anticipat și mașina pe hartă scad costul căutării: cererea crește." },
  { id: "asteptare", side: "demand", label: "Așteptarea se lungește", shift: -15, note: "Timpul de așteptare intră în prețul generalizat: cererea scade." },
  { id: "combustibil", side: "supply", label: "Combustibilul se scumpește", shift: -15, note: "Fiecare cursă costă mai mult: la același preț, mai puțini șoferi rămân conectați." },
  { id: "bonus", side: "supply", label: "Bonus pentru șoferi", shift: 15, note: "Bonusurile stimulează oferta: mai mulți șoferi intră pe platformă." },
  { id: "autorizare", side: "supply", label: "Autorizarea costă mai mult", shift: -12, note: "Autorizarea și documentele cresc costul de intrare: oferta scade." },
];

/* ---------- Comanda, pas cu pas ---------- */

export type Step = { n: number; title: string; short: string; source?: string; param?: { value: string; label: string } };

export const STEPS: Step[] = [
  { n: 1, title: "Destinația", short: "Consultarea prețului e cerere potențială, nu încă o tranzacție." },
  { n: 2, title: "Prețul anticipat", short: "Prețul caută echilibrul local: la cerere mare urcă, unii renunță, apar mai mulți șoferi.", source: "Bolt Support; Uber Marketplace" },
  { n: 3, title: "Confirmarea", short: "Confirmarea transformă intenția într-o cerere observabilă." },
  { n: 4, title: "Potrivirea", short: "Algoritmul alege după timpul real până la pasager, nu doar după distanță.", source: "Uber Marketplace" },
  { n: 5, title: "Oferta către șofer", short: "Refuzul e informație: la aceste condiții, oferta nu e disponibilă.", source: "Uber Help", param: { value: "15 s", label: "pentru acceptare" } },
  { n: 6, title: "Drumul spre pasager", short: "Așteptarea intră în prețul generalizat; drumul fără pasager e cost pentru șofer.", source: "Bolt Support" },
  { n: 7, title: "Preluarea", short: "Serviciul se produce și se consumă în același timp: nu poate fi stocat.", source: "Uber Help", param: { value: "2–5 min", label: "așteptare înainte de anulare" } },
  { n: 8, title: "Plata", short: "Plata automată reduce negocierea și riscul de neplată." },
  { n: 9, title: "Împărțirea banilor", short: "Oferta răspunde la venitul net: ce rămâne șoferului după comision.", source: "Bolt Support; Uber Help", param: { value: "15–20%", label: "comision Bolt, după oraș" } },
  { n: 10, title: "Evaluarea", short: "Ratingul reduce asimetria de informație pentru cursele următoare.", source: "Uber Help; Bolt Support", param: { value: "1–5 stele", label: "la ambele platforme" } },
];

export const DESTINATIONS = ["Gara de Nord", "Aeroportul Otopeni", "Piața Unirii"];

export const CANDIDATES = [
  { id: "A", title: "Cel mai aproape în linie dreaptă", detail: "dar prins în trafic", chosen: false },
  { id: "B", title: "Ajunge cel mai repede", detail: "după trafic și traseu", chosen: true },
  { id: "C", title: "În coada de aeroport", detail: "reguli speciale", chosen: false },
];

/* ---------- Date reale ---------- */

export const TRIPS = [
  { year: "2021", value: 6.368, growth: null },
  { year: "2022", value: 7.642, growth: 20.0 },
  { year: "2023", value: 9.448, growth: 23.6 },
  { year: "2024", value: 11.273, growth: 19.3 },
];

export const PLATFORM_FACTS = {
  Bolt: [
    { k: "Cerere", v: "peste 200 mil. clienți" },
    { k: "Ofertă", v: "peste 4,5 mil. parteneri: șoferi, curieri, comercianți" },
    { k: "Acoperire", v: "peste 50 de țări și 850 de orașe" },
  ],
  Uber: [
    { k: "Cerere", v: "171 mil. MAPCs (consumatori activi lunar) în T4 2024" },
    { k: "Tranzacții", v: "11,273 mld. Trips în 2024, inclusiv livrări" },
    { k: "Ofertă", v: "neraportată în aceeași unitate" },
  ],
} as const;

/* ---------- Studii empirice ---------- */

export const CAPACITY = [
  { city: "Boston", taxi: 32.0, uberx: 46.1 },
  { city: "New York", taxi: 49.5, uberx: 51.2 },
  { city: "San Francisco", taxi: 38.5, uberx: 54.3 },
];

/* ---------- România ---------- */

export const DATA_NEEDED = ["Tarife", "Timpi de așteptare", "Șoferi activi", "Curse efectuate"];

/* ---------- Verifică-te ---------- */

export type Question = { q: string; options: string[]; correct: number; why: string; to: string };

export const QUIZ: Question[] = [
  {
    q: "Plouă și toată lumea cere o mașină. Ce face prețul dinamic?",
    options: ["Crește: unii renunță, apar mai mulți șoferi", "Rămâne la fel", "Scade, ca să atragă pasageri"],
    correct: 0,
    why: "Prețul mai mare reduce cererea și crește oferta până la un nou echilibru.",
    to: "continut",
  },
  {
    q: "Prețul unei curse UberX crește cu 10%. Cu cât scad solicitările?",
    options: ["Cu aproximativ 5,5%", "Cu 10%", "Cu 20%"],
    correct: 0,
    why: "Elasticitatea estimată este −0,55: pe termen scurt, cererea este inelastică.",
    to: "studii",
  },
  {
    q: "Unde a avut UberX cel mai mare avantaj față de taxi la timpul cu pasager?",
    options: ["Boston", "New York", "San Francisco"],
    correct: 2,
    why: "San Francisco: 54,3% față de 38,5%. În New York diferența a fost de doar 1,7 puncte.",
    to: "capacitate",
  },
  {
    q: "Cui îi rămâne bacșișul la Uber?",
    options: ["Integral șoferului", "Se împarte cu platforma", "Platformei"],
    correct: 0,
    why: "Bacșișul îi revine integral șoferului; taxa de serviciu se aplică tarifului.",
    to: "comanda",
  },
  {
    q: "Potrivirea pe loturi garantează cea mai scurtă așteptare pentru fiecare pasager?",
    options: ["Da, pentru fiecare", "Nu, scade media grupului"],
    correct: 1,
    why: "Potrivirea pe loturi urmărește timpul mediu al grupului, nu minimul fiecărei comenzi.",
    to: "platforma",
  },
  {
    q: "Se poate calcula cota de piață Bolt și Uber din cifrele publice?",
    options: ["Da, din numărul de clienți", "Nu, indicatorii au definiții diferite"],
    correct: 1,
    why: "Bolt raportează clienți și parteneri pe toată platforma; Uber, MAPCs și Trips, care includ livrările.",
    to: "date",
  },
];

/* ---------- Concluzii ---------- */

export const CONCLUSIONS = [
  "Cererea și oferta explică Bolt și Uber, cu două completări: efectele de rețea și prețul dinamic.",
  "Tranzacțiile Uber au crescut cu aproximativ 77% între 2021 și 2024.",
  "Cererea UberX este inelastică pe termen scurt; oferta de ore crește odată cu câștigul.",
  "Prețul dinamic transmite rapid raritatea; potrivirea digitală reduce timpul fără pasager, diferit de la oraș la oraș.",
];

export const LIMITS = [
  "„Trips” Uber combină cursele cu livrările.",
  "Indicatorii Bolt sunt agregate de platformă, definite altfel decât ai Uber.",
  "Studiile folosesc mai ales date Uber din SUA, 2013–2015.",
  "Nu există microdate publice comparabile pentru România.",
];

/* ---------- Bibliografie ---------- */

export type Source = { text: string; url?: string };

export const SOURCE_GROUPS: { title: string; items: Source[] }[] = [
  {
    title: "Studii și cărți",
    items: [
      { text: "Chen, M. K., & Sheldon, M. (2015). Dynamic pricing in a labor market: Surge pricing and flexible work on the Uber platform (Working paper). UCLA Anderson School of Management." },
      { text: "Cohen, P., Hahn, R., Hall, J., Levitt, S., & Metcalfe, R. (2016). Using big data to estimate consumer surplus: The case of Uber (NBER Working Paper No. 22627).", url: "https://doi.org/10.3386/w22627" },
      { text: "Cramer, J., & Krueger, A. B. (2016). Disruptive change in the taxi business: The case of Uber. American Economic Review, 106(5), 177–182.", url: "https://doi.org/10.1257/aer.p20161002" },
      { text: "Evans, D. S., & Schmalensee, R. (2016). Matchmakers: The new economics of multisided platforms. Harvard Business Review Press." },
      { text: "Hall, J. V., & Krueger, A. B. (2018). An analysis of the labor market for Uber’s driver-partners in the United States. ILR Review, 71(3), 705–732." },
      { text: "Mankiw, N. G. (2021). Principles of economics (9th ed.). Cengage Learning." },
      { text: "Parker, G. G., Van Alstyne, M. W., & Choudary, S. P. (2016). Platform revolution. W. W. Norton & Company." },
      { text: "Rochet, J.-C., & Tirole, J. (2003). Platform competition in two-sided markets. Journal of the European Economic Association, 1(4), 990–1029." },
    ],
  },
  {
    title: "Raportări și pagini oficiale",
    items: [
      { text: "Bolt. About Bolt: Company overview.", url: "https://bolt.eu/en-kz/company/" },
      { text: "Bolt Support (n.d.-a). How are prices calculated?", url: "https://bolt.eu/en/support/articles/33873/" },
      { text: "Bolt Support (n.d.-b). Pickup longer than expected.", url: "https://bolt.eu/en/support/articles/360017228000/" },
      { text: "Bolt Support (n.d.-c). Bolt commission.", url: "https://bolt.eu/en/support/articles/115002946374/" },
      { text: "Bolt Support (n.d.-d). How to leave a rating.", url: "https://bolt.eu/en/support/articles/115002907553/" },
      { text: "Uber Help (n.d.-a). Getting a trip request.", url: "https://help.uber.com/en/driving-and-delivering/article/?nodeId=7162bba3-ba0b-4f76-b900-645bf43c7b07" },
      { text: "Uber Help (n.d.-b). Picking up riders.", url: "https://help.uber.com/driving-and-delivering/article/?nodeId=3babfaf5-9075-4f62-b0de-b104c0e9af13" },
      { text: "Uber Help (n.d.-c). How earnings are calculated for rides.", url: "https://help.uber.com/driving-and-delivering/article/how-earnings-are-calculated-for-rides?nodeId=ee1ec727-106d-4e3b-88d9-dd22de70e4c2" },
      { text: "Uber Help (n.d.-d). Understanding driver ratings.", url: "https://help.uber.com/en/riders/article/understanding-driver-ratings/?nodeId=fa1eb77f-ad79-4607-9651-72b932be30b7" },
      { text: "Uber Marketplace (n.d.-a). Upfront pricing.", url: "https://www.uber.com/us/en/marketplace/pricing/upfront-pricing/" },
      { text: "Uber Marketplace (n.d.-b). Matching riders with drivers.", url: "https://www.uber.com/us/en/marketplace/matching/" },
      { text: "Uber Technologies (n.d.). How Uber’s pricing works.", url: "https://www.uber.com/us/en/marketplace/pricing/" },
      { text: "Uber Technologies (2023, 8 februarie). Rezultatele T4 și ale anului 2022.", url: "https://investor.uber.com/news-events/news/press-release-details/2023/Uber-Announces-Results-for-Fourth-Quarter-and-Full-Year-2022/" },
      { text: "Uber Technologies (2024, 7 februarie). Rezultatele T4 și ale anului 2023.", url: "https://investor.uber.com/news-events/news/press-release-details/2024/Uber-Announces-Results-for-Fourth-Quarter-and-Full-Year-2023/" },
      { text: "Uber Technologies (2025, 5 februarie). Rezultatele T4 și ale anului 2024.", url: "https://investor.uber.com/news-events/news/press-release-details/2025/Uber-Announces-Results-for-Fourth-Quarter-and-Full-Year-2024/" },
    ],
  },
  {
    title: "Legislație și autorități",
    items: [
      { text: "O.U.G. nr. 49/2019 privind activitățile de transport alternativ cu autoturism și conducător auto. Monitorul Oficial al României, nr. 537 din 1 iulie 2019.", url: "https://legislatie.just.ro/Public/DetaliiDocumentAfis/215598" },
      { text: "Autoritatea Rutieră Română. Autorizare: transport alternativ, copie conformă și ecusoane.", url: "https://www.arr.ro/instructiuni-eliberare-documente_doc_738_autorizare_pg_0.htm" },
    ],
  },
];
