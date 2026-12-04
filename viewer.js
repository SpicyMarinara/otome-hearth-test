// Opens a screenshot larger, in a dialog. Without this script (or without <dialog>), the links open the picture itself.
const viewer = document.querySelector(".viewer");
if (viewer && typeof viewer.showModal === "function") {
  const picture = viewer.querySelector("img");
  const caption = viewer.querySelector("figcaption");
  let opener = null;
  document.querySelectorAll(".shots a").forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      const shot = link.querySelector("img");
      opener = link;
      picture.src = link.href;
      picture.alt = shot.alt;
      caption.textContent = link.parentElement.querySelector("p").textContent;
      viewer.showModal();
    });
  });
  viewer.querySelector(".close").addEventListener("click", () => viewer.close());
  // A click on the dim area around the dialog closes it too.
  viewer.addEventListener("click", (event) => {
    const box = viewer.getBoundingClientRect();
    const inside =
      event.clientX >= box.left && event.clientX <= box.right && event.clientY >= box.top && event.clientY <= box.bottom;
    if (event.target === viewer && !inside) viewer.close();
  });
  viewer.addEventListener("close", () => {
    picture.removeAttribute("src");
    opener?.focus();
  });
}
