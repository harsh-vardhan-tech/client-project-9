import { INITIAL_ARTWORKS } from "../data/artworks";

export const STORAGE_KEY = "art_museum_catalog_v1";
export const PAGE_SIZE = 10;
export const ANALYTICS_PREFIX =
  "[Analytics] User interacted with Infinite Scroll Artwork Catalog";

export const DEPARTMENTS = [
  "Painting",
  "Sculpture",
  "Photography",
  "Decorative Arts",
  "Drawings"
];

export const STATUSES = [
  "On Display",
  "In Conservation",
  "Vault Storage",
  "On Loan"
];

export function sanitizeInput(rawValue) {
  if (typeof rawValue !== "string") {
    return "";
  }

  return rawValue
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, " ")
    .replace(/<[^>]*>/g, " ")
    .replace(/(javascript|vbscript|data:text\/html)\s*:/gi, "")
    .replace(/on\w+\s*=/gi, "")
    .replace(/[<>]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function validateArtworkInput(fields) {
  const errors = {};
  const accessionId = sanitizeInput(fields.accessionId);
  const title = sanitizeInput(fields.title);
  const artist = sanitizeInput(fields.artist);
  const department = sanitizeInput(fields.department);
  const gallery = sanitizeInput(fields.gallery);
  const rawYear = String(fields.year ?? "").trim();
  const parsedYear = Number(rawYear);
  const currentYear = new Date().getFullYear();

  if (!accessionId || !/^[A-Za-z0-9-]{4,24}$/.test(accessionId)) {
    errors.accessionId = "Use 4-24 alphanumeric/hyphen characters (e.g. AM-2026-001).";
  }
  if (!title || title.length < 2) {
    errors.title = "Enter an artwork title (at least 2 characters).";
  }
  if (!artist || artist.length < 2) {
    errors.artist = "Enter the artist name.";
  }
  if (!department) {
    errors.department = "Select a museum department.";
  }
  if (!gallery) {
    errors.gallery = "Enter the wing or gallery location.";
  }
  if (
    rawYear === "" ||
    Number.isNaN(parsedYear) ||
    !Number.isInteger(parsedYear) ||
    parsedYear < 1000 ||
    parsedYear > currentYear
  ) {
    errors.year = `Enter a valid year between 1000 and ${currentYear}.`;
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
}

export function logAnalytics(action) {
  console.log(`${ANALYTICS_PREFIX}: ${action}`);
}

export function loadStoredArtworks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return INITIAL_ARTWORKS.map((item) => ({ ...item }));
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return INITIAL_ARTWORKS.map((item) => ({ ...item }));
    }
    return parsed;
  } catch (_error) {
    return INITIAL_ARTWORKS.map((item) => ({ ...item }));
  }
}

export function saveStoredArtworks(items) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch (_error) {
    // Ignore storage quota errors in restricted browser contexts
  }
}
