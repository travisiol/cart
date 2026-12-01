# SUIVI — Cart (Cart Agent · cartagent.fun, ID-029)

> Le carnet de bord du projet, tenu par la session qui travaille dessus.
> Les retours **propres à ce site** sont notés ici. Ceux qui servent aussi aux autres projets vont dans [retours/](../../retours/README.md) (un fichier par retour), avec une ligne ici qui pointe vers le fichier.

## Statut
- **Étape :** 💡 idée · 📝 brief · 🎨 design · 🛠️ build · 🔁 review · ✅ validé · 🚀 en ligne
- **En ligne :** _(adresse)_
- **Port du serveur local :** 3405
- **Reste à faire :** …

## Journal des retours
Une ligne par retour, la plus récente en haut. `E` = l'utilisateur l'a dit (explicite) · `H` = hypothèse de Claude, à confirmer.

| Date | E/H | Validé / rejeté | Ce qu'on en fait | Partagé |
|---|---|---|---|---|
| 2026-12-01 | H | Second regard sur les nouvelles pages : 6,3 puis 6,7/10.

Corrigé (3 passes) :
- inscription réservée aux vrais coins pump.fun (courbe détenue par le programme pump.fun : un faux positif sur USDC a été trouvé et corrigé) ;
- coin « unclaimed » tant que son dev n'a rien routé ; mission modifiable jusque-là ;
- vote ouvert seulement pour un coin actif ;
- seuls les coins actifs comptent sur la landing ;
- barre d'état de l'agent (mode test) sur List, Coin et Docs ;
- missions sans catalogue grisées « Opens soon » ;
- avertissement « la répartition ne se change qu'une fois » avant le bouton ;
- argent en attente et prochain objet sur la page coin ;
- prix sur les options ;
- petits boutons au dessin du site ;
- chariot qui réagit sur List, sur Coin et dans « One hour » des Docs ;
- moins de tics (puces, numéros, capitales) ;
- textes honnêtes : collecte « recipient being confirmed », « 99 % go to orders », « once the agent is live », clés « derived from one server secret ».

Pas encore renoté après la 3e passe. Restent à travailler pour viser 9 :
- nombre de tailles de police ;
- une animation forte sur l'arrivée du wallet de frais. | — |
| 2026-12-01 | E | « va y c bon continue le site cart » puis « ameliore le comme tu peux niveau tech que y'a derriere doc pour donner de la trust aux users comprension general etc etc » | En cours :
- page Docs (fonctionnement de l'agent, où va chaque dollar, comment tout vérifier soi-même, ce qui peut mal tourner, données publiques) ;
- état public de l'agent (dernier passage) ;
- coins inscrits sur la landing ;
- vrais liens Amazon du catalogue jouets ;
- vérification du versement des frais partagés pump.fun. | — |
| 2026-12-01 | E | « tu vas creer tout le reste du site et la tech qui va derriere et demain je t'enverrais les clés et le reste » | App construite dans `app/` (Next.js + Upstash, modèle Payday) :
- pages `/list` et `/coin/<mint>` ;
- API inscription, vote signé, fil, compteur ;
- robot horaire (frais → 1 % → USDC → commande SP3ND → paiement avec mémo) ;
- landing branchée sur les vrais chiffres.

Testé en local en mode simulate (inscription d'un vrai coin, refus des faux votes, robot), en 1440 et 375 px ; `next build` passe. Doc SP3ND dans `TECHNIQUE_SP3ND.md`.

Reste pour demain (`app/README.md`) :
- clés SP3ND ;
- liens Amazon du catalogue ;
- adresse de la collecte ;
- vérifier si les frais pump.fun doivent être réclamés ;
- une vraie commande de bout en bout ;
- Vercel, Upstash et cron-job.org. | — |
| 2026-12-01 | E | « je veux 20 post pour shiny mtn » : fait dans `projets/Packs/X_PLAN_SHINY_1DEC.md`. Les 20 posts « compte Shiny / Vigil » pour Cart (`X_PLAN_COMPTE2.md`) restent disponibles pour un 2e compte. | — | — |
| 2026-11-30 | E | « c'est bon j'ai fais […] tres bonne façon de faire la presentation du projet avec les post et les images du projet » | Posts lancés par l'utilisateur. Méthode validée : posts prêts à copier, visuels faits depuis le site (captures 1600×900, compositions), prompts ChatGPT entre parenthèses seulement pour ce qui manque. | [retours/2026-11-30_2330_cart_posts-x-avec-images-du-projet.md](../../retours/2026-11-30_2330_cart_posts-x-avec-images-du-projet.md) |
| 2026-11-30 | E | « garde mais la donne moi juste les post X a l'avance […] j'en veux 20 qui presente le projet en disant qu'il arrive demain […] sans donner le nom du site […] faut engager les gens aussi au maximum […] si tu veux que je genere une image avec chatgpt aussi tu le met entre parenthese avec le prompt » | Ticket #0001 gardé tel quel. 20 posts écrits dans `X_PLAN_12H.md` (du 30 nov. 23:15 à la sortie ; lien seulement au post 20, en 1re réponse). Visuels : 12 images prêtes dans `x/` (captures 1600×900 du site et compositions sur noir) et 5 prompts ChatGPT (P-X1 à P-X5, dans PROMPTS_CHATGPT.md). `x/x-fees.png` écartée (compteur d'illustration, pas un vrai chiffre). | — |
| 2026-11-30 | H | Second regard après B, G et les boutons : 7,4/10. | Corrigé :
- temps 3 : chariot entier et décalé à droite, reçu à gauche ;
- débris sous le texte, le débris gauche réduit (testé en 1366×768) ;
- flèche → sur les boutons, ↓ seulement dans le hero ;
- l'expression change au sommet du sursaut, avec un tassement ;
- faux liens « ↗ » et phrase « Nothing in the live feed is simulated » retirés.

Restent :
- le ticket #0001 a l'air d'un vrai achat sans l'étiquette EXAMPLE (F-136 contre le retour de ce soir, à trancher par l'utilisateur) ;
- les libellés mono en capitales partout (F-083) ;
- `og:image`, liens X / CA / pump.fun ;
- la bande d'état, trop « fiche technique ». | — |
| 2026-11-30 | E | « et ameliore les boutons la ils sont moche » | Boutons refaits : plein citron à coins coupés + flèche dans un carré noir qui glisse au survol ; fantôme dessiné par les 4 coins de visée du logo (ils s'agrandissent au survol) ; pleine largeur sur mobile. Testé 1440 et 375. | [retours/2026-11-30_2251_cart_boutons-plats-moches.md](../../retours/2026-11-30_2251_cart_boutons-plats-moches.md) |
| 2026-11-30 | E | « retire partout ou y'a marqué demo etc et launches on pump.fun · Dec 2 » + « ici aussi les dates de launch etc retire » | Pastille du hero retirée, étiquettes « EXAMPLE » remplacées (ONE HOUR OF WORK, HOURLY RUN, EVERY ORDER, IN PUBLIC), dates retirées de la bande d'état (refaite : Runs · every hour / Pays in · USDC on Solana / Receipts · all public / Mission), de la FAQ et de la section liste. Gardé : « until December 24 » (fin de la mission, pas une date de lancement). | [retours/2026-11-30_2250_cart_pas-de-demo-ni-de-date-de-lancement.md](../../retours/2026-11-30_2250_cart_pas-de-demo-ni-de-date-de-lancement.md) |
| 2026-11-30 | E | Planche B (6 expressions) et débris G envoyés, déjà détourés (`design/B-expressions.webp`, `design/G-debris.png`) | Planche découpée en 6 chariots calés au pixel (`site/img/cart-neutral/money/target/paid/move/happy.webp`). Le chariot de la tournée change d'yeux à chaque moment : $ $ quand les frais tombent, viseur pendant le vote, coches quand c'est payé, >> pendant la livraison, ^ ^ à la fin, avec un petit sursaut à chaque changement. Débris en deux groupes (`debris-l/r.webp`) au premier plan des coins bas de la tournée, qui montent au scroll. Le chariot tiré du hero (`cart-run.webp`) n'est plus utilisé. | — |
| 2026-11-30 | H | Bug trouvé en rouvrant l'aperçu : si la scène n'a pas encore de taille au chargement, la route se calculait avec des valeurs vides et l'erreur arrêtait le script. | `measure()` attend que la page soit mise en page (remesure au refresh), `site.js?v=4`. Plus d'erreur en console. | — |
| 2026-11-30 | E | « voici le reste des images » : pièces (C), objets du vote (D), colis (E), chariot de Noël (F), déjà détourés. Sources dans `design/`. | Découpés en fichiers web (`site/img/coin-1…6`, `vote-*`, `parcel`, `cart-noel`) et intégrés : les pièces tombent en tournant dans le panier (temps 1), les 3 objets en arc au-dessus du chariot avec le viseur (temps 2), le colis de verre sur la route (temps 4), le chariot de Noël dans la mission. Le chariot de la tournée est tiré de l'image du hero (détouré par la lumière, colis volant effacé) en attendant la planche B. Testé 1440 et 375. Manquent : B (expressions) et G (débris). | — |
| 2026-11-30 | E | Image du test A envoyée sans commentaire (`design/tests/perso-A-chariot-visiere.webp`) | Lecture de Claude (H) : le personnage marche (visière à deux yeux, pose qui s'élance, traînées de lumière, colis qui vole) et le noir est le même que la page. Posée telle quelle en fond du hero (`site/img/hero-agent.webp`, glisse depuis la droite à l'arrivée, parallaxe au scroll), testée 1440 et 375. Prompt B (planche des expressions) prêt. | — |
| 2026-11-30 | E | « sur la page d'accueil retire le chariot a droite c'est super moche et sur la 3 aussi […] mais sinon les animations super sympa je trouve maintenant faut mettre de la personnalité dans le design donc allons y pr les images » | Chariot provisoire retiré du hero et de la tournée (emplacement vide jusqu'à l'image détourée). Animations validées. Personnalité : le chariot devient un personnage, avec un petit écran-visière qui montre ses yeux et change d'expression à chaque temps de la tournée. Prompts écrits dans PROMPTS_CHATGPT.md (test du personnage d'abord). | [retours/2026-11-30_2041_cart_image-provisoire-moche-animations-validees.md](../../retours/2026-11-30_2041_cart_image-provisoire-moche-animations-validees.md) |
| 2026-11-30 | E | « le carré faut qu'il sois aussi gros que les lettres sinon ça rend mal » | Logo recadré au ras du dessin (`site/img/logo-mark-tight.png`) et calé sur la hauteur des capitales d'Anton (0,86 em). | [retours/2026-11-30_2040_cart_logo-dans-le-titre-taille-des-lettres.md](../../retours/2026-11-30_2040_cart_logo-dans-le-titre-taille-des-lettres.md) |
| 2026-11-30 | E | « le vrai logo tu peux aussi le mettre ici ça serais stylé » (le « O » de SHOPS) + « sur la page d'accueil y'a un bug je vois l'autre image derriere » + « reflechi aux transitions au deroulé du site […] comme avec tap » | Logo détouré (`site/img/logo-mark.png`) placé dans le « O » du titre, il se referme à l'arrivée. Reste du « S » de l'image B2 effacé dans `cart-provisoire.webp` (provisoire jusqu'aux vraies images). Déroulé écrit (`DEROULE.md`) et construit : **la tournée de l'agent**, scène épinglée en 5 temps liés au scroll (frais qui tombent, viseur qui verrouille l'objet voté, reçu imprimé, colis sur une route qui se trace, tampon DELIVERED), titres décodés, cartes à coins de visée qui se verrouillent, neige citron sur la mission, chiffres qui comptent. Testé 1440 et 375, réversible en remontant. Code dans `site/js/site.js`. **Second regard (2 passes, 6,3 puis 7,25/10)**, corrigé :
- la page passe de 12 000 à 9 100 px ; vote et cartes numérotées retirés (le vote est dans le temps 2) ;
- plus de texte brouillé ;
- une transition propre à chaque section : ticket qui sort d'une fente, flèches qui se tracent, fond qui verdit sur la mission, barre 99/1 qui se partage, plus une barre 70/30 pour $CART qui supprime la contradiction des frais ;
- scène synchronisée sur la timeline ;
- plus de flash au chargement ;
- barre mobile ;
- FAQ « How do I list my coin? ».

H, reste pour atteindre 9 et dépend des images :
- les temps 1 et 2 de la tournée (pièces qui tombent, 3 objets de verre autour du chariot à la place des cartes) ;
- le visuel signature et l'`og:image` ;
- le lien X (handle à donner). | — |
| 2026-11-30 | E | « en haut a droite » (planche `design/logo-v2-4-versions-couleur.webp`) | **Logo final** : version plate, coins de visée vert-citron + colis blanc sur noir. Découpé dans `design/logo-final.png` (1024) et `site/img/logo-512/256/64.png` + `favicon.png`. | — |
| 2026-11-30 | E | « le 7 vas bien avec le header que je t'i enviyé en plus » (planche `design/logo-v1-9-concepts-nb.webp`) | Logo retenu : **n° 7**, un colis isométrique dans quatre coins de visée (HUD). Prompt de la planche de 4 versions en couleur écrit (matière du hero : verre givré blanc + verre citron, coins citron sur noir). | — |
| 2026-11-30 | E | « Oui, le logo » (après l'image B2) | Hero B2 validé comme direction (`design/tests/hero-B2-neo3-chariot.webp`) ; sur le site, les colis apparaîtront dans le panier à chaque achat réel. Prompt de la planche de 9 logos en noir et blanc écrit (méthode F-031), la version verre givré + citron viendra après le choix. | — |
| 2026-11-30 | E | Image B2 envoyée (`design/tests/hero-B2-neo3-chariot.webp`), sans commentaire | Lecture de Claude (H) : le chariot en verre givré et verre citron colle au style et dit enfin Cart. Mais le panier est vide (les 3 colis demandés manquent) et le chariot est posé au lieu de flotter. Avis de l'utilisateur demandé avant le logo. | — |
| 2026-11-30 | E | « mieux la B mais la pillule a rien avoir avec le chariot par contre mais j'aime bien le style » (test B, `design/tests/hero-B-neo3-pilule.webp`) | **DA fixée : NEO3** (titres géants condensés vert-citron et blanc, coins de visée, débris noirs, verre givré + verre citron). La pilule est remplacée par un **chariot dans la même matière** (prompt B2). | [retours/2026-11-30_1806_cart_objet-3d-lie-au-produit.md](../../retours/2026-11-30_1806_cart_objet-3d-lie-au-produit.md) |
| 2026-11-30 | E | « on peux essayé mais mon pref c'est [NEO3] pour ce projet car ça fais agent ia mais va y testons ce que tu ma dit » | NEO3 mène (« fait agent IA »). Deux prompts de test du hero écrits dans PROMPTS_CHATGPT.md : A synthèse (chariot éclairé + CART géant + touches NEO3), B NEO3 pur. À comparer. | — |
| 2026-11-30 | E | « [NewExchange] celle la aussi j'aime bien et elle aussi [NEO3] » | Les 3 références aimées (COREX, NewExchange, NEO3) ont le même socle : fond presque noir, une seule couleur lumineuse, objets 3D brillants, typo géante. Synthèse proposée : chariot 3D éclairé (COREX), CART géant derrière (NewExchange), titres en capitales condensées + coins de visée + colis de verre flottants (NEO3), vert-citron néon `#C6F432`. À valider. | — |
| 2026-11-30 | E | « https://www.behance.net/gallery/256470041/COREX-Fintech-Product-Design […] moi j'aime bien lui » | **DA retenue : COREX** (noir vert, un seul vert néon, objets 3D sombres découpés par la lumière, lignes de construction, logo cube). Adaptée : chariot en métal noir et verre fumé éclairé en vert, logo = colis en cube isométrique, routes de livraison en traits de lumière, fil des achats en cartes de verre (vert faible / moyen / éclatant = commandé / en route / livré). Détail dans DESIGN.md. | — |
| 2026-11-30 | E | « laisse moi le choix entre plusieurs DA de façon a ce que ce sois aussi logique avec le projet et envoie les liens » | 4 DA proposées avec leurs liens Behance (FOXcard, KUBIX, Obra Logistics, posy), chacune reliée à une facette de Cart. Tableau dans DESIGN.md, captures dans `design/references/`. | — |
| 2026-11-30 | E | « il faut choisir une DA ici » + lien Behance (recherche « crypto web design ») | 24 projets parcourus. DA retenue : **FOXcard** (mascotte 3D avec de l'attitude, mot géant derrière le personnage, béton et une seule couleur chaude), adaptée à Cart : l'agent est une figurine 3D qui fait les courses, univers logistique (carton kraft, étiquettes, tickets de caisse), orange étiquette `#FF5B1F`. Sans maquettes de téléphone. Détail dans DESIGN.md, captures dans `design/references/`. | — |
| AAAA-MM-JJ | E | 👎 « citation » | … | `retours/AAAA-MM-JJ_HHMM_projet_sujet.md` ou — |

## Décisions
- 2026-11-30 — Logo : concept n° 7, version plate citron + blanc sur noir (`design/logo-final.png`).
- 2026-11-30 — DA : **NEO3** (test B préféré ; COREX et NewExchange restent des références secondaires).
- 2026-11-30 — Frais : 1 % des frais routés des coins inscrits (« non c'est trop 10% tu met 1% », relayé par le chef d'atelier).
- 2026-12-01 — E — « fais tout adresse register etc etc tout moi je t'envoie la clé spend » : registre public de toutes les commandes (/orders), annuaire des coins (/coins), page 404, adresse de livraison de la mission jouets à trouver ; l'utilisateur envoie la clé SP3ND.
- 2026-12-01 — H — Fait : /orders (registre, filtres statut et coin, CSV, totaux ; vide = « ce que chaque ligne contiendra », jamais de fausse ligne), /coins (annuaire des coins actifs, recherche, tri, vide expliqué), 404 « Not on the shelf » (app/not-found.tsx, vrai code 404), nav Coins · Receipts · Docs partout, lectures groupées (MGET) pour le registre. Destinataire jouets proposé dans MISSION_JOUETS.md (Nationwide Children's, Columbus : accepte les envois Amazon, mais seulement les objets de ses listes) : à valider. Amazon bloque la lecture des listes par un agent : l'utilisateur doit donner les liens. Clé SP3ND : emplacements vides dans app/.env.local + `npm run sp3nd:check` (panier seul, aucun achat).
- 2026-12-01 — H — Second regard /orders, /coins, 404 : 6,3 → 7,4/10, puis corrigé (navigation mobile en barre défilante sur toutes les sous-pages, statuts à 4 intensités de citron et ambre réservé au devis, reçu vierge à la place de la grille de définitions, places libres sur /coins, titres en deux tons, labels ≥ 12 px, « test mode » retiré du site public). Pas renoté après la dernière passe.
- 2026-12-01 — E — « Oui, c'est validé » : destinataire de la mission jouets = Nationwide Children's Hospital, 630 Children's Drive, Columbus, OH 43205 (voir MISSION_JOUETS.md). Reste : les liens des jouets de sa liste « Patient Play », à donner par l'utilisateur.
- 2026-12-01 — E — « la clé spend il faut attendre une validation donc faut trouver autre chose » : recherche d'une autre voie. Crossmint : l'achat Amazon n'est plus documenté (pages 404) et la production passe par l'équipe commerciale, donc écarté. Cartes cadeaux Amazon (Cryptorefills, Bitrefill) : pas de livraison automatique, donc écartées. Piste retenue : POST /registerAgent de SP3ND (skill officiel sp3nd.shop/skill.md), qui rend une clé et un secret tout de suite, sans passer par le formulaire de partenaire. Non vérifié : est-ce qu'elle paie avant validation ? À essayer avec l'accord de l'utilisateur (création d'une clé + e-mail de contact).
- 2026-12-01 — E — « Oui, crée-la » + e-mail de contact donné par l'utilisateur : agent SP3ND créé par POST /registerAgent (HTTP 201, identifiant agent_271d…5776, wallet déclaré = wallet opérateur 4Lep…Wxy4). Clé et secret dans app/.env.local, jamais affichés. Test sans achat (npm run sp3nd:check) : panier accepté, boîte LEGO 10696 à 21,42 $, livraison gratuite à Columbus 43205 (6-8 déc.), frais SP3ND 0, payment_ready true. Pas encore testé : une vraie commande payée.
- 2026-12-01 — E — « fais les test toi meme et choisi toi meme » : catalogue jouets choisi par Claude dans les catégories que l'hôpital demande (jeux éducatifs, pâte à modeler, jeux de société), chaque jouet vérifié par SP3ND (prix réel, livraison gratuite à 43205) : LEGO Classic 21,42 $, UNO 11,69 $, Play-Doh 10 pots 7,99 $, puzzle 100 pièces 16,99 $, Hot Wheels 10 voitures 14,99 $, Candy Land 44,99 $. Écartés : peluche (souvent refusée par les hôpitaux), set d'accessoires d'atelier de peinture (54,99 $), Kinetic Sand et UNO Retro (SP3ND : devis Amazon indisponible). Commande test complète sans paiement : ORD-1796116327006, Play-Doh, 8,57 $ taxes comprises, checkout direct, instructions de paiement reçues (USDC + mémo vers le trésor SP3ND). Robot en mode test : tourne sans erreur ; ajouté : un coin dont la mission n'est pas ouverte attend au lieu de viser un objet. Le prix du ticket de la landing (LEGO) passe de 34,99 $ au prix réel.
- 2026-12-01 — E — « Oui, c'est envoyé » (10 USDC + 0,1 SOL vers le wallet opérateur) : vérifié sur la chaîne juste après, rien n'est arrivé sur 4Lep…Wxy4 (0 SOL, aucun compte USDC, aucune transaction). Paiement de la commande test préparé : app/scripts/pay-order.mjs, que l'utilisateur lance lui-même (Claude n'envoie pas de crypto) ; il demande de taper PAYER. Commande ORD-1796116327006 toujours payable (8,57 $).
- 2026-12-01 — E — « c'est bon fais fonctionné j'enverrais apres » : vérification complète ajoutée (npm run preflight : réglages, Solana, wallet opérateur, SP3ND, Jupiter, pages, missions, robot protégé) → rien de bloquant ; points d'attention : 0 SOL sur l'opérateur, PLATFORM_WALLET vide (la part de 1 % n'est pas prélevée), CART_MINT vide, Upstash à créer pour la mise en ligne. Build de production OK. Vercel CLI connecté ; pas de dépôt git ni de gh.
- 2026-12-01 — E — « non pas encore » (mise en ligne) ; « je pense qu'on peux ameliorer la premiere page de cart avec chatgpt car la transition entre home page et page 2 est trop visible et pas assez smooth et ça manque encore de personnalisation je trouve » → refaire la jonction hero → section 2 avec des images ChatGPT, et personnaliser davantage. Voir retours/2026-12-01_1630_cart_jonction-hero-personnalisation.md.
- 2026-12-01 — H — Reçu 5 images sur 6 (design/H2a à H2d, H3). Les 4 chariots sont détourés proprement et cohérents ; recadrés à la même taille et sur la même ligne de sol que les chariots de la tournée (site/img/turn-1, 2, 3, turn-front). Suite retenue : H2a → H2b → H2d → expression neutre. H2c, vu de face, va trop loin dans la rotation : il est mis de côté. H3 (viseur sur noir) est prêt pour un fondu en mode screen. Il manque H1, l'allée.
- 2026-12-01 — H — Sortie du hero recodée en une seule scène : allée fixe (H1) où la caméra avance (zoom de 1 à 1,32), chariot unique qui se tourne en 3 sauts (H2a, H2b, H2d) puis passe la main au chariot de la tournée (mesuré : même image, même place à 2 px près, en 1440, 1280 et 375), viseur H3 au sol qui se verrouille. Les lignes du titre sortent en sens opposés. La bande d'état passe dans le hero, sans bordures. Plus de vide ni de bord. L'allée s'éteint à la fin de la tournée.
- 2026-12-01 — E — « les roches au debut sont pas les bienvenue je trouve car ça fais trop d'animation » : calque des roches qui montent au premier plan retiré (markup, styles, animation). Les petites roches fixes de l'image de l'allée restent. Voir retours/2026-12-01_1800_cart_pas-de-debris-animes.md.
- 2026-12-01 — H — Second regard sur la sortie du hero : 6,9/10. Passation du chariot jugée propre. Corrigé ensuite, sans nouvelle note : menu retiré pendant la sortie du hero (plus de bandeau flou), textes du hero qui partent net, titre 01 qui arrive plus tôt, petits sauts plus discrets (6 px), petits textes de la scène lisibles sur les rayons (ombre sombre), « SCROLL » retiré, le 2e « List your coin » du premier écran devient « How it works ». Mobile : chariot entier dès le premier écran (bande d'état cachée dans le hero), voile sombre derrière le texte de la tournée. Reste relevé : le lime partout ne porte plus de sens ; « ONE HOUR OF WORK 01 / 05 » et la barre en 5 segments font gabarit.
- 2026-12-01 — E — (capture de la liste « Runs · every hour / Pays in · USDC on Solana / Receipts · all public / Mission · Toys for Christmas ») « non ça c'est de trop ici je trouve » : liste d'état retirée du hero (markup, styles, animation).
- 2026-12-01 — E — « et les roche a droite aussi » : roches effacées de l'image de l'allée (design/H1-sans-roches.webp, sol reconstitué) ; plus aucune roche sur la landing.
- 2026-12-01 — E — (captures des temps 02, 03, 04 et du fil en direct) « c'est dommage ici les carré autour des produit sont mal cadré et on vois mal des texte etc car c'est jaune sur jaune faudrais ameliorer ça sur le 2eme le ticket est pas tres original a la da du site faut chnger ça et sur le 3 aussi c'est jaune sur jaune le colis donc faut faire gaffe et le 4 la liste est pas original aussi faudrais lameliorer sinon le reste ça va » → 02 : cadres justes autour de chaque produit, produits et textes sur la zone sombre ; 03 : reçu refait dans la DA ; 04 : colis et route hors des rayons ; fil en direct : suivi du colis à refaire. Le premier écran est accepté (« sinon le reste ça va »). Voir retours/2026-12-01_1900_cart_jaune-sur-jaune-et-composants-generiques.md.
- 2026-12-01 — H — Fait suite au retour sur la tournée. 02 : les 3 produits en colonne dans la zone sombre à gauche du chariot (image + nom en ligne sur ordinateur), le viseur encadre exactement l'image du produit, légendes sur fond sombre. 03 : reçu refait (verre teinté, coins de visée, bord perforé, logo, total en lime, sceau rond PAID / ON-CHAIN qui tombe dessus). 04 : le chariot se range à droite, la route part à gauche dans le noir, étiquettes sur fond sombre (mobile : route décalée pour ne pas couper « IN TRANSIT »). 05 : tampon DELIVERED dans le noir. Fil en direct : ligne de suivi à losanges qui s'allument, étape en cours qui pulse avec le colis, ticket dans la même matière que le reçu. 1440 et 375 vérifiés, aucune erreur. Pas de second regard sur ces corrections.
- 2026-12-01 — E — « Oui, validé » : landing v2 validée (sortie du hero en une scène, allée, chariot qui se tourne, tournée corrigée : vote, reçu, colis, suivi du colis).
- 2026-12-01 — E — « verifie si tout marche bien si les gens peuvent bien connecter leur coin pour mettre les fees en commande etc etc si tout fonctionne tu me dit et on creera le git et push sur vercel » → essai de bout en bout (app/scripts/e2e-check.mjs) : un vrai coin pump.fun récent ($Mochi) est inscrit et reçoit son wallet de frais, sa page lit son partage sur la chaîne ; refus OK (token hors pump.fun, adresse invalide, mission fermée, vote avant activation) ; vote sur coin actif (local) : signature fausse et wallet sans tokens refusés ; page List testée dans un navigateur (CA → mission → wallet affiché) ; récolte des frais pump.fun et échange SOL → USDC acceptés par la chaîne en simulation ; commande SP3ND déjà testée jusqu'au paiement. Deux vieux fichiers locaux de test (USDC inscrit avant le contrôle) effacés. Non testable sans tiers : l'ajout du wallet dans le partage pump.fun (wallet du dev), le vote positif (wallet holder), le premier vrai paiement (fonds).
- 2026-12-01 — E — « Oui, vas-y » (git + Vercel) : dépôt git créé dans projets/Cart (branche main, commit 352c77b, 207 fichiers ; exclus : .env.local, .vercel, node_modules, .next, app/.data, x/). Projet Vercel travios-projects/cart créé (racine app), 8 réglages copiés en Production sans affichage, ORDER_MODE=simulate. Build de prévisualisation réussi sur Vercel. En attente de l'utilisateur : le dépôt GitHub vide « cart » et la base Upstash (Vercel → Storage).
- 2026-12-01 — E — Dépôt GitHub fourni (https://github.com/travisiol/cart.git) : code poussé sur main, dépôt relié au projet Vercel, racine du projet réglée sur `app`. Reste : la base Upstash (Vercel → Storage), puis le premier déploiement en production.

## Posts X (rempli par le skill bilan-predictions, stats à +24 h)
| Date | Post (début) | Visuel | Vues | Likes | Reposts | Réponses | Leçon |
|---|---|---|---|---|---|---|---|
