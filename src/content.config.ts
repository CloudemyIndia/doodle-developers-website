import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { homepageSchema } from "./content/homepage-schema";

const homepage = defineCollection({
  loader: glob({ base: "./src/content/homepage", pattern: "**/*.json" }),
  schema: homepageSchema,
});

export const collections = { homepage };
