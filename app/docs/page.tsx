import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import CodeBlock from "@/components/code-block";
import Installation from "@/components/installation";
import Activity from "@/icons/activity";
import { registryTemplate } from "@/lib/package-manager";

export const metadata: Metadata = { title: "Documentation · Grainly Icons" };

const usage = `import Activity from "@/icons/activity";

export default function Example() {
  return <Activity size={48} color="#ff5015" aria-label="Activity" />;
}`;

const config = JSON.stringify({ registries: { "@grainly": registryTemplate } }, null, 2);

export default function DocsPage() {
  return (
    <main className="wrap docs">
      <nav aria-label="On this page">
        <p>On this page</p>
        <a href="#installation">Installation</a>
        <a href="#usage">Usage</a>
        <a href="#registry">Registry setup</a>
        <a href="#props">Customization</a>
      </nav>
      <article>
        <h1>Documentation</h1>
        <p>Install individual icons in a React project with the shadcn CLI.</p>
        <section id="installation">
          <h2>Installation</h2>
          <p>
            Start with a project that has{" "}
            <a href="https://ui.shadcn.com/docs/installation">shadcn configured</a>. Run this command
            from the project root to add the Activity icon, the shared renderer and Motion.
          </p>
          <Installation title="activity" />
        </section>
        <section id="usage">
          <h2>Usage</h2>
          <p>
            Import the icon from your <code>icons</code> folder. For projects that use <code>src/</code>
            , the CLI places it in <code>src/icons/</code>. Replace <code>@/</code> with your project’s
            import alias if it differs.
          </p>
          <div className="docs-example">
            <Activity size={48} color="#ff5015" aria-label="Activity" />
          </div>
          <CodeBlock label="usage example" code={usage} />
        </section>
        <section id="registry">
          <h2>
            Registry setup <span>Optional</span>
          </h2>
          <p>
            To install icons by name, add the <code>@grainly</code> entry to the <code>registries</code>{" "}
            object in your existing <code>components.json</code>. Keep your other settings and the
            literal <code>{"{name}"}</code> placeholder.
          </p>
          <CodeBlock label="registry configuration" code={config} />
          <p>Now you can use a short command for any icon. The CLI reuses the shared renderer.</p>
          <Installation title="activity" mode="named" />
        </section>
        <section id="props">
          <h2>Customization</h2>
          <p>
            Icons inherit text color and default to 50 pixels. Use <code>size={"{16}"}</code> for
            a 16 px icon or <code>size=&quot;1em&quot;</code> to match the surrounding text. The dot spacing
            also adapts when you change the size with CSS. Set <code>color</code> directly or use{" "}
            <code>className</code> and <code>style</code>.
          </p>
          <p>
            Decorative icons are hidden from screen readers. Give a standalone icon an{" "}
            <code>aria-label</code>. For an icon-only button, label the button. The hover effect
            respects reduced motion preferences.
          </p>
          <Link className="primary" href="/#icons">
            Browse icons <ArrowRight size={16} />
          </Link>
        </section>
      </article>
    </main>
  );
}
