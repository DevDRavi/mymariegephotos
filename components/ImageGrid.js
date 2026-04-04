/* eslint-disable @next/next/no-img-element */

import { useEffect, useRef, useState } from 'react';
import { downloadAllTabsAsZip, downloadImagesAsZip } from '../lib/downloadZip';

function handleSingleDownload(url, name) {
  const link = document.createElement('a');
  link.href = `/api/download?url=${encodeURIComponent(url)}&name=${encodeURIComponent(name)}`;
  link.download = `${name.split('/').pop()}.jpg`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

function getThumbUrl(image) {
  if (image.thumb) {
    return image.thumb;
  }

  return image.url.replace('/upload/', '/upload/w_900,q_auto:good,f_auto/');
}

export default function ImageGrid({ images, tabLabel, allTabs }) {
  const [selected, setSelected] = useState(new Set());
  const [previewIndex, setPreviewIndex] = useState(null);
  const [progress, setProgress] = useState(null);
  const touchStartRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    setSelected(new Set());
    setPreviewIndex(null);
    setProgress(null);
  }, [images, tabLabel]);

  useEffect(() => {
    if (previewIndex === null) {
      return undefined;
    }

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setPreviewIndex(null);
      }

      if (event.key === 'ArrowLeft') {
        setPreviewIndex((current) => {
          if (current === null || !images.length) {
            return current;
          }

          return (current - 1 + images.length) % images.length;
        });
      }

      if (event.key === 'ArrowRight') {
        setPreviewIndex((current) => {
          if (current === null || !images.length) {
            return current;
          }

          return (current + 1) % images.length;
        });
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [images.length, previewIndex]);

  const selectedImages = images.filter((image) => selected.has(image.public_id));
  const isAllSelected = images.length > 0 && selected.size === images.length;
  const preview = previewIndex === null ? null : images[previewIndex];

  const toggleSelect = (id) => {
    setSelected((previous) => {
      const next = new Set(previous);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const onProgress = (done, total) => {
    setProgress({ done, total });
  };

  const downloadSelected = async () => {
    if (!selectedImages.length) {
      return;
    }

    if (selectedImages.length === 1) {
      handleSingleDownload(selectedImages[0].url, selectedImages[0].public_id);
      return;
    }

    setProgress({ done: 0, total: selectedImages.length });
    await downloadImagesAsZip(selectedImages, tabLabel || 'Photos', onProgress);
    setProgress(null);
  };

  const downloadCurrentChapter = async () => {
    if (!images.length) {
      return;
    }

    if (images.length === 1) {
      handleSingleDownload(images[0].url, images[0].public_id);
      return;
    }

    setProgress({ done: 0, total: images.length });
    await downloadImagesAsZip(images, tabLabel || 'Photos', onProgress);
    setProgress(null);
  };

  const downloadWholeAlbum = async () => {
    if (!allTabs?.length) {
      return;
    }

    setProgress({ done: 0, total: 0 });
    await downloadAllTabsAsZip(allTabs, onProgress);
    setProgress(null);
  };

  const showPrevious = () => {
    setPreviewIndex((current) => {
      if (current === null || !images.length) {
        return current;
      }

      return (current - 1 + images.length) % images.length;
    });
  };

  const showNext = () => {
    setPreviewIndex((current) => {
      if (current === null || !images.length) {
        return current;
      }

      return (current + 1) % images.length;
    });
  };

  const handlePreviewTouchStart = (event) => {
    const touch = event.touches[0];
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handlePreviewTouchEnd = (event) => {
    const touch = event.changedTouches[0];
    const deltaX = touch.clientX - touchStartRef.current.x;
    const deltaY = touch.clientY - touchStartRef.current.y;

    if (Math.abs(deltaX) < 36 || Math.abs(deltaX) <= Math.abs(deltaY)) {
      return;
    }

    if (deltaX < 0) {
      showNext();
    } else {
      showPrevious();
    }
  };

  if (!images.length) {
    return (
      <>
        <div className="emptyState">
          <p className="emptyEyebrow">No pages here yet</p>
          <h3>This chapter is still waiting for photos.</h3>
          <p>Once images are added, this section will feel like the next spread in the album.</p>
        </div>

        <style jsx>{`
          .emptyState {
            min-height: 280px;
            display: grid;
            place-items: center;
            gap: 10px;
            padding: 40px 20px;
            border-radius: 24px;
            background: linear-gradient(180deg, rgba(24, 15, 10, 0.92), rgba(12, 8, 6, 0.96));
            border: 1px solid rgba(241, 223, 198, 0.08);
            text-align: center;
          }

          .emptyEyebrow {
            font-size: 0.78rem;
            font-weight: 600;
            letter-spacing: 0.2em;
            text-transform: uppercase;
            color: #d2a882;
          }

          h3 {
            font-family: 'Cormorant Garamond', serif;
            font-size: 2.1rem;
            color: #f7ead9;
          }

          p:last-child {
            max-width: 420px;
            color: rgba(245, 232, 216, 0.72);
            line-height: 1.7;
          }
        `}</style>
      </>
    );
  }

  return (
    <>
      <div className="tools">
        <div className="toolsCopy">
          <p className="toolsEyebrow">Album downloads</p>
          <h3>
            {selected.size
              ? `${selected.size} photo${selected.size === 1 ? '' : 's'} selected`
              : `${images.length} photos in this chapter`}
          </h3>
          <p>Select favorites, save this chapter, or export the whole wedding album at once.</p>
        </div>

        <div className="toolsActions">
          <label className="selectToggle">
            <input
              type="checkbox"
              checked={isAllSelected}
              onChange={() => (isAllSelected ? setSelected(new Set()) : setSelected(new Set(images.map((image) => image.public_id))))}
            />
            <span>{isAllSelected ? 'Clear selection' : 'Select all photos'}</span>
          </label>

          <div className="buttonRow">
            {selected.size > 0 && (
              <button type="button" className="actionButton actionButtonAccent" onClick={downloadSelected} disabled={!!progress}>
                Download selected
              </button>
            )}
            <button type="button" className="actionButton" onClick={downloadCurrentChapter} disabled={!!progress}>
              Download chapter
            </button>
            {!!allTabs?.length && (
              <button type="button" className="actionButton" onClick={downloadWholeAlbum} disabled={!!progress}>
                Download full album
              </button>
            )}
          </div>
        </div>
      </div>

      {progress && (
        <div className="progressCard">
          <div
            className="progressFill"
            style={{ width: progress.total ? `${(progress.done / progress.total) * 100}%` : '6%' }}
          />
          <span className="progressText">
            {progress.total
              ? `Preparing ${progress.done} of ${progress.total} photos`
              : 'Collecting album photos'}
          </span>
        </div>
      )}

      <div className="photoGrid">
        {images.map((image, index) => {
          const isSelected = selected.has(image.public_id);

          return (
            <article key={image.public_id} className={`photoCard ${isSelected ? 'photoCardSelected' : ''}`}>
              <label className="photoPick">
                <input
                  type="checkbox"
                  checked={isSelected}
                  onChange={() => toggleSelect(image.public_id)}
                />
                <span>{isSelected ? 'Picked' : 'Pick'}</span>
              </label>

              <button type="button" className="previewButton" onClick={() => setPreviewIndex(index)}>
                <div className="imageFrame">
                  <span className="flowerCorner flowerCornerTopLeft" />
                  <span className="flowerCorner flowerCornerTopRight" />
                  <span className="flowerCorner flowerCornerBottomLeft" />
                  <span className="flowerCorner flowerCornerBottomRight" />
                  <img
                    src={getThumbUrl(image)}
                    alt={`${tabLabel || 'Wedding album'} photo ${index + 1}`}
                    className="photoImage"
                    loading="lazy"
                  />
                  <span className="photoOverlay">
                    <span className="overlayPill">View photo</span>
                  </span>
                </div>
              </button>

              <div className="photoMeta">
                <div>
                  <p className="frameChapter">{tabLabel || 'Wedding Album'}</p>
                  <p className="frameHint">Open the photo to view it in full size.</p>
                </div>
                <button
                  type="button"
                  className="metaButton"
                  onClick={() => handleSingleDownload(image.url, image.public_id)}
                >
                  Download
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {preview && (
        <div className="lightbox" role="dialog" aria-modal="true" onClick={() => setPreviewIndex(null)}>
          <button type="button" className="lightboxClose" onClick={() => setPreviewIndex(null)}>
            Close
          </button>

          <button
            type="button"
            className="lightboxArrow lightboxArrowLeft"
            onClick={(event) => {
              event.stopPropagation();
              showPrevious();
            }}
          >
            Previous
          </button>

          <div
            className="lightboxPaper"
            onClick={(event) => event.stopPropagation()}
            onTouchStart={handlePreviewTouchStart}
            onTouchEnd={handlePreviewTouchEnd}
          >
            <div className="lightboxFrame">
              <img
                src={preview.url.replace('/upload/', '/upload/w_1600,q_auto,f_auto/')}
                alt={`${tabLabel || 'Wedding album'} selected photo`}
                className="lightboxImage"
              />
            </div>

            <div className="lightboxBar">
              <div>
                <p className="lightboxEyebrow">{tabLabel || 'Wedding album'}</p>
                <p className="lightboxCount">Selected wedding memory</p>
              </div>

              <button
                type="button"
                className="lightboxDownload"
                onClick={() => handleSingleDownload(preview.url, preview.public_id)}
              >
                Download photo
              </button>
            </div>
          </div>

          <button
            type="button"
            className="lightboxArrow lightboxArrowRight"
            onClick={(event) => {
              event.stopPropagation();
              showNext();
            }}
          >
            Next
          </button>
        </div>
      )}

      <style jsx>{`
        .tools {
          display: grid;
          grid-template-columns: minmax(0, 1fr) auto;
          gap: 20px;
          align-items: center;
          padding: 22px;
          border-radius: 24px;
          background: linear-gradient(180deg, rgba(28, 17, 11, 0.92), rgba(13, 8, 6, 0.96));
          border: 1px solid rgba(241, 223, 198, 0.08);
        }

        .toolsEyebrow,
        .lightboxEyebrow {
          font-size: 0.76rem;
          font-weight: 600;
          letter-spacing: 0.18em;
          text-transform: uppercase;
          color: #d2a882;
        }

        .toolsCopy h3 {
          margin: 8px 0 6px;
          font-family: 'Cormorant Garamond', serif;
          font-size: 2rem;
          color: #f7ead9;
        }

        .toolsCopy p:last-child {
          color: rgba(245, 232, 216, 0.72);
          line-height: 1.7;
        }

        .toolsActions {
          display: grid;
          gap: 12px;
          justify-items: end;
        }

        .selectToggle {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          font-size: 0.88rem;
          color: rgba(245, 232, 216, 0.78);
          cursor: pointer;
        }

        .selectToggle input,
        .photoPick input {
          width: 17px;
          height: 17px;
          accent-color: #b16c40;
        }

        .buttonRow {
          display: flex;
          flex-wrap: wrap;
          justify-content: flex-end;
          gap: 10px;
        }

        .actionButton,
        .metaButton,
        .lightboxDownload,
        .lightboxClose,
        .lightboxArrow {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          border: 0;
          cursor: pointer;
          font-family: 'Jost', sans-serif;
          font-weight: 600;
          transition: transform 0.2s ease, background-color 0.2s ease, color 0.2s ease,
            box-shadow 0.2s ease;
        }

        .actionButton {
          min-height: 42px;
          padding: 0 16px;
          border-radius: 999px;
          background: rgba(255, 250, 244, 0.08);
          color: #f3dfc8;
        }

        .actionButtonAccent {
          background: linear-gradient(135deg, #a56438, #d48b56);
          color: #fff9f2;
          box-shadow: 0 12px 24px rgba(173, 99, 52, 0.2);
        }

        .actionButton:hover:not(:disabled),
        .metaButton:hover,
        .lightboxDownload:hover,
        .lightboxClose:hover,
        .lightboxArrow:hover {
          transform: translateY(-2px);
        }

        .actionButton:disabled {
          opacity: 0.55;
          cursor: not-allowed;
        }

        .progressCard {
          position: relative;
          overflow: hidden;
          margin-top: 14px;
          min-height: 48px;
          display: flex;
          align-items: center;
          padding: 0 18px;
          border-radius: 18px;
          background: rgba(24, 15, 10, 0.92);
          border: 1px solid rgba(241, 223, 198, 0.08);
        }

        .progressFill {
          position: absolute;
          inset: 0 auto 0 0;
          background: linear-gradient(90deg, rgba(177, 108, 64, 0.16), rgba(212, 139, 86, 0.4));
          transition: width 0.28s ease;
        }

        .progressText {
          position: relative;
          z-index: 1;
          font-size: 0.9rem;
          color: #eedac0;
        }

        .photoGrid {
          columns: 3 290px;
          column-gap: 18px;
          margin-top: 18px;
        }

        .photoCard {
          position: relative;
          display: inline-block;
          width: 100%;
          margin: 0 0 18px;
          padding: 14px;
          border-radius: 26px;
          background: linear-gradient(180deg, rgba(26, 16, 11, 0.96), rgba(12, 8, 6, 0.98));
          border: 1px solid rgba(241, 223, 198, 0.08);
          box-shadow: 0 16px 32px rgba(3, 1, 0, 0.28);
          break-inside: avoid;
        }

        .photoCardSelected {
          box-shadow: 0 0 0 2px rgba(177, 108, 64, 0.34), 0 16px 32px rgba(39, 22, 13, 0.1);
        }

        .photoPick {
          position: absolute;
          top: 26px;
          left: 26px;
          z-index: 2;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 8px 12px;
          border-radius: 999px;
          background: rgba(16, 10, 7, 0.84);
          box-shadow: 0 8px 18px rgba(0, 0, 0, 0.2);
          color: #efdcc3;
          cursor: pointer;
        }

        .previewButton {
          width: 100%;
          border: 0;
          padding: 0;
          background: transparent;
          cursor: pointer;
          text-align: left;
        }

        .imageFrame {
          position: relative;
          padding: 14px;
          border-radius: 22px;
          background:
            linear-gradient(180deg, rgba(111, 63, 38, 0.72), rgba(38, 22, 15, 0.92)),
            linear-gradient(135deg, #d7a46e, #7b462b);
          box-shadow:
            inset 0 0 0 1px rgba(244, 214, 175, 0.14),
            0 12px 24px rgba(0, 0, 0, 0.22);
        }

        .imageFrame::before {
          content: '';
          position: absolute;
          inset: 8px;
          border-radius: 18px;
          border: 1px solid rgba(247, 226, 200, 0.14);
          pointer-events: none;
        }

        .photoImage {
          width: 100%;
          display: block;
          border-radius: 14px;
          position: relative;
          z-index: 1;
        }

        .photoOverlay {
          position: absolute;
          inset: 14px;
          display: flex;
          justify-content: flex-end;
          padding: 16px;
          align-items: flex-start;
          border-radius: 14px;
          background: linear-gradient(180deg, rgba(20, 10, 7, 0.34), transparent 55%);
          opacity: 0;
          transition: opacity 0.2s ease;
          pointer-events: none;
          z-index: 2;
        }

        .photoCard:hover .photoOverlay {
          opacity: 1;
        }

        .overlayPill {
          display: inline-flex;
          align-items: center;
          min-height: 34px;
          padding: 0 12px;
          border-radius: 999px;
          background: rgba(17, 11, 8, 0.88);
          color: #f2dfc8;
          font-size: 0.82rem;
          font-weight: 600;
        }

        .flowerCorner {
          position: absolute;
          width: 42px;
          height: 42px;
          border-radius: 999px;
          z-index: 2;
          pointer-events: none;
          background:
            radial-gradient(circle at 50% 50%, #f6d9a2 0 18%, transparent 19%),
            radial-gradient(circle at 50% 9%, rgba(238, 179, 112, 0.96) 0 22%, transparent 23%),
            radial-gradient(circle at 91% 50%, rgba(210, 126, 85, 0.94) 0 22%, transparent 23%),
            radial-gradient(circle at 50% 91%, rgba(193, 103, 75, 0.94) 0 22%, transparent 23%),
            radial-gradient(circle at 9% 50%, rgba(228, 162, 104, 0.94) 0 22%, transparent 23%);
          filter: drop-shadow(0 4px 6px rgba(0, 0, 0, 0.2));
        }

        .flowerCornerTopLeft {
          top: -8px;
          left: -8px;
        }

        .flowerCornerTopRight {
          top: -8px;
          right: -8px;
          transform: rotate(90deg);
        }

        .flowerCornerBottomLeft {
          bottom: -8px;
          left: -8px;
          transform: rotate(270deg);
        }

        .flowerCornerBottomRight {
          bottom: -8px;
          right: -8px;
          transform: rotate(180deg);
        }

        .photoMeta {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          padding-top: 14px;
        }

        .frameChapter {
          font-family: 'Cormorant Garamond', serif;
          font-size: 1.6rem;
          color: #f7ead9;
        }

        .frameHint {
          margin-top: 4px;
          color: rgba(245, 232, 216, 0.62);
          line-height: 1.6;
        }

        .metaButton {
          min-height: 40px;
          padding: 0 16px;
          border-radius: 999px;
          background: rgba(255, 250, 244, 0.08);
          color: #f2dfc8;
        }

        .lightbox {
          position: fixed;
          inset: 0;
          z-index: 1000;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 24px;
          background: rgba(10, 6, 4, 0.88);
          backdrop-filter: blur(16px);
        }

        .lightboxPaper {
          position: relative;
          z-index: 1;
          width: min(1080px, 100%);
          padding: 16px;
          border-radius: 28px;
          background: linear-gradient(180deg, rgba(28, 17, 11, 0.98), rgba(12, 8, 6, 0.98));
          box-shadow: 0 30px 80px rgba(0, 0, 0, 0.35);
        }

        .lightboxFrame {
          padding: 12px;
          border-radius: 22px;
          background: linear-gradient(180deg, rgba(111, 63, 38, 0.82), rgba(38, 22, 15, 0.96));
        }

        .lightboxImage {
          width: 100%;
          max-height: 72vh;
          object-fit: contain;
          display: block;
          border-radius: 18px;
          background: #120b07;
        }

        .lightboxBar {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: space-between;
          gap: 14px;
          padding: 16px 6px 4px;
        }

        .lightboxCount {
          margin-top: 4px;
          font-family: 'Cormorant Garamond', serif;
          font-size: 1.55rem;
          color: #f7ead9;
        }

        .lightboxDownload {
          min-height: 44px;
          padding: 0 18px;
          border-radius: 999px;
          background: linear-gradient(135deg, #a56438, #d58f59);
          color: #fff9f2;
          box-shadow: 0 12px 24px rgba(173, 99, 52, 0.22);
        }

        .lightboxClose {
          position: absolute;
          inset: 18px 18px auto auto;
          min-height: 42px;
          padding: 0 16px;
          border-radius: 999px;
          background: rgba(16, 10, 7, 0.88);
          color: #f2dfc8;
          z-index: 2;
        }

        .lightboxArrow {
          position: absolute;
          top: 50%;
          min-height: 48px;
          padding: 0 16px;
          border-radius: 999px;
          background: rgba(16, 10, 7, 0.88);
          color: #f2dfc8;
          transform: translateY(-50%);
          z-index: 2;
        }

        .lightboxArrowLeft {
          left: 24px;
        }

        .lightboxArrowRight {
          right: 24px;
        }

        @media (max-width: 920px) {
          .tools {
            grid-template-columns: 1fr;
          }

          .toolsActions {
            justify-items: start;
          }

          .buttonRow {
            justify-content: flex-start;
          }

          .lightboxArrow {
            top: auto;
            bottom: 22px;
            transform: none;
          }

          .lightboxArrowLeft {
            left: 24px;
          }

          .lightboxArrowRight {
            right: 24px;
          }
        }

        @media (max-width: 640px) {
          .tools {
            padding: 18px;
            border-radius: 20px;
          }

          .toolsCopy h3 {
            font-size: 1.6rem;
          }

          .photoGrid {
            display: grid;
            grid-template-columns: repeat(4, minmax(0, 1fr));
            gap: 8px;
            columns: auto;
            column-gap: 0;
            margin-top: 14px;
          }

          .photoCard {
            margin: 0;
            padding: 0;
            border-radius: 0;
            border: 0;
            background: transparent;
            box-shadow: none;
            break-inside: auto;
          }

          .photoPick {
            top: 10px;
            left: 10px;
            width: 20px;
            height: 20px;
            padding: 0;
            border-radius: 999px;
            justify-content: center;
            background: rgba(16, 10, 7, 0.78);
          }

          .photoPick span {
            display: none;
          }

          .photoPick input {
            width: 12px;
            height: 12px;
          }

          .imageFrame {
            padding: 0;
            border-radius: 10px;
            aspect-ratio: 1 / 1.12;
            background: transparent;
            box-shadow: none;
          }

          .imageFrame::before {
            display: none;
          }

          .photoImage {
            height: 100%;
            border-radius: 10px;
            object-fit: cover;
            object-position: center;
          }

          .photoOverlay,
          .photoMeta {
            display: none;
          }

          .flowerCorner {
            display: none;
          }

          .buttonRow {
            width: 100%;
            display: grid;
            grid-template-columns: 1fr;
          }

          .actionButton,
          .metaButton,
          .lightboxDownload {
            width: 100%;
            justify-content: center;
          }

          .lightbox {
            padding: 18px 12px 82px;
          }

          .lightboxPaper {
            padding: 12px;
            border-radius: 22px;
            touch-action: pan-y;
          }

          .lightboxBar {
            padding-top: 14px;
          }

          .lightboxClose {
            top: 12px;
            right: 12px;
          }

          .lightboxArrow {
            bottom: 18px;
          }
        }
      `}</style>
    </>
  );
}
