import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const CSV_FILENAME = 'Selected_members_26-27 - Sheet1.csv';
const CSV_PATH = path.join(ROOT_DIR, CSV_FILENAME);
const JSON_OUTPUT_PATH = path.join(ROOT_DIR, 'data', 'members.json');
const JS_OUTPUT_PATH = path.join(ROOT_DIR, 'data', 'members.js');

/**
 * Parse the first four CSV columns (`Name, Branch, Year, Team`) while
 * ignoring trailing empty/annotation columns in the source export.
 */
function parseCsvRow(line) {
  const fields = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      fields.push(current.trim());
      current = '';
      if (fields.length === 4) {
        break;
      }
    } else {
      current += ch;
    }
  }

  if (fields.length < 4) {
    fields.push(current.trim());
  }

  return fields;
}

function buildMembersDataset() {
  const rawCsv = fs.readFileSync(CSV_PATH, 'utf8');
  const lines = rawCsv
    .split(/\r?\n/)
    .map((line) => line.trimEnd())
    .filter((line) => line.length > 0);

  if (lines.length < 2) {
    throw new Error(`No member rows found in ${CSV_FILENAME}`);
  }

  const members = [];

  for (let i = 1; i < lines.length; i += 1) {
    const [rawName = '', rawBranch = '', rawYear = '', rawTeam = ''] = parseCsvRow(lines[i]);
    const name = rawName.replace(/\s+/g, ' ').trim();
    const branch = rawBranch.replace(/\s+/g, ' ').trim();
    const year = rawYear.replace(/\s+/g, ' ').trim();
    const team = rawTeam.replace(/\s+/g, ' ').trim();

    if (!name) continue;

    members.push({
      id: `member-${members.length + 1}`,
      name,
      branch,
      year,
      team,
    });
  }

  const payload = {
    club: 'ATRAIC AI Club',
    cohort: '2026–27',
    source: CSV_FILENAME,
    totalCount: members.length,
    members,
  };

  fs.mkdirSync(path.dirname(JSON_OUTPUT_PATH), { recursive: true });
  fs.writeFileSync(JSON_OUTPUT_PATH, `${JSON.stringify(payload, null, 2)}\n`, 'utf8');
  fs.writeFileSync(
    JS_OUTPUT_PATH,
    `window.ATRAIC_DATA = ${JSON.stringify(payload, null, 2)};\n`,
    'utf8'
  );

  const technicalCount = members.filter((m) => m.team === 'Technical').length;
  const nonTechnicalCount = members.filter((m) => m.team === 'Non-Technical').length;

  console.log(`Generated ${members.length} members (${technicalCount} Technical, ${nonTechnicalCount} Non-Technical).`);
}

buildMembersDataset();
