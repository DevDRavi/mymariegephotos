import fs from 'fs';
import path from 'path';

export default function handler(req, res) {
  const { category } = req.query;

  try {
    const cachePath = path.join(process.cwd(), 'public', 'images-cache.json');
    if (!fs.existsSync(cachePath)) {
      return res.status(503).json({ error: 'Cache not built. Run: node scripts/sync-images.js', images: [] });
    }

    const cache = JSON.parse(fs.readFileSync(cachePath, 'utf-8'));

    // Special case: haldifunction maps to Wedding root
    const folderKey = category === 'haldifunction'
      ? 'Wedding'
      : Object.keys(cache).find((k) => slugify(k) === category);

    const images = folderKey ? cache[folderKey] : [];
    res.setHeader('Cache-Control', 's-maxage=3600, stale-while-revalidate');
    res.status(200).json({ images, total: images.length });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

function slugify(folderPath) {
  // "Wedding/MahilaSangeet" -> "mahila_sangeet"
  // "Wedding/Bride-Groom"   -> "bride_groom"
  // "Wedding/Vidai-PagPhera"-> "vidai_pagphera"
  return folderPath
    .split('/').pop()           // take last segment
    .replace(/[-\s]+/g, '_')   // dashes/spaces to underscore
    .toLowerCase();
}
