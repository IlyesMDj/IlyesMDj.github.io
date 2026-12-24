// Le réglage du système décide par défaut ; le bouton de la barre permet de le changer.
const saved = localStorage.getItem("motion");
export const calm = saved ? saved === "off" : matchMedia("(prefers-reduced-motion: reduce)").matches;
document.documentElement.classList.toggle("calm", calm);

export function toggleMotion() {
  localStorage.setItem("motion", calm ? "on" : "off");
  location.reload();
}
