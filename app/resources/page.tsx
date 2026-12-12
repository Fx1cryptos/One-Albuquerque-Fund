import { legacyResources } from "../../lib/sites";
import { Sites } from "./links";
export const metadata = {
  title: "Fund websites & resources",
  alternates: { canonical: "/resources" },
};
export default function Resources() {
  return (
    <section className="wrap inner">
      <span className="eyebrow">RESOURCE DIRECTORY</span>
      <h1>Our websites.</h1>
      <p>
        The Digital Hub is the primary home for new Fund services. Explore the
        previous Fund website for existing reports, meetings and funding
        materials. The City initiative is a separate municipal resource.
      </p>
      <Sites />
      <h2>Previous website resources</h2>
      <p>
        {legacyResources.map(([label, url]) => (
          <span key={url}>
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={label + " (opens in a new tab)"}
            >
              {label} ↗
            </a>{" "}
          </span>
        ))}
      </p>
    </section>
  );
}
