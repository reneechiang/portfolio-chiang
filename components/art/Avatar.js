import { Ink, Wash, far } from "./Sketch";
import styles from "./Avatar.module.css";

// Renee's avatar, standing and seen from behind: long wavy dark hair, an
// oversized grey zip hoodie, wide black cargo pants, white sneakers and a
// black shoulder bag. She is the one fully coloured figure in the scenes.
//
// She is drawn in a 260 × 580 box (the sketch filters only cover positive
// coordinates), then moved up so (0, 0) falls between her feet and scaled to
// about 510 units tall, the right size at the front of the platform. A scene
// places her by drawing <Avatar /> inside its #avatar-spot group.
//
// The hair, hoodie hem and bag have ids (`${id}-hair` and so on) so they can
// sway later. Pass a different `id` when more than one avatar is on a page.

// Outline of the hair: a rounded crown, then soft waves falling past the
// shoulders to gently curled ends at mid-back.
const hair =
  "M130 14C154 14 166 30 166 56C166 76 166 92 170 108C174 126 168 142 172 160" +
  "C176 178 178 192 174 208C172 220 176 228 170 236" +
  "C164 244 158 236 152 242C146 250 138 244 132 248C126 252 118 244 112 248" +
  "C104 250 98 242 92 240" +
  "C86 230 90 220 88 208C84 192 86 178 90 160C94 142 86 126 90 108" +
  "C94 92 94 76 94 56C94 30 106 14 130 14Z";
  "C92 92 94 76 94 56C94 30 106 14 130 14Z";

// Wavy strands over the dark hair, following the same waves.
const strands =
  "M122 20C112 60 118 100 108 140C102 170 108 200 100 232" +
  "M138 20C148 60 142 100 152 140C158 170 152 200 162 228" +
  "M130 26C126 80 134 140 128 200C126 220 130 236 130 246" +
  "M114 120C108 160 114 190 110 228M148 120C154 160 148 190 152 222";
  "M112 120C104 160 112 190 106 230M150 120C158 160 150 190 156 226";

// Ribs on the hoodie's hem band.
const hemRibs = Array.from({ length: 13 }, (_, i) => 94 + i * 6)
  .map((x) => `M${x} 265V276`)
  .join("");

// One loose sleeve, drawn on her left (the viewer's left), with fingertips
// peeking out of the cuff. The right one is the same sleeve mirrored.
function Sleeve() {
  return (
    <g>
      <Wash>
        <path
          d="M88 108C76 112 70 126 70 146C68 180 70 220 74 248H88C88 200 88 150 88 108Z"
          fill="var(--avatar-hoodie)"
        />
        <path d="M74 248L75 264H88V248Z" fill="var(--avatar-hoodie)" />
        <path d="M77 264C76 272 79 278 82 278S86 272 86 264Z" fill="var(--avatar-skin)" />
      </Wash>
      <Ink>
        <path d="M88 108C76 112 70 126 70 146C68 180 70 220 74 248" />
        <path d="M74 248L75 264H88V248Z" />
        <path d="M77 264C76 272 79 278 82 278S86 272 86 264" />
        <path d="M72 168Q78 172 84 168M72 200Q77 204 82 201" className={far} />
      </Ink>
    </g>
  );
}

export default function Avatar({ id = "avatar" }) {
  return (
    <g id={id} transform="scale(0.9) translate(-130 -580)">
      {/* Sneakers: only the heels show under the wide hems. */}
      <g>
        <Wash>
          <path d="M96 564C95 575 100 580 110 580S125 575 124 564ZM136 564C135 575 140 580 150 580S165 575 164 564Z" fill="var(--avatar-sneakers)" />
        </Wash>
        <Ink>
          <path d="M96 564C95 575 100 580 110 580S125 575 124 564M136 564C135 575 140 580 150 580S165 575 164 564" />
          <path d="M96 575H124M136 575H164" className={far} />
        </Ink>
      </g>

      {/* Wide-leg cargo pants. */}
      <g>
        <Wash>
          <path
            d="M88 274H172C174 380 178 480 180 568Q168 572 158 567Q146 572 136 568C135 480 133 410 130 350C127 410 125 480 124 568Q114 572 102 567Q92 572 80 568C82 480 86 380 88 274Z"
            fill="var(--avatar-pants)"
          />
        </Wash>
        <Ink>
          <path d="M88 274C86 380 82 480 80 568Q92 572 102 567Q114 572 124 568C125 480 127 410 130 350C133 410 135 480 136 568Q146 572 158 567Q168 572 180 568C178 480 174 380 172 274" />
          {/* Back flap pockets, centre seam and side cargo pockets */}
          <path d="M96 288H120V314H96ZM96 296H120M140 288H164V314H140ZM140 296H164" className={far} />
          <path d="M130 276V350" className={far} />
          <path d="M84 380H98V450H82M83 390H98M176 380H162V450H178M177 390H162" className={far} />
          {/* Soft folds where the fabric pools */}
          <path d="M106 360C104 430 102 500 104 560M154 360C156 430 158 500 156 560M90 520Q98 526 106 520M150 512Q158 518 168 512" className={far} />
        </Ink>
      </g>

      {/* Hoodie: an oversized body and two loose sleeves. */}
      <g>
        <Wash>
          <path
            d="M110 92C98 94 90 100 86 110C84 170 86 220 88 264H172C174 220 176 170 174 110C170 100 162 94 150 92Z"
            fill="var(--avatar-hoodie)"
          />
        </Wash>
        <Ink>
          <path d="M110 92C98 94 90 100 86 110C84 170 86 220 88 264M150 92C162 94 170 100 174 110C176 170 174 220 172 264" />
          <path d="M98 200Q104 230 100 260M162 190Q156 226 160 260" className={far} />
        </Ink>
      </g>
      <Sleeve />
      <g transform="translate(260 0) scale(-1 1)">
        <Sleeve />
      </g>

      {/* Ribbed hem band, which sways on its own. */}
      <g id={`${id}-hem`} className={styles.sways}>
        <Wash>
          <path d="M88 262L89 276H171L172 262Z" fill="var(--avatar-hoodie)" />
        </Wash>
        <Ink>
          <path d="M88 262L89 276H171L172 262Z" />
          <path d={hemRibs} className={far} />
        </Ink>
      </g>

      {/* Shoulder bag: its strap loops over her right shoulder, the bag at her hip. */}
      <g id={`${id}-bag`} className={styles.sways}>
        <Wash>
          <path d="M186 196H218C221 220 222 242 218 258H184C181 242 182 220 186 196Z" fill="var(--avatar-bag)" />
        </Wash>
        <Ink>
          <path d="M150 96C164 130 178 160 188 196M154 96C176 128 204 160 214 196" className={styles.strap} />
          <path d="M186 196H218C221 220 222 242 218 258H184C181 242 182 220 186 196Z" />
          <path d="M187 206H217M184 250Q201 253 218 250" className={far} />
        </Ink>
      </g>

      {/* Long wavy hair, falling over the hood and shoulders. */}
      <g id={`${id}-hair`} className={styles.sways}>
        <Wash>
          <path d={hair} fill="var(--avatar-hair)" />
        </Wash>
        <Ink>
          <path d={hair} />
          <path d={strands} className={styles.strands} />
        </Ink>
      </g>
    </g>
  );
}
