# DESIGN — Cart (Cart Agent · cartagent.fun)

## ✅ DA fixée : NEO3 (30 nov., test B préféré)
> « mieux la B mais la pillule a rien avoir avec le chariot par contre mais j'aime bien le style »
Image de référence : `design/tests/hero-B-neo3-pilule.webp`.

**Le style validé**
- Titres **énormes en capitales condensées très grasses**, en vert-citron `#C6F432`, avec un mot en blanc.
- **Une lettre remplacée par des coins de visée** (le O de SHOPS).
- Fond noir `#050805` avec des **débris de roche noire** qui flottent.
- **Coins de visée (HUD) vert-citron** autour d'une carte de verre sombre.
- L'objet 3D est en **verre givré blanc + verre citron translucide** qui brille de l'intérieur.

**Ce qui change** : la pilule est remplacée par **le chariot de Cart dans cette même matière** (`[retour 1806]` : l'objet doit être celui du produit). Les colis que l'agent achète peuvent reprendre la même matière (des boîtes mi-givrées, mi-citron).

## Préférence de l'utilisateur : NEO3 (30 nov.)
> « on peux essayé mais mon pref c'est [NEO3] pour ce projet car ça fais agent ia mais va y testons ce que tu ma dit »

**NEO3 mène** : les capitales condensées géantes, le vert-citron sur noir, les coins de visée (HUD), les capsules de verre 3D et les débris noirs texturés. C'est ce qui « fait agent IA ».
**On teste en même temps** la synthèse décrite ci-dessous (chariot éclairé façon COREX, CART géant derrière façon NewExchange) : deux images de hero dans `PROMPTS_CHATGPT.md` (A : synthèse, B : NEO3 pur), à comparer avant de trancher.

## DA proposée : la synthèse des 3 références aimées par l'utilisateur (à tester)
L'utilisateur aime **COREX** (« moi j'aime bien lui »), puis **NewExchange** et **NEO3** (« celle la aussi j'aime bien et elle aussi »).
- COREX : https://www.behance.net/gallery/256470041/COREX-Fintech-Product-Design
- NewExchange : https://www.behance.net/gallery/258073591/NewExchange-Crypto-Exchange-Platform
- NEO3 : https://www.behance.net/gallery/252811617/NEO3-AI-B2C-Crypto-WEB3-UXUI-Product-Design

Captures : `design/references/corex-*`, `newexchange-*`, `neo3-*`.

**Ce qu'elles ont en commun** (c'est donc ce que l'utilisateur aime) : un fond presque noir, **une seule couleur lumineuse**, des **objets 3D brillants éclairés par cette couleur**, et une **typo géante**. Rien de pastel, rien de chargé.

**Ce que Cart prend à chacune**
| Référence | On prend | Pour Cart |
|---|---|---|
| COREX | Les objets 3D sombres découpés par la lumière, le faisceau en diagonale, les fines lignes de construction, le logo en cube isométrique | Le **chariot en métal noir et verre fumé**, éclairé sur ses arêtes. Le logo est un **colis en cube**. Les lignes deviennent les **routes de livraison** |
| NewExchange | **Le mot géant derrière l'objet 3D** (CRYPTO derrière l'ordinateur), le rendu brillant premium | **CART en géant derrière le chariot** dans le hero |
| NEO3 | Les **titres énormes en capitales condensées**, un mot traité à part (contour, ou lettre remplacée par une forme), les **coins de visée (HUD)** autour des cartes, les **capsules de verre 3D** qui flottent | Les titres du site, et les cartes du fil d'achats avec leurs coins de visée. Les capsules deviennent des **colis de verre** qui flottent et s'allument quand un achat part |

**Couleur** : un seul **vert-citron néon `#C6F432`** (NEO3), qui tire vers le vert de COREX, sur noir `#050805`. On lui donne trois intensités : faible pour commandé, moyen pour en route, éclatant pour livré. Textes en blanc cassé `#EEF3E6` et gris `#7D867A`. L'ambre `#F5B14A` est réservé à « en attente de devis ».
**Typo** : titres en **capitales condensées très grasses** (Anton, ou Big Shoulders Display 800, à trancher sur maquette). Sous-titres fins et larges (Outfit 300), texte en Inter, reçus et sommes en IBM Plex Mono.

---

## DA retenue d'abord : COREX, adaptée à Cart (choix de l'utilisateur, 30 nov. : « moi j'aime bien lui »)
Référence : [COREX — Dmytro Leshchenko](https://www.behance.net/gallery/256470041/COREX-Fintech-Product-Design) · captures `design/references/corex-*.jpg`.

**Ce qu'on reprend de COREX**
- **Le noir vert profond**, un **seul vert néon** et une **lumière qui découpe les arêtes** d'objets 3D sombres (verre fumé, métal noir), avec un faisceau de lumière en diagonale dans le hero.
- **Les fines lignes de construction** (grilles isométriques, traits lumineux) autour des objets.
- **Le logo en cube isométrique**. Pour Cart, ce cube devient **un colis**, ce qui donne le logo tout trouvé.
- **Une grande typo fine et large** (titres en graisse légère), quelques **mots surlignés en vert** dans les phrases, et des cartes de verre sombre à bord fin.
- Le calme et le haut de gamme : beaucoup de noir, peu d'éléments, chacun bien éclairé.

**Ce qu'on ne reprend pas** : les maquettes de téléphone et la photo de profil `[retour 1330]`. Le produit vit sur la page.

**Adaptation à Cart : la lumière, c'est l'argent qui part en achats**
- **L'objet signature** : un **chariot de courses en métal noir et verre fumé**, posé dans le noir, ses arêtes éclairées en vert. Un faisceau de lumière le traverse en diagonale, comme le hero de COREX.
- **Le logo** : un colis en cube isométrique, en verre vert lumineux. Sa face avant est découpée en forme de chariot, ou il porte une poignée de chariot (à essayer sur la planche de logos).
- **Les lignes de construction deviennent les routes de livraison** : à chaque achat réel, un trait de lumière part du chariot vers un colis qui s'allume, puis le colis suit sa route jusqu'à « Delivered ».
- **Le fil en direct** : des cartes de verre sombre (objet, prix, coin, reçu Solscan, état du colis). Le vert est faible pour « commandé », moyen pour « en route », éclatant pour « livré ». Une seule couleur, trois intensités.
- **Les mots verts** dans les titres portent les chiffres réels : « The agent spent **$1,240** of creator fees on **86 real things**. »

**Palette (à partir du concept)**
| Rôle | Couleur |
|---|---|
| Fond | noir vert `#050B07` |
| Surfaces | vert très sombre `#0B1A10`, verre `rgba(140,255,190,.04)` à bord `rgba(140,255,190,.12)` |
| Signal | **vert néon `#3BF07D`** (lumière, mots clés, « livré ») |
| Doux | menthe `#A6F5C6` (textes secondaires en vert) |
| Texte | blanc cassé `#E9F2EC`, gris vert `#7F8F86` |
| Alerte | ambre `#F5B14A`, seulement pour « en attente de devis » chez SP3ND |

**Typo** : Outfit 300 / 500 pour les titres grands et fins, Inter pour le texte, IBM Plex Mono pour les numéros de commande, les sommes et les reçus.

**Ton** : calme, précis, sûr de lui. Les chiffres réels font le spectacle.

---

## Les 4 DA proposées avant (30 nov.)
L'utilisateur a demandé le choix entre plusieurs DA, « logique avec le projet », avec les liens. Recherches parcourues : « crypto web design » (24 projets) et « delivery website design » (24 projets).

| | DA | Lien | Ce qu'elle dit de Cart | Adaptation |
|---|---|---|---|---|
| A | **FOXcard** · mascotte 3D à lunettes devant un mot géant, béton, une seule couleur chaude (orange) | https://www.behance.net/gallery/257448253/UXUI-web-design-AI | **Cart est un agent : on lui donne un corps.** Un personnage cool qui fait les courses | L'agent en figurine 3D devant **CART**, un entrepôt en béton, l'orange étiquette `#FF5B1F`, les tickets de caisse en direct |
| B | **KUBIX** · noir et vert acide, titres en pixels, une main en fil de fer 3D, formulaire de livraison façon terminal (« Organize delivery for you ») | https://www.behance.net/gallery/257654885/KUBIX-web-service-for-product-search-and-delivery | **Cart est un robot qui cherche le produit et organise la livraison** : c'est littéralement le sujet de KUBIX. Ambiance machine / agent IA | Une console d'agent : chaque commande s'écrit ligne à ligne comme dans un terminal, la main en fil de fer pose les colis, vert acide sur noir |
| C | **Obra Logistics** · jaune et noir industriel, conteneur levé par une grue, mot géant, rochers | https://www.behance.net/gallery/256763809/Obra-Logistics-Transport-Website | **Cart fait de la vraie logistique** : achats, colis, suivi, livraison. Sérieux et fiable | Un entrepôt jaune et noir : les colis montent à la grue à chaque achat, le compteur de livraisons en très grand |
| D | **posy** · objets 3D doux avec un visage, rose pastel, suivi de commande avec la vraie photo de la livraison | https://www.behance.net/gallery/257619855/posy-Flower-Delivery-App-UIUX-Product-Design-3D | **La mission de Noël et la preuve de livraison** : des jouets qui arrivent, et la photo qui le prouve | Des jouets et des colis en figurines 3D avec un visage, le fil « commandé → en route → livré + photo », couleurs de Noël douces |

Écartées : NoirWave (têtes générées, « fait IA »), Ready to Pay (fintech bleu nuit générique), StacknSnack (photos de food, hors sujet), Cargo Way (maquettes de téléphone), Zion / Vare / Fundedstake (déjà vues pour Tap), les tableaux de bord (froids).
Dans tous les cas : **aucune maquette de téléphone** ; le produit vit sur la page.

---

## Détail de l'option A : FOXcard, adaptée à Cart (proposée par Claude en premier)
Référence : [FOXcard — Ksenia Belinskaia](https://www.behance.net/gallery/257448253/UXUI-web-design-AI) · captures dans `design/references/foxcard-*.jpg` · recherche parcourue : `design/references/behance-recherche-*.jpg` (24 projets).

**Pourquoi celle-là (et pas les autres)**
- C'est la seule de la recherche qui porte un **personnage 3D avec de l'attitude** (le renard à lunettes) : c'est le registre qui a marché pour l'atelier (figurines de Shiny, Autopsy, le capitaine de Tap) et c'est exactement ce qu'il faut à Cart, dont le produit **est** un agent : on lui donne un corps.
- Le procédé fort : **un mot géant qui passe derrière le personnage** (FOX / card coupé par la mascotte), sur un fond **brut et calme** (béton gris, noir) avec **une seule couleur chaude**. Lisible, sérieux, mémorable.
- Écartés : NoirWave (têtes générées roses, « fait IA »), Ready to Pay (fintech bleu nuit générique), Zion / Vare / Fundedstake (déjà pris pour Tap), les tableaux de bord (froids).

**Ce qu'on ne reprend pas** : les maquettes de téléphone et de carte bancaire (rejetées : `retours/2026-11-30_1330_tap_pas-d-app-telephones-moches.md`). Chez Cart, **le produit vit sur la page** : le fil des achats en direct.

## L'idée visuelle forte
**L'agent de Cart, une figurine 3D qui fait les courses**, passe devant le mot géant **CART** ; autour de lui, des colis, des étiquettes d'expédition et des tickets de caisse qui tombent en direct à chaque achat réel.

## Direction artistique
- **Ressenti visé** : un livreur cool et sûr de lui ; on voit tout ce qu'il achète. Sérieux sur les chiffres, drôle par le personnage.
- **Univers** : la logistique, avec des cartons kraft, du scotch, des étiquettes de livraison, des tickets de caisse, des tampons « DELIVERED » et le béton d'un entrepôt. C'est la transposition du béton de FOXcard.
- **Palette (à partir du concept)** :
  - béton clair `#D9D6D0`, béton `#9C9891` ;
  - encre `#141414` ;
  - papier de ticket `#F6F3EC` ;
  - carton kraft `#C79A66` ;
  - **orange étiquette `#FF5B1F`**, l'unique couleur chaude, comme l'orange de FOXcard ; on évite l'orange `#FF9900` d'Amazon ;
  - vert « livré » `#2FBF71`, seulement pour les colis livrés.
- **Typo** :
  - display : une grotesque large et grasse pour le mot géant (Bricolage Grotesque 800 ou Archivo Black, à trancher sur la maquette) ;
  - texte : Inter ;
  - tickets, numéros de commande et sommes : IBM Plex Mono, qui donne l'effet ticket de caisse.
- **Style** : éditorial et brut, de grands aplats, le mot géant, une figurine 3D, des matières réelles (carton, papier, béton). Pas de verre, pas de dégradés violets.
- **Ton des textes** : sec et concret, avec des chiffres réels (« 14 items bought · 9 in transit · 3 delivered »).

## Pages & sections (à détailler au brief)
1. **Hero** : l'agent devant le mot géant **CART**. Le compteur en direct : frais reçus, objets achetés, colis en route, livrés. CTA « List your coin ».
2. **Le fil en direct** : chaque achat tombe comme un ticket de caisse, avec l'objet, le prix, le coin, le lien Solscan du paiement et l'état du colis.
3. **Comment ça marche** : coller son CA, router les frais, choisir sa mission ; l'agent achète chaque heure ; les holders votent.
4. **La mission de Noël** : des jouets pour une collecte, avec la carte des livraisons.
5. **Les coins inscrits**, puis la **page de chaque coin**.
6. **Frais** : 1 % des frais routés pour Cart, le reste en achats.
7. **FAQ** et risques.

## Images ChatGPT (après validation de la DA)
- La **figurine de l'agent** (le personnage, à choisir : livreur humain, animal ou robot ; pas un renard, pour ne pas copier FOXcard), le **hero** (l'agent devant le mot CART dans un entrepôt de béton), les **objets** (carton, étiquette, ticket, tampon DELIVERED).
- Le logo : à décider avec l'utilisateur.
