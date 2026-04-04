/* eslint-disable @next/next/no-img-element */

import { useEffect, useRef, useState } from 'react';
import Head from 'next/head';
import AlbumCover from '../components/AlbumCover';
import ImageGrid from '../components/ImageGrid';
import Slideshow from '../components/Slideshow';

const FAMILY_HERO =
  'https://res.cloudinary.com/dhslu0xo6/image/upload/q_100,f_auto/Family_exsytr.jpg';

const CHAPTER_NOTES = {
  __all__:
    'The full wedding day flows here as one keepsake, from rituals and portraits to the final farewell.',
  haldifunction:
    'Sunlit haldi rituals, laughter, and the warm beginning of the celebration.',
  mehandifunction:
    'Henna details, close family moments, and quiet excitement before the main ceremony.',
  mahilasangeet:
    'Music, dancing, and the kind of energy that fills the house before the wedding day.',
  kathanight:
    'Blessings, tradition, and reflective moments captured between the louder celebrations.',
  barat:
    'The arrival, the procession, and the rush of movement before the ceremony begins.',
  jaimala:
    'The exchange of garlands and one of the happiest chapters of the wedding story.',
  bride_groom:
    'Portraits of the couple, softer glances, and the quieter beauty between rituals.',
  vidai_pagphera:
    'The emotional farewell and the closing pages of the wedding album.',
  familytogather:
    'A family portrait page, gathered together in one joyful moment.',
};

function fetchJson(url) {
  return fetch(url).then((response) => {
    if (!response.ok) {
      throw new Error(`Request failed: ${response.status}`);
    }
    return response.json();
  });
}

function formatCount(value) {
  return value > 0 ? String(value).padStart(2, '0') : '--';
}

function getChapterNote(activeTab, activeLabel) {
  if (CHAPTER_NOTES[activeTab]) {
    return CHAPTER_NOTES[activeTab];
  }

  if (!activeLabel) {
    return 'A hand-picked collection of wedding memories.';
  }

  return `A curated collection of memories from ${activeLabel}.`;
}

export default function Home() {
  const [tabs, setTabs] = useState([]);
  const [activeTab, setActiveTab] = useState(null);
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [view, setView] = useState('grid');
  const [showCover, setShowCover] = useState(true);
  const cacheRef = useRef({});

  useEffect(() => {
    let cancelled = false;

    async function loadTabs() {
      try {
        const data = await fetchJson('/api/tabs');
        if (cancelled) {
          return;
        }

        const nextTabs = data.tabs || [];
        setTabs(nextTabs);
        if (nextTabs.length) {
          setActiveTab((currentTab) => currentTab || nextTabs[0].key);
        }
      } catch {
        if (!cancelled) {
          setTabs([]);
        }
      }
    }

    loadTabs();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!activeTab) {
      setLoading(false);
      return undefined;
    }

    let cancelled = false;

    async function loadImages() {
      if (activeTab === '__all__') {
        if (!tabs.length) {
          setLoading(false);
          return;
        }

        const missingTabs = tabs.filter((tab) => !cacheRef.current[tab.key]);
        if (!missingTabs.length) {
          setLoading(false);
          setImages(tabs.flatMap((tab) => cacheRef.current[tab.key] || []));
          return;
        }

        setLoading(true);
        setImages([]);

        try {
          const results = await Promise.all(
            missingTabs.map(async (tab) => {
              const data = await fetchJson(`/api/images/${tab.key}`);
              return { key: tab.key, images: data.images || [] };
            })
          );

          results.forEach((entry) => {
            cacheRef.current[entry.key] = entry.images;
          });

          if (!cancelled) {
            setImages(tabs.flatMap((tab) => cacheRef.current[tab.key] || []));
          }
        } catch {
          if (!cancelled) {
            setImages([]);
          }
        } finally {
          if (!cancelled) {
            setLoading(false);
          }
        }

        return;
      }

      if (cacheRef.current[activeTab]) {
        setLoading(false);
        setImages(cacheRef.current[activeTab]);
        return;
      }

      setLoading(true);
      setImages([]);

      try {
        const data = await fetchJson(`/api/images/${activeTab}`);
        cacheRef.current[activeTab] = data.images || [];

        if (!cancelled) {
          setImages(cacheRef.current[activeTab]);
        }
      } catch {
        if (!cancelled) {
          setImages([]);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadImages();

    return () => {
      cancelled = true;
    };
  }, [activeTab, tabs]);

  const totalPhotos = tabs.reduce((sum, tab) => sum + tab.count, 0);
  const activeTabData =
    activeTab === '__all__'
      ? { label: 'Complete Album', count: totalPhotos }
      : tabs.find((tab) => tab.key === activeTab);
  const activeLabel = activeTabData?.label || 'Wedding Album';
  const activeCount = activeTabData?.count || images.length;
  const chapterNote = getChapterNote(activeTab, activeLabel);
  const chapterCount = tabs.length;

  const heroStats = [
    { label: 'chapters', value: formatCount(chapterCount) },
    { label: 'moments', value: formatCount(totalPhotos) },
    { label: 'view', value: view === 'grid' ? 'Grid' : 'Cinema' },
  ];

  const handleTabChange = (key) => {
    setActiveTab(key);
    setView('grid');
  };

  return (
    <>
      <Head>
        <title>Ravi &amp; Divya | Wedding Album</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta
          name="description"
          content="A hand-bound digital album for Ravi and Divya's wedding celebration."
        />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;500;600;700&family=Jost:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </Head>

      {showCover ? (
        <AlbumCover
          chapterCount={chapterCount}
          photoCount={totalPhotos}
          onEnter={() => setShowCover(false)}
        />
      ) : (
        <div className="page">
          <div className="pageGlow glowOne" />
          <div className="pageGlow glowTwo" />
          <div className="pageGlow glowThree" />

          <div className="shell">
            <header className="hero">
              <div className="heroMediaFrame">
                <span className="heroFlower heroFlowerTopLeft" />
                <span className="heroFlower heroFlowerTopRight" />
                <span className="heroFlower heroFlowerBottomLeft" />
                <span className="heroFlower heroFlowerBottomRight" />

                <img
                  src={FAMILY_HERO}
                  alt="Family portrait from Ravi and Divya's wedding"
                  className="heroImage"
                />
                <div className="heroImageShade" />

                <div className="heroOverlayContent">
                  <div className="heroTopRow">
                    <p className="eyebrow heroEyebrow">Wedding keepsake</p>
                    <span className="heroCaptionLabel">Album opener</span>
                  </div>

                  <div className="heroTextPanel">
                    <h1 className="heroTitle">
                      Ravi <span>&amp;</span> Divya
                    </h1>
                    <p className="heroLead">
                      A more intimate way to browse the celebration, designed like a hand-bound
                      wedding album instead of a plain photo dump.
                    </p>

                    <div className="statGrid">
                      {heroStats.map((stat) => (
                        <div key={stat.label} className="statCard">
                          <span className="statValue">{stat.value}</span>
                          <span className="statLabel">{stat.label}</span>
                        </div>
                      ))}
                    </div>

                    <div className="heroActions">
                      <button type="button" className="primaryButton" onClick={() => setView('slideshow')}>
                        Start cinematic view
                      </button>
                      <button type="button" className="secondaryButton" onClick={() => setShowCover(true)}>
                        Back to cover
                      </button>
                    </div>

                    <div className="heroNote">
                      <p className="heroNoteTitle">Album note</p>
                      <p>
                        Browse each ritual like a chapter, or switch to cinematic view for a
                        slower, full-screen way to revisit the day.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </header>

            <section className="chapterStrip">
              <div className="sectionIntro">
                <p className="eyebrow">Browse by chapter</p>
                <h2>Move through the wedding like turning pages</h2>
                <p>
                  Each section follows the flow of the celebration, from haldi and mehndi to the
                  ceremony, portraits, and farewell.
                </p>
              </div>

              <nav className="tabRail" aria-label="Album chapters">
                <button
                  type="button"
                  className={`tabButton ${activeTab === '__all__' ? 'tabButtonActive' : ''}`}
                  onClick={() => handleTabChange('__all__')}
                >
                  <span className="tabText">Complete Album</span>
                  <span className="tabCount">{totalPhotos}</span>
                </button>

                {tabs.map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    className={`tabButton ${activeTab === tab.key ? 'tabButtonActive' : ''}`}
                    onClick={() => handleTabChange(tab.key)}
                  >
                    <span className="tabText">{tab.label}</span>
                    <span className="tabCount">{tab.count}</span>
                  </button>
                ))}
              </nav>
            </section>

            <section className="albumBoard">
              <div className="boardTop">
                <div className="boardCopy">
                  <p className="eyebrow">Current chapter</p>
                  <h2>{activeLabel}</h2>
                  <p className="boardLead">{chapterNote}</p>

                  <div className="boardMeta">
                    <div className="metaCard">
                      <span className="metaValue">{formatCount(activeCount)}</span>
                      <span className="metaLabel">photos in view</span>
                    </div>
                    <div className="metaCard">
                      <span className="metaValue">{view === 'grid' ? 'Album' : 'Cinema'}</span>
                      <span className="metaLabel">display mode</span>
                    </div>
                    <div className="metaCard">
                      <span className="metaValue">{formatCount(chapterCount)}</span>
                      <span className="metaLabel">visible chapters</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="controlRail">
                <div className="controlField">
                  <span>All chapters are shown above</span>
                  <p className="controlText">
                    Pick any visible tab to switch chapters. The dropdown has been removed so every
                    part of the wedding stays easy to browse.
                  </p>
                </div>

                <div className="viewSwitch" aria-label="Display style">
                  <button
                    type="button"
                    className={`switchButton ${view === 'grid' ? 'switchButtonActive' : ''}`}
                    onClick={() => setView('grid')}
                  >
                    Album grid
                  </button>
                  <button
                    type="button"
                    className={`switchButton ${view === 'slideshow' ? 'switchButtonActive' : ''}`}
                    onClick={() => setView('slideshow')}
                  >
                    Cinematic view
                  </button>
                </div>
              </div>

              <main className="viewerCard">
                {loading ? (
                  <div className="loadingState">
                    <div className="loadingSpinner" />
                    <div>
                      <p className="loadingTitle">Preparing the next pages</p>
                      <p className="loadingText">Collecting wedding memories for this chapter.</p>
                    </div>
                  </div>
                ) : view === 'slideshow' ? (
                  <Slideshow images={images} title={activeLabel} />
                ) : (
                  <ImageGrid images={images} tabLabel={activeLabel} allTabs={tabs} />
                )}
              </main>
            </section>

            <footer className="footer">
              <p>Ravi and Divya</p>
              <span>Wedding album</span>
              <span>2 October 2025</span>
            </footer>
          </div>

          <style jsx>{`
            .page {
              position: relative;
              min-height: 100vh;
              padding: 32px 16px 88px;
              color: #2e2117;
            }

            .pageGlow {
              position: fixed;
              border-radius: 999px;
              filter: blur(0);
              pointer-events: none;
              opacity: 0.65;
            }

            .glowOne {
              inset: 48px auto auto 6%;
              width: 240px;
              height: 240px;
              background: radial-gradient(circle, rgba(205, 154, 110, 0.35), transparent 72%);
            }

            .glowTwo {
              inset: 20% 5% auto auto;
              width: 300px;
              height: 300px;
              background: radial-gradient(circle, rgba(133, 77, 52, 0.28), transparent 74%);
            }

            .glowThree {
              inset: auto auto 8% 22%;
              width: 260px;
              height: 260px;
              background: radial-gradient(circle, rgba(255, 240, 215, 0.14), transparent 75%);
            }

            .shell {
              position: relative;
              z-index: 1;
              max-width: 1380px;
              margin: 0 auto;
              display: grid;
              gap: 28px;
            }

            .hero {
              display: block;
              padding: 20px;
              border-radius: 34px;
              background: rgba(20, 12, 8, 0.74);
              border: 1px solid rgba(241, 223, 198, 0.12);
              box-shadow: 0 28px 80px rgba(8, 4, 2, 0.42);
              backdrop-filter: blur(18px);
            }

            .heroMediaFrame {
              position: relative;
              min-height: clamp(380px, 60vh, 620px);
              border-radius: 28px;
              padding: 18px;
              overflow: hidden;
              background:
                linear-gradient(180deg, rgba(122, 69, 40, 0.72), rgba(33, 18, 11, 0.96)),
                linear-gradient(135deg, #f2d5a7, #8a4c2d);
              box-shadow:
                inset 0 0 0 1px rgba(244, 214, 175, 0.16),
                0 20px 46px rgba(0, 0, 0, 0.26);
            }

            .heroMediaFrame::before {
              content: '';
              position: absolute;
              inset: 10px;
              border-radius: 22px;
              border: 1px solid rgba(247, 226, 200, 0.14);
              pointer-events: none;
              z-index: 1;
            }

            .heroImage {
              width: 100%;
              height: 100%;
              min-height: clamp(340px, 54vh, 560px);
              object-fit: cover;
              display: block;
              border-radius: 22px;
            }

            .heroImageShade {
              position: absolute;
              inset: 18px;
              border-radius: 22px;
              background:
                linear-gradient(180deg, rgba(18, 10, 7, 0.18), rgba(18, 10, 7, 0.12) 18%, rgba(18, 10, 7, 0.38) 55%, rgba(18, 10, 7, 0.88));
              z-index: 1;
            }

            .heroOverlayContent {
              position: absolute;
              inset: 0;
              z-index: 2;
              display: flex;
              flex-direction: column;
              justify-content: space-between;
              padding: 42px;
            }

            .heroTopRow {
              display: flex;
              flex-wrap: wrap;
              align-items: center;
              justify-content: space-between;
              gap: 12px;
            }

            .heroCaptionLabel {
              display: inline-flex;
              padding: 6px 12px;
              border-radius: 999px;
              background: rgba(17, 10, 7, 0.78);
              border: 1px solid rgba(255, 243, 223, 0.18);
              font-size: 0.74rem;
              letter-spacing: 0.2em;
              text-transform: uppercase;
              color: #fff5e7;
            }

            .heroTextPanel {
              width: min(760px, 100%);
              display: grid;
              gap: 20px;
              padding: 28px;
              border-radius: 30px;
              background: linear-gradient(180deg, rgba(18, 10, 7, 0.42), rgba(18, 10, 7, 0.74));
              border: 1px solid rgba(255, 243, 223, 0.12);
              box-shadow: 0 18px 40px rgba(0, 0, 0, 0.22);
            }

            .eyebrow {
              font-size: 0.78rem;
              font-weight: 600;
              letter-spacing: 0.24em;
              text-transform: uppercase;
              color: #8e603d;
            }

            .heroEyebrow {
              color: #f1c998;
            }

            .heroTitle,
            .sectionIntro h2,
            .boardCopy h2 {
              font-family: 'Cormorant Garamond', serif;
              font-weight: 600;
              letter-spacing: 0.03em;
            }

            .heroTitle {
              font-size: clamp(3rem, 5vw, 5.3rem);
              line-height: 0.92;
              color: #fff3e1;
            }

            .heroTitle span {
              color: #dca06a;
              font-style: italic;
            }

            .heroLead,
            .sectionIntro p,
            .loadingText {
              font-size: 1rem;
              line-height: 1.75;
              color: #6f5642;
            }

            .boardLead {
              font-size: 1rem;
              line-height: 1.8;
              color: rgba(245, 232, 216, 0.78);
              max-width: 760px;
            }

            .heroLead {
              max-width: 680px;
              color: rgba(255, 241, 224, 0.84);
            }

            .statGrid {
              display: grid;
              grid-template-columns: repeat(3, minmax(0, 1fr));
              gap: 14px;
            }

            .statCard,
            .metaCard {
              display: flex;
              flex-direction: column;
              gap: 6px;
              padding: 16px 18px;
              border-radius: 18px;
              border: 1px solid rgba(154, 111, 71, 0.14);
            }

            .statCard {
              background: rgba(17, 10, 7, 0.56);
              border-color: rgba(255, 243, 223, 0.1);
            }

            .metaCard {
              background: rgba(255, 250, 244, 0.06);
              border-color: rgba(241, 223, 198, 0.08);
            }

            .statValue,
            .metaValue {
              font-family: 'Cormorant Garamond', serif;
              font-size: 2rem;
              font-weight: 600;
            }

            .statValue {
              color: #fff0dc;
            }

            .metaValue {
              color: #f7ead9;
            }

            .statLabel,
            .metaLabel {
              font-size: 0.75rem;
              letter-spacing: 0.16em;
              text-transform: uppercase;
            }

            .statLabel {
              color: rgba(240, 200, 156, 0.82);
            }

            .metaLabel {
              color: rgba(212, 171, 132, 0.82);
            }

            .heroActions {
              display: flex;
              flex-wrap: wrap;
              gap: 12px;
            }

            .primaryButton,
            .secondaryButton,
            .switchButton,
            .tabButton {
              cursor: pointer;
              transition: transform 0.22s ease, background-color 0.22s ease, border-color 0.22s ease,
                color 0.22s ease, box-shadow 0.22s ease;
            }

            .primaryButton,
            .secondaryButton {
              display: inline-flex;
              align-items: center;
              justify-content: center;
              min-height: 48px;
              padding: 0 20px;
              border-radius: 999px;
              font-family: 'Jost', sans-serif;
              font-size: 0.95rem;
              font-weight: 600;
            }

            .primaryButton {
              border: 1px solid transparent;
              background: linear-gradient(135deg, #a56438, #d08a55);
              color: #fffaf3;
              box-shadow: 0 12px 30px rgba(173, 99, 52, 0.22);
            }

            .secondaryButton {
              border: 1px solid rgba(255, 243, 223, 0.16);
              background: rgba(17, 10, 7, 0.42);
              color: #fff3e1;
            }

            .primaryButton:hover,
            .secondaryButton:hover,
            .switchButton:hover,
            .tabButton:hover {
              transform: translateY(-2px);
            }

            .heroNote {
              padding: 18px 20px;
              border-radius: 20px;
              background: rgba(17, 10, 7, 0.34);
              border: 1px solid rgba(255, 243, 223, 0.12);
            }

            .heroNoteTitle {
              margin-bottom: 6px;
              font-size: 0.78rem;
              font-weight: 700;
              letter-spacing: 0.18em;
              text-transform: uppercase;
              color: #f1c998;
            }

            .heroNote p {
              color: rgba(255, 241, 224, 0.8);
            }

            .heroFlower {
              position: absolute;
              width: 58px;
              height: 58px;
              border-radius: 999px;
              z-index: 3;
              pointer-events: none;
              background:
                radial-gradient(circle at 50% 50%, #f8dda6 0 18%, transparent 19%),
                radial-gradient(circle at 50% 8%, rgba(245, 181, 116, 0.96) 0 22%, transparent 23%),
                radial-gradient(circle at 92% 50%, rgba(224, 130, 91, 0.95) 0 22%, transparent 23%),
                radial-gradient(circle at 50% 92%, rgba(205, 100, 77, 0.95) 0 22%, transparent 23%),
                radial-gradient(circle at 8% 50%, rgba(236, 160, 103, 0.95) 0 22%, transparent 23%);
              filter: drop-shadow(0 4px 8px rgba(0, 0, 0, 0.22));
            }

            .heroFlowerTopLeft {
              top: 10px;
              left: 10px;
            }

            .heroFlowerTopRight {
              top: 10px;
              right: 10px;
              transform: rotate(90deg);
            }

            .heroFlowerBottomLeft {
              bottom: 10px;
              left: 10px;
              transform: rotate(270deg);
            }

            .heroFlowerBottomRight {
              bottom: 10px;
              right: 10px;
              transform: rotate(180deg);
            }

            .chapterStrip {
              display: grid;
              gap: 20px;
              padding: 28px;
              border-radius: 32px;
              background: rgba(22, 13, 9, 0.76);
              border: 1px solid rgba(241, 223, 198, 0.1);
              box-shadow: 0 24px 64px rgba(10, 5, 3, 0.34);
            }

            .sectionIntro {
              max-width: 760px;
              color: #f9efe4;
            }

            .sectionIntro h2 {
              margin: 12px 0 10px;
              font-size: clamp(2rem, 3.4vw, 3.3rem);
              line-height: 0.95;
              color: #fff6ec;
            }

            .sectionIntro p {
              color: rgba(249, 239, 228, 0.72);
            }

            .tabRail {
              display: flex;
              gap: 12px;
              flex-wrap: wrap;
              padding-bottom: 2px;
            }

            .tabButton {
              display: grid;
              grid-template-columns: 1fr auto;
              align-items: center;
              gap: 12px;
              min-width: 210px;
              padding: 14px 18px;
              border-radius: 20px;
              border: 1px solid rgba(239, 218, 190, 0.12);
              background: rgba(255, 250, 244, 0.06);
              color: #f5e8d8;
              text-align: left;
              font-family: 'Jost', sans-serif;
            }

            .tabButtonActive {
              background: linear-gradient(135deg, #fbf3e5, #f2dec4);
              color: #342016;
              border-color: rgba(255, 244, 228, 0.22);
              box-shadow: 0 14px 30px rgba(0, 0, 0, 0.18);
            }

            .tabText {
              font-size: 0.96rem;
              font-weight: 500;
              line-height: 1.3;
            }

            .tabCount {
              min-width: 34px;
              height: 34px;
              display: inline-flex;
              align-items: center;
              justify-content: center;
              border-radius: 999px;
              background: rgba(30, 18, 13, 0.08);
              font-weight: 600;
            }

            .albumBoard {
              display: grid;
              gap: 22px;
              padding: 30px;
              border-radius: 36px;
              background: linear-gradient(180deg, rgba(22, 13, 9, 0.9), rgba(13, 8, 6, 0.95));
              box-shadow: 0 28px 78px rgba(7, 4, 2, 0.34);
              border: 1px solid rgba(241, 223, 198, 0.08);
            }

            .boardTop {
              display: grid;
              grid-template-columns: 1fr;
              gap: 18px;
              align-items: start;
            }

            .boardCopy {
              display: grid;
              gap: 18px;
              align-content: start;
            }

            .boardCopy h2 {
              font-size: clamp(2.4rem, 4vw, 4rem);
              line-height: 0.92;
              color: #f7ead9;
            }

            .boardMeta {
              display: grid;
              grid-template-columns: repeat(3, minmax(0, 1fr));
              gap: 12px;
            }

            .controlRail {
              display: flex;
              flex-wrap: wrap;
              align-items: end;
              justify-content: space-between;
              gap: 16px;
              padding: 18px 20px;
              border-radius: 24px;
              background: rgba(255, 250, 244, 0.05);
              border: 1px solid rgba(241, 223, 198, 0.08);
            }

            .controlField {
              display: grid;
              gap: 8px;
              min-width: min(100%, 420px);
              font-size: 0.84rem;
              font-weight: 600;
              letter-spacing: 0.08em;
              text-transform: uppercase;
              color: #d4ab84;
            }

            .controlText {
              font-size: 0.95rem;
              font-weight: 400;
              letter-spacing: 0;
              text-transform: none;
              line-height: 1.7;
              color: rgba(245, 232, 216, 0.74);
            }

            .viewSwitch {
              display: inline-flex;
              padding: 6px;
              border-radius: 999px;
              background: rgba(255, 250, 244, 0.08);
              border: 1px solid rgba(241, 223, 198, 0.08);
            }

            .switchButton {
              display: inline-flex;
              align-items: center;
              justify-content: center;
              min-height: 42px;
              padding: 0 18px;
              border: 0;
              border-radius: 999px;
              background: transparent;
              color: rgba(245, 232, 216, 0.76);
              font-family: 'Jost', sans-serif;
              font-size: 0.94rem;
              font-weight: 600;
            }

            .switchButtonActive {
              background: linear-gradient(135deg, #a56438, #d58f59);
              color: #fff7ee;
              box-shadow: 0 10px 24px rgba(173, 99, 52, 0.18);
            }

            .viewerCard {
              min-height: 380px;
              padding: 10px;
              border-radius: 28px;
              background: rgba(255, 250, 244, 0.05);
              border: 1px solid rgba(241, 223, 198, 0.08);
            }

            .loadingState {
              min-height: 320px;
              display: flex;
              flex-direction: column;
              align-items: center;
              justify-content: center;
              gap: 20px;
              text-align: center;
            }

            .loadingSpinner {
              width: 56px;
              height: 56px;
              border-radius: 999px;
              border: 3px solid rgba(165, 100, 56, 0.18);
              border-top-color: #a56438;
              animation: spin 0.9s linear infinite;
            }

            .loadingTitle {
              margin-bottom: 6px;
              font-family: 'Cormorant Garamond', serif;
              font-size: 2rem;
              color: #f7ead9;
            }

            .footer {
              display: flex;
              flex-wrap: wrap;
              justify-content: center;
              gap: 14px;
              padding: 6px 0 0;
              color: rgba(255, 243, 226, 0.78);
              font-size: 0.88rem;
              letter-spacing: 0.12em;
              text-transform: uppercase;
            }

            @keyframes spin {
              to {
                transform: rotate(360deg);
              }
            }

            @media (max-width: 1120px) {
              .boardTop {
                grid-template-columns: 1fr;
              }

              .heroImage {
                min-height: 320px;
              }
            }

            @media (max-width: 780px) {
              .page {
                padding: 18px 12px 48px;
              }

              .hero,
              .chapterStrip,
              .albumBoard {
                padding: 18px;
                border-radius: 24px;
              }

              .heroImage {
                min-height: 240px;
              }

              .heroOverlayContent {
                padding: 18px;
              }

              .heroTopRow {
                align-items: flex-start;
              }

              .heroTextPanel {
                width: 100%;
                gap: 14px;
                padding: 16px;
                border-radius: 22px;
              }

              .heroTitle {
                font-size: clamp(2.5rem, 12vw, 3.8rem);
              }

              .heroLead,
              .boardLead,
              .sectionIntro p,
              .controlText {
                font-size: 0.92rem;
                line-height: 1.6;
              }

              .statGrid {
                grid-template-columns: repeat(3, minmax(0, 1fr));
                gap: 10px;
              }

              .statCard,
              .metaCard {
                padding: 12px 14px;
              }

              .statValue,
              .metaValue {
                font-size: 1.5rem;
              }

              .chapterStrip,
              .albumBoard {
                gap: 18px;
              }

              .tabRail {
                display: grid;
                grid-template-columns: repeat(2, minmax(0, 1fr));
                gap: 10px;
              }

              .tabButton {
                min-width: 0;
                width: 100%;
                gap: 8px;
                padding: 12px 14px;
                border-radius: 18px;
              }

              .tabText {
                font-size: 0.88rem;
              }

              .tabCount {
                min-width: 30px;
                height: 30px;
                font-size: 0.82rem;
              }

              .boardCopy h2 {
                font-size: clamp(2.2rem, 10vw, 3.2rem);
              }

              .boardMeta {
                grid-template-columns: repeat(2, minmax(0, 1fr));
              }

              .controlRail {
                align-items: stretch;
                padding: 16px;
              }

              .controlField {
                min-width: 0;
                width: 100%;
              }

              .viewSwitch {
                width: 100%;
                display: grid;
                grid-template-columns: repeat(2, minmax(0, 1fr));
                justify-content: stretch;
              }

              .switchButton {
                width: 100%;
              }

              .footer {
                gap: 10px;
                font-size: 0.78rem;
              }
            }

            @media (max-width: 520px) {
              .hero {
                padding: 14px;
                border-radius: 20px;
              }

              .heroMediaFrame {
                min-height: auto;
                padding: 12px;
                border-radius: 20px;
              }

              .heroMediaFrame::before {
                inset: 7px;
                border-radius: 16px;
              }

              .heroImage {
                min-height: 220px;
                border-radius: 16px;
              }

              .heroImageShade {
                inset: 12px;
                border-radius: 16px;
              }

              .heroOverlayContent {
                padding: 16px;
              }

              .heroCaptionLabel {
                font-size: 0.66rem;
                letter-spacing: 0.16em;
              }

              .heroActions {
                display: grid;
                grid-template-columns: 1fr;
              }

              .primaryButton,
              .secondaryButton {
                width: 100%;
              }

              .heroNote {
                display: none;
              }

              .tabRail {
                gap: 8px;
              }

              .tabButton {
                padding: 11px 12px;
              }

              .boardMeta {
                grid-template-columns: 1fr;
              }
            }
          `}</style>
        </div>
      )}
    </>
  );
}
