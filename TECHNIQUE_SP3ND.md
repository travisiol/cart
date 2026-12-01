# SP3ND : ce qu'on sait de l'API (lu le 30 nov. 2026)

> Sources : https://www.sp3nd.shop/partner-api/docs (Partner API v2) et https://github.com/kent-x1/sp3nd-agent-skill (SKILL.md v1.11.0). Résumé fait par un agent de lecture : **à revérifier dans la doc avant de payer quoi que ce soit**.

## Accès
- Base : `https://us-central1-sp3nddotshop-prod.cloudfunctions.net/<nomDeLaFonction>`.
- En-têtes sur chaque appel : `X-API-Key: sp3nd_...` et `X-API-Secret: sp3nd_sec_...` (aucune signature HMAC documentée).
- `Idempotency-Key` en en-tête sur `createPartnerOrder` (et `idempotency_key` dans le corps, même valeur). Une clé = une tentative ; la garder avant d'envoyer.
- Le serveur décide de tous les montants : prix, frais, total et mémo viennent de SP3ND, jamais de nous.
- Clé obtenue par le tableau de bord partenaire, ou par `POST registerAgent` (agent_name, solana_public_key, contact_email, description → api_key + api_secret affiché une seule fois).

## Le parcours d'une commande (objet physique Amazon)
1. `POST createPartnerCart` : `items: [{ product_url, quantity }]`, plus `ship_to_country` et `ship_to_postal_code` (ou une adresse complète). Réponse : `cart_id`. Un panier expire au bout de 30 min.
2. `POST createPartnerOrder` : `cart_id`, `customer_email`, `shipping_address { name, recipient, address1, address2, city, state, postalCode, country, phone }`, `user_wallet`. Réponse : `order { order_id, order_number, status, checkout_role, pricing_status, requires_manual_quote, payment_ready, quote_revision, quote_expires_at, shipping_options[], selected_shipping_option }`.
3. Si `shipping_options` demande un choix : `POST selectPartnerOrderShippingOption { order_id, shipping_option_id }`.
4. **On ne paie que si `payment_ready === true`.** Sinon (`awaiting_team_quote`, « Awaiting Review »), on attend en relisant la commande.
5. `POST createPartnerTransaction { order_id, sender_address }` : renvoie `amount` (décimal), `currency: "USDC"`, `memo: "SP3ND Order: ORD-…"`, `recipient_address`. Une réponse 200 `confirmed` = déjà payée, ne rien renvoyer.
6. Paiement : une transaction classique signée par notre wallet :
   - un `TransferChecked` USDC (mint `EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v`, 6 décimales) vers le compte USDC associé de `recipient_address` ;
   - un mémo (programme `MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr`) avec le mémo exact.

   Montant converti en texte (10.81 → 10810000), jamais `× 1e6` en nombre flottant.
7. Relire `GET getPartnerOrder?order_id=…` jusqu'à `Paid`, puis Ordered → Shipped → Delivered. **Jamais un 2e paiement tant que la confirmation est en cours.**

## Ce qui n'est pas documenté
- Le numéro de suivi et le transporteur (aucun champ connu).
- Les webhooks : il faut relire les commandes.
- Les frais exacts de SP3ND.
- La liste des pays livrés.
- Les limites de débit.
- Un mode test : il existe des commandes de test, mais la doc ne dit pas comment en créer.

À demander à support@sp3nd.shop ou à vérifier à la première commande.

## Erreurs à gérer
- `ORDER_NOT_PAYMENT_READY` : attendre.
- `ORDER_NOT_PAYABLE` : arrêter.
- `PAYMENT_SETTLEMENT_IN_PROGRESS` : attendre.
- `PAYMENT_SETTLEMENT_UNKNOWN` : ne pas réessayer, garder l'order_id.
- `IDEMPOTENCY_CONFLICT` (409).
- `QUOTE_EXPIRED`, `QUOTE_REVISION_MISMATCH` : relire la commande.
- `CART_EXPIRED`.
- `RATE_LIMITED` : ralentir.
- **Testé le 1er déc.** : `registerAgent` a rendu une clé tout de suite (HTTP 201, sans le formulaire partenaire). Avec elle, `createPartnerCart` marche : prix réel lu sur Amazon, livraison au code postal, `platform_fee` 0, `checkout_role` « direct_payment », `payment_ready` true. Pas encore essayé : `createPartnerOrder` puis le paiement.
- **Commande testée le 1er déc. sans payer** (`node scripts/test-order.mjs`) : createPartnerOrder → 201, `status` « Created », `checkout_role` « direct_payment », `pricing_status` « ready_for_payment », aucun choix de livraison demandé ; createPartnerTransaction → 201, `amount` 8.57 (7,99 $ + taxe de l'Ohio), `currency` USDC, `memo` « SP3ND Order: ORD-… », `recipient_address` 2nkTRv3qxk7n2eYYjFAndReVXaV7sTF3Z9pNimvp5jcp. Seule étape jamais faite : le virement USDC lui-même.
- Vérifier des produits sans rien acheter : `node scripts/check-items.mjs <ASIN> …` (titre, prix, livraison au code postal de la mission). Codes vus : `AMAZON_QUOTE_UNAVAILABLE` (409) quand SP3ND ne sait pas chiffrer l'article.
