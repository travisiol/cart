import "server-only";
import { createRequire } from "node:module";
import type * as Pump from "@pump-fun/pump-sdk";

/**
 * Le SDK pump.fun est chargé dans sa version CommonJS (dist/index.js), jamais dans sa version « ESM » :
 * celle-ci est mal empaquetée (pas de "type": "module"), et Node la refuse en ligne
 * (« Cannot use import statement outside a module », constaté sur Vercel le 1er déc.).
 */
const req = createRequire(import.meta.url);
const sdk = req("@pump-fun/pump-sdk") as typeof Pump;

export const { OnlinePumpSdk, PUMP_SDK, feeSharingConfigPda, bondingCurvePda, PUMP_PROGRAM_ID } = sdk;
