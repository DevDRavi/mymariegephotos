import fs from 'fs';
import path from 'path';

const LABEL_OVERRIDES = {
  Wedding: 'Haldi Function',
  'Wedding/FamilyTogather': 'Family Together',
  'Wedding/Jaimala': 'Jaimala',
  'Wedding/Vidai-PagPhera': 'Vidai & Pag Phera',
  'Wedding/Barat': 'Barat',
  'Wedding/Bride-Groom': 'Bride & Groom',
  'Wedding/KathaNight': 'Katha Night',
  'Wedding/MehandiFunction': 'Mehndi Function',
  'Wedding/MahilaSangeet': 'Mahila Sangeet',
};

const CHAPTER_SEQUENCE = [
  'Wedding',
  'Wedding/MehandiFunction',
  'Wedding/MahilaSangeet',
  'Wedding/KathaNight',
  'Wedding/Barat',
  'Wedding/Jaimala',
  'Wedding/Bride-Groom',
  'Wedding/Vidai-PagPhera',
  'Wedding/FamilyTogather',
];

// Pretty label from folder name
function toLabel(folderPath) {
  if (LABEL_OVERRIDES[folderPath]) {
    return LABEL_OVERRIDES[folderPath];
  }

  return folderPath
    .split('/').pop()
    .replace(/[-_]/g, ' ')
    .replace(/([a-z])([A-Z])/g, '$1 $2') // CamelCase -> Camel Case
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .trim();
}

function slugify(folderPath) {
  return folderPath
    .split('/').pop()
    .replace(/[-\s]+/g, '_')
    .toLowerCase();
}

function getChapterRank(folderPath) {
  const index = CHAPTER_SEQUENCE.indexOf(folderPath);
  return index === -1 ? Number.MAX_SAFE_INTEGER : index;
}

export default function handler(req, res) {
  try {
    const cachePath = path.join(process.cwd(), 'public', 'images-cache.json');
    if (!fs.existsSync(cachePath)) {
      return res.status(503).json({ tabs: [] });
    }

    const cache = JSON.parse(fs.readFileSync(cachePath, 'utf-8'));

    const tabs = Object.keys(cache)
      .filter((k) => (k.startsWith('Wedding/') || k === 'Wedding') && cache[k].length > 0)
      .map((k) => ({
        key: k === 'Wedding' ? 'haldifunction' : slugify(k),
        label: k === 'Wedding' ? 'Haldi Function' : toLabel(k),
        count: cache[k].length,
        rank: getChapterRank(k),
      }))
      .sort((a, b) => {
        if (a.rank !== b.rank) {
          return a.rank - b.rank;
        }

        return a.label.localeCompare(b.label);
      })
      .map(({ rank, ...tab }) => tab);

    res.setHeader('Cache-Control', 's-maxage=3600, stale-while-revalidate');
    res.status(200).json({ tabs });
  } catch (error) {
    res.status(500).json({ error: error.message, tabs: [] });
  }
}
