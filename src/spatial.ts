// One world unit is one metre. Both render modes share the context listener.
export function emitter(ctx: AudioContext) {
  const node = ctx.createPanner();
  node.distanceModel = "inverse";
  try {
    node.panningModel = "HRTF";
  } catch {
    node.panningModel = "equalpower";
  }
  return node;
}
