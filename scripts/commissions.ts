/** Réconciliation manuelle des commissions : npm run commissions:sync */
import "dotenv/config";
import { reconcileCommissions } from "../src/lib/commissions/reconcile";
import { closeDb, getDb } from "../src/lib/db";

console.log(await reconcileCommissions(getDb()));
await closeDb();
