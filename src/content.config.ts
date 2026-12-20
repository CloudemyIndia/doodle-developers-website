import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { homepageSchema } from "./content/homepage-schema";

import { servicesSchema } from "./content/services-schema";

const homepage = defineCollection({
  loader: glob({ base: "./src/content/homepage", pattern: "**/*.json" }),
  schema: homepageSchema,
});

const services = defineCollection({
  loader: glob({ base: "./src/content/services", pattern: "index.json" }),
  schema: servicesSchema,
});

export const collections = { homepage, services };
