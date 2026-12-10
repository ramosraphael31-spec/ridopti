import { createReadStream, existsSync } from "node:fs";
import path from "node:path";
import { Readable } from "node:stream";
import { createGunzip } from "node:zlib";
import { parse } from "csv-parse";
import type { RawOffer } from "./types";

export const FIXTURES_DIR = path.join(process.cwd(), "fixtures", "feeds");

export interface CsvOptions {
  delimiter?: string;
}

/**
 * Lit un CSV en streaming (ligne par ligne, mémoire constante) depuis un fichier local.
 * Les flux d'affiliation dépassent souvent 100k lignes : ne jamais charger tout le fichier.
 */
export async function* readCsvFile(filePath: string, opts: CsvOptions = {}): AsyncIterable<RawOffer> {
  if (!existsSync(filePath)) throw new Error(`Fixture introuvable : ${filePath}`);
  const input = filePath.endsWith(".gz") ? createReadStream(filePath).pipe(createGunzip()) : createReadStream(filePath);
  yield* parseCsvStream(input, opts);
}

/** Télécharge un flux distant en streaming (gzip géré) et le parse au fil de l'eau. */
export async function* readCsvUrl(url: string, opts: CsvOptions & { headers?: Record<string, string> } = {}): AsyncIterable<RawOffer> {
  const res = await fetch(url, { headers: opts.headers });
  if (!res.ok || !res.body) throw new Error(`Téléchargement du flux impossible (${res.status}) : ${redact(url)}`);
  let stream: NodeJS.ReadableStream = Readable.fromWeb(res.body as import("node:stream/web").ReadableStream);
  const type = res.headers.get("content-type") ?? "";
  // fetch décompresse déjà Content-Encoding: gzip ; on ne gère ici que les fichiers .gz servis tels quels.
  if (/\.gz($|\?)/.test(url) || type.includes("application/gzip") || type.includes("application/x-gzip")) {
    stream = stream.pipe(createGunzip());
  }
  yield* parseCsvStream(stream, opts);
}

async function* parseCsvStream(input: NodeJS.ReadableStream, opts: CsvOptions): AsyncIterable<RawOffer> {
  const parser = input.pipe(
    parse({
      columns: (header: string[]) => header.map((h) => h.trim()),
      delimiter: opts.delimiter ?? ",",
      bom: true,
      relax_column_count: true,
      relax_quotes: true,
      skip_empty_lines: true,
      trim: true,
    }),
  );
  for await (const record of parser) yield record as RawOffer;
}

/** Masque les clés API dans les messages d'erreur / logs. */
export function redact(url: string): string {
  return url.replace(/(apikey|api_key|key|token)([/=])[^/&?]+/gi, "$1$2***");
}

export function fixturePath(network: string, merchantId: string, variant?: string | null) {
  return path.join(FIXTURES_DIR, network, `${merchantId}${variant ? `.${variant}` : ""}.csv`);
}

/** Filtre un flux sur une liste de SKUs (palier horaire sur fixtures / API qui ne filtre pas). */
export async function* filterSkus(
  source: AsyncIterable<RawOffer>,
  skuOf: (row: RawOffer) => string | null,
  skus?: string[],
): AsyncIterable<RawOffer> {
  if (!skus) {
    yield* source;
    return;
  }
  const wanted = new Set(skus);
  for await (const row of source) if (wanted.has(skuOf(row) ?? "")) yield row;
}
