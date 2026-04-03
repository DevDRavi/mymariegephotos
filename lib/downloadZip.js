import JSZip from 'jszip';
import { saveAs } from 'file-saver';

function getZipName() {
  const today = new Date();
  const d = String(today.getDate()).padStart(2, '0');
  const m = String(today.getMonth() + 1).padStart(2, '0');
  const y = today.getFullYear();
  return `RaviDivyaMarriege_${y}${m}${d}`;
}

// Download multiple images as zip, images grouped inside a folder named after the tab
export async function downloadImagesAsZip(images, folderName = 'Photos', onProgress) {
  const zip = new JSZip();
  const folder = zip.folder(folderName);
  let done = 0;

  await Promise.all(
    images.map(async (img) => {
      try {
        const res = await fetch(
          `/api/download?url=${encodeURIComponent(img.url)}&name=${encodeURIComponent(img.public_id)}`
        );
        const blob = await res.blob();
        const filename = img.public_id.split('/').pop() + '.jpg';
        folder.file(filename, blob);
      } catch (e) {
        console.warn('Failed to fetch', img.public_id);
      }
      done++;
      if (onProgress) onProgress(done, images.length);
    })
  );

  const content = await zip.generateAsync({ type: 'blob' });
  saveAs(content, `${getZipName()}.zip`);
}

// Download all tabs — each tab gets its own subfolder inside the zip
export async function downloadAllTabsAsZip(tabs, onProgress) {
  const zip = new JSZip();
  let totalDone = 0;
  let totalImages = 0;

  // First fetch all images
  const tabImages = [];
  for (const tab of tabs) {
    try {
      const res = await fetch(`/api/images/${tab.key}`);
      const data = await res.json();
      const imgs = data.images || [];
      tabImages.push({ tab, imgs });
      totalImages += imgs.length;
    } catch (e) {}
  }

  // Add to zip with folder per tab
  await Promise.all(
    tabImages.map(async ({ tab, imgs }) => {
      const folder = zip.folder(tab.label);
      await Promise.all(
        imgs.map(async (img) => {
          try {
            const res = await fetch(
              `/api/download?url=${encodeURIComponent(img.url)}&name=${encodeURIComponent(img.public_id)}`
            );
            const blob = await res.blob();
            const filename = img.public_id.split('/').pop() + '.jpg';
            folder.file(filename, blob);
          } catch (e) {}
          totalDone++;
          if (onProgress) onProgress(totalDone, totalImages);
        })
      );
    })
  );

  const content = await zip.generateAsync({ type: 'blob' });
  saveAs(content, `${getZipName()}.zip`);
}
