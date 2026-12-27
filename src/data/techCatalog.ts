import {
  siApacheairflow,
  siD3,
  siGooglecloud,
  siGooglecolab,
  siGooglegemini,
  siHuggingface,
  siJson,
  siMongodb,
  siNeo4j,
  siNumpy,
  siPandas,
  siPython,
  siPytorch,
  siSqlite,
  siStreamlit,
  siTensorflow,
  type SimpleIcon,
} from 'simple-icons';
import { FlaskConical, Mail } from 'lucide-react';
import type { TechCategory, TechItem } from './techStack';

/**
 * Name → logo lookup for the "Technologies" rows on project and experience cards.
 * Imports only the logos those cards use (the full globe set stays in the lazily loaded Tech Stack chunk).
 * Items without an official Simple Icons logo use a text monogram (products) or a pictogram (concepts).
 */
const NEUTRAL = '71717A';
const logo = (icon: SimpleIcon, category: TechCategory, name = icon.title): TechItem => ({
  name,
  category,
  color: icon.hex,
  icon,
});

const entries: Record<string, TechItem> = {
  python: logo(siPython, 'Languages'),
  sql: { name: 'SQL', category: 'Languages', color: '0E7490', monogram: 'SQL' },
  json: logo(siJson, 'Tools'),
  apacheairflow: logo(siApacheairflow, 'Data'),
  dbt: { name: 'dbt', category: 'Data', color: 'FF694B', monogram: 'dbt' },
  gcp: logo(siGooglecloud, 'Data', 'Google Cloud (GCP)'),
  mongodb: logo(siMongodb, 'Databases'),
  neo4j: logo(siNeo4j, 'Databases'),
  sqlite: logo(siSqlite, 'Databases'),
  tensorflow: logo(siTensorflow, 'AI / ML'),
  torchvision: logo(siPytorch, 'AI / ML', 'torchvision (PyTorch)'),
  huggingface: logo(siHuggingface, 'AI / ML', 'Hugging Face'),
  geminiapi: logo(siGooglegemini, 'AI / ML', 'Gemini API'),
  googlecolab: logo(siGooglecolab, 'AI / ML'),
  pandas: logo(siPandas, 'AI / ML'),
  numpy: logo(siNumpy, 'AI / ML'),
  streamlit: logo(siStreamlit, 'Web'),
  d3js: logo(siD3, 'Web', 'D3.js'),
  twilioapi: { name: 'Twilio API', category: 'Web', color: 'F22F46', monogram: 'Tw' },
  matplotlib: { name: 'matplotlib', category: 'AI / ML', color: '11557C', monogram: 'mpl' },
  lora: { name: 'LoRA', category: 'AI / ML', color: NEUTRAL, monogram: 'LoRA' },
  unsloth: { name: 'Unsloth', category: 'AI / ML', color: NEUTRAL, monogram: 'Uns' },
  emailautomation: { name: 'Email Automation', category: 'Tools', color: NEUTRAL, glyph: Mail },
  llmevals: { name: 'LLM Evals', category: 'AI / ML', color: NEUTRAL, glyph: FlaskConical },
};

const key = (name: string) => name.toLowerCase().replace(/[^a-z0-9+]/g, '');

/** Resolve a technology name to its logo entry; unknown names fall back to a neutral monogram. */
export function resolveTech(name: string): TechItem {
  return (
    entries[key(name)] ?? {
      name,
      category: 'Tools',
      color: NEUTRAL,
      monogram: name.replace(/[^A-Za-z0-9]/g, '').slice(0, 3),
    }
  );
}
