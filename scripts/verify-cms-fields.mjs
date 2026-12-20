import { readFile } from "node:fs/promises";
import { parse } from "yaml";

const cms = parse(await readFile(new URL("../.pages.yml", import.meta.url), "utf8"));
const pages = {
  homepage: "../src/content/homepage/home.json",
  services: "../src/content/services/index.json",
};

function fieldMap(fields) {
  return new Map(fields.map((field) => [field.name, field]));
}

function verifyObject(value, fields, path) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new Error(`${path} must be an object to match its CMS field group.`);
  }

  const declared = fieldMap(fields);
  const actualKeys = Object.keys(value);
  const missing = actualKeys.filter((key) => !declared.has(key));
  const unused = [...declared.keys()].filter((key) => !(key in value));

  if (missing.length || unused.length) {
    throw new Error(
      `${path} CMS mapping mismatch; missing editor fields: ${missing.join(", ") || "none"}; ` +
      `unused editor fields: ${unused.join(", ") || "none"}.`,
    );
  }

  for (const [key, child] of declared) {
    const childValue = value[key];
    const childPath = `${path}.${key}`;
    if (child.type === "object" && child.list) {
      if (!Array.isArray(childValue)) {
        throw new Error(`${childPath} must be an array to match its CMS list field.`);
      }
      childValue.forEach((item, index) => verifyObject(item, child.fields ?? [], `${childPath}[${index}]`));
    } else if (child.type === "object") {
      verifyObject(childValue, child.fields ?? [], childPath);
    }
  }
}

for (const [name, path] of Object.entries(pages)) {
  const fields = cms.content?.find((entry) => entry.name === name)?.fields;
  if (!fields) throw new Error(`.pages.yml must define fields for ${name}.`);
  const content = JSON.parse(await readFile(new URL(path, import.meta.url), "utf8"));
  verifyObject(content, fields, name);
  console.log(`CMS field map matches every ${name} content key.`);
}
