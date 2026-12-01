# DÉROULÉ — Cart : le site raconte une tournée de l'agent

> Demande de l'utilisateur (30 nov.) : « reflechi aux transitions au deroulé du site etc les animations bref comme dab comme avec tap ».
> Règles tirées des retours : une transition par section `[F-160]`, rien de mort, scroll réversible (remonter remet tout en place, F-168), aucune démarcation visible entre sections, aucun élément qui suit après sa section, aucune maquette de téléphone, texte lisible, images pas agrandies au-delà de leur taille.

## L'idée
Le site **montre une heure de travail de l'agent** : les frais arrivent, l'agent choisit, paie, expédie, livre. Le visiteur fait défiler **la boucle du produit**, pas des paragraphes. Le style NEO3 (capitales géantes vert-citron, coins de visée, verre givré et citron) sert le côté « agent IA » : **les coins de visée sont le regard de l'agent**. Ils se posent sur ce qu'il choisit, verrouillent, valident.

## Les scènes
| # | Section | Ce qu'on voit | Animation et transition | Images (ChatGPT) |
|---|---|---|---|---|
| 0 | **Hero** | « AN AGENT THAT SH[logo]PS FOR REAL », le chariot de verre qui flotte, CTA | À l'arrivée, les lignes du titre montent, les coins de visée du logo se referment sur le « O », le chariot descend et flotte. En descendant, le chariot quitte le hero et rejoint la tournée | Fond rochers + chariot détouré (prompts 1 et 2) |
| 1 | **Compteur** | Frais reçus, objets achetés, en route, livrés, coins inscrits (vrais chiffres, 0 avant la 1re commande) | Les cartes à coins de visée se verrouillent l'une après l'autre | — |
| 2 | **La tournée** (épinglée, 5 temps, scroll lié) | **01 Fees in** : les frais tombent dans le panier, le compteur monte. **02 The agent picks** : 3 objets autour du chariot, le viseur passe de l'un à l'autre et verrouille celui que les holders ont voté. **03 Paid on-chain** : un ticket sort de sous le chariot et s'imprime ligne à ligne, avec le reçu Solscan. **04 Shipped** : le colis tombe dans le panier puis part sur une route lumineuse qui se trace. **05 Delivered** : le tampon DELIVERED tombe | Tout est piloté par le scroll : remonter rejoue à l'envers. Le titre de chaque temps se décode lettre par lettre (effet « machine »). Une barre de 5 segments montre l'avancée. Les exemples sont marqués « example » | Chariot détouré, colis de verre (prompt 3) |
| 3 | **Le fil en direct** | Les vraies commandes ; avant la 1re, un ticket d'exemple marqué comme tel | Le titre se décode ; le ticket s'imprime ; la case « shipped » clignote | — |
| 4 | **Inscrire son coin** | 01 Coller le CA, 02 Router les frais (1 % pour Cart), 03 L'agent fait les courses | Les trois cartes se verrouillent en cascade ; les chiffres géants arrivent d'en bas | — |
| 5 | **Le vote** | Les holders choisissent le prochain achat | Les barres se remplissent, le viseur se pose sur le gagnant | — |
| 6 | **Mission de Noël** | Jouets pour une collecte, 70 % des frais de $CART | Des particules citron tombent comme de la neige dans la section ; les cadeaux montent doucement | Les cadeaux de verre (prompt 4) |
| 7 | **Frais** | 1 % pour Cart, 99 % en vrais objets | Les nombres comptent jusqu'à leur valeur ; le 99 % grossit | — |
| 8 | **FAQ et fin** | Questions, CTA « List your coin » | Le titre se décode, les questions s'ouvrent en douceur | — |

**Le fond** : un seul noir du début à la fin, sans changement de fond entre sections. Les **débris de roche** (prompt 5) flottent en parallaxe lente au premier plan, pour la profondeur, comme sur la référence.

## Animations : les règles
- Les courbes sont des ease-out forts (expo), jamais d'ease-in. Le scroll de la tournée est lié directement (scrub), donc réversible.
- Les arrivées se jouent une fois. Les scènes épinglées se rejouent dans les deux sens.
- Avec le mouvement réduit : pas de scrub, les états finaux sont affichés directement.
- Sur téléphone : la tournée reste épinglée, le texte en haut et le chariot en dessous. Rien ne déborde.

## v2 (1er déc.) — La sortie du hero : une seule scène, un seul chariot
> « la transition entre home page et page 2 est trop visible et pas assez smooth et ça manque encore de personnalisation » (`retours/2026-12-01_1630_cart_jonction-hero-personnalisation.md`).

**Ce qui casse aujourd'hui (captures du 1er déc.)** :
1. La photo du hero s'arrête sur un bord net.
2. La bande d'état est encadrée de deux lignes grises.
3. Un vide noir d'environ 300 px suit la bande.
4. La section 2 montre **un autre chariot** (vu de face, détouré, sans sol ni lumière) que celui de la photo du hero.

**L'idée** : le visiteur ne change pas de page, la caméra **entre dans le magasin de l'agent**.
- **Un décor** : une allée de magasin la nuit, dont les rayons ne sont que des contours de lumière citron (image H1).
- **Un seul chariot**, qui sort de la photo et devient un calque à part.
- **Un sol** où le viseur de l'agent s'allume sous lui (image H3).
- C'est la personnalisation : le magasin de Cart, avec son regard au sol, dans le hero comme dans toute la tournée.

| Temps (scroll lié, réversible) | Ce qui bouge |
|---|---|
| 0 → 30 % | Les 3 lignes du titre sortent en sens opposés (gauche, droite, gauche). Le texte et les boutons descendent en s'effaçant. La bande d'état, sans bordure, est posée en bas du hero comme un tableau de bord, et s'efface aussi. |
| 0 → 100 % | La caméra avance dans l'allée : le fond passe de 1 à 1,35, depuis le point de fuite. Les débris de roche passent plus vite (parallaxe). |
| 20 → 80 % | Le chariot roule vers le centre droit, ses traînées de lumière (dessinées en code) s'étirent. Il se tourne vers nous en trois petits sauts (H2a → H2b → H2c → H2d) ; l'image change en haut de chaque saut, donc le changement ne se voit pas. |
| 70 → 100 % | Le viseur s'allume au sol sous le chariot : les 4 coins glissent et se verrouillent. « 01 FEES COME IN » arrive, les yeux passent à « $ $ ». La tournée commence **sans coupure** : le hero et la tournée forment une seule scène épinglée. |
| Fin de la tournée | L'allée s'assombrit vers le noir sur 40 vh, sans bord, avant le fil en direct. |

**Règles** :
- Aucun bord d'image visible : H1 se fond dans le noir en bas, et le fond n'est jamais coupé par une section.
- Rien ne suit la souris.
- Mouvement réduit : états finaux, fondus seulement.
- Mobile : l'allée est cadrée sur son point de fuite, le chariot au centre sous le texte, même suite de temps.

**Images** : prompts H1 à H3 dans `PROMPTS_CHATGPT.md` (1er déc.).
