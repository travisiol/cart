# pump.fun : comment les frais partagés arrivent (lu le 1er déc. 2026)

> Sources : https://github.com/pump-fun/pump-public-docs (dépôt mis à jour le 27/11/2026) :
> - `docs/instructions/CREATOR_FEE_SHARING.md`, `SWEEP_FEES.md`, `COLLECT_CREATOR_FEE.md` ;
> - les IDL `pump.json`, `pump_amm.json`, `pump_fees.json` ;
> - le SDK officiel `@pump-fun/pump-sdk` 4.3.1.
>
> Vérifié en lecture sur un vrai coin le 1er déc. : Rubber Duck `7jx6…pump` a une répartition verrouillée, 1 destinataire, et des frais en attente que le SDK sait lire.

## Ce qu'il faut savoir
- **Rien n'arrive tout seul.** Les frais d'un coin en partage attendent chez pump.fun : sur la courbe, dans le pool ou dans le coffre créateur. Quelqu'un doit déclencher la distribution, **et n'importe qui peut le faire**. Elle verse alors la part de chaque destinataire, en SOL, dans la même transaction.
- **Le pipeline**, en une seule transaction (sinon un trade intercalé fait échouer avec l'erreur 6095) :
  1. `sweep_creator_fee` (Pump) ;
  2. si le coin a migré : `sweep_creator_fee` (PumpSwap) puis `transfer_creator_fees_to_pump_v2` ;
  3. `distribute_creator_fees_v2`.

  Le SDK construit le tout : `OnlinePumpSdk.buildDistributeCreatorFeesInstructions(mint, { payer })`.
- **Le wallet destinataire doit déjà exister sur la chaîne** : au moins le loyer minimum, environ 0,00089 SOL. Sinon : erreur 6070 `UnableToDistributeCreatorFeesToUninitializedAccount`.
- **La répartition ne se règle qu'une fois** : `update_fee_shares` passe une seule fois, puis `admin_revoked = true`. Au plus 10 destinataires, somme des parts = 10 000 bps.
  - Un dev qui a déjà réglé sa répartition **ne peut plus nous ajouter**.
  - Une fois qu'on est dedans, **personne ne peut nous retirer**.
  - Seule exception : une reprise du coin par sa communauté (CTO) via pump.fun peut remettre la répartition à zéro.
- La configuration se lit sur la chaîne : PDA `["sharing-config", mint]` du programme `pfeeUxB6jkeY1Hxd7CsFCAjcbHA9rWtchMGdZ6VojVZ`, décodée par `PUMP_SDK.decodeSharingConfig`.

## Ce que fait l'app (`app/lib/server/pump.ts`, `agent.ts`)
- `readSharing(mint, feeWallet)` : la répartition existe-t-elle, notre part (bps), est-elle verrouillée. Elle est affichée sur la page du coin (« Read from the chain »).
- Chaque heure, en mode live, pour un coin dont la répartition nous inclut :
  1. le wallet opérateur ouvre le wallet de frais s'il a moins de 0,001 SOL (il envoie 0,002 SOL) ;
  2. si au moins 0,005 SOL est distribuable, le robot déclenche la distribution, payée par le wallet opérateur.
- En mode simulate, il dit seulement combien il récolterait.
- **Repli** : un dev déjà verrouillé peut envoyer du SOL à la main sur le wallet de frais. Le robot le dépense pareil, car il part du solde.

## Reste à vérifier à la première vraie récolte
- Le minimum distribuable réel. Le SDK renvoie `minimumRequired` : on a lu 650 240 lamports sur Rubber Duck.
- La taille de transaction quand la répartition a beaucoup de destinataires (une table d'adresses peut devenir nécessaire).
- Les coins cotés en USDC plutôt qu'en SOL : la part arrive alors en tokens.
