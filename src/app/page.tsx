import {
  ArrowUpRight,
  ArrowDown,
  MapPin,
  ShieldCheck,
  Cloud,
  GraduationCap,
  Waypoints,
  Layers,
  PanelsTopLeft,
} from "lucide-react";
import { profile as p, provided, type LinkKey } from "../data/profile";
import HeroRoute from "../components/HeroRoute";
import FhsVisualizer from "../components/FhsVisualizer";
import FuzzyExplainer from "../components/visualizer/FuzzyExplainer";

function Links({ items }: { items: readonly LinkKey[] }) {
  return items.map((k) =>
    provided(p.links[k]) ? (
      <a
        className="link"
        href={(k === "Email" ? "mailto:" : "") + p.links[k]}
        key={k}
      >
        {k}
        <ArrowUpRight />
      </a>
    ) : null,
  );
}
function Heading({ number, title }: { number: string; title: string }) {
  return (
    <div className="heading">
      <small>/{number}</small>
      <h2>{title}</h2>
    </div>
  );
}
export default function Page() {
  const [research] = p.projects;
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <header>
        <div className="wrap flex items-center justify-between">
          <a className="brand" href="#main" aria-label={p.name}>
            AV<span>.</span>
          </a>
          <nav>
            <a href="#work">Work</a>
            <a href="#research">Research</a>
            <a href="#security">Credentials</a>
            <a href="#about">About</a>
          </nav>
          <a href="#contact" className="contact">
            Contact <ArrowUpRight />
          </a>
        </div>
      </header>
      <main id="main" className="wrap">
        <div className="hero">
          <div>
            <small className="role">{p.role}</small>
            <h1>
              {p.name.split(" ")[0]}
              <br />
              {p.name.split(" ")[1]}
              <span>.</span>
            </h1>
            <p>{p.bio}</p>
            <div className="flex flex-wrap items-center gap-3">
              <a className="primary" href="#work">
                Explore work <ArrowDown />
              </a>
              <a className="secondary" href="#research">
                Run the algorithm <ArrowUpRight />
              </a>
              <Links items={["Resume"]} />
            </div>
            <div className="location">
              <MapPin />
              {p.location}
            </div>
          </div>
          <HeroRoute />
        </div>
        <section id="work">
          <Heading number="01" title="Selected work" />
          {p.projects.map(({ title, id, tag }, i) => {
            const Icon = [Waypoints, Layers, PanelsTopLeft][i];
            return (
              <a className="project" key={id} href={"#" + id}>
                <Icon />
                <h3>{title}</h3>
                <small>{tag}</small>
                <ArrowUpRight />
              </a>
            );
          })}
        </section>
        <section id="research">
          <Heading number="02" title="Interactive research" />
          <h3>{research.title}</h3>
          <p>{research.summary}</p>
          <p>{p.demo}</p>
          <Links items={research.links} />
          <p>
            Press Play to optimize the closed route. Click to add a city, drag
            to move it or right-click to remove it. Editing restarts the search.
          </p>
          <FhsVisualizer />
          <FuzzyExplainer />
        </section>
        <section>
          <Heading number="03" title="Engineering case studies" />
          {p.projects.slice(1).map((project) => (
            <article key={project.id} id={project.id}>
              <small>{project.tag}</small>
              <h3>{project.title}</h3>
              <p>{project.summary}</p>
              <Links items={project.links} />
            </article>
          ))}
        </section>
        <section id="security">
          <Heading number="04" title="Credentials & community" />
          {p.track.map(({ name, detail, links }, i) => {
            const Icon = [GraduationCap, ShieldCheck, Cloud][i];
            return (
              <article className="flex items-start gap-5" key={name}>
                <Icon />
                <div>
                  <h3>{name}</h3>
                  <p>{detail}</p>
                  <Links items={links} />
                </div>
              </article>
            );
          })}
        </section>
        <section id="about">
          <Heading number="05" title="About & education" />
          <h3>
            {p.name} · {p.location}
          </h3>
          <p>{p.bio}</p>
          <p>
            {p.education}
            <br />
            {p.school}
          </p>
          <h3 className="mt-8">Core skills</h3>
          <ul className="mt-4 flex flex-wrap gap-3">
            {p.skills.map((skill) => (
              <li
                key={skill}
                className="rounded-md border border-line px-3 py-2 text-muted"
              >
                {skill}
              </li>
            ))}
          </ul>
        </section>
        <footer id="contact">
          <Heading number="06" title="Contact" />
          <div className="flex flex-wrap gap-5">
            <Links items={["Email", "GitHub", "LinkedIn", "Resume"]} />
          </div>
          {!(["Email", "GitHub", "LinkedIn"] as const).some((k) =>
            provided(p.links[k]),
          ) && <p>Contact links pending.</p>}
          <div className="flex justify-between mt-10">
            <small>{p.name}</small>
            <a href="#main">Back to top ↑</a>
          </div>
        </footer>
      </main>
    </>
  );
}
