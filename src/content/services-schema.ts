import { z } from "astro/zod";

const text = z.string().min(1);
const item = z.object({ title: text, description: text });
const engineeringItem = item.extend({
  id: z.enum(["mvp", "saas", "mobile", "ai", "commerce", "custom"]),
  surface: text,
  capabilities: z.array(text).length(3),
  decision: text,
  decisionDetail: text,
  visual: z.enum(["mvp", "saas", "mobile", "ai", "commerce", "custom"]),
  diagramLabel: text,
});

export const servicesSchema = z.object({
  seo: z.object({ title: text, description: text }),
  hero: z.object({ title: text, intro: text, cta: text, secondary: text }),
  offers: z.object({ title: text, intro: text, items: z.array(engineeringItem).length(6) }),
  starting: z.object({ title: text, intro: text, items: z.array(item).length(3) }),
  engineering: z.object({ title: text, intro: text, items: z.array(item).length(3) }),
  proof: item.extend({ link: text }),
  faq: z.object({ title: text, items: z.array(item).min(1) }),
  cta: item.extend({ label: text }),
});
