export const ARCHIVE_PAGE_SIZE = 9;

export type ArchiveQuery = {
  category?: string;
  tag?: string;
  sort?: string;
  page?: number;
};

/** /blog URL for a filter state; defaults (newest, page 1) are left out. */
export function archiveHref({ category, tag, sort, page }: ArchiveQuery) {
  const params = new URLSearchParams();
  if (category) params.set("category", category);
  if (tag) params.set("tag", tag);
  if (sort && sort !== "newest") params.set("sort", sort);
  if (page && page > 1) params.set("page", String(page));
  const query = params.toString();
  return query ? `/blog?${query}` : "/blog";
}

/** A ?page= value as a page number within 1..totalPages. */
export function clampPage(value: string | undefined, totalPages: number) {
  const page = Number.parseInt(value ?? "", 10);
  if (!Number.isFinite(page) || page < 1) return 1;
  return Math.min(page, Math.max(1, totalPages));
}
