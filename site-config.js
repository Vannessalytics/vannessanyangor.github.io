/*
  Vannessa Nyang'or Portfolio — THE ONE FILE TO EDIT
  ===================================================
  Every page on the site is drawn from this file. You never need to touch
  HTML or CSS to add a project, change a video, or swap a picture.

  ADD A PROJECT
  - Easiest: open studio.html on the live site, fill in the form, and it
    writes the new entry for you (copy it here, or publish straight to GitHub).
  - By hand: copy any block in "projects" below, paste it at the end of the
    list, and change the values. "id" must be unique, lowercase, no spaces.

  PROJECT FIELDS
  - featured: true      shows it in the big "Selected work" deck on the home page
  - published: false    hides it everywhere without deleting it
  - cover: "file.png"   1600 x 900 PNG in the repo root. Leave "" for generated art.
  - videoUrl            any normal YouTube link (watch, youtu.be, shorts, embed)
  - repoUrl / liveUrl   GitHub repo and live demo links. Leave "" until ready.
  - metric              the headline number. Either { value, label }
                        or { from, to, label } for a before → after.

  HERO PICTURE
  - heroImage: ""  uses the built-in animated AI core.
  - heroImage: "my-ai.png" uses your own picture instead (square or 4:5 works best).
*/

window.PORTFOLIO_CONFIG = {
  name: "Vannessa Nyang’or",
  heroImage: "",
  profileImage: "",
  resumeFile: "Vannessa-Nyangor-Resume.docx",
  // true = repositories are private; each project shows "Request the code", which emails the address below.
  codeOnRequest: true,

  contact: {
    email: "vannessa.nyangor@gmail.com",
    linkedinUrl: "",
    githubUrl: "https://github.com/Vannessalytics",
    location: "Burlington, Ontario, Canada"
  },

  now: {
    updated: "December 2026",
    building: "Support ticket intake with best-fit technician matching",
    maintaining: "Scheduling engine, 86 tests passing",
    learning: "Field-service platforms and API-first integrations",
    basedIn: "Burlington, Ontario · Eastern time"
  },

  categories: ["Automation", "Scheduling", "Internal tools", "Data & quality", "Documentation"],

  projects: [
    {
      id: "order-desk",
      walkVideo: "order-desk-walkthrough.mp4",
      walkPoster: "order-desk-walkthrough-poster.png",
      walkBasis: "Recorded in the practice sandbox with made-up sample orders, not a live system.",
      title: "Order Desk Sandbox",
      year: 2026,
      context: "Email order entry",
      category: "Automation",
      role: "Product builder",
      status: "Live demo",
      featured: true,
      published: true,
      summary: "A practice ERP and a bot that drives its screens, so email order entry can be automated without touching the live system.",
      metric: { value: "178/178", label: "SOP checks passed by the bot on sample orders" },
      tags: ["JavaScript", "Python", "Playwright", "SOP automation"],
      cover: "art-order-desk.jpg",
      coverVideo: "clip-order-desk.mp4",
      videoUrl: "https://youtu.be/JzglACxLNkQ",
      repoUrl: "https://github.com/Vannessalytics/order-desk-demo",
      liveUrl: "https://vannessalytics.github.io/order-desk-demo/",
      problem: "Email order entry follows a long written procedure: read the purchase order, find the customer, match the quote, check prices and quantities, convert to a sales order, then ship and confirm. Doing it by hand is slow, and there was no safe test system to try automating it against.",
      steps: [
        { title: "Model the screens", text: "A sandbox ERP recreates the order entry, mail, CRM, warehouse and help desk screens with a fictional company and sample data only." },
        { title: "Write the rules once", text: "Every step of the written procedure becomes a check the bot runs, so the procedure and the automation cannot drift apart." },
        { title: "Drive the UI like a person", text: "The bot clicks and types through the same screens a person uses, which means it can later be pointed at a real system without a paid API." },
        { title: "Show every decision", text: "Each run produces a step-by-step log and a pass or fail for every check, and orders that do not match are held for a person." }
      ],
      approach: [
        "Kept real company data out of the public repo; real data only loads from a private, git-ignored file.",
        "Built the screens first so the automation could be tested end to end before any live access was requested.",
        "Separated the order rules from the screen selectors so one can change without breaking the other."
      ],
      outcome: "A working, public demo that shows the full order desk flow and an automation that passes every procedure check on sample data.",
      demonstrates: "Process mapping, UI automation, test-driven rules, data privacy by design, and product thinking."
    },
    {
      id: "scheduling-engine",
      walkVideo: "scheduling-engine-walkthrough.mp4",
      walkPoster: "scheduling-engine-walkthrough-poster.png",
      walkBasis: "Illustrated walkthrough of the workflow; the engine behind it passes its own local tests.",
      title: "Scheduling Engine",
      year: 2026,
      context: "Field service",
      category: "Scheduling",
      role: "Systems designer and builder",
      status: "Tested engine",
      featured: true,
      published: true,
      summary: "A Python engine that turns service contracts and requests into proposed technician bookings, checking every rule a scheduler checks by hand.",
      metric: { value: "86", label: "automated tests passing" },
      tags: ["Python", "Zoho CRM", "Zoho Shifts", "Constraint logic"],
      cover: "art-scheduling-engine.jpg",
      coverVideo: "clip-scheduling-engine.mp4",
      videoUrl: "",
      repoUrl: "",
      liveUrl: "",
      problem: "A month of field-service work has to respect technician skills, travel, client windows, time off, on-call weeks and jobs that need two people. The rules live in people's heads, so every schedule is rebuilt by hand.",
      steps: [
        { title: "Read the work", text: "Contracts due this month and open service requests are pulled from CRM exports into one list of jobs." },
        { title: "Check who can go", text: "Each job is matched to technicians who hold the right capability and are free, not on leave and not on call." },
        { title: "Plan the month", text: "Jobs are grouped by area and placed on days that respect client windows, travel time and daily capacity." },
        { title: "Propose, don’t push", text: "The output is a list of suggested bookings that a person reviews and confirms before anything is created." }
      ],
      approach: [
        "Kept the decision engine separate from the systems it reads and writes, so it can move to a new platform later.",
        "Stored the scheduling rules in editable files instead of code.",
        "Wrote tests for every rule so changes can be made with confidence."
      ],
      outcome: "An engine well past proof of concept that produces reviewable monthly proposals and is ready to become the booking brain of a field-service platform.",
      demonstrates: "Constraint-based scheduling, Python, test discipline, API-ready design and operations knowledge turned into code."
    },
    {
      id: "warehouse-locator",
      walkVideo: "warehouse-locator-walkthrough.mp4",
      walkPoster: "warehouse-locator-walkthrough-poster.png",
      walkBasis: "Illustrated walkthrough of the workflow, not a recording of a live system.",
      title: "Warehouse Locator",
      year: 2026,
      context: "Inventory",
      category: "Internal tools",
      role: "Designer and builder",
      status: "Phone app",
      featured: true,
      published: true,
      summary: "A find-it-fast app that maps every labelled item in the warehouse, shelf by shelf, built from walk-through videos.",
      metric: { value: "~600", label: "items mapped, back of the warehouse to the front" },
      tags: ["JavaScript", "PWA", "Android", "Video to data"],
      cover: "art-warehouse-locator.jpg",
      coverVideo: "clip-warehouse-locator.mp4",
      videoUrl: "",
      repoUrl: "",
      liveUrl: "",
      problem: "Finding a part meant walking the racks or asking the one person who knew. Nothing recorded where things lived.",
      steps: [
        { title: "Walk and record", text: "Short videos of each rack were turned into a catalogue of labelled items, in shelf order." },
        { title: "Check the names", text: "Product titles were checked so search finds an item by the name people actually use." },
        { title: "Find or browse", text: "A Find tab searches every item; a Racks tab shows each rack shelf by shelf." },
        { title: "Keep it current", text: "The staging rack is refreshed monthly from new photos, reviewed before it replaces the old list." }
      ],
      approach: [
        "Started from what people already do (walking the floor) rather than asking for data entry.",
        "Built it as a web app first, then packaged it for phones.",
        "Kept a review step before any monthly update replaces the recorded list."
      ],
      outcome: "A searchable map of the warehouse that works on a phone on the floor.",
      demonstrates: "Turning unstructured video into structured data, mobile-first design and practical inventory thinking."
    },
    {
      id: "support-intake",
      walkVideo: "support-intake-walkthrough.mp4",
      walkPoster: "support-intake-walkthrough-poster.png",
      walkBasis: "Illustrated walkthrough of the workflow; the code behind it passes its own local tests.",
      title: "Support Ticket Intake",
      year: 2026,
      context: "Help desk",
      category: "Automation",
      role: "Systems designer and builder",
      status: "In progress",
      featured: true,
      published: true,
      summary: "Customer emails about a system problem become help desk tickets with the right site attached and the best-fit available technician assigned.",
      metric: { from: "668", to: "143", label: "past email threads reviewed → real system problems found" },
      tags: ["Python", "Zoho Desk", "Email triage", "Assignment rules"],
      cover: "cover-support-intake.jpg",
      coverVideo: "clip-support-intake.mp4",
      videoUrl: "",
      repoUrl: "",
      liveUrl: "",
      problem: "Urgent problem reports arrive mixed in with routine email. Someone has to spot them, find the site and system, and decide who can go.",
      steps: [
        { title: "Sort the inbox", text: "Incoming emails are classified so real system problems are separated from routine messages." },
        { title: "Attach the site", text: "The ticket is linked to the customer’s site and system so the technician sees the history." },
        { title: "Pick the best fit", text: "Technicians who can work on that system come first, then the one with the lightest load that week." },
        { title: "Fall back to a person", text: "If nobody fits, the ticket waits in an unassigned queue instead of guessing." }
      ],
      approach: [
        "Studied hundreds of real past threads before writing any rules.",
        "Built in a separate trial workspace so live systems were never changed.",
        "Let the help desk handle the ticket lifecycle; automation only does intake and assignment."
      ],
      outcome: "A tested classification approach and assignment rules, now being wired into a help desk trial.",
      demonstrates: "Email triage, rules design from real data, help desk workflow and safe build practices."
    },
    {
      id: "capa-log",
      walkVideo: "capa-log-walkthrough.mp4",
      walkPoster: "capa-log-walkthrough-poster.png",
      walkBasis: "Illustrated walkthrough of the workflow, not a recording of a live system.",
      title: "Customer Complaint CAPA Log",
      year: 2026,
      context: "Quality",
      category: "Data & quality",
      role: "Analyst and builder",
      status: "In use",
      featured: false,
      published: true,
      summary: "An ISO-style complaint and corrective-action log built from customer satisfaction responses, with a live dashboard and action tracker.",
      metric: { from: "224", to: "100", label: "survey responses → dissatisfied cases tracked to action" },
      tags: ["Excel", "Quality / ISO", "Dashboards", "Data cleanup"],
      cover: "art-capa-log.jpg",
      coverVideo: "clip-capa-log.mp4",
      videoUrl: "",
      repoUrl: "",
      liveUrl: "",
      problem: "Survey responses sat in a report nobody acted on. Unhappy customers were not traced to a cause, an owner or a fix.",
      steps: [
        { title: "Pull every response", text: "All customer satisfaction records were exported and cleaned into one master log." },
        { title: "Focus on the unhappy ones", text: "Dissatisfied responses were separated and grouped by department and issue." },
        { title: "Assign the fix", text: "An action tracker gives each case a severity, owner, target date and status." },
        { title: "Show the picture", text: "A dashboard counts issues by type and links to printable department tabs." }
      ],
      approach: [
        "One master log feeds every other tab, so numbers always agree.",
        "Readers see what was reported first, then the steps to fix it.",
        "Printable layouts for review meetings."
      ],
      outcome: "A controlled document that turns complaints into tracked corrective actions.",
      demonstrates: "Data cleanup, quality management, dashboard design and audit-ready documentation."
    },
    {
      id: "po-intake",
      walkVideo: "po-intake-walkthrough.mp4",
      walkPoster: "po-intake-walkthrough-poster.png",
      walkBasis: "Illustrated screens; the order reader and rule checks behind them pass local tests.",
      title: "Purchase Order Intake",
      year: 2026,
      context: "Order entry",
      category: "Automation",
      role: "Systems designer and builder",
      status: "Working pipeline",
      featured: false,
      published: true,
      summary: "Reads purchase orders from email, applies the order entry rules, and prepares a sales order and entry sheet for review.",
      metric: { value: "98/98", label: "procedure checks on real-layout purchase orders" },
      tags: ["Python", "PDF parsing", "Zoho Mail", "Zoho CRM"],
      cover: "cover-po-intake.jpg",
      coverVideo: "clip-po-intake.mp4",
      videoUrl: "",
      repoUrl: "",
      liveUrl: "",
      problem: "Purchase orders arrive as PDFs in email, in many layouts. Each one is read and retyped by hand.",
      steps: [
        { title: "Read the mailbox", text: "New purchase orders are found with read-only access; mail is never moved or sent." },
        { title: "Parse the PDF", text: "Customer, lines, quantities, prices and totals are pulled from the document." },
        { title: "Apply the rules", text: "The order is checked against the quote and the written procedure; mismatches are held for a revised PO." },
        { title: "Prepare, don’t post", text: "A sales order and an entry sheet are prepared for a person to review. Dry run is the default." }
      ],
      approach: [
        "Read-only access to email; no customer messages are ever sent automatically.",
        "Dry run by default, so nothing is written until a person asks.",
        "Shares its order rules with the Order Desk bot."
      ],
      outcome: "A working pipeline that turns PO emails into reviewed, ready-to-enter orders.",
      demonstrates: "Document parsing, API integration, safe automation defaults and SOP-driven logic."
    },
    {
      id: "work-order-board",
      walkVideo: "work-order-board-walkthrough.mp4",
      walkPoster: "work-order-board-walkthrough-poster.png",
      walkBasis: "Recorded on the real app with sample data, using an offline test copy rather than the live CRM.",
      title: "Shop Work Order Board",
      year: 2026,
      context: "Production",
      category: "Internal tools",
      role: "Designer and builder",
      status: "Prototype",
      featured: false,
      published: true,
      summary: "A shop-floor priority list of active work orders, with completions sent back to the CRM so the next printout is always current.",
      metric: { value: "1", label: "list for the shop instead of scattered printouts" },
      tags: ["Google Apps Script", "Google Sheets", "Zoho Creator API", "Web app"],
      cover: "art-work-order-board.jpg",
      coverVideo: "clip-work-order-board.mp4",
      videoUrl: "https://youtu.be/zoZgDPOZ0kk",
      repoUrl: "",
      liveUrl: "",
      problem: "The shop worked from printouts that went stale the moment they were printed, and finished jobs never flowed back to the system.",
      steps: [
        { title: "Pull active work orders", text: "Only open work orders are loaded, sorted by date required, date submitted or size." },
        { title: "Work the list", text: "The shop marks lines done in a simple web app built on a Google Sheet." },
        { title: "Send it back", text: "When every line is done, completion details go back to the CRM." },
        { title: "Keep a trail", text: "A history tab and sync log record every change." }
      ],
      approach: [
        "Built so it can run on a copy of the data first, then switch to live with one setting.",
        "Asks for the narrowest access possible: read work orders, update completion only.",
        "Never creates or deletes work orders."
      ],
      outcome: "A two-way prototype ready to demo, with a clear, narrow access request.",
      demonstrates: "Apps Script web apps, two-way sync design, least-privilege access and shop-floor usability."
    },
    {
      id: "contract-hours-audit",
      walkVideo: "contract-hours-audit-walkthrough.mp4",
      walkPoster: "contract-hours-audit-walkthrough-poster.png",
      walkBasis: "Illustrated walkthrough of the workflow, not a recording of a live system.",
      title: "Contract Hours Audit",
      year: 2026,
      context: "Service contracts",
      category: "Data & quality",
      role: "Analyst",
      status: "Delivered",
      featured: false,
      published: true,
      summary: "Quoted hours for every service contract compared with actual on-site and travel time, sorted from biggest under-run to biggest over-run.",
      metric: { value: "84", label: "contracts compared, quote vs actual" },
      tags: ["Excel", "Google Sheets", "Data reconciliation"],
      cover: "art-contract-hours-audit.jpg",
      coverVideo: "clip-contract-hours-audit.mp4",
      videoUrl: "",
      repoUrl: "",
      liveUrl: "",
      problem: "Nobody could say which contracts were quoted too low. Quoted hours and worked hours lived in different places.",
      steps: [
        { title: "Line up the sources", text: "Quoted labour, on-site time and travel time were joined per contract." },
        { title: "Total the real cost", text: "On-site plus travel gives the actual paid hours for each contract." },
        { title: "Rank the gaps", text: "Contracts are sorted from biggest under-run to biggest over-run." },
        { title: "Make it readable", text: "Hours shown in hours and minutes, on one protected review tab." }
      ],
      approach: ["One clean tab added to the full workbook, leaving every other tab untouched.", "Plain wording that matches how the question was asked."],
      outcome: "A one-page answer to which contracts need re-quoting.",
      demonstrates: "Data reconciliation, financial thinking and clear reporting."
    },
    {
      id: "regional-contracts",
      walkVideo: "regional-contracts-walkthrough.mp4",
      walkPoster: "regional-contracts-walkthrough-poster.png",
      walkBasis: "Illustrated walkthrough of the workflow, not a recording of a live system.",
      title: "Regional Service Contract Tracker",
      year: 2026,
      context: "Service contracts",
      category: "Data & quality",
      role: "Analyst",
      status: "Delivered",
      featured: false,
      published: true,
      summary: "Reconciled paper contract lists with CRM exports for three provinces, with visit frequency and status worked out automatically.",
      metric: { value: "3", label: "provinces reconciled against the CRM" },
      tags: ["Excel", "CRM exports", "Reconciliation"],
      cover: "art-regional-contracts.jpg",
      coverVideo: "clip-regional-contracts.mp4",
      videoUrl: "",
      repoUrl: "",
      liveUrl: "",
      problem: "Scanned paper lists and the CRM disagreed about which sites were due or overdue.",
      steps: [
        { title: "Read both sources", text: "Scanned lists were transcribed and matched to CRM contract and visit exports." },
        { title: "Infer the rhythm", text: "Visit frequency was worked out from each site’s visit history." },
        { title: "Flag the gaps", text: "A Scan vs CRM tab shows every disagreement." },
        { title: "Stay current", text: "Status columns update from today’s date, so the file never goes stale." }
      ],
      approach: ["Trusted the system of record over older paper copies.", "Kept a read-me tab so anyone can pick it up."],
      outcome: "One reliable view of regional contracts for management review.",
      demonstrates: "Reconciliation, data judgement and self-updating spreadsheets."
    },
    {
      id: "order-entry-sop",
      walkVideo: "order-entry-sop-walkthrough.mp4",
      walkPoster: "order-entry-sop-walkthrough-poster.png",
      walkBasis: "Illustrated walkthrough of the workflow, not a recording of a live system.",
      title: "Email Order Entry SOP",
      year: 2026,
      context: "Training",
      category: "Documentation",
      role: "Author",
      status: "Version 1.1",
      featured: false,
      published: true,
      summary: "A detailed standard operating procedure and training deck for email order entry and shipping, with workflow diagrams for every step.",
      metric: { value: "46", label: "page procedure with workflow diagrams" },
      tags: ["Process documentation", "Training", "Workflow diagrams"],
      cover: "art-order-entry-sop.jpg",
      coverVideo: "clip-order-entry-sop.mp4",
      videoUrl: "",
      repoUrl: "",
      liveUrl: "",
      problem: "Order entry was learned by shadowing, so steps and exceptions varied from person to person.",
      steps: [
        { title: "Map the process", text: "Every step from the incoming email to shipping confirmation was written down in order." },
        { title: "Draw it", text: "Workflow diagrams show each decision point." },
        { title: "Capture exceptions", text: "Off-book cases and the escalation path have their own section." },
        { title: "Teach it", text: "A matching training deck walks a new person through the procedure." }
      ],
      approach: ["Described the process as it is, not as a wish list.", "Kept the detail; simplified versions were less useful."],
      outcome: "A single reference that later became the rule book for the Order Desk automation.",
      demonstrates: "Process documentation, training design and turning tacit knowledge into written rules."
    },
    {
      id: "canadabuys-publisher",
      walkVideo: "canadabuys-hubspot-walkthrough.mp4",
      walkPoster: "canadabuys-hubspot-walkthrough-poster.png",
      walkBasis: "Recorded on the real extension with an archived public tender and a test CRM form.",
      title: "CanadaBuys Procurement Publisher",
      year: 2026,
      context: "Public procurement",
      category: "Automation",
      role: "Product builder",
      status: "In use",
      featured: false,
      published: true,
      summary: "A Chrome extension that captures a CanadaBuys tender once, then prepares the HubSpot deal and the Google Sheets row from the same record.",
      metric: { value: "30/31", label: "sheet columns filled from one live tender, plus all 8 bidding documents" },
      tags: ["Chrome Extension", "JavaScript", "HubSpot", "Google Sheets"],
      cover: "art-canadabuys-publisher.jpg",
      coverVideo: "clip-canadabuys-publisher.mp4",
      videoUrl: "https://youtu.be/rc-cKurakpU",
      repoUrl: "https://github.com/Vannessalytics/canadabuys-procurement-publisher",
      liveUrl: "",
      problem: "Logging a tender by hand means copying the same thirty or so fields from a long CanadaBuys notice into the CRM, then again into a tracking sheet. It is slow, and small copy mistakes in closing dates or solicitation numbers cause problems later in the bid.",
      steps: [
        { title: "Capture the notice", text: "One click reads the whole tender: status, dates, buyer and contracting authority, procurement method, regions, description, trade agreements and every bidding document link." },
        { title: "Review in one panel", text: "The side panel shows the captured record with Copy and Insert on every field, and marks anything the notice left out as not captured." },
        { title: "Prepare the HubSpot deal", text: "On HubSpot's Create deal form it fills the deal name, close date, ten procurement properties and a description listing the documents. It never clicks Create." },
        { title: "Log the row", text: "The same record becomes a Google Sheets row: copy and paste, export a CSV, or append directly through the included Apps Script connector." }
      ],
      approach: [
        "One record shape shared by every destination, so the CRM and the register can't drift apart.",
        "Filled only the form a person can see, which avoids needing a HubSpot API token and keeps final submission manual.",
        "Linked documents instead of downloading them, so nothing leaves CanadaBuys without a person choosing to.",
        "Recovered automatically when Chrome had not attached the page script to an already-open tab."
      ],
      outcome: "On a live Department of National Defence tender (W684Q-27-1145-A) it filled 30 of the 31 sheet columns and captured all 8 bidding documents, with the code checks and tests passing.",
      demonstrates: "Procurement operations, CRM data design, browser automation with a human approval step, and Google Apps Script integration."
    },
    {
      id: "real-estate-publisher",
      walkVideo: "real-estate-publisher-walkthrough.mp4",
      walkPoster: "real-estate-publisher-walkthrough-poster.png",
      walkBasis: "Recorded on the real extension with a made-up listing.",
      title: "Real Estate Multi-Platform Publisher",
      year: 2025,
      context: "Real estate",
      category: "Automation",
      role: "Product / Workflow Designer",
      status: "Iterative build",
      featured: false,
      published: true,
      summary: "Chrome extension workflow for extracting listing data and reducing repetitive cross-platform posting.",
      metric: { from: "6", to: "1", label: "posting sites → one reviewed listing record" },
      tags: ["Chrome Extension", "Automation", "JavaScript"],
      cover: "project-real-estate.png",
      coverVideo: "clip-real-estate.mp4",
      coverVideoOnHover: true,
      videoUrl: "https://youtu.be/awi3YnzYtcM",
      repoUrl: "https://github.com/Vannessalytics/real-estate-publisher",
      liveUrl: "",
      problem: "Publishing the same property listing across multiple platforms can require repeated copying, reformatting, and validation. The project was designed to turn a source listing into a structured record that could be reviewed once and reused across a publishing workflow.",
      steps: [
        { title: "Extract the source listing", text: "From the active Realtor.ca page, the extension reads structured property, agent, brokerage, and photo information into a reusable listing record." },
        { title: "Validate and normalize", text: "The extracted fields are organized and checked so missing or malformed values can be handled before they are reused." },
        { title: "Open selected destinations", text: "The workflow can open selected posting destinations such as Zillow, Apartments.com, Facebook, Royal LePage, RE/MAX, and Zolo." },
        { title: "Fill and recover", text: "After a destination loads, content scripts receive the listing data and attempt to fill the relevant form fields; page changes, slow loads, and extension-context failures are treated as recoverable exceptions." }
      ],
      approach: [
        "Built around one source listing so the user does not repeatedly re-enter the same information.",
        "Separated extraction, validation, destination launching, and form filling into distinct stages.",
        "Preserved a reviewable workflow rather than treating browser automation as completely hands-off.",
        "Iterated on extension-context invalidation and slow-loading pages to improve reliability without removing the existing interface."
      ],
      outcome: "An iterative Chrome-extension workflow that demonstrates how repetitive listing preparation can be structured into a reusable record and passed into multiple downstream posting flows while keeping exceptions visible to the user.",
      demonstrates: "Product thinking, workflow design, browser automation concepts, structured data handling, exception management, and iterative debugging."
    },
    {
      id: "apps-script-locator",
      walkVideo: "apps-script-locator-walkthrough.mp4",
      walkPoster: "apps-script-locator-walkthrough-poster.png",
      walkBasis: "Illustrated walkthrough of the workflow, not a recording of a live system.",
      title: "Google Apps Script Locator",
      year: 2025,
      context: "Scheduling data",
      category: "Internal tools",
      role: "Workflow / Tool Designer",
      status: "Working project",
      featured: false,
      published: true,
      summary: "A lightweight search-and-locate interface for operational information inside Google Workspace.",
      metric: { value: "7", label: "standard location fields written per record" },
      tags: ["Apps Script", "Google Workspace", "Search"],
      cover: "project-apps-script-locator.png",
      coverVideo: "clip-apps-script-locator.mp4",
      videoUrl: "",
      repoUrl: "",
      liveUrl: "",
      problem: "Operational scheduling becomes harder when customer and system-location records are incomplete or inconsistently formatted. This Apps Script tool enriches missing location data so scheduling, proximity checks, and routing can use cleaner address information.",
      steps: [
        { title: "Read the operational record", text: "The script starts from a Google Sheet row and checks the available System Location or Customer information for the job or service record." },
        { title: "Resolve the location", text: "Google Places / text search and geocoding logic are used to identify the best matching location when address fields are missing or incomplete." },
        { title: "Write standardized fields", text: "The sheet is updated with formatted address, city, province, postal code, coordinates, Place ID, and a map link; unresolved records are clearly marked for review." },
        { title: "Support scheduling decisions", text: "The enriched location data can then support Ontario-only filtering, proximity grouping, route planning, and more reliable calendar preparation." }
      ],
      approach: [
        "Kept Google Sheets as the working operational source rather than introducing a separate database.",
        "Used Google Apps Script to connect existing records with location and geocoding services.",
        "Made unresolved lookups visible instead of silently inserting uncertain location data.",
        "Structured the output so addresses and coordinates can be reused by later scheduling and mapping workflows."
      ],
      outcome: "A lightweight location-enrichment workflow that turns incomplete operational records into more consistent scheduling inputs while preserving a clear manual-review path when a location cannot be resolved.",
      demonstrates: "Google Apps Script, Google Sheets automation, geocoding and Places integration, data normalization, operational exception handling, and location-aware workflow design."
    },
    {
      id: "service-scheduling",
      walkVideo: "service-scheduling-walkthrough.mp4",
      walkPoster: "service-scheduling-walkthrough-poster.png",
      walkBasis: "Illustrated walkthrough of the workflow; the code behind it passes its own local tests.",
      title: "Ontario Service Scheduling System",
      year: 2026,
      context: "Field service",
      category: "Scheduling",
      role: "Operations / Scheduling Designer",
      status: "Operational workflow",
      featured: false,
      published: true,
      summary: "Constraint-based service scheduling across technicians, geography, client windows, parts, and recurring obligations.",
      metric: { value: "10+", label: "constraints checked on every booking" },
      tags: ["Scheduling", "Zoho", "Google Sheets", "Operations"],
      cover: "project-service-scheduling.png",
      coverVideo: "clip-service-scheduling.mp4",
      videoUrl: "",
      repoUrl: "",
      liveUrl: "",
      problem: "Field-service scheduling is not simply a calendar problem. Each assignment can depend on technician capability, travel, client availability, shutdown windows, parts, on-call coverage, vacations, multi-technician requirements, and the priority of emergency work.",
      steps: [
        { title: "Collect the work", text: "Service contracts, service requests, client commitments, technician availability, and dependency notes are consolidated into a working Ontario schedule." },
        { title: "Apply operating constraints", text: "Each job is checked against technician capability, duration, geography, travel, staffing requirements, parts readiness, client windows, on-call coverage, time off, and fixed commitments." },
        { title: "Build and audit assignments", text: "Jobs are grouped geographically where practical, heavier work is protected from overbooking, and the schedule is reviewed for conflicts, gaps, duplicate work, unresolved dependencies, and route inefficiencies." },
        { title: "Carry changes through completion", text: "Reschedules and urgent work are reflected in client communication, technician assignments, completion documentation, reporting, and the downstream service-to-invoice handoff." }
      ],
      approach: [
        "Treat geography, technician capability, and service duration as core scheduling dimensions rather than assuming every open time slot is interchangeable.",
        "Separate fixed commitments from moveable work so urgent changes can be absorbed without rebuilding the entire month.",
        "Maintain operational and per-technician views so workload, on-call capacity, days off, and coverage gaps remain visible.",
        "Use structured audits and source-of-truth exports to catch missing bookings, duplicates, overdue work, and unresolved dependencies."
      ],
      outcome: "A repeatable scheduling approach for complex Ontario field-service work that makes operational constraints visible and connects calendar decisions to client communication, technician execution, reporting, and follow-through.",
      demonstrates: "Constraint-based scheduling, operations coordination, resource allocation, exception management, CRM discipline, and spreadsheet-supported workflow design."
    },
    {
      id: "tank-status",
      walkVideo: "tank-status-walkthrough.mp4",
      walkPoster: "tank-status-walkthrough-poster.png",
      walkBasis: "Illustrated walkthrough of the workflow, not a recording of a live system.",
      title: "Tank Status Communication Web App",
      year: 2026,
      context: "Operations",
      category: "Internal tools",
      role: "Operations / Tool Designer",
      status: "Internal tool concept",
      featured: false,
      published: true,
      summary: "Shared operational interface for communicating tank requirements, fulfilment status, and follow-up.",
      metric: { value: "1", label: "shared link for tank readiness, no extra sign-in" },
      tags: ["Apps Script", "Operations", "Shared Tool"],
      cover: "project-tank-status.png",
      coverVideo: "clip-tank-status.mp4",
      videoUrl: "",
      repoUrl: "",
      liveUrl: "",
      problem: "Tank readiness can affect whether a scheduled service visit can proceed, but status information can be scattered across emails, spreadsheet notes, purchasing updates, and verbal follow-ups. The tool concept creates one simple place to see what is required and what remains unresolved.",
      steps: [
        { title: "Open one shared web app", text: "The Apps Script deployment is designed around a simple shareable web-app URL, avoiding a heavier sign-in workflow for routine internal use." },
        { title: "Read the Sheet-backed records", text: "The interface loads Tank Jobs, inventory requirements, communication history, status fields, owners, dates, and notes from the connected Google Sheet." },
        { title: "Update status and communication", text: "Users can record current quantities, readiness, follow-up notes, next actions, and communication history so the operational view stays current." },
        { title: "Preserve accountability", text: "A change log keeps important updates traceable, while scheduling staff can use the current tank status before confirming or maintaining a service visit." }
      ],
      approach: [
        "Kept the Google Sheet as the underlying operational record while adding a cleaner web interface.",
        "Designed for a single shareable URL rather than introducing a separate account system.",
        "Separated jobs, communications, inventory, settings, and change history so users can quickly find the information they need.",
        "Avoided marking items fulfilled unless the available evidence supported that status."
      ],
      outcome: "A lightweight internal web-app concept that makes tank readiness, inventory, communication, and next actions easier to see in one place and easier to use when coordinating service work.",
      demonstrates: "Google Apps Script web-app design, Google Sheets integration, operational status tracking, change logging, dependency management, and cross-functional communication."
    },
    {
      id: "invoice-automation",
      walkVideo: "invoice-automation-walkthrough.mp4",
      walkPoster: "invoice-automation-walkthrough-poster.png",
      walkBasis: "Illustrated walkthrough of the workflow, not a recording of a live system.",
      title: "Invoice Automation",
      year: 2025,
      context: "Finance ops",
      category: "Automation",
      role: "Automation / Workflow Designer",
      status: "Automation prototype",
      featured: false,
      published: true,
      summary: "Google Apps Script automation that monitors invoice emails, extracts key PDF fields, records structured data in Google Sheets, and logs exceptions.",
      metric: { value: "8", label: "invoice fields extracted, with a confidence score" },
      tags: ["Apps Script", "Gmail", "Google Sheets"],
      cover: "project-invoice-automation.png",
      coverVideo: "clip-invoice-automation.mp4",
      videoUrl: "",
      repoUrl: "",
      liveUrl: "",
      problem: "Invoice information arriving by email can require repetitive manual review and data entry before it becomes usable for tracking or reporting. The automation was designed to turn labeled invoice emails into structured records while preserving a clear error trail for items that need review.",
      steps: [
        { title: "Watch the invoice inbox", text: "A scheduled Apps Script checks unread Gmail messages carrying the invoice label so the workflow starts from a controlled intake queue." },
        { title: "Process PDF attachments", text: "The script reviews attachments, skips non-PDF files, and sends each invoice PDF through the extraction routine." },
        { title: "Extract and structure key fields", text: "Parsing rules capture vendor, total amount, invoice number, invoice date, tax, category, received date, filename, and a confidence score when the fields can be identified." },
        { title: "Write, log, and monitor", text: "Successful records are appended to Google Sheets, processed messages are marked read, and errors are written to a dedicated log with notification and system-health checks for follow-up." }
      ],
      approach: [
        "Use a Gmail label and unread state to keep the automation focused on a defined invoice-processing queue.",
        "Separate essential fields from optional fields and calculate a confidence score so incomplete extraction is easier to identify.",
        "Centralize successful records and error history in Google Sheets instead of leaving processing results scattered across email.",
        "Include scheduled triggers, health checks, logging, and error notifications so the workflow can be monitored rather than operating as a black box."
      ],
      outcome: "A working Google Apps Script automation pattern that turns invoice emails into structured spreadsheet records and reduces repetitive invoice transcription while keeping exceptions visible for manual review.",
      demonstrates: "Google Apps Script, Gmail and Google Sheets automation, scheduled triggers, PDF-oriented data extraction, pattern matching, validation, confidence scoring, error handling, operational logging, and workflow design."
    }
  ],

  stack: [
    { group: "Systems", items: ["Zoho CRM", "Zoho Shifts", "Zoho Desk", "Zoho Creator", "Sage", "Salesforce", "Airtable"] },
    { group: "Build", items: ["Python", "JavaScript", "Apps Script", "Playwright", "HTML / CSS"] },
    { group: "Data", items: ["Google Sheets", "Excel", "CSV pipelines", "PDF parsing"] },
    { group: "Ways of working", items: ["SOPs", "Process maps", "Testing", "Training"] }
  ]
};
