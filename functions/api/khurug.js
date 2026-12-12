/* POST /api/khurug — خروج المالك */

import { kokiKhurug } from "../_lib/jalsa.js";

export async function onRequestPost() {
  return Response.json({ tamam: true }, { headers: { "cache-control": "no-store", "set-cookie": kokiKhurug() } });
}
