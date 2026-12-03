// Content for the interactive experience. Edit text here; scene logic lives in game.js.

export const SECTIONS = [
  {
    eyebrow: 'Welcome',
    heading: "Glad to have you here!",
    body: `
      <div class="panel-section">
        <p>This is my first project using three.js wonderful tool to create immersive experiences.</p>
        <br>
        <p>Please feel free to navigate using the keyboard arrows or if you are in a phone, use the control tool that appears on the screen.</p>
        <br>
      </div>`,
    speech: "Welcome! Walk freely in the hexagonal space — approach each glowing wall to explore a section of my career."
  },
  {
    eyebrow: 'About Me',
    heading: 'Senior Engineering Leader',
    body: `
      <div class="panel-section">
        <p>Seasoned engineering executive with 25+ years delivering software across five countries, including 12+ years in technical leadership. Experienced in driving AI adoption at an organizational level — from integrating AI-powered tooling into development pipelines to leading teams through technology modernization.</p>
        <br>
        <p>Currently leading AI implementation initiatives, applying LLM-based solutions, intelligent automation, and vibe-coding methodologies to accelerate delivery. Combines deep full-stack engineering expertise with strong people leadership (experience leading teams up to 35), agile program management, and a track record of measurable outcomes.</p>
        <br>
        <div class="skill-grid spaced">
          <span class="skill-tag">AI Strategy & Implementation</span>
          <span class="skill-tag">Engineering Leadership experience (35+ HC)</span>
          <span class="skill-tag">Cloud Architecture</span>
          <span class="skill-tag">LLM Integration & Automation</span>
          <span class="skill-tag">CI/CD · DevOps</span>
          <span class="skill-tag">Agile Program Management</span>
          <span class="skill-tag">Stakeholder & Vendor Management</span>
          <span class="skill-tag">Team Building & Mentorship</span>
        </div>
        <p class="panel-label">Languages</p>
        <p>Spanish (Native) &nbsp;·&nbsp; English C1/C2 &nbsp;·&nbsp; Portuguese B1</p>
      </div>`,
    speech: "Engineering executive leading AI adoption, cloud modernization, and experience leading teams of up to 35 across the world."
  },
  {
    eyebrow: 'Technical Skills',
    heading: 'Technology Stack',
    body: `
      <div class="panel-section">
        <h3>AI & LLMs</h3>
        <div class="skill-grid">
          <span class="skill-tag">LLM Integration</span><span class="skill-tag">AI-Assisted Dev</span>
          <span class="skill-tag">Vibe Coding</span><span class="skill-tag">Prompt Engineering</span>
          <span class="skill-tag">Claude API</span><span class="skill-tag">Python AI Frameworks</span>
        </div>
      </div>
      <div class="panel-section">
        <h3>Languages</h3>
        <div class="skill-grid">
          <span class="skill-tag">C# · .NET / .NET Core</span><span class="skill-tag">Python</span>
          <span class="skill-tag">JavaScript</span><span class="skill-tag">PHP</span>
          <span class="skill-tag">SQL</span><span class="skill-tag">Visual Basic</span><span class="skill-tag">Visual FoxPro</span>
        </div>
      </div>
      <div class="panel-section">
        <h3>Front-End</h3>
        <div class="skill-grid">
          <span class="skill-tag">React</span><span class="skill-tag">Angular</span>
          <span class="skill-tag">Xamarin</span><span class="skill-tag">ASP.NET</span>
          <span class="skill-tag">HTML / CSS</span>
        </div>
      </div>
      <div class="panel-section">
        <h3>Cloud & DevOps</h3>
        <div class="skill-grid">
          <span class="skill-tag">AWS (Cloud Practitioner)</span><span class="skill-tag">Azure DevOps</span>
          <span class="skill-tag">CI/CD</span><span class="skill-tag">SonarCloud</span>
          <span class="skill-tag">ARM Templates</span>
        </div>
      </div>
      <div class="panel-section">
        <h3>Databases</h3>
        <div class="skill-grid">
          <span class="skill-tag">SQL Server</span><span class="skill-tag">MySQL</span>
          <span class="skill-tag">PostgreSQL</span><span class="skill-tag">Oracle</span>
          <span class="skill-tag">IBM DB2</span>
        </div>
      </div>`,
    speech: "Full-stack from AI/LLMs to cloud infrastructure — React, .NET, Python, AWS, Azure and everything in between."
  },
  {
    eyebrow: 'Work History',
    heading: 'Experience',
    body: `
      <div class="panel-section">
        <div class="job">
          <div class="job-title">Senior Consultant Engineer</div>
          <div class="job-company">Belvicto · Freelance · Remote from Cali, Colombia · Oct 2026 – Present</div>
          <ul class="job-bullets">
            <li>Delivered end-to-end software consulting engagements — requirements, architecture, development, and deployment — for clients across Colombia and the Americas</li>
            <li>Supporting WordPress and PHP web platforms for commercial clients, including turexcolombia.com and galbar.com.co, and personal sites like belvicto.com</li>
            <li>Provided infrastructure and architecture guidance for Windows-based enterprise software environments</li>
            <li>Developing modernization of web apps and SPAs using React.js and JavaScript: responsive UI, API integration, Python-Django stack, LAMP stack</li>
            <li>Creating apps in .NET 10 for OS decoupling and modernizing legacy .NET Framework apps</li>
            <li>Creating apps for the App Store and Android Store, including piRadar, a free personal finance app available in both stores</li>
            <li>Using Jira to manage software engineering workflows</li>
          </ul>
        </div>
        <div class="job">
          <div class="job-title">Lead .NET Engineer</div>
          <div class="job-company">Sightview · Remote · Sep 2024 – Sep 2026</div>
          <ul class="job-bullets">
            <li>Spearhead AI adoption, implementing LLM-assisted workflows and vibe-coding methodologies</li>
            <li>Lead legacy modernization from monolithic .NET Framework to cloud-native AWS architecture</li>
            <li>Deliver Twilio and SendGrid API integrations (SMS, Voice, Email) for enterprise clients via programmatic sub-account management</li>
          </ul>
        </div>
        <div class="job">
          <div class="job-title">Senior Consultant Engineer</div>
          <div class="job-company">Belvicto · Freelance · Mar 2024 – Aug 2024</div>
          <ul class="job-bullets">
            <li>End-to-end software consulting for clients across Colombia and the Americas</li>
            <li>Designed and deployed web platforms for four commercial clients</li>
          </ul>
        </div>
        <div class="job">
          <div class="job-title">Software Development Leader I</div>
          <div class="job-company">Kantar IBOPE Media · Bogotá · Jun 2021 – Feb 2024</div>
          <ul class="job-bullets">
            <li>Directed 11 direct reports + 30 indirect contributors across LATAM, USA, and Europe</li>
            <li>Built and led a new Colombia-based development team that absorbed and resolved backlogs from other LATAM countries in record time</li>
          </ul>
        </div>
        <div class="job">
          <div class="job-title">Associate Director of Development</div>
          <div class="job-company">MERLOS.net · Badalona, Spain · Jan 2018 – Jun 2021</div>
          <ul class="job-bullets">
            <li>Led distributed teams in Spain and Colombia through full SDLC for ERP products</li>
            <li>Earned Sage50 Certified Developer designation</li>
          </ul>
        </div>
        <div class="job">
          <div class="job-title">Technical Director</div>
          <div class="job-company">Andina de Software S.A.S. · Cali · Dec 2015 – Dec 2017</div>
          <ul class="job-bullets">
            <li>Built Colombian Electronic Invoice module (C# + SQL Server)</li>
            <li>Recovered churned accounts within 12 months</li>
          </ul>
        </div>
      </div>`,
    speech: "From Colombia to USA to Spain to LATAM — 25 years leading teams and shipping software that creates measurable impact."
  },
  {
    eyebrow: 'Education & Certifications',
    heading: 'Always Learning',
    body: `
      <div class="panel-section">
        <h3>Recent Certifications</h3>
        <div class="cert-item">AI Mastery Certificate Program — Coursiv, May 2026</div>
        <div class="cert-item">Claude Code 101 / Claude 101 — Anthropic Education, May 2026</div>
        <div class="cert-item">Mastering Jira Work Management — Sightview Software, Apr 2026</div>
        <div class="cert-item">Python Essentials 1 & 2 — Cisco Networking Academy, Oct–Dec 2025</div>
        <div class="cert-item">AWS Cloud Quest: Cloud Practitioner — Amazon Web Services, Jun 2025</div>
        <div class="cert-item">EF SET English Certificate 74/100 (C2 Proficient) — Jun 2024</div>
        <div class="cert-item">Microsoft Certified: Azure Fundamentals — Jan 2023</div>
        <div class="cert-item">Master Online — ThePowerMBA + Harvard Business Publishing, 2022–2023</div>
        <div class="cert-item">Sage50 Cloud Certified Developer — Jan 2020</div>
        <div class="cert-item">Microsoft Certified Professional — Jan 2013</div>
      </div>
      <div class="panel-section">
        <h3>Academic Background</h3>
        <div class="cert-item">Systems Engineering Technology — CCEP, Cali, 1993–1997</div>
        <div class="cert-item">Python Specialization — Universidad Austral + University of Michigan (Coursera)</div>
        <div class="cert-item">Artificial Intelligence — UNAM, Mexico (Coursera), 2020</div>
      </div>`,
    speech: "AWS, AI, Python, MBA — committed to staying sharp at every level of the stack and the business."
  },
  {
    eyebrow: 'Get In Touch',
    heading: "Let's Connect",
    body: `
      <div class="panel-section">
        <p>Committed to knowledge collaboration in software engineering and technical leadership, connecting with peers globally to share insights, experiences, and best practices.</p>
        <br>
        <div class="contact-list">
          <div class="contact-card">
            <span class="contact-icon" aria-hidden="true">✉</span>
            <div>
              <div class="contact-label">Email</div>
              <a class="contact-value" href="mailto:jhbelalc@gmail.com">jhbelalc@gmail.com</a>
            </div>
          </div>
          <div class="contact-card">
            <span class="contact-icon" aria-hidden="true">☎</span>
            <div>
              <div class="contact-label">Phone / WhatsApp</div>
              <span class="contact-value">+57 ### ### ##10</span>
            </div>
          </div>
          <div class="contact-card">
            <span class="contact-icon" aria-hidden="true">⊙</span>
            <div>
              <div class="contact-label">Location</div>
              <span class="contact-value">Cali, Valle del Cauca, Colombia</span>
            </div>
          </div>
        </div>
      </div>`,
    speech: "Ready to lead your next project — remote-first, time-zone flexible, and passionate about quality delivery."
  }
];

export function homeBody() {
  return `
    <div class="home-lead">
      Interactive experience<br><span>to learn about me.</span>
    </div>
    <p>Some of my favorite technologies and experiences.</p>
    <br>
    <div class="skill-grid">
      <span class="skill-tag">AWS · Azure</span>
      <span class="skill-tag">C# · .NET</span>
      <span class="skill-tag">Python · AI</span>
      <span class="skill-tag">SQL Server · Oracle</span>
    </div>
    <br>
    <p class="panel-hint">← → rotate · ↑ ↓ move · get close to a wall to read or teleport by clicking the buttons.</p>
  `;
}
