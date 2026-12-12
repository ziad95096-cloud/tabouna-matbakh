/* بيولّد menyu-akhir.json من البذرة.
   TODO: يتحول لخطوة تلقائية على آخر منيو محفوظ في KV (GitHub Action أو أمر نشر). */
import { writeFileSync } from "node:fs";
import { BIDAYA } from "../functions/_lib/bidaya.js";

writeFileSync("menyu-akhir.json", JSON.stringify({ asnaf: BIDAYA, ts: "snapshot" }));
console.log("كتبت menyu-akhir.json:", BIDAYA.reduce((a, q) => a + q.asnaf.length, 0), "صنف");
