/* eslint-disable @next/next/no-img-element */

import { useEffect, useRef, useState } from 'react';

function getSlideSrc(image) {
  return image.url.replace('/upload/', '/upload/w_1800,q_auto,f_auto/');
}

export default function Slideshow({ images, title }) {
  const [current, setCurrent] = useState(0);
  const [visibleIndex, setVisibleIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const timerRef = useRef(null);
  const transitionTokenRef = useRef(0);
  const touchStartRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    setCurrent(0);
    setVisibleIndex(0);
    setPlaying(images.length > 1);
  }, [images]);

  useEffect(() => {
    clearInterval(timerRef.current);

    if (playing && images.length > 1) {
      timerRef.current = setInterval(() => {
        setCurrent((value) => (value + 1) % images.length);
      }, 3200);
    }

    return () => clearInterval(timerRef.current);
  }, [images.length, playing]);

  useEffect(() => {
    if (!images.length || current === visibleIndex) {
      return undefined;
    }

    const nextImage = images[current];
    const nextSrc = getSlideSrc(nextImage);
    const token = transitionTokenRef.current + 1;
    transitionTokenRef.current = token;

    let cancelled = false;
    const preload = new window.Image();
    preload.src = nextSrc;

    const finishSwap = () => {
      if (!cancelled && transitionTokenRef.current === token) {
        setVisibleIndex(current);
      }
    };

    if (preload.complete) {
      finishSwap();
    } else {
      preload.onload = finishSwap;
      preload.onerror = finishSwap;
    }

    return () => {
      cancelled = true;
    };
  }, [current, images, visibleIndex]);

  useEffect(() => {
    if (!images.length) {
      return undefined;
    }

    const handleKeyDown = (event) => {
      if (event.key === 'ArrowLeft') {
        clearInterval(timerRef.current);
        setPlaying(false);
        setCurrent((value) => (value - 1 + images.length) % images.length);
      }

      if (event.key === 'ArrowRight') {
        clearInterval(timerRef.current);
        setPlaying(false);
        setCurrent((value) => (value + 1) % images.length);
      }

      if (event.key === ' ') {
        event.preventDefault();
        setPlaying((value) => !value);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [images.length]);

  useEffect(() => {
    if (!images.length) {
      return undefined;
    }

    const nextIndexes = [
      visibleIndex,
      (visibleIndex + 1) % images.length,
      (visibleIndex + 2) % images.length,
    ];

    nextIndexes.forEach((index) => {
      const preload = new window.Image();
      preload.src = getSlideSrc(images[index]);
    });

    return undefined;
  }, [images, visibleIndex]);

  if (!images.length) {
    return null;
  }

  const image = images[visibleIndex];
  const progress = `${((visibleIndex + 1) / images.length) * 100}%`;

  const previous = () => {
    clearInterval(timerRef.current);
    setPlaying(false);
    setCurrent((value) => (value - 1 + images.length) % images.length);
  };

  const next = () => {
    clearInterval(timerRef.current);
    setPlaying(false);
    setCurrent((value) => (value + 1) % images.length);
  };

  const handleTouchStart = (event) => {
    const touch = event.touches[0];
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = (event) => {
    const touch = event.changedTouches[0];
    const deltaX = touch.clientX - touchStartRef.current.x;
    const deltaY = touch.clientY - touchStartRef.current.y;

    if (Math.abs(deltaX) < 36 || Math.abs(deltaX) <= Math.abs(deltaY)) {
      return;
    }

    if (deltaX < 0) {
      next();
    } else {
      previous();
    }
  };

  return (
    <div className="slideshow">
      <div className="header">
        <div>
          <p className="eyebrow">Cinematic view</p>
          <h3>{title || 'Wedding Album'}</h3>
        </div>
        <p className="summary">Sit back and move through the chapter one beautiful photo at a time.</p>
      </div>

      <div className="stage">
        <div className="imageShell" onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd}>
          <img
            src={getSlideSrc(image)}
            alt={`${title || 'Wedding album'} photo ${visibleIndex + 1}`}
            className="image"
          />
          <div className="imageShade" />
        </div>

        <div className="floatingMeta">
          <span>{title || 'Wedding Album'}</span>
          <span>{visibleIndex + 1} / {images.length}</span>
        </div>

        <div className="controls">
          <button type="button" className="controlButton" onClick={previous}>
            Previous
          </button>
          <button type="button" className="controlButton controlButtonAccent" onClick={() => setPlaying((value) => !value)}>
            {playing ? 'Pause' : 'Play'}
          </button>
          <button type="button" className="controlButton" onClick={next}>
            Next
          </button>
        </div>

        <div className="progress">
          <span className="progressFill" style={{ width: progress }} />
        </div>
      </div>

      <div className="filmstrip">
        {images.map((item, index) => (
          <button
            key={item.public_id}
            type="button"
            className={`thumbButton ${index === visibleIndex ? 'thumbButtonActive' : ''}`}
            onClick={() => {
              clearInterval(timerRef.current);
              setPlaying(false);
              setCurrent(index);
            }}
          >
            <img
              src={item.url.replace('/upload/', '/upload/w_180,h_220,c_fill,q_auto:low,f_auto/')}
              alt={`Preview photo ${index + 1}`}
              className="thumbImage"
            />
          </button>
        ))}
      </div>

      <style jsx>{`
        .slideshow {
          display: grid;
          gap: 18px;
          padding: 18px;
        }

        .header {
          display: flex;
          flex-wrap: wrap;
          align-items: end;
          justify-content: space-between;
          gap: 16px;
          padding: 6px 8px 0;
        }

        .eyebrow {
          font-size: 0.76rem;
          font-weight: 600;
          letter-spacing: 0.18em;
          text-transform: uppercase;
          color: #d2a882;
        }

        .header h3 {
          margin-top: 8px;
          font-family: 'Cormorant Garamond', serif;
          font-size: clamp(2.2rem, 4vw, 3.3rem);
          color: #f7ead9;
        }

        .summary {
          max-width: 360px;
          color: rgba(245, 232, 216, 0.72);
          line-height: 1.7;
          text-align: right;
        }

        .stage {
          position: relative;
          padding: 16px;
          border-radius: 30px;
          background: linear-gradient(180deg, #1f130d, #0f0806);
          box-shadow: 0 24px 60px rgba(0, 0, 0, 0.28);
        }

        .imageShell {
          position: relative;
          overflow: hidden;
          border-radius: 22px;
          background: #120b07;
        }

        .image {
          width: 100%;
          height: min(68vh, 760px);
          display: block;
          object-fit: cover;
        }

        .imageShade {
          position: absolute;
          inset: 0;
          background: linear-gradient(180deg, rgba(10, 6, 4, 0.05), rgba(10, 6, 4, 0.48));
          pointer-events: none;
        }

        .floatingMeta {
          position: absolute;
          inset: 34px 34px auto;
          display: flex;
          justify-content: space-between;
          gap: 14px;
          color: #fff4e5;
          font-size: 0.84rem;
          font-weight: 600;
          letter-spacing: 0.12em;
          text-transform: uppercase;
        }

        .controls {
          position: absolute;
          inset: auto 34px 36px;
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          gap: 10px;
        }

        .controlButton {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          min-height: 42px;
          padding: 0 18px;
          border: 0;
          border-radius: 999px;
          background: rgba(255, 249, 240, 0.12);
          color: #fff3e3;
          font-family: 'Jost', sans-serif;
          font-weight: 600;
          cursor: pointer;
          transition: transform 0.2s ease, background-color 0.2s ease;
          backdrop-filter: blur(8px);
        }

        .controlButtonAccent {
          background: linear-gradient(135deg, #a56438, #d48b56);
        }

        .controlButton:hover {
          transform: translateY(-2px);
        }

        .progress {
          position: absolute;
          inset: auto 24px 16px;
          height: 4px;
          border-radius: 999px;
          background: rgba(255, 248, 238, 0.16);
          overflow: hidden;
        }

        .progressFill {
          display: block;
          height: 100%;
          border-radius: inherit;
          background: linear-gradient(90deg, #d58f59, #fff0de);
          transition: width 0.25s ease;
        }

        .filmstrip {
          display: flex;
          gap: 10px;
          overflow-x: auto;
          padding: 6px 2px 2px;
          scrollbar-width: thin;
          scrollbar-color: rgba(151, 104, 66, 0.4) transparent;
        }

        .thumbButton {
          position: relative;
          flex: 0 0 auto;
          width: 126px;
          padding: 8px;
          border: 0;
          border-radius: 18px;
          background: rgba(255, 250, 244, 0.08);
          cursor: pointer;
          transition: transform 0.2s ease, box-shadow 0.2s ease;
        }

        .thumbButton:hover {
          transform: translateY(-2px);
        }

        .thumbButtonActive {
          box-shadow: 0 0 0 2px rgba(177, 108, 64, 0.28);
        }

        .thumbImage {
          width: 100%;
          height: 110px;
          object-fit: cover;
          display: block;
          border-radius: 12px;
        }

        @media (max-width: 780px) {
          .slideshow {
            padding: 10px;
          }

          .header {
            padding: 2px 4px 0;
          }

          .summary {
            text-align: left;
          }

          .stage {
            padding: 12px;
            border-radius: 24px;
          }

          .imageShell {
            display: flex;
            align-items: center;
            justify-content: center;
            min-height: 52vh;
          }

          .image {
            height: min(52vh, 460px);
            object-fit: contain;
            background: #120b07;
          }

          .floatingMeta {
            inset: 24px 24px auto;
            flex-direction: column;
            align-items: flex-start;
          }

          .controls {
            position: static;
            margin-top: 12px;
            inset: auto;
          }

          .controlButton {
            flex: 1 1 110px;
          }

          .progress {
            position: static;
            margin-top: 12px;
            inset: auto;
          }

          .thumbButton {
            width: 96px;
          }

          .thumbImage {
            height: 88px;
          }
        }

        @media (max-width: 520px) {
          .imageShell {
            min-height: 48vh;
          }

          .image {
            height: min(48vh, 400px);
          }

          .floatingMeta {
            inset: 18px 18px auto;
          }

          .controls {
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }

          .controlButton:last-child {
            grid-column: 1 / -1;
          }
        }
      `}</style>
    </div>
  );
}
