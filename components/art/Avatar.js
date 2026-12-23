import { Ink, Wash, far } from "./Sketch";
import styles from "./Avatar.module.css";

// Renee's avatar, standing and seen from behind: long wavy dark hair, an
// oversized grey zip hoodie, wide black cargo pants, white sneakers and a
// black shoulder bag. She is the one fully coloured figure in the scenes.
//
// She is drawn in a 260 × 580 box (the sketch filters only cover positive
// coordinates; her crown is at y 73), then moved up so (0, 0) falls between
// her feet and scaled to about 466 units tall, the right size at the front of
// the platform. A scene places her by drawing <Avatar /> inside its
// #avatar-spot group.
//
// The hair, hoodie hem and bag have ids (`${id}-hair` and so on) so they can
// sway later. Pass a different `id` when more than one avatar is on a page.

// Outline of the hair: a rounded crown, then soft waves falling past the
// shoulders to gently curled ends at mid-back.
const hair =
  "M130 73C154 73 166 89 166 115C166 135 166 151 170 167" +
  "C174 185 168 201 172 219C176 237 178 251 174 267C172 279 176 287 170 295" +
  "C164 303 158 295 152 301C146 309 138 303 132 307C126 311 118 303 112 307" +
  "C104 309 98 301 92 299C86 289 90 279 88 267C84 251 86 237 90 219" +
  "C94 201 86 185 90 167C94 151 94 135 94 115C94 89 106 73 130 73Z";

// Wavy strands over the dark hair, following the same waves.
const strands =
  "M122 79C112 119 118 159 108 199C102 229 108 259 100 291" +
  "M138 79C148 119 142 159 152 199C158 229 152 259 162 287" +
  "M130 85C126 139 134 199 128 259C126 279 130 295 130 305" +
  "M114 179C108 219 114 249 110 287M148 179C154 219 148 249 152 281";

// Ribs on the hoodie's hem band.
const hemRibs = Array.from({ length: 13 }, (_, i) => 94 + i * 6)
  .map((x) => `M${x} 324V335`)
  .join("");

// One loose sleeve, drawn on her left (the viewer's left), with fingertips
// peeking out of the cuff. The right one is the same sleeve mirrored.
function Sleeve() {
  return (
    <g>
      <Wash>
        <path
          d="M88 167C76 171 70 185 70 205C68 239 70 279 74 307H88C88 259 88 209 88 167Z"
          fill="var(--avatar-hoodie)"
        />
        <path d="M74 307L75 323H88V307Z" fill="var(--avatar-hoodie)" />
        <path d="M77 323C76 331 79 337 82 337S86 331 86 323Z" fill="var(--avatar-skin)" />
      </Wash>
      <Ink>
        <path d="M88 167C76 171 70 185 70 205C68 239 70 279 74 307" />
        <path d="M74 307L75 323H88V307Z" />
        <path d="M77 323C76 331 79 337 82 337S86 331 86 323" />
        <path d="M72 227Q78 231 84 227M72 259Q77 263 82 260" className={far} />
      </Ink>
    </g>
  );
}

export default function Avatar({ id = "avatar" }) {
  return (
    <g id={id} transform="scale(0.92) translate(-130 -580)">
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
            d="M88 332.8H172C174 417.6 178 497.6 180 568Q168 571.2 158 567.2Q146 571.2 136 568C135 497.6 133 441.6 130 393.6C127 441.6 125 497.6 124 568Q114 571.2 102 567.2Q92 571.2 80 568C82 497.6 86 417.6 88 332.8Z"
            fill="var(--avatar-pants)"
          />
        </Wash>
        <Ink>
          <path d="M88 332.8C86 417.6 82 497.6 80 568Q92 571.2 102 567.2Q114 571.2 124 568C125 497.6 127 441.6 130 393.6C133 441.6 135 497.6 136 568Q146 571.2 158 567.2Q168 571.2 180 568C178 497.6 174 417.6 172 332.8" />
          {/* Back flap pockets, centre seam and side cargo pockets */}
          <path d="M96 344H120V364.8H96ZM96 350.4H120M140 344H164V364.8H140ZM140 350.4H164" className={far} />
          <path d="M130 334.4V393.6" className={far} />
          <path d="M84 417.6H98V473.6H82M83 425.6H98M176 417.6H162V473.6H178M177 425.6H162" className={far} />
          {/* Soft folds where the fabric pools */}
          <path d="M106 401.6C104 457.6 102 513.6 104 561.6M154 401.6C156 457.6 158 513.6 156 561.6M90 529.6Q98 534.4 106 529.6M150 523.2Q158 528 168 523.2" className={far} />
        </Ink>
      </g>

      {/* Hoodie: an oversized body and two loose sleeves. */}
      <g>
        <Wash>
          <path
            d="M110 151C98 153 90 159 86 169C84 229 86 279 88 323H172C174 279 176 229 174 169C170 159 162 153 150 151Z"
            fill="var(--avatar-hoodie)"
          />
        </Wash>
        <Ink>
          <path d="M110 151C98 153 90 159 86 169C84 229 86 279 88 323M150 151C162 153 170 159 174 169C176 229 174 279 172 323" />
          <path d="M98 259Q104 289 100 319M162 249Q156 285 160 319" className={far} />
        </Ink>
      </g>
      <Sleeve />
      <g transform="translate(260 0) scale(-1 1)">
        <Sleeve />
      </g>

      {/* Ribbed hem band, which sways on its own. */}
      <g id={`${id}-hem`} className={styles.sways}>
        <Wash>
          <path d="M88 321L89 335H171L172 321Z" fill="var(--avatar-hoodie)" />
        </Wash>
        <Ink>
          <path d="M88 321L89 335H171L172 321Z" />
          <path d={hemRibs} className={far} />
        </Ink>
      </g>

      {/* Shoulder bag: its strap loops over her right shoulder, the bag at her hip. */}
      <g id={`${id}-bag`} className={styles.sways}>
        <Wash>
          <path d="M186 255H218C221 279 222 301 218 317H184C181 301 182 279 186 255Z" fill="var(--avatar-bag)" />
        </Wash>
        <Ink>
          <path d="M150 155C164 189 178 219 188 255M154 155C176 187 204 219 214 255" className={styles.strap} />
          <path d="M186 255H218C221 279 222 301 218 317H184C181 301 182 279 186 255Z" />
          <path d="M187 265H217M184 309Q201 312 218 309" className={far} />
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
