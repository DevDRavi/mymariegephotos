// Run this once to cache image URLs locally:
// node scripts/sync-images.js

require('dotenv').config({ path: '.env.local' });
const cloudinary = require('cloudinary').v2;
const fs = require('fs');
const path = require('path');

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

async function sync() {
  console.log('Fetching images from Cloudinary...');

  let resources = [];
  let next_cursor = undefined;

  do {
    const result = await cloudinary.api.resources({
      type: 'upload',
      max_results: 500,
      next_cursor,
    });
    resources = resources.concat(result.resources);
    next_cursor = result.next_cursor;
    console.log(`Fetched ${resources.length} so far...`);
  } while (next_cursor);

  // Group by asset_folder
  const grouped = {};
  for (const img of resources) {
    const folder = img.asset_folder || 'uncategorized';
    if (!grouped[folder]) grouped[folder] = [];
    grouped[folder].push({
      public_id: img.public_id,
      url: img.secure_url,
      thumb: img.secure_url.replace('/upload/', '/upload/w_300,h_300,c_fill,q_auto:low,f_webp/'),
      download_url: img.secure_url,
    });
  }

  const outPath = path.join(__dirname, '../public/images-cache.json');
  fs.writeFileSync(outPath, JSON.stringify(grouped, null, 2));
  console.log(`\nDone! Saved ${resources.length} images to public/images-cache.json`);
  console.log('Folders found:', Object.keys(grouped));
}

sync().catch(console.error);
