import { OrderForm } from "@/components/order-form";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getPortfolioProjects } from "@/lib/portfolio";
import { optimizeCloudinaryImage } from "@/lib/cloudinary-url";

const services = [
  { number: "01", title: "Web design", detail: "Clear, confident interfaces that make a strong first impression." },
  { number: "02", title: "Web development", detail: "Fast, responsive websites built around your business goals." },
  { number: "03", title: "E-commerce", detail: "Thoughtful online stores designed to make buying feel simple." },
  { number: "04", title: "Custom web apps", detail: "Purpose-built digital tools that solve real workflow problems." },
];

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const projects = await getPortfolioProjects("en");
  return (
    <>
      <SiteHeader />
      <main>
        <section className="hero-section">
          <div className="container hero-grid">
            <div className="hero-copy">
              <div className="eyebrow"><span className="status-dot" /> INDEPENDENT WEB DEVELOPER</div>
              <h1>Ideas into <span>digital</span> reality.</h1>
              <p className="hero-description">
                I design and build modern websites and digital products for people with ideas worth bringing to life.
              </p>
              <div className="hero-actions">
                <a className="button button-lime" href="#work">Explore my work <span aria-hidden="true">↗</span></a>
                <a className="button button-ghost" href="/pricing">Estimate your project</a>
              </div>
              <div className="hero-meta">
                <span>DESIGN</span><i /> <span>DEVELOPMENT</span><i /> <span>DETAIL</span>
              </div>
            </div>

            <div className="hero-art" aria-label="Abstract preview of a digital project">
              <div className="art-orbit orbit-one" />
              <div className="art-orbit orbit-two" />
              <div className="art-sticker">MAKE<br />IT<br /><span>MATTER.</span></div>
              <div className="browser-card">
                <div className="browser-top"><span /><span /><span /><b>webnext / studio</b><i>↗</i></div>
                <div className="browser-content">
                  <div className="browser-kicker">DIGITAL EXPERIENCES / 001</div>
                  <div className="browser-heading">Build what<br /><em>moves you.</em></div>
                  <div className="browser-line" />
                  <div className="browser-bottom"><span>DESIGN × CODE</span><strong>WN—01</strong></div>
                </div>
              </div>
              <div className="floating-label label-top">CREATIVE<br />DEVELOPMENT</div>
              <div className="floating-label label-bottom"><span>●</span> AVAILABLE FOR PROJECTS</div>
              <div className="art-cross">✳</div>
            </div>
          </div>
          <div className="hero-scroll"><span /> SCROLL TO EXPLORE</div>
        </section>

        <section className="ticker" aria-label="Webnext capabilities">
          <div className="ticker-track">
            {Array.from({ length: 2 }).map((_, index) => (
              <span key={index}>DESIGN THAT CONNECTS <b>✳</b> CODE THAT PERFORMS <b>✳</b> IDEAS MADE REAL <b>✳</b></span>
            ))}
          </div>
        </section>

        <section className="section work-section" id="work">
          <div className="container">
            <div className="section-heading">
              <div><p className="section-index">01 / SELECTED WORK</p><h2>Good work.<br /><span>Real impact.</span></h2></div>
              <p className="section-intro">A growing collection of websites, experiments, and digital products. Every project starts with a reason to make something better.</p>
            </div>
            <div className="work-project-grid">
              {projects.map((project, index) => (
                <article className="work-project-card" key={project.id}>
                  <a href={`/projects/${project.slug}`} className="work-project-cover">
                    <img src={optimizeCloudinaryImage(project.cover, "f_auto,q_auto,w_960,c_limit")} alt={`${project.title} project cover`} loading="lazy" />
                    <span className="work-project-cover-label">CASE STUDY {String(index + 1).padStart(2, "0")}</span>
                    <span className="work-project-cover-arrow">↗</span>
                  </a>
                  <div className="work-project-info">
                    <div className="work-project-meta">
                      <span>{project.category}</span>
                      <span className="work-project-status"><i /> {project.featured ? "FEATURED PROJECT" : "PORTFOLIO"}</span>
                    </div>
                    <h3>{project.title}</h3>
                    <p>{project.description}</p>
                    <div className="work-project-tags">{project.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>
                    <a className="work-project-link" href={`/projects/${project.slug}`}>Explore case study <span aria-hidden="true">↗</span></a>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section services-section" id="services">
          <div className="container">
            <div className="section-heading">
              <div><p className="section-index">02 / WHAT I DO</p><h2>From first sketch<br />to <span>final build.</span></h2></div>
              <p className="section-intro">One creative partner for the full journey — from shaping the idea to shipping the experience.</p>
            </div>
            <div className="service-list">
              {services.map((service) => (
                <article className="service-row" key={service.number}>
                  <span className="service-number">{service.number}</span>
                  <h3>{service.title}</h3>
                  <p>{service.detail}</p>
                  <span className="service-arrow">↗</span>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section about-section" id="about">
          <div className="container about-grid">
            <div className="about-mark"><span>W</span><i>×</i><b>N</b><small>PERSONAL BRAND / 2026</small></div>
            <div className="about-copy">
              <p className="section-index">03 / A LITTLE ABOUT ME</p>
              <h2>Built with curiosity.<br /><span>Driven by craft.</span></h2>
              <p>I'm an independent full-stack web developer who enjoys turning complex ideas into clear, useful, and memorable digital experiences.</p>
              <p>Webnext is where I share the work I create, the problems I solve, and the ideas I'm building next.</p>
              <div className="skill-tags"><span>FULL-STACK</span><span>FRONTEND</span><span>BACKEND</span><span>PRODUCT THINKING</span></div>
            </div>
          </div>
        </section>

        <section className="section process-section">
          <div className="container">
            <div className="section-heading">
              <div><p className="section-index">04 / HOW I WORK</p><h2>Simple process.<br /><span>Strong outcome.</span></h2></div>
              <p className="section-intro">Good collaboration should feel clear from the first message to the final handoff.</p>
            </div>
            <div className="process-grid">
              {[["01","Discover","Understand the goal, the people, and the problem."],["02","Plan","Shape the scope and map the right solution."],["03","Build","Design, develop, test, and refine."],["04","Launch","Ship the work and make the next step easier."]].map(([number,title,detail]) => (
                <article className="process-card" key={number}><span>{number}</span><h3>{title}</h3><p>{detail}</p></article>
              ))}
            </div>
          </div>
        </section>

        <section className="contact-section" id="contact">
          <div className="container contact-container">
            <div className="contact-heading">
              <p className="section-index">05 / HAVE A PROJECT?</p>
              <h2>Let's make<br /><span>it happen.</span></h2>
              <p>Have an idea, a challenge, or just a starting point? Tell me a little about it. Let's figure out the next step together.</p>
              <div className="contact-aside"><span className="status-dot" /> OPEN TO SELECT PROJECTS</div>
            </div>
            <div className="contact-form-wrap"><OrderForm /></div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
