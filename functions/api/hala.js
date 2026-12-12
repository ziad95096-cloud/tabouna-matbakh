/* GET /api/hala — الداشبورد بيسأل: أنا داخل كمالك ولا لأ؟ */

import { tahaqqaq } from "../_lib/jalsa.js";

export async function onRequestGet({ request, env }) {
  return Response.json(
    { malik: await tahaqqaq(request, env) },
    { headers: { "cache-control": "no-store" } }
  );
}
