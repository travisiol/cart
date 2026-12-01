# Mission « Toys for Christmas » : à qui livrer

Écrit le 1er déc. 2026 par la session Site. **Validé par l'utilisateur le 1er déc.** (« Oui, c'est validé »). Adresse et téléphone ((614) 722-2000, lu sur nationwidechildrens.org) dans `app/.env.local`. Le site dit « a children's hospital in Columbus, Ohio » : le nom de l'hôpital n'est affiché que s'il accepte d'être nommé. **Reste : remplacer les 6 jouets par ceux de sa liste avant de passer ORDER_MODE=live.**

## La proposition : Nationwide Children's Hospital (Columbus, Ohio)

Pourquoi lui :
- Sa page de dons dit qu'il accepte les objets envoyés par Amazon : « Your gifts from our wish list can be accepted via USPS, UPS, Amazon, FedEx, or by drop off. »
- Il publie plus de 30 listes Amazon (salles de jeux, psychologie, frères et sœurs…), donc on sait exactement quoi acheter.
- C'est un hôpital pour enfants reconnu, à but non lucratif (EIN 31-1036370). Une livraison là-bas se vérifie et se raconte facilement sur X.

Adresse (page officielle, lue le 1er déc. 2026) :
- Nationwide Children's Hospital, 630 Children's Drive, Columbus, OH 43205, USA.

Ses conditions :
- **Seulement des objets de ses listes.** « Non-wish list items are often re-directed to other organizations in the community. » Nos 6 jouets actuels ne viennent pas de ses listes : ils iraient quand même à des enfants, mais redistribués ailleurs.
- Uniquement des objets neufs, sans mot personnel, sans étiquette, sans QR code.
- En décembre, l'hôpital a un circuit spécial pour les dons (sa page parle des dépôts « not in December »). Un autre hôpital, Mott, refuse les dons du 23 déc. au 3 janv. : à vérifier pour celui-ci.

Sources :
- https://www.nationwidechildrens.org/giving/ways-to-give/wish-list-for-donations
- https://give.nationwidechildrens.org/site/SPageNavigator/General%20Content/Wish_List_Resources.html
- Liste « Patient Play » (salles de jeux) : https://www.amazon.com/hz/wishlist/ls/1V8OQYAZK703I

## Ce qu'il te reste à faire (5 min)

1. **Valider l'hôpital** (ou en choisir un autre, ou une antenne Toys for Tots).
2. **Ouvrir la liste « Patient Play »** et me coller 6 à 8 liens de jouets entre 15 et 40 $. Amazon interdit aux agents IA de lire ses pages, donc je ne peux pas les relever moi-même. Je refais le catalogue avec.
3. Conseillé : envoyer un mail à l'équipe Child Life de l'hôpital pour prévenir que des jouets de leur liste vont arriver régulièrement, payés par une communauté crypto. Ça évite un refus en décembre, et une réponse de leur part ferait un excellent post.

## Ce que je fais dès que c'est validé

- Je mets l'adresse dans `app/.env.local` (`MISSION_ADDRESSES`), puis dans Vercel. Elle n'est jamais affichée sur le site :

```
MISSION_ADDRESSES={"toy-drive":{"name":"Nationwide Children's Hospital","recipient":"Child Life Department","address1":"630 Children's Drive","city":"Columbus","state":"OH","postalCode":"43205","country":"US","phone":"<numéro de l'hôpital>"}}
```

- Je remplace les 6 jouets par ceux de la liste de l'hôpital.
- Je remplace « Recipient being confirmed » par : « Toys from a children's hospital's own wish list, shipped to the hospital. »
- J'ajoute aux Docs : « Shipped to Nationwide Children's Hospital in Columbus, Ohio, from its public wish list. Cart isn't affiliated with the hospital. »
- Ne jamais présenter l'hôpital comme partenaire tant qu'il n'a pas répondu.

## Catalogue choisi le 1er déc. (l'utilisateur : « choisi toi meme »)
Amazon empêche de lire la liste de l'hôpital, donc les jouets sont pris dans les catégories que sa page demande (jeux éducatifs, pâte à modeler, jeux), tous neufs, vérifiés par SP3ND :
LEGO Classic 10696 (B00NHQFA1I, 21,42 $) · UNO (B07P6MZPK3, 11,69 $) · Play-Doh 10 pots (B00JM5GW10, 7,99 $) · puzzle Ravensburger 100 pièces (B00ARSE6PA, 16,99 $) · Hot Wheels 10 voitures (B0CNJFV6KH, 14,99 $) · Candy Land (B0844NRKT3, 44,99 $).
Risque connu : si l'un n'est pas sur la liste de l'hôpital, il est redistribué à une autre association de Columbus (toujours pour des enfants). Un mail à l'équipe Child Life règle ça.
