CREATE TABLE "clicks" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"sub_id" text NOT NULL,
	"offer_id" uuid,
	"product_id" uuid,
	"merchant_id" text,
	"price_cents" integer,
	"source_page" text,
	"utm_source" text,
	"utm_medium" text,
	"utm_campaign" text,
	"device" text,
	"referrer_host" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "commissions" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"network" text NOT NULL,
	"transaction_id" text NOT NULL,
	"merchant_id" text,
	"sub_id" text,
	"click_id" integer,
	"sale_amount_cents" integer NOT NULL,
	"commission_cents" integer NOT NULL,
	"currency" text DEFAULT 'EUR' NOT NULL,
	"status" text NOT NULL,
	"transaction_at" timestamp with time zone NOT NULL,
	"raw" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "feed_runs" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "feed_runs_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"merchant_id" text NOT NULL,
	"tier" text NOT NULL,
	"status" text DEFAULT 'queued' NOT NULL,
	"target_skus" jsonb,
	"fixture_variant" text,
	"trigger" text,
	"attempts" integer DEFAULT 0 NOT NULL,
	"queued_at" timestamp with time zone DEFAULT now() NOT NULL,
	"started_at" timestamp with time zone,
	"finished_at" timestamp with time zone,
	"rows_read" integer DEFAULT 0 NOT NULL,
	"offers_upserted" integer DEFAULT 0 NOT NULL,
	"price_changes" integer DEFAULT 0 NOT NULL,
	"rejected" integer DEFAULT 0 NOT NULL,
	"quarantined" integer DEFAULT 0 NOT NULL,
	"matched_ean" integer DEFAULT 0 NOT NULL,
	"matched_mpn" integer DEFAULT 0 NOT NULL,
	"seeded" integer DEFAULT 0 NOT NULL,
	"candidates" integer DEFAULT 0 NOT NULL,
	"orphans" integer DEFAULT 0 NOT NULL,
	"gone" integer DEFAULT 0 NOT NULL,
	"errors" jsonb DEFAULT '[]'::jsonb,
	"error_message" text
);
--> statement-breakpoint
CREATE TABLE "match_candidates" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"offer_id" uuid NOT NULL,
	"product_id" uuid NOT NULL,
	"score" real NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"decided_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "merchants" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"country" text NOT NULL,
	"network" text NOT NULL,
	"network_merchant_id" text,
	"feed_url" text,
	"fixture_path" text,
	"enabled" boolean DEFAULT false NOT NULL,
	"full_refresh_hours" integer DEFAULT 6 NOT NULL,
	"hot_refresh_minutes" integer DEFAULT 60 NOT NULL,
	"currency" text DEFAULT 'EUR' NOT NULL,
	"shipping_flat_cents" integer,
	"free_shipping_threshold_cents" integer,
	"commission_rate" real,
	"click_ref_param" text,
	"comparator_allowed" boolean,
	"notes" text,
	"last_full_import_at" timestamp with time zone,
	"last_hot_import_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "offers" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"merchant_id" text NOT NULL,
	"merchant_sku" text NOT NULL,
	"variant_id" uuid,
	"product_id" uuid,
	"match_status" text DEFAULT 'orphan' NOT NULL,
	"group_key" text,
	"ean" text,
	"mpn" text,
	"brand" text,
	"title" text NOT NULL,
	"size" text,
	"color" text,
	"price_cents" integer NOT NULL,
	"shipping_cents" integer DEFAULT 0 NOT NULL,
	"shipping_source" text DEFAULT 'feed' NOT NULL,
	"currency" text DEFAULT 'EUR' NOT NULL,
	"in_stock" boolean DEFAULT true NOT NULL,
	"affiliate_url" text NOT NULL,
	"image_url" text,
	"status" text DEFAULT 'active' NOT NULL,
	"pending_price_cents" integer,
	"pending_shipping_cents" integer,
	"quarantine_reason" text,
	"price_checked_at" timestamp with time zone NOT NULL,
	"last_seen_run_id" integer,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "price_history" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"offer_id" uuid NOT NULL,
	"product_id" uuid,
	"price_cents" integer NOT NULL,
	"shipping_cents" integer NOT NULL,
	"in_stock" boolean NOT NULL,
	"recorded_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "product_views" (
	"product_id" uuid NOT NULL,
	"day" date NOT NULL,
	"views" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "products" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" text NOT NULL,
	"category" text NOT NULL,
	"type" text,
	"brand" text NOT NULL,
	"brand_slug" text NOT NULL,
	"model" text NOT NULL,
	"mpn" text,
	"norm_title" text NOT NULL,
	"image_url" text,
	"homologation" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "variants" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"product_id" uuid NOT NULL,
	"ean" text,
	"mpn" text,
	"size" text,
	"color" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "clicks" ADD CONSTRAINT "clicks_offer_id_offers_id_fk" FOREIGN KEY ("offer_id") REFERENCES "public"."offers"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "feed_runs" ADD CONSTRAINT "feed_runs_merchant_id_merchants_id_fk" FOREIGN KEY ("merchant_id") REFERENCES "public"."merchants"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "match_candidates" ADD CONSTRAINT "match_candidates_offer_id_offers_id_fk" FOREIGN KEY ("offer_id") REFERENCES "public"."offers"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "match_candidates" ADD CONSTRAINT "match_candidates_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "offers" ADD CONSTRAINT "offers_merchant_id_merchants_id_fk" FOREIGN KEY ("merchant_id") REFERENCES "public"."merchants"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "offers" ADD CONSTRAINT "offers_variant_id_variants_id_fk" FOREIGN KEY ("variant_id") REFERENCES "public"."variants"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "offers" ADD CONSTRAINT "offers_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "price_history" ADD CONSTRAINT "price_history_offer_id_offers_id_fk" FOREIGN KEY ("offer_id") REFERENCES "public"."offers"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "product_views" ADD CONSTRAINT "product_views_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "variants" ADD CONSTRAINT "variants_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "clicks_sub_id_uq" ON "clicks" USING btree ("sub_id");--> statement-breakpoint
CREATE INDEX "clicks_product_idx" ON "clicks" USING btree ("product_id","created_at");--> statement-breakpoint
CREATE INDEX "clicks_merchant_idx" ON "clicks" USING btree ("merchant_id","created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "commissions_tx_uq" ON "commissions" USING btree ("network","transaction_id");--> statement-breakpoint
CREATE INDEX "commissions_merchant_idx" ON "commissions" USING btree ("merchant_id","transaction_at");--> statement-breakpoint
CREATE INDEX "feed_runs_status_idx" ON "feed_runs" USING btree ("status","queued_at");--> statement-breakpoint
CREATE INDEX "feed_runs_merchant_idx" ON "feed_runs" USING btree ("merchant_id","queued_at");--> statement-breakpoint
CREATE UNIQUE INDEX "match_candidates_uq" ON "match_candidates" USING btree ("offer_id","product_id");--> statement-breakpoint
CREATE INDEX "match_candidates_status_idx" ON "match_candidates" USING btree ("status");--> statement-breakpoint
CREATE UNIQUE INDEX "offers_merchant_sku_uq" ON "offers" USING btree ("merchant_id","merchant_sku");--> statement-breakpoint
CREATE INDEX "offers_product_idx" ON "offers" USING btree ("product_id");--> statement-breakpoint
CREATE INDEX "offers_variant_idx" ON "offers" USING btree ("variant_id");--> statement-breakpoint
CREATE INDEX "offers_status_idx" ON "offers" USING btree ("status");--> statement-breakpoint
CREATE INDEX "price_history_offer_idx" ON "price_history" USING btree ("offer_id","recorded_at");--> statement-breakpoint
CREATE INDEX "price_history_product_idx" ON "price_history" USING btree ("product_id","recorded_at");--> statement-breakpoint
CREATE UNIQUE INDEX "product_views_uq" ON "product_views" USING btree ("product_id","day");--> statement-breakpoint
CREATE UNIQUE INDEX "products_slug_uq" ON "products" USING btree ("slug");--> statement-breakpoint
CREATE INDEX "products_brand_mpn_idx" ON "products" USING btree ("brand_slug","mpn");--> statement-breakpoint
CREATE INDEX "products_category_idx" ON "products" USING btree ("category","type");--> statement-breakpoint
CREATE UNIQUE INDEX "variants_ean_uq" ON "variants" USING btree ("ean");--> statement-breakpoint
CREATE INDEX "variants_product_idx" ON "variants" USING btree ("product_id");