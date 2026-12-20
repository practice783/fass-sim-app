import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

const characters = JSON.parse(
  fs.readFileSync(path.join(rootDir, 'src/data/characters.json'), 'utf8')
);

const SCENARIO_FILES = [
  { category: 'assets', file: 'src/data/scenarios_assets.json', minCount: 1 },
  { category: 'closing', file: 'src/data/scenarios_closing.json', minCount: 0 },
  { category: 'tax', file: 'src/data/scenarios_tax.json', minCount: 0 },
  { category: 'finance', file: 'src/data/scenarios_finance.json', minCount: 0 },
];

const errors = [];
const requiredChars = ['sato', 'tanaka', 'suzuki', 'takahashi'];
for (const cid of requiredChars) {
  if (!characters[cid]) {
    errors.push(`Missing character: ${cid}`);
  }
}

const seenIds = new Set();
const allScenarios = [];
const countsByCategory = {};

for (const { category, file, minCount } of SCENARIO_FILES) {
  const fullPath = path.join(rootDir, file);
  if (!fs.existsSync(fullPath)) {
    errors.push(`Missing scenario file: ${file}`);
    continue;
  }

  let data;
  try {
    data = JSON.parse(fs.readFileSync(fullPath, 'utf8'));
  } catch (err) {
    errors.push(`Invalid JSON in ${file}: ${err.message}`);
    continue;
  }

  if (!Array.isArray(data)) {
    errors.push(`${file} must contain a JSON array`);
    continue;
  }

  countsByCategory[category] = data.length;
  if (data.length < minCount) {
    errors.push(`${file} expected at least ${minCount} scenario(s), got ${data.length}`);
  }

  for (const s of data) {
    if (!s.id || seenIds.has(s.id)) {
      errors.push(`[${file}] Duplicate or missing scenario id: ${s.id}`);
    }
    seenIds.add(s.id);

    if (s.category !== category) {
      errors.push(`[${s.id}] category '${s.category}' does not match file category '${category}'`);
    }

    for (const field of ['category', 'month', 'title', 'evidence', 'introDialogues', 'prompt', 'choices', 'fassPoint']) {
      if (!s[field]) {
        errors.push(`[${s.id}] Missing field: ${field}`);
      }
    }

    if (!s.evidence?.documentTitle || !Array.isArray(s.evidence?.items) || s.evidence.items.length < 2) {
      errors.push(`[${s.id}] Invalid evidence structure`);
    }

    if (!Array.isArray(s.introDialogues) || s.introDialogues.length < 2) {
      errors.push(`[${s.id}] introDialogues must have at least 2 entries`);
    } else {
      for (const d of s.introDialogues) {
        if (!characters[d.speaker]) {
          errors.push(`[${s.id}] Unknown intro speaker: ${d.speaker}`);
        }
        if (!characters[d.speaker]?.moodLabels?.[d.mood]) {
          errors.push(`[${s.id}] Invalid mood '${d.mood}' for speaker '${d.speaker}'`);
        }
        if (!d.text || !d.text.trim()) {
          errors.push(`[${s.id}] Empty intro dialogue text`);
        }
      }
    }

    if (!Array.isArray(s.choices) || s.choices.length !== 3) {
      errors.push(`[${s.id}] Expected 3 choices, got ${Array.isArray(s.choices) ? s.choices.length : 'non-array'}`);
    } else {
      const correctChoices = s.choices.filter((c) => c.isCorrect === true);
      if (correctChoices.length !== 1) {
        errors.push(`[${s.id}] Expected exactly 1 correct choice, got ${correctChoices.length}`);
      }
      for (const [ci, c] of s.choices.entries()) {
        if (!c.text || !c.text.trim()) errors.push(`[${s.id}] Empty choice text at index ${ci}`);
        if (
          !c.impact ||
          typeof c.impact.assetHealth !== 'number' ||
          typeof c.impact.profit !== 'number' ||
          typeof c.impact.auditRisk !== 'number'
        ) {
          errors.push(`[${s.id}] Invalid impact object at choice ${ci}`);
        }
        if (!Array.isArray(c.reactionDialogues) || c.reactionDialogues.length < 2) {
          errors.push(`[${s.id}] Choice ${ci} reactionDialogues must have at least 2 entries`);
        } else {
          for (const r of c.reactionDialogues) {
            if (!characters[r.speaker]) {
              errors.push(`[${s.id}] Unknown reaction speaker: ${r.speaker}`);
            }
            if (!characters[r.speaker]?.moodLabels?.[r.mood]) {
              errors.push(`[${s.id}] Invalid mood '${r.mood}' for reaction speaker '${r.speaker}'`);
            }
          }
        }
      }
    }

    allScenarios.push(s);
  }
}

let allCorrectAsset = 50;
let allCorrectProfit = 50;
let allCorrectRisk = 20;
for (const s of allScenarios) {
  const ok = s.choices?.find((c) => c.isCorrect);
  if (ok?.impact) {
    allCorrectAsset += ok.impact.assetHealth;
    allCorrectProfit += ok.impact.profit;
    allCorrectRisk += ok.impact.auditRisk;
  }
}

const clamp = (v) => Math.max(0, Math.min(100, v));

if (errors.length > 0) {
  console.error('❌ Verification failed:');
  for (const e of errors) console.error('  -', e);
  process.exit(1);
}

console.log('✅ Scenario verification passed!');
console.log(`   Characters: ${Object.keys(characters).length}`);
console.log(
  `   Totals:     ${allScenarios.length} scenarios ` +
    `(${Object.entries(countsByCategory).map(([k, v]) => `${k}:${v}`).join(', ')})`
);
console.log(
  `   All-correct final gauges (raw -> clamped): ` +
    `資産健全度 ${allCorrectAsset} -> ${clamp(allCorrectAsset)}, ` +
    `当期純利益 ${allCorrectProfit} -> ${clamp(allCorrectProfit)}, ` +
    `監査リスク ${allCorrectRisk} -> ${clamp(allCorrectRisk)}`
);
