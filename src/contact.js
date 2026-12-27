/*
  contact.js provides copy-to-clipboard behavior for the contact output page.
*/

// copy email -------------------------------------------------------------------------------|
const copyEmailButton = document.getElementById("copyEmail");

if (copyEmailButton) {
  copyEmailButton.addEventListener("click", async function () {
    try {
      await navigator.clipboard.writeText("paul830a@gmail.com");
      copyEmailButton.textContent = "Copied";

      window.setTimeout(function () {
        copyEmailButton.textContent = "Copy email";
      }, 1800);
    } catch (error) {
      window.location.href = "mailto:paul830a@gmail.com";
    }
  });
}