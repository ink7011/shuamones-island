import { translate } from "./locale";
export function debut(signal: AbortSignal) {
  const dialog = document.querySelector<HTMLDialogElement>("#debut")!;
  const film = dialog.querySelector("video")!;
  const picker = dialog.querySelector("select")!;
  const info = dialog.querySelector("output")!;
  const caption=dialog.querySelector<HTMLDivElement>(".captions")!;
  function render() {
    const current=Array.from(film.textTracks).find(t=>t.id===picker.value);
    const cue=current?.activeCues?.[0] as VTTCue | undefined;
    caption.classList.toggle("active",!!cue);
    if(!cue)return;
    const [first,second]=cue.text.replace(/<[^>]+>/g,"").split("\n")??[];
    caption.textContent=first||"";
    if(second){
      const line=document.createElement("small");
      line.textContent=second;
      caption.append(line);
    }
  }
  for(const t of film.textTracks)t.addEventListener("cuechange",render,{signal});
  function captions() {
    for (const t of film.textTracks) t.mode = t.id === picker.value ? "showing" : "disabled";
    render();
  }
  function language() {
    picker.options[0].textContent = translate("No subtitles");
    picker.options[3].textContent = translate("Bilingual");
  }
  language();
  window.addEventListener("languagechange",language,{signal});
  picker.onchange = captions;
  film.onloadedmetadata = captions;
  film.onerror = () => {info.textContent = translate("Film unavailable. Please reload.")};
  dialog.querySelector("button")!.onclick = () => dialog.close();
  dialog.onclose = () => {film.pause();film.currentTime=0};
  signal.addEventListener("abort",()=>{film.pause();dialog.close()});
  return () => {
    picker.value = document.documentElement.lang === "zh-CN" ? "both" : "en";
    dialog.showModal();
    info.textContent = "";
    captions();
    film.play().catch(()=>{if(dialog.open) info.textContent=translate("Press play to begin.")});
  };
}
