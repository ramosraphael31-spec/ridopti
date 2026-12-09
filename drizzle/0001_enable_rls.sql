-- Supabase expose le schéma public via PostgREST (clé "anon" publique).
-- On active RLS SANS politique : aucune lecture/écriture possible via l'API Supabase.
-- L'application passe par une connexion Postgres directe (rôle propriétaire), non concernée.
ALTER TABLE "merchants" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "products" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "variants" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "offers" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "price_history" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "clicks" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "product_views" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "commissions" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "match_candidates" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "feed_runs" ENABLE ROW LEVEL SECURITY;
