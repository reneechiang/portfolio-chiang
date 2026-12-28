// The avatar walking away from the camera, shared by the scenes where she
// steps through a doorway: boarding at the platform, stepping off the train.
//
// Adds the walk to `timeline`, starting at `start`. She swaps her standing
// pose (`#${id}`) for the walking one (`#${id}-walking`, drawn hidden beside
// it, holding the six frames `#${id}-walker-walk-1` to 6), steps through the
// frames about eight times a second, and her layer moves to the doorway and
// shrinks as she gets further away. She then steps through it, fading as she
// goes. Returns the time she reaches the doorway.
//
// `layer` is her layer, a box `box` scene units in size with her feet at
// `from`. `doorway` and `through` are the points she walks to, in scene
// units, each with her size there (`scale`, 1 being her size at `from`).
export function addWalk(timeline, { layer, id, box, from, doorway, through, start, toDoor = 1800, stepIn = 500 }) {
  const walk = toDoor + stepIn;
  // A point as her layer's offset from where she stands, in percentages of
  // the layer
  const offset = (point) => ({
    x: `${((point.x - from.x) / box.width) * 100}%`,
    y: `${((point.y - from.y) / box.height) * 100}%`,
  });
  const standing = layer.querySelector(`#${id}`);
  const walking = layer.querySelector(`#${id}-walking`);
  const frames = [...layer.querySelectorAll(`[id^='${id}-walker-walk-']`)];
  const show = (el, shown) => el.setAttribute("display", shown ? "inline" : "none");
  const step = { count: 0 };

  timeline
    .call(() => {
      show(standing, false);
      show(walking, true);
    }, start)
    .add(
      step,
      {
        count: walk / 125,
        duration: walk,
        ease: "linear",
        onUpdate: () => {
          const frame = Math.floor(step.count) % frames.length;
          frames.forEach((el, i) => show(el, i === frame));
        },
      },
      start,
    )
    .add(layer, { ...offset(doorway), scale: doorway.scale, duration: toDoor, ease: "inSine" }, start)
    .add(layer, { ...offset(through), scale: through.scale, duration: stepIn, ease: "outSine" }, start + toDoor)
    .add(layer, { opacity: 0, duration: stepIn, ease: "linear" }, start + toDoor);
  return start + toDoor;
}
