const preview = document.querySelector(".post-preview");
if (typeof preview.showModal === "function") {
  const image = preview.querySelector("img");
  for (const link of document.querySelectorAll(".post a[data-preview]")) {
    const thumbnail = link.querySelector("img");
    link.setAttribute("aria-haspopup", "dialog");
    link.addEventListener("click", (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      image.src = link.href;
      image.alt = thumbnail.alt;
      image.style.setProperty("--ratio", thumbnail.naturalWidth / thumbnail.naturalHeight);
      preview.showModal();
    });
  }
  preview.addEventListener("click", (event) => {
    if (event.target !== image) preview.close();
  });
}
