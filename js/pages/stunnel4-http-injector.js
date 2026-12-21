function toggleAccordion(id){
  document.getElementById(id).classList.toggle("open");
}
function flashCopied(btn){
  btn.classList.add("copied");
  setTimeout(() => btn.classList.remove("copied"), 1200);
}
document.querySelectorAll(".copy-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    const target = document.getElementById(btn.dataset.target);
    navigator.clipboard.writeText(target.textContent).then(() => flashCopied(btn));
  });
});
