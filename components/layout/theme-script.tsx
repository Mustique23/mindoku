export function ThemeScript() {
  const code = `
    (() => {
      try {
        const theme = localStorage.getItem("mindoku-theme") || "dark";
        document.documentElement.classList.toggle("light", theme === "light");
      } catch {}
    })();
  `;

  return <script dangerouslySetInnerHTML={{ __html: code }} />;
}
