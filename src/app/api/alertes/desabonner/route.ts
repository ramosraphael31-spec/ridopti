import { NextResponse, type NextRequest } from "next/server";
import { unsubscribeLink } from "@/lib/alerts/service";
import { verifyLink } from "@/lib/alerts/tokens";
import { getDb } from "@/lib/db";
import { databaseConfigured } from "@/lib/db/available";

/** Désinscription en un clic depuis la messagerie (RFC 8058 : POST List-Unsubscribe=One-Click). */
export async function POST(req: NextRequest) {
  const link = verifyLink(req.nextUrl.searchParams.get("id"), req.nextUrl.searchParams.get("t"));
  if (!link || !databaseConfigured()) return new NextResponse(null, { status: 400 });
  await unsubscribeLink(getDb(), link.kind, link.id);
  return new NextResponse(null, { status: 200 });
}

/** Ouvert dans un navigateur : renvoie vers la page avec le bouton. */
export function GET(req: NextRequest) {
  const url = new URL(`/alertes/desabonner${req.nextUrl.search}`, req.nextUrl.origin);
  return NextResponse.redirect(url, 303);
}
