import { defineCollection, reference } from "astro:content";
import { file, glob } from "astro/loaders";
import { z } from "astro/zod";
import { githubLoader } from "./content/loaders/github.ts";

const icon = z.string().regex(/^[a-z0-9-]+:[a-z0-9-]+$/, "Use an Iconify name such as lucide:cpu");

const stack = defineCollection({
	loader: file("src/content/stack/items.yaml"),
	schema: z.object({ icon, label: z.string() }),
});

const stackGroups = defineCollection({
	loader: file("src/content/stack/groups.yaml"),
	schema: z.object({
		description: z.string(),
		eyebrow: z.string(),
		icon,
		items: z.array(reference("stack")).min(1),
		order: z.number().int(),
		title: z.string(),
	}),
});

const projects = defineCollection({
	loader: glob({ base: "./src/content/projects", pattern: "*.yaml" }),
	schema: z.object({
		availability: z.enum(["public", "internal"]),
		emphasis: z.string(),
		github: z
			.string()
			.regex(/^[\w.-]+\/[\w.-]+$/)
			.optional(),
		icon,
		notes: z.array(z.string()).min(1),
		order: z.number().int().positive(),
		section: z.string(),
		sketch: z.string().optional(),
		stack: z.array(reference("stack")).min(1),
		status: z.string(),
		summary: z.string(),
		title: z.string(),
		updated: z
			.string()
			.regex(/^\d{4}-\d{2}$/)
			.optional(),
		wireframe: z.string().optional(),
	}),
});

const about = defineCollection({
	loader: glob({ base: "./src/content/about", pattern: "*.mdx" }),
	schema: z.object({
		bench: z.array(reference("projects")),
		/** Footnote texts by id, numbered in this order; `lead` belongs to the section lead. */
		footnotes: z.record(z.string(), z.string()),
		rules: z
			.array(
				z.object({
					body: z.string(),
					/** The figure panel that shows the rule at work. */
					evidence: z.object({ panel: z.enum(["a", "b"]), project: reference("projects") }).optional(),
					title: z.string(),
				}),
			)
			.min(1),
	}),
});

const repos = defineCollection({
	loader: githubLoader({
		projectsDir: "src/content/projects",
		snapshot: "src/content/snapshots/github.json",
	}),
	schema: z.object({
		fetchedAt: z.string(),
		forks: z.number().int().nonnegative(),
		history: z.array(z.object({ date: z.string(), stars: z.number().int().nonnegative() })),
		pushedAt: z.string().nullable(),
		repo: z.string(),
		source: z.enum(["live", "snapshot"]),
		stars: z.number().int().nonnegative(),
	}),
});

export const collections = { about, projects, repos, stack, stackGroups };
