import {
  AchievementHighlight,
  EducationRecord,
  ExperienceRecord,
  ProjectItem,
  SkillCategory,
  SkillItem,
  WebsiteSettings
} from '../models/portfolio.model';

export const INITIAL_WEBSITE_SETTINGS: WebsiteSettings = {
  displayName: 'Chennappan',
  headline: 'SQL Server & .NET Backend Developer',
  tagline:
    'Building efficient, scalable and data-driven applications through SQL Server development, backend engineering and performance optimization.',
  shortIntro:
    'Software developer with 3+ years of experience specializing in Microsoft SQL Server 2019, T-SQL development, query performance optimization, and ASP.NET Core Web APIs for multi-branch enterprise Retail POS/ERP platforms.',
  aboutParagraphs: [
    'I am a software developer with 3+ years of experience building and supporting enterprise web and database-driven applications, with deep specialization in Microsoft SQL Server 2019, T-SQL programming, and .NET Core backend engineering.',
    'In my current role at Leiten Technologies Pvt. Ltd., I engineer backend services and database layers for a multi-branch Retail POS/ERP platform serving 30+ retail branches and 500+ users. My day-to-day work spans authoring complex stored procedures, CTEs, window functions, dynamic SQL, and transactional posting logic across Sales, Purchase, Inventory, Product, Customer, Supplier, VAT, and Financial modules.',
    'A core focus of my engineering work is database performance optimization on large transactional tables exceeding 30 million records. By analyzing SQL Server execution plans, eliminating scans and key lookups, designing clustered and non-clustered indexes, and rewriting predicates to be SARGable, I reduced a critical business report runtime from approximately 90 seconds to 10 seconds (88.9% improvement).',
    'Beyond the database layer, I build and maintain 100+ RESTful APIs in C# and ASP.NET Core Web API using Dapper for high-throughput stored-procedure workflows and Entity Framework Core for entity operations. I collaborate closely with Angular frontend developers on API contracts, IIS deployments, database migration scripts, external mutual-TLS fiscalization integrations, and production root-cause troubleshooting.'
  ],
  email: 'chennaoct111020@gmail.com',
  phone: '6369042612',
  showPhonePublicly: true,
  whatsappNumber: '916369042612',
  showWhatsApp: true,
  location: 'Chennai, India',
  linkedinUrl: 'https://www.linkedin.com/in/chennappan11/',
  githubUrl: 'https://github.com/chennappan0923',
  profilePhotoUrl: '/images/chennappan-profile.jpg',
  availabilityStatus: 'Open to SQL Server & .NET Backend Roles',
  availabilityActive: true,
  resumeUrl: '/documents/Chennappan_Resume.pdf',
  resumeFileName: 'Chennappan_Resume.pdf',
  seoTitle: 'Chennappan | SQL Server & .NET Backend Developer',
  seoDescription:
    'Portfolio of Chennappan — SQL Server & .NET Backend Developer with 3+ years of experience in T-SQL, query optimization, ASP.NET Core Web API, Dapper, Entity Framework Core, and Angular integration.',
  ogImageUrl: '/images/og-preview.svg'
};

export const INITIAL_HIGHLIGHTS: AchievementHighlight[] = [
  {
    id: 'exp-years',
    value: '3+ Years',
    label: 'Software Development Experience',
    scopeNote: 'Individual career experience across SQL Server, T-SQL, and .NET backend engineering.'
  },
  {
    id: 'query-tuning',
    value: '90s -> 10s',
    label: 'Report Runtime Reduction (88.9%)',
    scopeNote: 'Verified individual optimization via execution plan analysis, indexing, and SARGable rewrites.'
  },
  {
    id: 'api-delivery',
    value: '100+ APIs',
    label: 'RESTful Endpoints Built & Maintained',
    scopeNote: 'ASP.NET Core Web API endpoints across Sales, Purchase, Inventory, VAT, and Finance modules.'
  },
  {
    id: 'enterprise-scale',
    value: '30M+ Rows',
    label: 'Transactional Database Scale',
    scopeNote: 'Platform scale across 30+ retail branches and 500+ users on the Retail POS/ERP system.'
  }
];

export const SKILL_CATEGORIES: SkillCategory[] = [
  'Database Development',
  'Performance Optimization',
  'Backend Development',
  'Frontend Development',
  'Database Design',
  'Development Tools'
];

export const INITIAL_SKILLS: SkillItem[] = [
  // Database Development
  { id: 'sk-1', name: 'Microsoft SQL Server 2019', category: 'Database Development', isPrimary: true, displayOrder: 1, published: true },
  { id: 'sk-2', name: 'T-SQL', category: 'Database Development', isPrimary: true, displayOrder: 2, published: true },
  { id: 'sk-3', name: 'Stored Procedures', category: 'Database Development', isPrimary: true, displayOrder: 3, published: true },
  { id: 'sk-4', name: 'Views & User-Defined Functions', category: 'Database Development', isPrimary: false, displayOrder: 4, published: true },
  { id: 'sk-5', name: 'Triggers', category: 'Database Development', isPrimary: false, displayOrder: 5, published: true },
  { id: 'sk-6', name: 'CTEs & Window Functions', category: 'Database Development', isPrimary: true, displayOrder: 6, published: true },
  { id: 'sk-7', name: 'Dynamic SQL & Temporary Tables', category: 'Database Development', isPrimary: false, displayOrder: 7, published: true },
  { id: 'sk-8', name: 'Complex Multi-Table Joins', category: 'Database Development', isPrimary: false, displayOrder: 8, published: true },
  { id: 'sk-9', name: 'Transactions & TRY...CATCH Error Handling', category: 'Database Development', isPrimary: true, displayOrder: 9, published: true },

  // Performance Optimization
  { id: 'sk-10', name: 'Execution Plan Analysis', category: 'Performance Optimization', isPrimary: true, displayOrder: 10, published: true },
  { id: 'sk-11', name: 'Clustered & Non-Clustered Indexes', category: 'Performance Optimization', isPrimary: true, displayOrder: 11, published: true },
  { id: 'sk-12', name: 'Query Optimization & Rewriting', category: 'Performance Optimization', isPrimary: true, displayOrder: 12, published: true },
  { id: 'sk-13', name: 'SARGable Query Predicates', category: 'Performance Optimization', isPrimary: true, displayOrder: 13, published: true },
  { id: 'sk-14', name: 'Statistics & Index Seek/Scan Tuning', category: 'Performance Optimization', isPrimary: false, displayOrder: 14, published: true },
  { id: 'sk-15', name: 'Key Lookup Elimination', category: 'Performance Optimization', isPrimary: false, displayOrder: 15, published: true },
  { id: 'sk-16', name: 'Table Partitioning & Large DB Optimization', category: 'Performance Optimization', isPrimary: true, displayOrder: 16, published: true },

  // Backend Development
  { id: 'sk-17', name: 'C#', category: 'Backend Development', isPrimary: true, displayOrder: 17, published: true },
  { id: 'sk-18', name: '.NET Core / ASP.NET Core', category: 'Backend Development', isPrimary: true, displayOrder: 18, published: true },
  { id: 'sk-19', name: 'ASP.NET Core Web API', category: 'Backend Development', isPrimary: true, displayOrder: 19, published: true },
  { id: 'sk-20', name: 'Dapper', category: 'Backend Development', isPrimary: true, displayOrder: 20, published: true },
  { id: 'sk-21', name: 'Entity Framework Core & LINQ', category: 'Backend Development', isPrimary: true, displayOrder: 21, published: true },
  { id: 'sk-22', name: 'RESTful APIs & JSON', category: 'Backend Development', isPrimary: false, displayOrder: 22, published: true },
  { id: 'sk-23', name: 'Role-Based Authorization & Mutual TLS Integration', category: 'Backend Development', isPrimary: false, displayOrder: 23, published: true },

  // Frontend Development
  { id: 'sk-24', name: 'Angular', category: 'Frontend Development', isPrimary: true, displayOrder: 24, published: true },
  { id: 'sk-25', name: 'TypeScript & JavaScript', category: 'Frontend Development', isPrimary: true, displayOrder: 25, published: true },
  { id: 'sk-26', name: 'HTML5 & CSS3', category: 'Frontend Development', isPrimary: false, displayOrder: 26, published: true },
  { id: 'sk-27', name: 'REST API Integration & Responsive UI', category: 'Frontend Development', isPrimary: false, displayOrder: 27, published: true },

  // Database Design
  { id: 'sk-28', name: 'Relational Data Modeling', category: 'Database Design', isPrimary: true, displayOrder: 28, published: true },
  { id: 'sk-29', name: 'Normalization & Data Integrity', category: 'Database Design', isPrimary: false, displayOrder: 29, published: true },
  { id: 'sk-30', name: 'Transactional Consistency', category: 'Database Design', isPrimary: false, displayOrder: 30, published: true },
  { id: 'sk-31', name: 'Database Migration & Release Scripts', category: 'Database Design', isPrimary: true, displayOrder: 31, published: true },

  // Development Tools
  { id: 'sk-32', name: 'SQL Server Management Studio (SSMS)', category: 'Development Tools', isPrimary: true, displayOrder: 32, published: true },
  { id: 'sk-33', name: 'Visual Studio', category: 'Development Tools', isPrimary: true, displayOrder: 33, published: true },
  { id: 'sk-34', name: 'Git & Team Foundation Server (TFS)', category: 'Development Tools', isPrimary: true, displayOrder: 34, published: true },
  { id: 'sk-35', name: 'IIS Deployment', category: 'Development Tools', isPrimary: false, displayOrder: 35, published: true }
];

export const INITIAL_EXPERIENCES: ExperienceRecord[] = [
  {
    id: 'exp-leiten',
    company: 'Leiten Technologies Pvt. Ltd.',
    role: 'Software Developer / SQL Developer',
    period: '2024 – Present',
    location: 'Chennai, India',
    companyDescription: 'Enterprise software development organization building multi-branch Retail POS and ERP systems.',
    projectEnvironment: 'Multi-branch Retail POS / ERP Application (30+ branches, 500+ users, 30M+ database rows)',
    technologies: [
      'Microsoft SQL Server 2019',
      'T-SQL',
      'C#',
      '.NET Core',
      'ASP.NET Core Web API',
      'Dapper',
      'Entity Framework Core',
      'LINQ',
      'Angular',
      'IIS',
      'Git / TFS'
    ],
    responsibilities: [
      'Engineer backend services and database logic for a multi-branch Retail POS/ERP platform serving 30+ branches and 500+ users.',
      'Built and maintained 100+ RESTful APIs independently across Sales, Purchase, Inventory, Product, Customer, Supplier, VAT, and Financial modules.',
      'Author complex T-SQL stored procedures, views, functions, triggers, CTEs, window functions, and dynamic SQL over a 30M+ record transactional database.',
      'Reduced critical report execution time by 88.9% (from ~90 seconds to ~10 seconds) by analyzing execution plans, designing clustered/non-clustered indexes, and rewriting queries to be SARGable.',
      'Apply Dapper for performance-critical stored-procedure execution and Entity Framework Core for structured entity operations.',
      'Implement database transactions and TRY...CATCH error handling to safeguard financial and stock posting integrity.',
      'Secure application features with role-based authorization mapped to enterprise user roles.',
      'Integrate external fiscalization services over REST using mutual TLS certificates, structured JSON payloads, response logging, and status validation.',
      'Partner with Angular frontend developers to integrate APIs, troubleshoot production defects, ship database migration scripts, and deploy releases to IIS.'
    ],
    displayOrder: 1,
    published: true
  },
  {
    id: 'exp-travail',
    company: 'Travail Technologies Pvt. Ltd.',
    role: 'Intern – Software Developer',
    period: '2023 – 2024',
    location: 'Chennai, India',
    companyDescription: 'Software engineering team developing domain web and database applications.',
    projectEnvironment: 'Medical Insurance Claim Management Web Application',
    technologies: ['Node.js', 'MongoDB', 'JavaScript', 'REST APIs', 'Database Collections'],
    responsibilities: [
      'Developed backend features for a Medical Insurance Claim Management web application.',
      'Worked with MongoDB collections to support claim submission, processing, and status tracking workflows.',
      'Built backend endpoints and data validation routines for claim records.',
      'Tested application features, diagnosed data defects, and resolved issues across development cycles.',
      'Gained foundational experience in application architecture and backend database integration.'
    ],
    displayOrder: 2,
    published: true
  }
];

export const INITIAL_PROJECTS: ProjectItem[] = [
  {
    id: 'proj-retail-erp',
    title: 'Multi-Branch Retail POS & ERP System',
    slug: 'multi-branch-retail-pos-erp',
    category: 'Enterprise Retail Application',
    shortDescription:
      'Enterprise multi-branch Retail POS and ERP platform supporting 30+ branches and 500+ users across sales, inventory, procurement, VAT, and finance.',
    overview:
      'An enterprise Retail POS and ERP platform powering multi-branch store operations, billing, inventory control, procurement, tax compliance, and financial reporting. While the full platform is built by an engineering team, my core ownership spans the SQL Server 2019 database layer and 100+ ASP.NET Core RESTful APIs.',
    businessProblem:
      'Multi-branch retail operations require consistent real-time inventory balances, accurate billing and VAT calculations, and unified financial reporting across 30+ store locations without locking bottlenecks or data drift.',
    objectives: [
      'Maintain strict transactional consistency across sales billing, purchase receipts, stock transfers, and financial postings.',
      'Expose reliable, low-latency REST APIs consumed by the Angular frontend across 10 core operational modules.',
      'Scale reporting and transactional queries smoothly across tables containing 30M+ rows.'
    ],
    businessFunctionality: [
      'Sales Management — POS billing, returns, branch-level sales tracking, and customer invoices.',
      'Purchase Management — Purchase orders, goods receipt notes (GRN), and purchase invoice posting.',
      'Inventory Management — Stock movement ledgers, adjustments, and valuation.',
      'Product Master Management — SKU catalog, pricing tiers, barcodes, and tax classification.',
      'Branch Stock Management — Multi-branch stock allocation and inter-branch stock transfers.',
      'Customer Management — Customer profiles, credit terms, and transaction history.',
      'Supplier Management — Vendor master, payable balances, and purchase history.',
      'VAT and Tax Management — Configurable tax rules, VAT calculation, and compliance reports.',
      'Financial Transactions — Cash, bank, ledger postings, and daily reconciliation summaries.',
      'Reporting and Analytics — High-volume operational, stock, tax, and financial reports.'
    ],
    technologies: [
      'Microsoft SQL Server 2019',
      'T-SQL',
      'C#',
      '.NET Core',
      'ASP.NET Core Web API',
      'Dapper',
      'Entity Framework Core',
      'LINQ',
      'Angular',
      'IIS'
    ],
    responsibilities: [
      'Independently built and maintained 100+ RESTful APIs across Sales, Purchase, Inventory, Product, Customer, Supplier, VAT, and Finance modules.',
      'Authored complex stored procedures, views, functions, CTEs, window functions, and dynamic SQL.',
      'Implemented role-based authorization mapped to enterprise user roles.',
      'Coordinated closely with Angular developers on API payloads, error contracts, IIS deployments, and SQL release migrations.'
    ],
    technicalDetails: [
      'Layered .NET Core Web API architecture separating controllers, service workflows, and data access.',
      'Dual ORM strategy: Dapper for high-throughput stored-procedure and reporting workloads; Entity Framework Core for structured CRUD operations.',
      'Angular frontend consumes versioned REST JSON endpoints authenticated with role-based access controls.'
    ],
    databaseDesignAndIntegration: [
      'Transactional stored procedures wrapped in explicit BEGIN TRAN / COMMIT / ROLLBACK with TRY...CATCH error handling.',
      'Multi-table joins and parameterized dynamic SQL supporting multi-branch filter criteria.',
      'Controlled schema migration and release scripts validated prior to production deployment.'
    ],
    challenges: [
      'Concurrent stock and billing updates across 30+ branches risking inconsistent balances or deadlocks.',
      'High-volume reporting queries slowing down as transactional tables grew past 30M+ rows.'
    ],
    solutions: [
      'Enforced atomic stored-procedure transaction boundaries and consistent table access ordering.',
      'Separated heavy reporting calls onto tuned Dapper stored-procedure endpoints backed by targeted non-clustered indexes.'
    ],
    outcomes: [
      'Supported 30+ retail branches and 500+ active users in production.',
      'Delivered 100+ production REST APIs with consistent database integrity.'
    ],
    businessImpact:
      'Enabled dependable daily POS billing, inventory visibility, VAT reporting, and multi-branch operations at enterprise scale.',
    confidentialityNotice:
      'Architectural overview only. Proprietary source code, internal schema names, client identifiers, and production endpoints are strictly omitted.',
    featured: true,
    published: true,
    displayOrder: 1
  },
  {
    id: 'proj-sql-tuning',
    title: 'SQL Server Performance Optimization',
    slug: 'sql-server-performance-optimization',
    category: 'Database Performance Engineering',
    shortDescription:
      'Execution plan analysis, index architecture, and SARGable query refactoring that cut critical business report runtime from ~90s to ~10s on 30M+ row tables.',
    overview:
      'A focused database performance engineering effort addressing slow-running reports and API queries across large transactional SQL Server 2019 tables (30M+ records).',
    businessProblem:
      'As transactional history accumulated past 30 million rows, key business reports and high-frequency API queries began timing out or taking ~90 seconds, degrading store and back-office productivity.',
    objectives: [
      'Diagnose root bottlenecks using actual SQL Server execution plans and I/O statistics.',
      'Eliminate full table scans, expensive key lookups, and non-SARGable filter predicates.',
      'Improve response time without altering business calculation accuracy.'
    ],
    businessFunctionality: [
      'Sales, Purchase, Stock, VAT, and Financial reporting pipelines across multi-branch date ranges.',
      'High-frequency transactional lookups supporting POS and ERP dashboards.'
    ],
    technologies: [
      'Microsoft SQL Server 2019',
      'T-SQL',
      'Execution Plan Analysis',
      'Clustered & Non-Clustered Indexes',
      'Table Partitioning',
      'SARGable Predicates',
      'SSMS'
    ],
    responsibilities: [
      'Captured and analyzed actual execution plans, logical reads, and wait/CPU hotspots in SSMS.',
      'Designed covering non-clustered indexes and aligned clustered index keys and table partitioning strategies.',
      'Refactored legacy stored procedures, CTEs, temporary tables, and multi-table joins.'
    ],
    technicalDetails: [
      'Replaced functions wrapped around indexed columns (non-SARGable predicates) with range-based SARGable comparisons.',
      'Eliminated costly Key Lookup operators by adding targeted INCLUDE columns to non-clustered indexes.',
      'Decomposed overly broad multi-join queries into staged indexed temporary tables where cardinality estimates skewed.'
    ],
    databaseDesignAndIntegration: [
      'Reviewed and updated database statistics and monitored index seek vs. scan ratios.',
      'Validated execution time and logical read reductions before exposing optimized stored procedures to .NET Dapper APIs.'
    ],
    challenges: [
      'Large 30M+ row tables made naive index additions risky due to write overhead and storage growth.',
      'Parameter sniffing and outdated statistics caused unstable query plans across branches of different sizes.'
    ],
    solutions: [
      'Designed selective composite indexes tailored to actual query predicates and covering requirements.',
      'Maintained statistics and structured query parameters cleanly to stabilize execution plans.'
    ],
    outcomes: [
      'Verified case study: reduced critical business report runtime from approximately 90 seconds to 10 seconds (88.9% faster).',
      'Significantly reduced logical I/O and CPU pressure during peak retail hours (note: individual query gains vary by workload).'
    ],
    businessImpact:
      'Restored responsive reporting for branch managers and finance teams while increasing headroom on the shared production SQL Server.',
    confidentialityNotice:
      'Performance metrics reflect verified work on anonymized workloads; exact table names, query text, and production telemetry are excluded.',
    metricComparison: {
      label: 'Verified Report Query Execution Time (30M+ Row Dataset)',
      beforeLabel: 'Before Optimization',
      beforeValue: 90,
      afterLabel: 'After Indexing & SARGable Rewrite',
      afterValue: 10,
      unit: 'sec',
      improvementNote: '88.9% reduction on the targeted business report query; other optimizations varied by workload.'
    },
    featured: true,
    published: true,
    displayOrder: 2
  },
  {
    id: 'proj-fiscalization',
    title: 'External Fiscalization Integration',
    slug: 'external-fiscalization-integration',
    category: 'Enterprise API Integration',
    shortDescription:
      'Secure ASP.NET Core & SQL Server integration connecting Retail POS/ERP transactions with external fiscalization services over mutual TLS.',
    overview:
      'Designed and implemented the backend API integration and SQL Server receipt dataset pipeline connecting the Retail POS/ERP system to an external regulatory fiscalization service.',
    businessProblem:
      'Retail sales invoices required real-time submission and cryptographic/status validation against an external fiscalization authority over strict transport security before finalizing compliance records.',
    objectives: [
      'Assemble accurate invoice, tax, and line-item payloads directly from SQL Server datasets.',
      'Transmit structured JSON requests securely over REST using mutual TLS (mTLS) client certificates.',
      'Log every external request/response and handle retries or failures without corrupting POS sales.'
    ],
    businessFunctionality: [
      'Automated invoice fiscalization payload generation from SQL Server sales & VAT tables.',
      'Status verification, response persistence, and audit logging for compliance traceability.'
    ],
    technologies: [
      'C#',
      'ASP.NET Core Web API',
      'Mutual TLS (mTLS)',
      'REST APIs',
      'JSON',
      'Dapper',
      'Microsoft SQL Server 2019'
    ],
    responsibilities: [
      'Built SQL Server stored procedures to produce validated receipt and VAT datasets for fiscal submission.',
      'Implemented REST client integration in ASP.NET Core configured with mutual TLS certificates.',
      'Built structured JSON payload serialization, response logging, and status validation checks.',
      'Troubleshot integration edge cases and coordinated end-to-end validation with team members.'
    ],
    technicalDetails: [
      'Configured HttpClient handlers in .NET Core to present client certificates for mutual TLS handshakes.',
      'Validated outbound JSON schemas and inbound fiscal status codes before updating invoice compliance state.'
    ],
    databaseDesignAndIntegration: [
      'Persisted structured request/response audit logs and fiscal reference statuses in SQL Server.',
      'Used Dapper for low-latency retrieval of invoice datasets and atomic status updates.'
    ],
    challenges: [
      'Handling external service latency, transient network failures, and strict payload validation rules during live POS billing.'
    ],
    solutions: [
      'Separated receipt data validation, explicit timeout/error handling, and comprehensive response logging for fast diagnostics.'
    ],
    outcomes: [
      'Delivered compliant, auditable fiscalization workflow integrated directly into the POS/ERP backend.'
    ],
    businessImpact:
      'Enabled automated regulatory invoice compliance with clear operational visibility when external errors occur.',
    confidentialityNotice:
      'Regulatory authority names, endpoint URLs, certificate details, and client payloads are strictly confidential and omitted.',
    featured: true,
    published: true,
    displayOrder: 3
  },
  {
    id: 'proj-medical-claims',
    title: 'Medical Insurance Claim Management',
    slug: 'medical-insurance-claim-management',
    category: 'Web Application Development (Internship)',
    shortDescription:
      'Backend claim submission, processing, and tracking workflows built with Node.js and MongoDB during software engineering internship.',
    overview:
      'A web application developed during my internship at Travail Technologies Pvt. Ltd. (2023 – 2024) to manage medical insurance claim submissions, processing stages, and status tracking.',
    businessProblem:
      'Manual claim handling makes tracking submission stages, supporting documents, and defect resolution error-prone.',
    objectives: [
      'Implement structured backend endpoints for submitting and tracking insurance claims.',
      'Model flexible claim documents in MongoDB collections.',
      'Test claim workflows and fix defects identified during testing.'
    ],
    businessFunctionality: [
      'Claim submission and intake validation.',
      'Claim status transitions and processing updates.',
      'Claim lookup and tracking history.'
    ],
    technologies: ['Node.js', 'MongoDB', 'JavaScript', 'REST APIs', 'JSON'],
    responsibilities: [
      'Developed backend API features for claim submission, processing, and tracking.',
      'Worked with MongoDB collections to store and query claim records.',
      'Tested application features and resolved functional defects.'
    ],
    technicalDetails: [
      'RESTful Node.js backend endpoints connected to MongoDB collections.',
      'Structured validation and status progression for claim lifecycle updates.'
    ],
    databaseDesignAndIntegration: [
      'Designed MongoDB claim document structures capturing applicant details, claim status, and audit timestamps.'
    ],
    challenges: [
      'Translating multi-step claim status rules into clean backend validation while learning production codebase patterns.'
    ],
    solutions: [
      'Broke claim transitions into explicit handler validations and verified edge cases through systematic feature testing.'
    ],
    outcomes: [
      'Successfully supported claim submission and tracking modules while building strong backend engineering fundamentals.'
    ],
    businessImpact:
      'Provided structured digital claim tracking and established practical experience in backend-database integration.',
    confidentialityNotice:
      'Internship project summary presented at a conceptual level without proprietary code or patient/claim data.',
    featured: false,
    published: true,
    displayOrder: 4
  }
];

export const INITIAL_EDUCATION: EducationRecord[] = [
  {
    id: 'edu-be-mech',
    degree: 'Bachelor of Engineering (B.E.)',
    fieldOfStudy: 'Mechanical Engineering',
    institution: 'National Engineering College',
    location: 'Kovilpatti, Tamil Nadu, India',
    scoreLabel: 'CGPA',
    scoreValue: '7.6',
    highlights: [
      'Strong analytical and systems-engineering foundation applied to relational database modeling and performance tuning.',
      'Transitioned into enterprise software engineering specializing in Microsoft SQL Server and .NET Core backend systems.'
    ],
    displayOrder: 1,
    published: true
  }
];
