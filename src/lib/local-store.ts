import { promises as fs } from "node:fs";
import path from "node:path";
import type { Category, Enquiry, Product, StoreSettings } from "@/types/database";
import { SEED_CATEGORIES, SEED_PRODUCTS, SEED_STORE_SETTINGS } from "./seed-data";

export interface LocalStoreData {
  categories: Category[];
  products: Product[];
  enquiries: Enquiry[];
  store_settings: StoreSettings;
}

const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "local-dev-store.json");

function createInitialData(): LocalStoreData {
  return {
    categories: structuredClone(SEED_CATEGORIES),
    products: structuredClone(SEED_PRODUCTS),
    enquiries: [],
    store_settings: structuredClone(SEED_STORE_SETTINGS),
  };
}

let inMemoryFallback: LocalStoreData | null = null;

async function ensureStoreFile(): Promise<LocalStoreData> {
  try {
    const raw = await fs.readFile(DATA_FILE, "utf8");
    const parsed = JSON.parse(raw) as LocalStoreData;
    inMemoryFallback = parsed;
    return parsed;
  } catch {
    const initial = createInitialData();
    try {
      await fs.mkdir(DATA_DIR, { recursive: true });
      await fs.writeFile(DATA_FILE, JSON.stringify(initial, null, 2), "utf8");
    } catch {
      // Read-only filesystem fallback
    }
    inMemoryFallback = initial;
    return initial;
  }
}

export async function readLocalStore(): Promise<LocalStoreData> {
  if (inMemoryFallback) {
    try {
      const raw = await fs.readFile(DATA_FILE, "utf8");
      const parsed = JSON.parse(raw) as LocalStoreData;
      inMemoryFallback = parsed;
      return parsed;
    } catch {
      return inMemoryFallback;
    }
  }
  return ensureStoreFile();
}

export async function writeLocalStore(data: LocalStoreData): Promise<void> {
  inMemoryFallback = data;
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    const tempFile = `${DATA_FILE}.tmp`;
    await fs.writeFile(tempFile, JSON.stringify(data, null, 2), "utf8");
    await fs.rename(tempFile, DATA_FILE);
  } catch {
    // Keep updated in-memory fallback if filesystem is read-only
  }
}
