import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const destinations = [
  "#products",
  "#services",
  "#work",
  "#contact",
  "mailto:hello@doodledevelopers.com?subject=Project%20enquiry%20%E2%80%94%20Doodle%20Developers",
  "https://flowad.doodledevelopers.com/",
  "https://medicsutra.com/",
  "https://cloudemy.in/portfolio/wow-fashions/",
  "https://cloudemy.in/portfolio/sazcars/",
] as const;

const destination = z.enum(destinations);
const imagePath = z.string().regex(/^\/images\/[a-z0-9-]+\.(?:webp|jpe?g)$/);

const homepage = defineCollection({
  loader: glob({ base: "./src/content/homepage", pattern: "**/*.json" }),
  schema: z.object({
    seo: z.object({
      title: z.string().min(1),
      description: z.string().min(1),
      canonical: z.url(),
      primaryKeyword: z.string().min(1),
      ogTitle: z.string().min(1),
      ogDescription: z.string().min(1),
    }),
    hero: z.object({
      eyebrow: z.string().min(1),
      headline: z.string().min(1),
      supportingCopy: z.string().min(1),
      systemSummary: z.string().min(1),
      systemSteps: z.array(z.object({
        title: z.string().min(1),
        detail: z.string().min(1),
      })).length(3),
      primaryCtaLabel: z.string().min(1),
      primaryCtaHref: destination,
      secondaryCtaLabel: z.string().min(1),
      secondaryCtaHref: destination,
    }),
    products: z.object({
      eyebrow: z.string().min(1),
      title: z.string().min(1),
      intro: z.string().min(1),
      attribution: z.string().min(1),
      items: z.array(z.object({
        name: z.string().min(1),
        category: z.string().min(1),
        summary: z.string().min(1),
        status: z.string().min(1),
        workflow: z.array(z.object({
          title: z.string().min(1),
          description: z.string().min(1),
        })).length(3),
        screenshot: imagePath,
        screenshotAlt: z.string().min(1),
        href: destination,
        ctaLabel: z.string().min(1),
      })).min(2),
    }),
    services: z.object({
      eyebrow: z.string().min(1),
      title: z.string().min(1),
      intro: z.string().min(1),
      items: z.array(z.object({
        label: z.string().min(1),
        title: z.string().min(1),
        description: z.string().min(1),
      })).length(6),
      patternsEyebrow: z.string().min(1),
      patternsTitle: z.string().min(1),
      patternsIntro: z.string().min(1),
      patterns: z.array(z.object({
        name: z.string().min(1),
        description: z.string().min(1),
      })).length(12),
    }),
    process: z.object({
      deliveryEyebrow: z.string().min(1),
      deliveryTitle: z.string().min(1),
      deliveryIntro: z.string().min(1),
      deliveryItems: z.array(z.object({
        title: z.string().min(1),
        description: z.string().min(1),
      })).length(4),
    }),
    approach: z.object({
      eyebrow: z.string().min(1),
      title: z.string().min(1),
      intro: z.string().min(1),
      items: z.array(z.object({
        title: z.string().min(1),
        description: z.string().min(1),
      })).length(5),
    }),
    work: z.object({
      eyebrow: z.string().min(1),
      title: z.string().min(1),
      intro: z.string().min(1),
      items: z.array(z.object({
        name: z.string().min(1),
        context: z.string().min(1),
        description: z.string().min(1),
        screenshots: z.array(z.object({
          src: imagePath,
          alt: z.string().min(1),
          width: z.number().int().positive(),
          height: z.number().int().positive(),
        })).min(1).max(2),
        href: destination,
        linkLabel: z.string().min(1),
      })).min(2),
    }),
    engineering: z.object({
      operationsEyebrow: z.string().min(1),
      operationsTitle: z.string().min(1),
      operationsIntro: z.string().min(1),
      operationsWorkflows: z.array(z.object({
        title: z.string().min(1),
        description: z.string().min(1),
        progress: z.number().int().min(0).max(100),
        status: z.string().min(1),
      })).length(3),
      operationsLayers: z.array(z.object({
        category: z.string().min(1),
        title: z.string().min(1),
        description: z.string().min(1),
        signal: z.string().min(1),
        coverage: z.number().int().min(0).max(100),
      })).length(3),
      operationsEvidenceNote: z.string().min(1),
      operationsDashboard: z.object({
        searchLabel: z.string().min(1),
        sampleLabel: z.string().min(1),
        periodLabel: z.string().min(1),
        kpis: z.array(z.object({
          label: z.string().min(1),
          value: z.string().min(1),
          trend: z.string().min(1),
        })).length(2),
        charts: z.array(z.object({
          key: z.string().min(1),
          label: z.string().min(1),
          unit: z.string().min(1),
          values: z.array(z.number().positive()).length(15),
        })).length(3),
        donuts: z.array(z.object({
          title: z.string().min(1),
          segments: z.array(z.object({
            label: z.string().min(1),
            value: z.number().int().positive().max(100),
          })).length(2),
        })).length(2),
      }),
      telemetryEyebrow: z.string().min(1),
      readinessEyebrow: z.string().min(1),
      readinessTitle: z.string().min(1),
      readinessIntro: z.string().min(1),
      readinessItems: z.array(z.object({
        title: z.string().min(1),
        description: z.string().min(1),
      })).length(4),
      standardsEyebrow: z.string().min(1),
      practices: z.array(z.object({
        title: z.string().min(1),
        description: z.string().min(1),
      })).min(4),
      releaseChecks: z.array(z.object({
        title: z.string().min(1),
        question: z.string().min(1),
      })).length(5),
      referencesIntro: z.string().min(1),
      references: z.array(z.object({
        name: z.string().min(1),
        description: z.string().min(1),
        href: z.url(),
      })).min(3),
    }),
    faq: z.object({
      eyebrow: z.string().min(1),
      title: z.string().min(1),
      items: z.array(z.object({
        question: z.string().min(1),
        answer: z.string().min(1),
      })).min(3),
    }),
    company: z.object({
      relationship: z.string().min(1),
      footerDescription: z.string().min(1),
    }),
    contact: z.object({
      eyebrow: z.string().min(1),
      title: z.string().min(1),
      intro: z.string().min(1),
      ctaLabel: z.string().min(1),
      ctaHref: destination,
    }),
  }),
});

export const collections = { homepage };
