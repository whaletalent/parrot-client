// Shared by the fixture pages: `?token=` goes on every Parrot element,
// `?open=0` leaves the chat closed, and the host keeps a button of its own.
const params = new URLSearchParams(location.search);
const token = params.get("token");
const chat = document.querySelector("parrot-chat");

document.addEventListener("parrot:status", (e) => {
  document.documentElement.dataset.parrotStatus = e.detail;
});

if (token)
  for (const el of document.querySelectorAll(
    "parrot-chat, parrot-presence, parrot-unread-badge",
  ))
    el.setAttribute("token", token);
if (params.get("open") !== "0") chat.setAttribute("open", "");

const button = document.querySelector("#host-button");
const clicks = document.querySelector("#host-clicks");
button.addEventListener("click", () => {
  clicks.textContent = String(Number(clicks.textContent) + 1);
});
