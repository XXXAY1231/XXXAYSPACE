import { siteSections, type SectionKey } from "../data/site-sections.ts";

export interface ArticleCategory {
	id: string;
	key: string;
	name: string;
	section: SectionKey | null;
}

/** Category identity is scoped by section; the original Markdown key is unchanged. */
export function resolveArticleCategory(
	section: string | undefined,
	category: string | null | undefined,
): ArticleCategory | null {
	const value = category?.trim();
	if (!value) return null;
	const sectionKey = section && Object.hasOwn(siteSections, section) ? section as SectionKey : null;
	const known = sectionKey ? siteSections[sectionKey].categories.find(
		(entry) => entry.key === value || entry.label === value,
	) : undefined;
	const key = known?.key ?? value;
	return {
		id: sectionKey ? `${sectionKey}/${key}` : key,
		key,
		name: known?.label ?? value,
		section: sectionKey,
	};
}

/** Seed every configured category, including those without articles. */
export function configuredArticleCategories(): ArticleCategory[] {
	return (Object.keys(siteSections) as SectionKey[]).flatMap((section) =>
		siteSections[section].categories.map((category) => ({
			id: `${section}/${category.key}`,
			key: category.key,
			name: category.label,
			section,
		})),
	);
}

export function matchesArticleCategory(
	section: string | undefined,
	category: string | null | undefined,
	query: string,
): boolean {
	const resolved = resolveArticleCategory(section, category);
	if (!resolved) return false;
	// Older category URLs remain usable; the new links always use a scoped identity.
	return resolved.id === query || resolved.key === query || resolved.name === query;
}
