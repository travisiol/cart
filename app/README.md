# Cart — l'app (site + robot)

Next.js sur Vercel, stockage Upstash, sur le modèle de Payday. Les pages sont les pages statiques de `../site`, copiées dans `public/` (`npm run page`).

```
npm install
npm run secrets:new   # crée FEE_MASTER_SEED, CRON_SECRET et OPERATOR_SECRET dans .env.local (n'affiche que l'adresse publique de l'opérateur)
npm run dev           # http://localhost:3405
```

## Les pages
- `/` (landing) : la bande d'état affiche les vrais chiffres dès qu'un coin est inscrit, puis on voit les coins inscrits et les vraies commandes.
- `/list` : CA → mission → wallet de frais, avec les vraies règles de pump.fun (répartition réglable une seule fois).
- `/coin/<mint>` :
  - les compteurs ;
  - le vote de l'heure, signé par wallet ;
  - le wallet de frais et **la répartition lue sur la chaîne** (notre part, verrouillée ou non) ;
  - les commandes.
- `/docs` : le fonctionnement heure par heure, où va chaque dollar, qui détient l'argent, comment tout vérifier, les risques, la tech, les données ouvertes, et l'état réel de l'agent.

## Pages ajoutées le 1er déc.
- `/orders` (registre public de toutes les commandes), `/coins` (annuaire des coins actifs, recherche et tri), 404 aux couleurs de Cart (`app/not-found.tsx`).
- Mission jouets : destinataire proposé dans `../MISSION_JOUETS.md`, pas encore validé.

## L'API publique (aussi décrite sur /docs)
- `/api/status` : le mode, le dernier passage et le prochain.
- `/api/stats`, `/api/feed`, `/api/coins` (avec commandes et dollars par coin), `/api/missions`, `/api/coin/<mint>`.
- `/api/orders` : le registre complet, filtres `?coin=` `?status=paid|way|delivered|open`, pages `?offset=`, et `?format=csv`.
- Vérifier la clé SP3ND sans rien acheter : `npm run sp3nd:check` (crée un panier qui expire seul).
- `POST /api/list` et `POST /api/vote`.
- `/api/cron/hour` : protégée par CRON_SECRET.

## Le robot, chaque heure, pour chaque coin
0. **Récolte** (voir [TECHNIQUE_PUMPFUN.md](../TECHNIQUE_PUMPFUN.md)). Il lit la répartition pump.fun du coin. Si elle inclut notre wallet :
   - le wallet opérateur ouvre le wallet de frais si besoin (0,002 SOL) ;
   - il déclenche la distribution quand au moins 0,005 SOL attend.
1. Si une commande attend d'être payée, il essaie de la payer.
2. Il calcule le budget (le SOL au-dessus de 0,02, moins la part de la plateforme, plus l'USDC déjà là) et prend le gagnant du vote de l'heure passée.
3. Si le budget couvre l'objet (+25 % de marge) :
   - il envoie le 1 % ;
   - il échange le reste en USDC avec Jupiter ;
   - il fait le panier et la commande chez SP3ND ;
   - il paie le montant exact avec le mémo, seulement si `payment_ready`.
4. Il relit le statut des commandes ouvertes.

## Garde-fous
- Une seule exécution à la fois (verrou de 50 min).
- Une seule commande par coin et par heure.
- Jamais deux paiements pour une même commande.
- On ne paie que le montant de SP3ND, converti sans nombre flottant.
- 0,02 SOL gardés sur chaque wallet de coin.
- La récolte n'a lieu qu'à partir de 0,005 SOL.
- En mode simulate, rien n'est envoyé et rien n'apparaît dans le fil public.

## Testé en local (1er déc., mode simulate)
- Pages en 1440 et 375 px, sans erreur. Les apparitions finissent toutes visibles.
- Inscription de vrais coins (Fartcoin, Trump Media, Rubber Duck).
- Votes : mauvaise signature, mauvais tour et wallet sans le coin sont refusés.
- Robot : budget et « saving ».
- Répartition pump.fun lue sur la chaîne : Rubber Duck a une répartition verrouillée, notre part est à 0 (normal, ce n'est pas notre coin).
- `next build` passe.

## Pas encore vérifié (demain, avant d'annoncer « c'est en ligne »)
1. **Clés SP3ND** (`SP3ND_API_KEY`, `SP3ND_API_SECRET`, `SP3ND_EMAIL`) : aucun appel encore. Doc : [TECHNIQUE_SP3ND.md](../TECHNIQUE_SP3ND.md).
2. **Le catalogue jouets** a de vrais liens Amazon, trouvés par recherche le 1er déc. :
   - LEGO Classic 10696 ;
   - ours LotFancy 14" ;
   - accessoires de peinture Melissa & Doug ;
   - Candy Land ;
   - puzzle Ravensburger 100 pièces ;
   - Hot Wheels 10 voitures.

   **Prix et stock à vérifier.** Les autres missions n'ont pas encore de liens.
3. ~~Adresse de livraison et catalogue~~ : faits le 1er déc. (voir ../MISSION_JOUETS.md). Commande SP3ND testée jusqu'aux instructions de paiement (scripts/test-order.mjs). Reste le premier vrai paiement.
4. **Le wallet opérateur** (adresse affichée par `npm run secrets:new`) : à approvisionner avec environ 0,1 SOL.
5. **Une vraie récolte et une vraie commande** de bout en bout `[F-122]`, sur le coin $CART une fois lancé (sa répartition doit inclure son wallet de frais) :
   - `ORDER_MODE=live`, puis vérifier la récolte, le 1 %, le swap, la commande, le paiement, Paid puis Ordered ;
   - SP3ND ne documente aucun champ de suivi : le robot garde tout champ dont le nom contient « track » ou « carrier ».

## Mise en ligne (Vercel)
- Variables : tout `.env.local.example`. Copier `FEE_MASTER_SEED` et `OPERATOR_SECRET` **à l'identique** depuis `.env.local`, et les sauvegarder.
- Upstash Redis : `UPSTASH_REDIS_REST_URL` et `UPSTASH_REDIS_REST_TOKEN`.
- Robot horaire : utiliser cron-job.org, car le plan gratuit de Vercel n'a qu'une tâche par jour. `GET https://<site>/api/cron/hour` à :02 chaque heure, avec `Authorization: Bearer <CRON_SECRET>`.
- `PLATFORM_WALLET` : il reçoit le 1 % et les 30 % du coin du projet. Jamais affiché `[F-073]`.
- `CART_MINT` : le mint du coin du projet, une fois lancé.
