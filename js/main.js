// 100vh on mobile browsers includes the address bar, so the hero jumps while
// scrolling. --vh is the real visible height, with 100svh as the CSS fallback.
const root = document.documentElement;
root.classList.add("js");

const setViewportHeight = () => {
  const height = window.visualViewport?.height ?? window.innerHeight;
  root.style.setProperty("--vh", `${height * 0.01}px`);
};

setViewportHeight();
window.addEventListener("resize", setViewportHeight);
window.visualViewport?.addEventListener("resize", setViewportHeight);
window.visualViewport?.addEventListener("scroll", setViewportHeight);
