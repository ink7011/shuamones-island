import * as T from "three";
import { height } from "./terrain";
import { player } from "./vehicle";
const plates: Record<string, string> = {
  Birds: new URL("../screenshots/35/final-aero.jpg", import.meta.url).href,
  "Marine Life": new URL("../screenshots/35/final-school.jpg", import.meta.url)
    .href,
  Coral: new URL("../screenshots/375/after/branches.jpg", import.meta.url).href,
  Rainforest: new URL("../screenshots/phase3/swing.jpg", import.meta.url).href,
  Wildlife: new URL("../screenshots/35/final-crab.jpg", import.meta.url).href,
};
export const registry = [
  [
    "aero",
    "AERO",
    "Birds",
    "Reef sunbird",
    "Coast · flight path",
    "Look for the pale wings above the shore.",
    25,
  ],
  [
    "turtle",
    "Sea turtle",
    "Marine Life",
    "bayTurtle green hawksbill",
    "Reef channel",
    "Watch the front flippers between glides.",
    11,
  ],
  [
    "clown",
    "Clownfish",
    "Marine Life",
    "clown ocellaris",
    "Anemone garden",
    "Look between the tentacles for orange and white bands.",
    4,
  ],
  [
    "blue",
    "Blue reef fish",
    "Marine Life",
    "blue",
    "Shallow reef",
    "Look for small flashes of blue over coral.",
    5,
  ],
  [
    "tang",
    "Blue tang",
    "Marine Life",
    "tang",
    "Private bay",
    "Watch for a yellow tail and dark flank pattern.",
    6,
  ],
  [
    "silver",
    "Silver school",
    "Marine Life",
    "silver",
    "Reef edge",
    "Follow the changing direction of the sardine school.",
    8,
  ],
  [
    "ray",
    "Manta ray",
    "Marine Life",
    "manta",
    "Outer reef",
    "Observe the broad fins from above.",
    14,
  ],
  [
    "branch",
    "Branching coral",
    "Coral",
    "Acropora",
    "Private bay · shallows",
    "Trace one branch from the base to its tips.",
    6,
  ],
  [
    "brain",
    "Brain coral",
    "Coral",
    "Brain",
    "Private bay · shallows",
    "Look for winding ridges on the rounded colony.",
    6,
  ],
  [
    "flower",
    "Frangipani",
    "Rainforest",
    "plumeria",
    "Coastal grove · swings",
    "Look up into the flowering crown above the swing.",
    10,
  ],
  [
    "crab",
    "Sand crab",
    "Wildlife",
    "crab",
    "Beach · tide line",
    "Pause near the sand and watch for sideways movement.",
    4,
  ],
] as const;
type Entry = (typeof registry)[number];
const storage = "island.observations.v1";
const get = (id: string) => document.getElementById(id)!;
export function field(
  scene: T.Scene,
  camera: T.PerspectiveCamera,
  signal: AbortSignal,
  controls: {
    visit: (i: number) => void;
    clear: () => void;
    obstructed: (a: T.Vector3, b: T.Vector3) => boolean;
  },
  cue: () => void,
) {
  const seen = new Set<string>();
  // A player's thumbnail is a local crop of the frame in which they observed it.
  const focus = new T.Vector3();
  let pending = "";
  function capture(canvas: HTMLCanvasElement) {
    if (!pending) return;
    const id = pending;
    pending = "";
    const tile = document.createElement("canvas");
    tile.width = 160;
    tile.height = 104;
    const w = canvas.width,
      h = canvas.height,
      sw = Math.min(w, h * 0.44),
      sh = (sw * 104) / 160;
    try {
      tile
        .getContext("2d")!
        .drawImage(
          canvas,
          T.MathUtils.clamp(((focus.x + 1) * w) / 2 - sw / 2, 0, w - sw),
          T.MathUtils.clamp(((1 - focus.y) * h) / 2 - sh / 2, 0, h - sh),
          sw,
          sh,
          0,
          0,
          160,
          104,
        );
      localStorage.setItem(
        storage + "." + id,
        tile.toDataURL("image/jpeg", 0.84),
      );
    } catch {}
  }
  function image(id: string) {
    let url = "";
    try {
      url = localStorage.getItem(storage + "." + id) || "";
    } catch {}
    return seen.has(id) && /^data:image\/jpeg;base64,[a-z0-9+/=]+$/i.test(url)
      ? '<img alt="Observation" src="' + url + '">'
      : '<span class="missing">Not observed</span>';
  }
  try {
    const ids = JSON.parse(localStorage.getItem(storage) || "[]");
    if (Array.isArray(ids))
      for (const id of ids) if (registry.some((r) => r[0] === id)) seen.add(id);
  } catch {}
  const drawer = get("journal") as HTMLDialogElement,
    body = get("pages"),
    label = get("ident");
  let category = "",
    page = "Discover",
    last = "",
    hold = 0,
    delay = 0,
    previous = "",
    until = 0;
  const progress = () =>
    seen.size +
    " / " +
    registry.length +
    " observed　·　" +
    Math.round((100 * seen.size) / registry.length) +
    "%";
  function button(id: string, text: string) {
    return '<button data-go="' + id + '">' + text + "</button>";
  }
  function render() {
    let content = "";
    const row = registry.find((r) => r[0] === page);
    const recent = [...seen].reverse().slice(0, 3);
    const count = (n: string) => registry.filter((r) => r[2] === n);
    if (row) {
      const found = seen.has(row[0]);
      content =
        button("#" + row[2], "←  " + row[2]) +
        '<article class="detail"><figure>' +
        image(row[0]) +
        "<figcaption>" +
        (found ? "From your observations" : "Reference · " + row[1]) +
        "</figcaption></figure><div><small>" +
        row[2] +
        "   /   " +
        (found ? "Observed" : "Not yet observed") +
        "</small><h2>" +
        row[1] +
        "</h2><small>Habitat</small><p>" +
        row[4] +
        "</p><small>Observation notes</small><p>" +
        row[5] +
        "</p>" +
        button("Discover", "Return to index") +
        "</div></article>";
    } else if (page === "Cover") {
      content =
        '<article class="coverPlate"><div><small>SHUAMONE’S ISLAND</small><h2>The Island<br><i>Field Guide</i></h2><p>A NATURALIST’S JOURNAL</p>' +
        button("Discover", "Open the journal　 →") +
        '</div><img src="plumeria.svg" alt="White frangipani botanical illustration"></article><div class="folio">' +
        progress() +
        "<span>Volume 01　 /　 Indian Ocean</span></div>";
    } else if (page === "Drive")
      content =
        "<h2>Provence Purple</h2><p>Follow the ramp west from the villa to the coastal loop. Turn inland at Coral Street or continue up the western ridge.</p><p>E　Enter nearby / Exit at rest<br>W / S　Accelerate / Brake, reverse<br>A / D　Steer　 ·　 Space　Handbrake<br>C　Chase / Sport / Cockpit<br>T　Hardtop below 11 km/h<br>R　Recover at rest<br>K　Store on the circular lift. Align with the driveway and stop near its centre.<br>M　Raise a stored X-01 from the gallery.</p>" +
        (!player.driving ? button("car", "Locate X-01") : "");
    else if (page === "Explore")
      content =
        "<h2>Island viewpoints</h2>" +
        (player.driving
          ? "Park and exit first."
          : [
              "Villa",
              "Motor Gallery · M for lift",
              "Coastal road",
              "Waterfall",
              "White Sands",
              "Superyacht",
              "Private reef",
              "Frangipani swing",
            ]
              .map((n, i) => button("@" + [21, 39, 3, 5, 2, 32, 41, 13][i], n))
              .join(""));
    else if (page === "Your Island")
      content =
        "<h2>" +
        progress() +
        "</h2><p>Recent observations</p>" +
        ([...seen]
          .reverse()
          .slice(0, 4)
          .map((id) => button(id, registry.find((r) => r[0] === id)![1]))
          .join("") || "Look at nearby wildlife for a moment to record it.") +
        "<hr>" +
        button("audio", "Camera & audio settings");
    else if (category) {
      content =
        button("Discover", "←  Field index") +
        "<h2>" +
        category +
        '</h2><div class="entries">' +
        count(category)
          .map((r) =>
            button(
              r[0],
              image(r[0]) +
                "<small>" +
                (seen.has(r[0]) ? "Observed" : "Unseen") +
                "</small><br>" +
                r[1] +
                "<em>" +
                r[5] +
                "</em>",
            ),
          )
          .join("") +
        "</div>";
    } else {
      content =
        '<div class="folio">' +
        button("Cover", "←  Cover") +
        "<small>" +
        progress() +
        '</small></div><h2>Island Field Guide</h2><div class="rule"><i style="width:' +
        (100 * seen.size) / registry.length +
        '%"></i></div><div class="plates">' +
        Object.entries(plates)
          .map(([n, url], i) => {
            const list = count(n);
            return button(
              "#" + n,
              '<img src="' +
                url +
                '" alt=""><small>0' +
                (i + 1) +
                "　 /　" +
                list.filter((r) => seen.has(r[0])).length +
                " of " +
                list.length +
                "</small>" +
                n,
            );
          })
          .join("") +
        '</div><small>Recent observations</small><div class="recent">' +
        (recent
          .map((id) =>
            button(id, registry.find((r) => r[0] === id)![1] + "　↗"),
          )
          .join("") || "Observe wildlife to add your first field note.") +
        "</div>";
    }
    body.innerHTML = content;
    drawer.scrollTop = 0;
    drawer.dataset.page = page;
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
      body.animate([{ opacity: 0.5 }, { opacity: 1 }], { duration: 200 });
    for (const b of drawer.querySelectorAll("button[data-go]"))
      b.setAttribute(
        "aria-pressed",
        String(
          b.getAttribute("data-go") ===
            (row || page === "Cover" ? "Discover" : page) ||
            b.getAttribute("data-go") === "#" + (category || "All"),
        ),
      );
  }
  function open(p = seen.size ? "Discover" : "Cover") {
    controls.clear();
    page = p;
    category = "";
    render();
    drawer.showModal();
  }
  drawer.onclick = (e) => {
    const id = (e.target as Element).closest("button")?.dataset.go;
    if (!id) return;
    if (
      id === "close" ||
      id === "audio" ||
      id === "car" ||
      id.startsWith("@")
    ) {
      drawer.close();
      if (id === "audio") get("settings").click();
      else if (!player.driving && id === "car") controls.visit(38);
      else if (!player.driving && id.startsWith("@"))
        controls.visit(+id.slice(1));
      return;
    }
    if (id.startsWith("#")) {
      category = id.slice(1);
      page = "Discover";
    } else {
      category = "";
      page = id;
    }
    render();
  };
  drawer.onclose = () => {
    controls.clear();
    document.querySelector("canvas")?.focus();
  };
  get("journalButton").addEventListener("click", () => open(), { signal });
  label.onclick = () => {
    if (player.free && last) open(last);
  };
  const loc = new T.Vector3(),
    screen = new T.Vector3(),
    m = new T.Matrix4(),
    cam = camera.position;
  const lookup = new Map<string, Entry>();
  for (const r of registry)
    for (const id of r[0] === "aero" ? [r[3]] : r[3].split(" "))
      lookup.set(id, r);
  let pick: Entry | undefined,
    score = 1;
  function consider(r: Entry) {
    const dist = loc.distanceTo(cam);
    if (dist > r[6] || dist < 0.14 || (r[2] === "Marine Life" && cam.y > 0))
      return;
    screen.copy(loc).project(camera);
    const weight = screen.x ** 2 + screen.y ** 2 + (0.09 * dist) / r[6];
    if (
      Math.abs(screen.z) > 1 ||
      weight > score ||
      controls.obstructed(cam, loc)
    )
      return;
    for (let i = 1; i < 8; i++) {
      screen.lerpVectors(cam, loc, i / 8);
      if (screen.y < height(screen.x, screen.z) - 0.1) return;
    }
    score = weight;
    pick = r;
    focus.copy(loc).project(camera);
  }
  function scan(wanted: string) {
    pick = undefined;
    score = 0.39;
    camera.updateMatrixWorld();
    scene.traverseVisible((o) => {
      const mesh = o as T.InstancedMesh;
      const r = lookup.get(
        mesh.isInstancedMesh ? mesh.geometry.userData.species : o.name,
      );
      if (!r || (wanted ? r[0] !== wanted : seen.has(r[0]))) return;
      if (!mesh.isInstancedMesh) {
        if (o.scale.x < 0.3) return;
        o.getWorldPosition(loc);
        consider(r);
        return;
      }
      const data = mesh.instanceMatrix.array;
      for (let i = 0; i < mesh.count; i++) {
        if (
          Math.abs(data[i * 16 + 12] - cam.x) > r[6] ||
          Math.abs(data[i * 16 + 14] - cam.z) > r[6]
        )
          continue;
        mesh.getMatrixAt(i, m);
        loc.setFromMatrixPosition(m).applyMatrix4(mesh.matrixWorld);
        if (r[2] === "Coral") loc.y += 0.45;
        consider(r);
      }
    });
    return pick as Entry | undefined;
  }
  function present(r: Entry, via: "director" | "player") {
    if (via === "player") {
      if (seen.has(r[0])) return;
      pending = r[0];
      seen.add(r[0]);
      last = r[0];
      cue();
      try {
        localStorage.setItem(storage, JSON.stringify([...seen]));
      } catch {}
    }
    label.dataset.origin = via;
    label.innerHTML =
      "<small>" +
      r[2] +
      "　 /　" +
      (via === "director"
        ? "Island notes"
        : "Observed · " + seen.size + " of " + registry.length) +
      "</small><b>" +
      r[1] +
      "</b><span>" +
      r[4] +
      "</span>";
    place();
    until = via === "director" ? 4 : 5.5;
  }
  function place() {
    const margin = Math.max(12, innerWidth * 0.025);
    const avoid = [
      "aside",
      "#watch",
      "nav",
      "#notice",
      "#panel",
      "footer",
      "#driveStatus",
      "#exit",
      "#transport",
    ].flatMap((sel) => {
      const e = document.querySelector(sel)!;
      const rect = e.getBoundingClientRect();
      return rect.width &&
        rect.height &&
        getComputedStyle(e).visibility !== "hidden"
        ? [rect]
        : [];
    });
    const w = label.offsetWidth,
      h = label.offsetHeight;
    const xs = [margin, innerWidth - margin - w];
    if (focus.x < 0) xs.reverse();
    const subjectX = ((focus.x + 1) * innerWidth) / 2,
      subjectY = ((1 - focus.y) * innerHeight) / 2;
    for (const y of [
      margin,
      ...avoid.map((r) => r.bottom + 14).sort((a, b) => a - b),
      innerHeight - margin - h,
    ]) {
      if (y + h > innerHeight - margin + 1 || y < margin - 1) continue;
      for (const x of xs) {
        if (
          avoid.some(
            (r) =>
              r.left < x + w + 10 &&
              r.right > x - 10 &&
              r.top < y + h + 10 &&
              r.bottom > y - 10,
          )
        )
          continue;
        if (
          subjectX > x - 45 &&
          subjectX < x + w + 45 &&
          subjectY > y - 45 &&
          subjectY < y + h + 45
        )
          continue;
        label.style.left = x + "px";
        label.style.top = y + "px";
        label.classList.add("shown");
        return;
      }
    }
    label.classList.remove("shown");
  }
  window.addEventListener(
    "languagechange",
    () => {
      if (until > 0) place();
    },
    { signal },
  );
  window.addEventListener(
    "resize",
    () => {
      if (until > 0) place();
    },
    { signal },
  );
  let segment = "";
  return {
    capture,
    open,
    reset() {
      segment = previous = "";
      hold = until = 0;
      label.classList.remove("shown");
      if (drawer.open) drawer.close();
    },
    update(dt: number, mode: string, t: number, short: boolean) {
      if (drawer.open || mode === "menu" || short) return;
      if (player.free && player.phase === "GARAGE_RETURN_SEQUENCE") {
        label.classList.remove("shown");
        until = 0;
        return;
      }
      if ((until -= dt) <= 0) label.classList.remove("shown");
      if ((delay -= dt) > 0) return;
      delay = 0.16;
      const film = mode === "tour";
      const wanted = film
        ? t >= 4 && t < 10
          ? "aero"
          : t >= 457 && t < 462
            ? "branch"
            : t >= 462 && t < 465
              ? "blue"
              : t >= 466 && t < 473
                ? "turtle"
                : ""
        : "";
      if (film && !wanted) {
        segment = "";
        label.classList.remove("shown");
        return;
      }
      if (
        (film && segment === wanted) ||
        (!film && (until > 0 || seen.size === registry.length))
      )
        return;
      const r = scan(wanted);
      if (!r) {
        previous = "";
        hold = 0;
        return;
      }
      hold = previous === r[0] ? hold + 0.16 : 0;
      previous = r[0];
      if (hold >= (film ? 0.16 : 0.64)) {
        present(r, film ? "director" : "player");
        segment = wanted;
        hold = 0;
      }
    },
  };
}
