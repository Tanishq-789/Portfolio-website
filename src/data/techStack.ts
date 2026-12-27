import {
  siPython,
  siJavascript,
  siTypescript,
  siCplusplus,
  siApacheairflow,
  siGooglecloud,
  siDocker,
  siPostgresql,
  siMysql,
  siMongodb,
  siRedis,
  siSqlite,
  siNeo4j,
  siTensorflow,
  siKeras,
  siPytorch,
  siScikitlearn,
  siHuggingface,
  siGooglegemini,
  siPandas,
  siNumpy,
  siGooglecolab,
  siReact,
  siFastapi,
  siStreamlit,
  siSelenium,
  siGit,
  siGithub,
  type SimpleIcon,
} from 'simple-icons';
import type { LucideIcon } from 'lucide-react';

export type TechCategory = 'Languages' | 'Data' | 'Databases' | 'AI / ML' | 'Web' | 'Tools';

export const techCategories: { id: TechCategory; label: string }[] = [
  { id: 'Languages', label: 'Languages' },
  { id: 'Data', label: 'Data Engineering' },
  { id: 'Databases', label: 'Databases' },
  { id: 'AI / ML', label: 'AI / ML' },
  { id: 'Web', label: 'Web & Apps' },
  { id: 'Tools', label: 'Tools' },
];

export interface TechItem {
  name: string;
  category: TechCategory;
  /** Brand colour, hex without '#'. */
  color: string;
  /** Official Simple Icons logo, when one exists. */
  icon?: SimpleIcon;
  /** Text shown instead of a logo (no official icon available). */
  monogram?: string;
  /** Generic pictogram for concepts that aren't products (e.g. email automation). */
  glyph?: LucideIcon;
}

const fromIcon = (icon: SimpleIcon, category: TechCategory, name = icon.title): TechItem => ({
  name,
  category,
  color: icon.hex,
  icon,
});

/**
 * Verified stack: every entry is backed by the portfolio content, the résumé in /public, or this codebase.
 * SQL has no logo and dbt's was removed from Simple Icons at the brand's request, so both render as text.
 */
export const techStack: TechItem[] = [
  // Languages
  fromIcon(siPython, 'Languages'),
  { name: 'SQL', category: 'Languages', color: '0E7490', monogram: 'SQL' },
  fromIcon(siJavascript, 'Languages'),
  fromIcon(siTypescript, 'Languages'),
  fromIcon(siCplusplus, 'Languages'),
  // Data engineering
  fromIcon(siApacheairflow, 'Data'),
  { name: 'dbt', category: 'Data', color: 'FF694B', monogram: 'dbt' },
  fromIcon(siGooglecloud, 'Data'),
  fromIcon(siDocker, 'Data'),
  // Databases
  fromIcon(siPostgresql, 'Databases'),
  fromIcon(siMysql, 'Databases'),
  fromIcon(siMongodb, 'Databases'),
  fromIcon(siRedis, 'Databases'),
  fromIcon(siSqlite, 'Databases'),
  fromIcon(siNeo4j, 'Databases'),
  // AI / ML
  fromIcon(siTensorflow, 'AI / ML'),
  fromIcon(siKeras, 'AI / ML'),
  fromIcon(siPytorch, 'AI / ML'),
  fromIcon(siScikitlearn, 'AI / ML'),
  fromIcon(siHuggingface, 'AI / ML'),
  fromIcon(siGooglegemini, 'AI / ML'),
  fromIcon(siPandas, 'AI / ML'),
  fromIcon(siNumpy, 'AI / ML'),
  fromIcon(siGooglecolab, 'AI / ML'),
  // Web & apps
  fromIcon(siReact, 'Web'),
  fromIcon(siFastapi, 'Web'),
  fromIcon(siStreamlit, 'Web'),
  fromIcon(siSelenium, 'Web'),
  // Tools
  fromIcon(siGit, 'Tools'),
  fromIcon(siGithub, 'Tools'),
];
