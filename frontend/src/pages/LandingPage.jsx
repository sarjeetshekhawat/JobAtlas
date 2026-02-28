import { Link } from "react-router-dom";

// Standard UI Icons
const GlobeIcon = () => (
  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 21a9.004 9.004 0 008.716-6.747M12 21a9.004 9.004 0 01-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 017.843 4.582M12 3a8.997 8.997 0 00-7.843 4.582m15.686 0A11.953 11.953 0 0112 10.5c-2.974 0-5.742-.502-8.168-1.398M21 12c0 1.268-.23 2.49-.642 3.636M3 12c0 1.268.23 2.49.642 3.636" />
  </svg>
);

const FilterIcon = () => (
  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 6h9.75M10.5 6a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zm0 0H4.5m15 6h-9.75m-3 0a1.5 1.5 0 100-3 1.5 1.5 0 000 3zm0 0H4.5m15 6H10.5m-3 0a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zm0 0H4.5" />
  </svg>
);

const BoltIcon = () => (
  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
  </svg>
);

export default function LandingPage() {
  const TECH_ROLES = [
    "Backend Developer",
    "Frontend Developer",
    "Full-Stack Developer",
    "DevOps Engineer",
    "Data Engineer",
    "Machine Learning Engineer",
    "Cloud Engineer",
    "Cybersecurity Engineer",
    "Mobile Developer"
  ];

  return (
    <div className="min-h-screen bg-bg text-text font-sans scroll-smooth">
      {/* ── Navbar ────────────────────────────────────────────────────── */}
      <nav className="sticky top-0 z-50 bg-bg/90 backdrop-blur-md border-b border-border">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-white font-bold text-lg">
              J
            </div>
            <span className="font-bold text-xl tracking-tight text-text">JobAtlas</span>
          </div>
          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-text-muted">
            <a href="#features" className="hover:text-primary transition-colors">Features</a>
            <a href="#how-it-works" className="hover:text-primary transition-colors">How It Works</a>
            <a href="#roles" className="hover:text-primary transition-colors">Roles</a>
          </div>
          <Link 
            to="/app" 
            className="px-5 py-2 rounded-xl bg-primary hover:bg-primary-hover text-white text-sm font-semibold transition-all shadow-sm shadow-primary/20 hover:shadow-md hover:shadow-primary/30"
          >
            Start Searching
          </Link>
        </div>
      </nav>

      {/* ── Hero Section ──────────────────────────────────────────────── */}
      <section className="pt-32 pb-24 px-6 relative overflow-hidden">
        {/* Subtle background glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[600px] bg-primary/5 rounded-full blur-[100px] -z-10 pointer-events-none"></div>
        
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold uppercase tracking-wider mb-8">
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse"></span>
            Real-time tech jobs
          </div>
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-text leading-tight mb-6">
            Discover Remote Tech Jobs <span className="text-primary">Worldwide.</span>
          </h1>
          <p className="text-lg md:text-xl text-text-muted mb-10 max-w-2xl mx-auto leading-relaxed">
            Search thousands of developer roles filtered by skill, company, and location — aggregated live and built for modern engineers.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link 
              to="/app" 
              className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-primary hover:bg-primary-hover text-white text-base font-semibold transition-all shadow-lg shadow-primary/25 hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0"
            >
              Explore Jobs Now
            </Link>
            <a 
              href="https://github.com/sarjeetshekhawat/JobAtlas" 
              target="_blank"
              rel="noreferrer"
              className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-white border border-border hover:border-text-muted text-text font-semibold transition-all hover:bg-gray-50 flex items-center justify-center gap-2"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.865 8.166 6.839 9.489.5.092.682-.217.682-.482 0-.237-.008-.866-.013-1.7-2.782.603-3.369-1.34-3.369-1.34-.454-1.156-1.11-1.463-1.11-1.463-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.831.092-.646.35-1.086.636-1.336-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.03-2.682-.103-.253-.447-1.27.098-2.646 0 0 .84-.269 2.75 1.025A9.578 9.578 0 0112 6.836c.85.004 1.705.114 2.504.336 1.909-1.294 2.747-1.025 2.747-1.025.546 1.376.202 2.394.1 2.646.64.699 1.026 1.591 1.026 2.682 0 3.841-2.337 4.687-4.565 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.578.688.48C19.138 20.161 22 16.418 22 12c0-5.523-4.477-10-10-10z" /></svg>
              View Source
            </a>
          </div>
        </div>
      </section>

      {/* ── Features Section ──────────────────────────────────────────── */}
      <section id="features" className="py-24 bg-gray-50/50 border-y border-border px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-text mb-4">A search experience developers deserve</h2>
            <p className="text-text-muted max-w-2xl mx-auto">No clutter, no endless infinite scroll traps, and no irrelevant roles. Just clean data and speed.</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-white p-8 rounded-2xl border border-border shadow-sm hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary mb-6">
                <GlobeIcon />
              </div>
              <h3 className="text-xl font-bold text-text mb-3">Global Remote Jobs</h3>
              <p className="text-text-muted leading-relaxed">Aggregates thousands of fully remote positions from top job boards like RemoteOK and Arbeitnow automatically.</p>
            </div>
            
            <div className="bg-white p-8 rounded-2xl border border-border shadow-sm hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary mb-6">
                <FilterIcon />
              </div>
              <h3 className="text-xl font-bold text-text mb-3">Smart Role Filtering</h3>
              <p className="text-text-muted leading-relaxed">Our backend categorizes every job title into standard tech domains (Backend, DevOps, Data) so you only see what matches your stack.</p>
            </div>
            
            <div className="bg-white p-8 rounded-2xl border border-border shadow-sm hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary mb-6">
                <BoltIcon />
              </div>
              <h3 className="text-xl font-bold text-text mb-3">Lightning Fast Sync</h3>
              <p className="text-text-muted leading-relaxed">Pull the absolute newest job postings in seconds with our integrated, on-demand sync engine routed through FastAPI.</p>
            </div>
          </div>
        </div>
      </section>

      {/* ── How It Works ────────────────────────────────────────────── */}
      <section id="how-it-works" className="py-24 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="flex flex-col md:flex-row gap-16 items-center">
            <div className="md:w-1/2">
              <h2 className="text-3xl font-bold text-text mb-6">How JobAtlas works</h2>
              <p className="text-text-muted text-lg mb-8 leading-relaxed">
                We pull data across the web, structure it cleanly, and let you query it with modern filters. No account required.
              </p>
              
              <div className="space-y-8">
                <div className="flex gap-4">
                  <div className="shrink-0 w-8 h-8 rounded-full bg-primary/10 text-primary font-bold flex items-center justify-center">1</div>
                  <div>
                    <h4 className="text-lg font-bold text-text mb-1">Scrapes Trusted Job Sources</h4>
                    <p className="text-text-muted">A dedicated Python scraper checks RemoteOK and Arbeitnow for new postings.</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="shrink-0 w-8 h-8 rounded-full bg-primary/10 text-primary font-bold flex items-center justify-center">2</div>
                  <div>
                    <h4 className="text-lg font-bold text-text mb-1">Organizes & Indexes Titles</h4>
                    <p className="text-text-muted">Data is cleaned: dupes removed, nulls handled, and titles cross-referenced against tech stacks.</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="shrink-0 w-8 h-8 rounded-full bg-primary/10 text-primary font-bold flex items-center justify-center">3</div>
                  <div>
                    <h4 className="text-lg font-bold text-text mb-1">Search efficiently</h4>
                    <p className="text-text-muted">A robust UI lets you sort by date and filter by company, tech tags, or exact software engineering roles.</p>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="md:w-1/2 w-full">
              <div className="bg-white rounded-2xl border border-border shadow-xl p-6 rotate-1 hover:rotate-0 transition-transform duration-300">
                <div className="w-full flex justify-between items-center mb-6 pb-4 border-b border-border text-sm font-medium text-text">
                  <div className="flex space-x-2">
                    <div className="w-3 h-3 rounded-full bg-red-400"></div>
                    <div className="w-3 h-3 rounded-full bg-yellow-400"></div>
                    <div className="w-3 h-3 rounded-full bg-green-400"></div>
                  </div>
                  <span>JobAtlas Engine</span>
                </div>
                <div className="space-y-4 font-mono text-sm text-text-muted">
                  <p><span className="text-primary font-semibold">GET</span> /api/v1/jobs?role=backend</p>
                  <p className="pl-4">{"{"}</p>
                  <p className="pl-8 text-text">"total": 124,</p>
                  <p className="pl-8 text-text">"jobs": [{"{"}</p>
                  <p className="pl-12">"title": "Senior Go Engineer",</p>
                  <p className="pl-12">"company": "Stripe",</p>
                  <p className="pl-12">"location": "Remote - Worldwide",</p>
                  <p className="pl-12">"tags": ["golang", "aws", "docker"]</p>
                  <p className="pl-8 text-text">{"}"}]</p>
                  <p className="pl-4">{"}"}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Domains/Roles ────────────────────────────────────────────── */}
      <section id="roles" className="py-24 bg-gray-50/50 border-y border-border px-6">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-text mb-4">Built for every engineering discipline</h2>
          <p className="text-text-muted mb-10 text-lg">Whether you architect databases or animate frontends, we map roles to your exact field.</p>
          
          <div className="flex flex-wrap justify-center gap-3">
            {TECH_ROLES.map((r) => (
              <div key={r} className="px-4 py-2 rounded-full border border-border bg-white text-text-muted text-sm font-medium hover:text-primary hover:border-primary transition-colors cursor-default shadow-sm">
                {r}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Final CTA ──────────────────────────────────────────────── */}
      <section className="py-24 px-6 relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] bg-primary/10 rounded-full blur-[100px] -z-10 pointer-events-none"></div>
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-4xl font-extrabold text-text mb-6">Ready to find your next tech role?</h2>
          <p className="text-xl text-text-muted mb-10">Stop parsing through generic gig boards. Start parsing real remote software jobs.</p>
          <Link 
            to="/app" 
            className="inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-primary hover:bg-primary-hover text-white text-lg font-semibold transition-all shadow-lg shadow-primary/25 hover:shadow-xl hover:-translate-y-1"
          >
            Start Searching Now
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
            </svg>
          </Link>
        </div>
      </section>

      {/* ── Footer ─────────────────────────────────────────────────── */}
      <footer className="py-10 border-t border-border px-6 bg-white">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-primary flex items-center justify-center text-white font-bold text-xs">J</div>
            <span className="font-semibold text-text">JobAtlas</span>
          </div>
          
          <p className="text-sm text-text-muted">© {new Date().getFullYear()} JobAtlas. Built for the tech community.</p>
          
          <div className="flex gap-6 text-sm font-medium">
            <a href="https://github.com/sarjeetshekhawat/JobAtlas" className="text-text-muted hover:text-text transition-colors">GitHub</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
