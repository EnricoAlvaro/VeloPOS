
document.addEventListener("DOMContentLoaded", () => {

  const authPage = document.querySelector(".auth-page");

  
  if (!authPage) return;

  
  for (let i = 0; i < 15; i++) {

    const bubble = document.createElement("div");

    bubble.className = "background-bubble";

    const size = Math.random() * 45 + 15;

    bubble.style.width = size + "px";
    bubble.style.height = size + "px";

    bubble.style.left = Math.random() * 100 + "%";

    bubble.style.animationDuration =
      (Math.random() * 8 + 8) + "s";

    bubble.style.animationDelay =
      (Math.random() * 10) + "s";

    authPage.appendChild(bubble);
  }


  authPage.addEventListener("pointerdown", (event) => {

    const bubble = document.createElement("span");

    bubble.className = "click-bubble";

    bubble.style.left = event.clientX + "px";
    bubble.style.top = event.clientY + "px";

    document.body.appendChild(bubble);

    setTimeout(() => {
      bubble.remove();
    }, 700);

  });

});
