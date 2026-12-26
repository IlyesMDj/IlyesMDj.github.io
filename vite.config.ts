import { defineConfig } from "vite";
import { homeHead, pages } from "./src/pages";

export default defineConfig({
  plugins: [
    {
      name: "pages-pour-les-moteurs",
      transformIndexHtml: (html) => html.replace("<!--seo-->", homeHead),
      generateBundle: {
        order: "post",
        handler(_, bundle) {
          const css = Object.keys(bundle).find((name) => name.endsWith(".css"));
          if (!css) this.error("Feuille de style introuvable");
          for (const [fileName, source] of Object.entries(pages(`/${css}`))) this.emitFile({ type: "asset", fileName, source });
        },
      },
    },
  ],
});
