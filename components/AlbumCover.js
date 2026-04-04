/* eslint-disable @next/next/no-img-element */

import { useEffect, useState } from 'react';

const CLOUD = 'https://res.cloudinary.com/dhslu0xo6/image/upload';
const FAMILY = `${CLOUD}/q_100,f_auto/Family_exsytr.jpg`;
const GROOM = `${CLOUD}/w_900,h_1200,c_fill,g_face,q_auto,f_auto/DSC_9987_vtirsp.jpg`;
const BRIDE = `${CLOUD}/w_900,h_1200,c_fill,g_face,q_auto,f_auto/DSC_9936_jmws5b.jpg`;
const CENTER_IMAGE_IDS = [
  'DSC_9984_q7rhfp',
  'DSC_9999_x0hqnd',
  'DSC_0204_orvxlt',
  'DSC_9975_jy141m',
  'DSC_9967_wce6di',
];

function buildCenterImage(id) {
  return `${CLOUD}/w_1200,h_1600,c_fill,g_auto,q_auto,f_auto/${id}.jpg`;
}

function displayValue(value) {
  return value > 0 ? String(value) : '--';
}

export default function AlbumCover({ chapterCount = 0, photoCount = 0, onEnter }) {
  const [currentCenterIndex, setCurrentCenterIndex] = useState(0);

  useEffect(() => {
    if (CENTER_IMAGE_IDS.length <= 1) {
      return undefined;
    }

    const timer = window.setInterval(() => {
      setCurrentCenterIndex((value) => (value + 1) % CENTER_IMAGE_IDS.length);
    }, 3200);

    return () => window.clearInterval(timer);
  }, []);

  const currentCenterImage = buildCenterImage(CENTER_IMAGE_IDS[currentCenterIndex]);

  return (
    <div className="cover">
      <div className="backdrop">
        <img src={FAMILY} alt="" className="backdropImage" />
        <div className="backdropShade" />
      </div>

      <div className="glow glowOne" />
      <div className="glow glowTwo" />
      <div className="glow glowThree" />

      <div className="spread">
        <section className="page portraitPage">
          <div className="portraitCard">
            <p className="portraitLabel">Groom portrait</p>
            <div className="portraitFrame">
              <img src={GROOM} alt="Portrait of Ravi" className="portraitImage" />
            </div>
            <p className="portraitName">Ravi</p>
          </div>
        </section>

        <section className="page centerPage">
          <div className="centerBackdrop">
            <img
              key={currentCenterImage}
              src={currentCenterImage}
              alt="Featured wedding memory on the album cover"
              className="centerBackdropImage"
            />
            <div className="centerBackdropShade" />
          </div>

          <div className="centerContent">
          <p className="overline">Hand-bound wedding album</p>
          <h1 className="title">
            Ravi <span>&amp;</span> Divya
          </h1>
          <p className="lead">
            A keepsake of rituals, portraits, laughter, and family gathered around one
            celebration.
          </p>

          <div className="stats">
            <div className="statCard">
              <span className="statValue">{displayValue(chapterCount)}</span>
              <span className="statLabel">chapters</span>
            </div>
            <div className="statCard">
              <span className="statValue">{displayValue(photoCount)}</span>
              <span className="statLabel">moments</span>
            </div>
          </div>

          <button type="button" className="enterButton" onClick={onEnter}>
            Open album <span>&rarr;</span>
          </button>

          <p className="hint">Turn the first page and browse the wedding as a story, chapter by chapter.</p>
          </div>
        </section>

        <section className="page portraitPage">
          <div className="portraitCard">
            <p className="portraitLabel">Bride portrait</p>
            <div className="portraitFrame">
              <img src={BRIDE} alt="Portrait of Divya" className="portraitImage" />
            </div>
            <p className="portraitName">Divya</p>
          </div>
        </section>
      </div>

      <div className="footer">
        <span>2 October 2025</span>
        <span>Wedding keepsake</span>
        <span>Ravi and Divya</span>
      </div>

      <style jsx>{`
        .cover {
          position: fixed;
          inset: 0;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          justify-content: center;
          padding: 30px 18px 24px;
          background: radial-gradient(circle at top, rgba(71, 39, 24, 0.45), transparent 38%),
            linear-gradient(180deg, #1d110c 0%, #0f0806 100%);
        }

        .backdrop {
          position: absolute;
          inset: 0;
        }

        .backdropImage {
          width: 100%;
          height: 100%;
          object-fit: cover;
          filter: blur(10px) saturate(0.8) brightness(0.42);
          transform: scale(1.08);
        }

        .backdropShade {
          position: absolute;
          inset: 0;
          background: linear-gradient(180deg, rgba(10, 6, 4, 0.78), rgba(10, 6, 4, 0.92));
        }

        .glow {
          position: absolute;
          border-radius: 999px;
          pointer-events: none;
        }

        .glowOne {
          inset: 8% auto auto 10%;
          width: 240px;
          height: 240px;
          background: radial-gradient(circle, rgba(219, 166, 120, 0.18), transparent 72%);
        }

        .glowTwo {
          inset: auto 8% 14% auto;
          width: 320px;
          height: 320px;
          background: radial-gradient(circle, rgba(155, 92, 60, 0.18), transparent 72%);
        }

        .glowThree {
          inset: auto auto 12% 24%;
          width: 260px;
          height: 260px;
          background: radial-gradient(circle, rgba(255, 239, 214, 0.1), transparent 72%);
        }

        .spread {
          position: relative;
          z-index: 1;
          width: min(1240px, 100%);
          margin: 0 auto;
          display: grid;
          grid-template-columns: minmax(0, 1fr) minmax(320px, 0.9fr) minmax(0, 1fr);
          gap: 18px;
          padding: 18px;
          border-radius: 34px;
          background: rgba(255, 251, 245, 0.08);
          border: 1px solid rgba(255, 241, 221, 0.08);
          box-shadow: 0 30px 90px rgba(0, 0, 0, 0.34);
          backdrop-filter: blur(18px);
        }

        .page {
          min-height: min(78vh, 820px);
          border-radius: 28px;
          overflow: hidden;
        }

        .portraitPage {
          background: linear-gradient(180deg, rgba(255, 251, 245, 0.98), rgba(239, 224, 204, 0.95));
          box-shadow: inset 0 0 0 1px rgba(125, 80, 48, 0.12);
        }

        .portraitCard {
          display: flex;
          height: 100%;
          flex-direction: column;
          gap: 16px;
          padding: 24px;
        }

        .portraitLabel {
          font-size: 0.76rem;
          font-weight: 600;
          letter-spacing: 0.18em;
          text-transform: uppercase;
          color: #9a6a44;
        }

        .portraitFrame {
          flex: 1;
          min-height: 0;
          padding: 14px;
          border-radius: 24px;
          background: linear-gradient(180deg, #ebdac3, #f8f0e4);
          box-shadow: inset 0 0 0 1px rgba(122, 77, 45, 0.12);
        }

        .portraitImage {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
          border-radius: 18px;
        }

        .portraitName {
          font-family: 'Cormorant Garamond', serif;
          font-size: clamp(2rem, 3vw, 3rem);
          font-weight: 600;
          color: #352115;
          text-align: center;
          letter-spacing: 0.05em;
        }

        .centerPage {
          position: relative;
          display: flex;
          justify-content: center;
          padding: 34px 28px;
          background: linear-gradient(180deg, rgba(33, 19, 13, 0.96), rgba(18, 10, 7, 0.98));
          color: #fff6eb;
          box-shadow: inset 0 0 0 1px rgba(251, 231, 203, 0.06);
        }

        .centerBackdrop {
          position: absolute;
          inset: 0;
        }

        .centerBackdropImage {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
        }

        .centerBackdropShade {
          position: absolute;
          inset: 0;
          background:
            linear-gradient(180deg, rgba(16, 9, 6, 0.2), rgba(16, 9, 6, 0.18) 22%, rgba(16, 9, 6, 0.72) 64%, rgba(16, 9, 6, 0.92));
        }

        .centerContent {
          position: relative;
          z-index: 1;
          display: flex;
          flex-direction: column;
          justify-content: center;
          gap: 22px;
          width: 100%;
          min-height: 100%;
        }

        .overline {
          font-size: 0.76rem;
          font-weight: 600;
          letter-spacing: 0.24em;
          text-transform: uppercase;
          color: rgba(242, 207, 171, 0.82);
        }

        .title {
          font-family: 'Cormorant Garamond', serif;
          font-size: clamp(3rem, 5vw, 5.3rem);
          line-height: 0.92;
          font-weight: 600;
        }

        .title span {
          color: #deab7b;
          font-style: italic;
        }

        .lead,
        .hint {
          font-size: 1rem;
          line-height: 1.75;
          color: rgba(255, 241, 224, 0.76);
        }

        .stats {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 12px;
        }

        .statCard {
          display: flex;
          flex-direction: column;
          gap: 6px;
          padding: 16px;
          border-radius: 18px;
          background: rgba(255, 248, 238, 0.08);
          border: 1px solid rgba(255, 236, 212, 0.08);
        }

        .statValue {
          font-family: 'Cormorant Garamond', serif;
          font-size: 2.2rem;
          font-weight: 600;
          color: #fff5ea;
        }

        .statLabel {
          font-size: 0.74rem;
          letter-spacing: 0.18em;
          text-transform: uppercase;
          color: rgba(242, 207, 171, 0.78);
        }

        .enterButton {
          min-height: 52px;
          padding: 0 22px;
          border: 0;
          border-radius: 999px;
          background: linear-gradient(135deg, #ad6b3e, #d89563);
          color: #fff8f1;
          font-family: 'Jost', sans-serif;
          font-size: 0.96rem;
          font-weight: 600;
          cursor: pointer;
          box-shadow: 0 16px 30px rgba(173, 107, 62, 0.28);
          transition: transform 0.22s ease, box-shadow 0.22s ease;
        }

        .enterButton:hover {
          transform: translateY(-2px);
          box-shadow: 0 20px 36px rgba(173, 107, 62, 0.34);
        }

        .enterButton span {
          margin-left: 8px;
        }

        .footer {
          position: relative;
          z-index: 1;
          margin-top: 18px;
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          gap: 14px;
          color: rgba(255, 242, 223, 0.76);
          font-size: 0.8rem;
          letter-spacing: 0.18em;
          text-transform: uppercase;
        }

        @media (max-width: 980px) {
          .spread {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 14px;
            align-items: start;
          }

          .page {
            min-height: auto;
          }

          .centerPage {
            order: -1;
            grid-column: 1 / -1;
            min-height: min(68vh, 620px);
            padding: 28px 24px;
          }

          .portraitPage {
            min-height: 320px;
          }

          .portraitCard {
            padding: 18px;
            gap: 12px;
          }

          .portraitFrame {
            padding: 10px;
          }

          .portraitImage {
            object-position: center top;
          }
        }

        @media (max-width: 640px) {
          .cover {
            justify-content: flex-start;
            overflow-y: auto;
            overflow-x: hidden;
            padding: 10px 10px 16px;
          }

          .spread {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 10px;
            padding: 10px;
            border-radius: 20px;
          }

          .centerPage {
            min-height: min(74vh, 560px);
            padding: 18px 16px;
            border-radius: 20px;
          }

          .centerContent {
            justify-content: flex-end;
            gap: 14px;
          }

          .title {
            font-size: clamp(2.45rem, 13vw, 3.6rem);
          }

          .lead,
          .hint {
            font-size: 0.92rem;
            line-height: 1.55;
          }

          .hint {
            display: none;
          }

          .stats {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 10px;
          }

          .statCard {
            padding: 12px;
            border-radius: 14px;
          }

          .statValue {
            font-size: 1.7rem;
          }

          .enterButton {
            width: 100%;
            min-height: 48px;
          }

          .portraitPage {
            min-height: 248px;
            border-radius: 20px;
          }

          .portraitCard {
            padding: 14px;
            gap: 10px;
          }

          .portraitLabel {
            font-size: 0.66rem;
            letter-spacing: 0.16em;
          }

          .portraitFrame {
            padding: 8px;
            border-radius: 18px;
          }

          .portraitName {
            font-size: clamp(1.4rem, 7vw, 2rem);
          }

          .footer {
            margin-top: 12px;
            gap: 10px;
            font-size: 0.72rem;
            text-align: center;
          }
        }
      `}</style>
    </div>
  );
}
