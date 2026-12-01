/**
 * Les missions et leur catalogue. Public (renvoyé par /api/missions), sans adresse de livraison.
 * `url` = la page Amazon exacte de l'objet, que SP3ND met au panier. Tant qu'elle est vide, l'objet ne peut pas être commandé :
 * le robot ne propose au vote que des objets commandables dès qu'il y en a au moins 3.
 * `usd` = prix indicatif affiché (le vrai prix vient de SP3ND au moment de la commande).
 * Jouets (1er déc., trouvés par recherche, prix et stock à vérifier) : LEGO Classic 10696, ours LotFancy 14", accessoires de peinture Melissa & Doug,
 * Candy Land (WS Game Company), puzzle Ravensburger Space 100 pièces, Hot Wheels 10 voitures. Le titre public reste générique (pas de marque).
 */
export type Item = { id: string; title: string; url: string; usd: number };
export type Mission = { id: string; name: string; line: string; items: Item[] };

export const MISSIONS: Mission[] = [
  {
    id: "toy-drive", name: "Toys for Christmas", line: "Toys for the kids of a children's hospital in Columbus, Ohio, shipped straight to the hospital.",
    items: [
      // prix réels relevés par SP3ND le 1er déc. 2026 (livraison à Columbus 43205 comprise, frais SP3ND 0) ; le robot garde 25 % de marge
      { id: "bricks", title: "LEGO Classic brick box", url: "https://www.amazon.com/dp/B00NHQFA1I", usd: 21.42 },
      { id: "uno", title: "UNO card game", url: "https://www.amazon.com/dp/B07P6MZPK3", usd: 11.69 },
      { id: "playdoh", title: "Play-Doh 10-pack", url: "https://www.amazon.com/dp/B00JM5GW10", usd: 7.99 },
      { id: "puzzle", title: "Space puzzle, 100 pieces", url: "https://www.amazon.com/dp/B00ARSE6PA", usd: 16.99 },
      { id: "cars", title: "Hot Wheels 10-pack", url: "https://www.amazon.com/dp/B0CNJFV6KH", usd: 14.99 },
      { id: "candyland", title: "Candy Land board game", url: "https://www.amazon.com/dp/B0844NRKT3", usd: 44.99 },
    ],
  },
  {
    id: "food-bank", name: "Food bank", line: "Pantry staples for a food bank.",
    items: [
      { id: "rice", title: "Rice, 20 lb bag", url: "", usd: 20 },
      { id: "pasta", title: "Pasta, 12-pack", url: "", usd: 18 },
      { id: "beans", title: "Canned beans, 12-pack", url: "", usd: 16 },
      { id: "oats", title: "Rolled oats, bulk", url: "", usd: 15 },
      { id: "pb", title: "Peanut butter, 4-pack", url: "", usd: 18 },
    ],
  },
  {
    id: "school-library", name: "School library", line: "Books for a school library.",
    items: [
      { id: "picture", title: "Picture book set", url: "", usd: 25 },
      { id: "chapter", title: "Chapter book box set", url: "", usd: 30 },
      { id: "atlas", title: "Kids' world atlas", url: "", usd: 18 },
      { id: "science", title: "Kids' science encyclopedia", url: "", usd: 22 },
    ],
  },
  {
    id: "animal-shelter", name: "Animal shelter", line: "Food and care for a local shelter.",
    items: [
      { id: "dogfood", title: "Dry dog food, 30 lb", url: "", usd: 40 },
      { id: "catfood", title: "Dry cat food, 16 lb", url: "", usd: 30 },
      { id: "litter", title: "Cat litter, 40 lb", url: "", usd: 20 },
      { id: "blankets", title: "Pet blankets, 6-pack", url: "", usd: 22 },
    ],
  },
];

export const missionById = (id: string) => MISSIONS.find((m) => m.id === id) ?? null;
/** Une mission est ouverte quand au moins 3 objets de son catalogue ont un vrai lien Amazon. */
export const missionReady = (m: Mission) => m.items.filter((i) => i.url).length >= 3;
