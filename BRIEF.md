# BRIEF — Cart (Cart Agent · cartagent.fun · ID-029)

## En une phrase
> **Un agent IA dépense les frais créateur des coins pump.fun en vrais objets sur Amazon, chaque heure, et le site montre tout en direct : l'achat, le reçu on-chain, le colis qui avance, la livraison.**

## Idée d'origine
ID-029 dans [idees/IDEES.md](../../idees/IDEES.md), **8,0/10**, choisie par l'utilisateur : « cart agent j'aime bien aller on part sur cart » (30 nov.).
Fiche de lancement de la session Data : [idees/lancement/ID-029_cart.md](../../idees/lancement/ID-029_cart.md).

## Le problème
1. **Les frais créateur de pump.fun partent en fumée** ou en rachats qu'on ne voit pas. Les mécaniques invisibles retombent (Split ~74 k$, Fireball mort).
2. **Ce qui fait courir aujourd'hui, c'est la dépense réelle et visible.** Rubber Duck achète des canards sur Amazon chaque heure via SP3ND : ~247 k$ en 1 h le 30 nov. Mais c'est **un seul coin, une seule mission**, et ses copies arrivent.
3. **Il n'existe pas encore de plateforme** « frais → achats réels » où n'importe quel coin s'inscrit. Or une mécanique qui devient une plateforme fait 2 à 3 fois mieux (HOLDERS → Basket, Snowball → Memeball).

## La cible
- **Les devs de coins pump.fun** qui veulent une mécanique visible pour leur communauté, sans rien coder.
- **Les holders** qui aiment voir leur coin faire quelque chose de réel et voter pour le prochain achat.
- **Les degens qui suivent le récit** « l'agent qui achète pour de vrai », qui est le récit du moment.

## Fonctionnalités clés (MVP, 1 jour `[F-178]`)
1. **Inscrire un coin** : coller son CA, recevoir son wallet de frais (le dev l'ajoute au partage des frais créateur pump.fun), choisir sa mission dans une liste.
2. **Le robot horaire** :
   - relève les frais reçus et les échange en USDC (Jupiter) ;
   - demande à SP3ND le panier de l'objet choisi, paie (mémo `SP3ND Order: <numéro>`) ;
   - enregistre la commande et son numéro de suivi.
3. **Le vote des holders** : l'agent propose 3 objets pour l'heure suivante, les holders votent en signant avec leur wallet (poids selon le solde, sans transaction).
4. **Le fil en direct** : commande → reçu de paiement (lien Solscan) → suivi du colis → « Delivered », pour toute la plateforme et par coin.
5. **La page de chaque coin** : sa mission, son compteur, ses livraisons, à partager.
6. **Le compteur public** en tête du site : frais reçus, objets achetés, colis en route, livrés, coins inscrits.

## Ce qui le rend différent
- Contre **Rubber Duck** : c'est la plateforme, pas un coin. Ses copies peuvent s'inscrire chez nous.
- Contre **Snowball, Memeball, Split** : même inscription (« colle ton CA »), mais les frais deviennent des **objets réels livrés**, pas des rachats invisibles.
- **Tout est prouvé** : chaque paiement a son reçu on-chain, chaque colis son suivi. **Rien n'est simulé**, jamais. Avant la première commande réelle, le site le dit.
- **1 % seulement** pour la plateforme sur les coins inscrits : presque tout part en achats visibles `[retour 1747]`.

## Pages
- **Landing** (cartagent.fun) : hero, compteur, fil en direct, comment ça marche, mission de Noël, coins inscrits, frais, FAQ.
- **/list** : inscrire son coin.
- **/coin/<CA>** : la page d'un coin.
- Tout se passe sur le site, sans app `[retour 1330]`.

## Tech utilisée
- **SP3ND** (API partenaire : clé + secret, `Idempotency-Key`, paiement USDC avec mémo ; parcours x402 pour agents) : [docs](https://www.sp3nd.shop/partner-api/docs). La clé partenaire est à demander par l'utilisateur.
- **Jupiter** pour échanger les frais SOL en USDC, **Helius** (RPC et webhooks) pour suivre les frais reçus. Une clé propre à Cart `[retour 2026-11-24_2359]`.
- **pump.fun** : partage des frais créateur vers le wallet du coin, à vérifier.
- Serveur : Vercel (fonctions + cron horaire), stockage Upstash comme Shiny.

**À vérifier avant de promettre** (fiche § 5) :
- les vrais frais de SP3ND et les commandes en « Awaiting Review » ;
- les pays livrés ;
- une adresse de livraison qui accepte les colis (collecte de jouets avec liste Amazon publique) ;
- le routage des frais pump.fun.

## Nom et domaine
- **Cart** / « Cart Agent ». Domaine **cartagent.fun** (libre au relevé du 30 nov., à acheter par l'utilisateur ; replis : cartfees.fun, getcart.fun, thecart.fun).
- Ticker à décider avec l'utilisateur ($CART : quelques homonymes sous 3 k$, sans gêne).

## DA
**NEO3**, validée par l'utilisateur, détail dans [DESIGN.md](DESIGN.md) :
- titres géants en capitales condensées vert-citron `#C6F432` et blanc sur noir ;
- coins de visée (HUD), débris de roche noire ;
- objets en verre givré blanc et verre citron ;
- hero = le chariot de verre (`design/tests/hero-B2-neo3-chariot.webp`) ;
- logo = un colis dans quatre coins de visée (`design/logo-final.png`).

## Frais et token (validés, 30 nov.)
- **1 % des frais routés** de chaque coin inscrit pour la plateforme.
- **Token sur pump.fun**, frais créateur : **70 % à la mission vitrine** (des jouets de Noël pour une collecte), **30 % au projet**.

## Calendrier (fiche § 7)
- **1er déc.** : construction, puis **une vraie commande SP3ND de bout en bout** avant toute annonce `[F-122]`.
- **2 déc.** : site et X, posts de préparation.
- **Token le 2 déc. entre 14h et 17h UTC** si la commande test est passée, sinon le 4 déc. (le 3 déc. est pris par Tap et Payday).
- **Du 3 au 5 déc.** : une mission ou un coin inscrit par jour, une photo de livraison dès qu'elle arrive.

## Décisions
- Nom retenu : Cart / Cart Agent (cartagent.fun).
- DA retenue : NEO3 (30 nov.).
- Logo : colis dans quatre coins de visée, version plate citron et blanc sur noir.
- Frais : 1 % des coins inscrits ; token : 70 % mission vitrine / 30 % projet.
