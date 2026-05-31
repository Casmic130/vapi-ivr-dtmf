import type { NextApiRequest, NextApiResponse } from "next";

function shouldPressOne(text: string) {
  const t = (text || "").toLowerCase();
  return (
    t.includes("press 1") ||
    t.includes("press one") ||
    t.includes("to accept this call") ||
    t.includes("to take this call") ||
    t.includes("not a voicemail") ||
    t.includes("not a voice mail") ||
    (t.includes("verify") && t.includes("press")) ||
    t.includes("oprima 1") ||
    t.includes("oprima uno") ||
    t.includes("presione 1") ||
    t.includes("presione uno")
  );
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") return res.status(405).send("Method not allowed");

  const body = req.body;
  const msg = body?.message ?? body;

  // solo transcript events
  if (msg?.type !== "transcript") return res.status(200).json({ ok: true });

  // solo lo que "dice" el otro lado (screening)
  if (msg?.role !== "user") return res.status(200).json({ ok: true });

  const transcript = msg?.transcript || "";
  const controlUrl = msg?.call?.monitor?.controlUrl;

  if (!controlUrl) return res.status(200).json({ ok: true });
  if (!shouldPressOne(transcript)) return res.status(200).json({ ok: true });

  // manda DTMF "1" al call
  await fetch(controlUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ type: "dtmf", digits: "1" })
  }).catch(() => {});

  return res.status(200).json({ ok: true, pressed: "1" });
}
