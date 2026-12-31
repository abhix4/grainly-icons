import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import CodeBlock from "@/components/code-block";
import Installation from "@/components/installation";

export const metadata: Metadata = { title: "Documentation · Grainly Icons" };

const usage = `import Activity from "@/icons/activity";

export default function Example() {
  return <Activity />;
}`;

export default function DocsPage() {
  return (
    <main className="wrap docs">
      <nav aria-label="On this page">
        <p>On this page</p>
        <a href="#installation">Installation</a>
        <a href="#usage">Usage</a>
        <a href="#props">Customization</a>
        <a href="#browse">Browse icons</a>
      </nav>
      <article>
        <h1>Documentation</h1>
        <p>Add animated dot-matrix icons to your React project with the shadcn CLI.</p>
        <section id="installation">
          <h2>Installation</h2>
          <p>
            In a project with <a href="https://ui.shadcn.com/docs/installation">shadcn configured</a>,
            run the command below to install the activity icon. The CLI adds the icon, its shared
            renderer and the Motion dependency.
          </p>
          <Installation title="activity" />
        </section>
        <section id="usage">
          <h2>Usage</h2>
          <p>
            Import the default export from your icons folder. This example uses the <code>@/</code>{" "}
            alias.
          </p>
          <CodeBlock label="usage example" code={usage} />
        </section>
        <section id="props">
          <h2>Customization</h2>
          <p>
            Icons inherit the surrounding text color. To resize an icon, edit the <code>size</code>{" "}
            value in its component. The default is 50 pixels. Adjust the <code>grid</code> on{" "}
            <code>PixelIcon</code> to change how finely the dots trace the shape.
          </p>
          <p>
            Hovering over an icon animates its dots. The shared renderer respects the reduced motion
            preference on your device. For an icon-only button, add an accessible label to the button.
          </p>
        </section>
        <section id="browse">
          <h2>Browse icons</h2>
          <p>Choose an icon to preview it and copy its install command or React example.</p>
          <Link className="primary" href="/#icons">
            Open library <ArrowRight size={16} />
          </Link>
        </section>
      </article>
    </main>
  );
}
