document.addEventListener("DOMContentLoaded", function () {
  if (!navigator.clipboard || !window.isSecureContext) return;

  const chinese = document.documentElement.lang.startsWith("zh") ||
    location.pathname.split("/").includes("zh");
  const idle = chinese ? "复制" : "Copy";

  for (const code of document.querySelectorAll(".rst-content pre > code")) {
    const pre = code.parentElement;
    const group = document.createElement("div");
    group.className = "tb-code";
    pre.parentNode.insertBefore(group, pre);
    group.append(pre);

    const button = document.createElement("button");
    button.type = "button";
    button.className = "tb-copy";
    button.textContent = idle;
    button.setAttribute("aria-label", chinese ? "复制此代码块" : "Copy this code block");
    button.setAttribute("aria-live", "polite");
    group.append(button);

    button.addEventListener("click", async function () {
      try {
        await navigator.clipboard.writeText(code.textContent);
        button.textContent = chinese ? "已复制" : "Copied";
      } catch {
        button.textContent = chinese ? "请手动复制" : "Select and copy";
      }
      window.setTimeout(function () { button.textContent = idle; }, 2000);
    });
  }
});
