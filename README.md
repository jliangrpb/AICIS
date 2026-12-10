# Deltamine AI-Enabled Client Intake System (AICIS)

## Project Overview

AICIS is a web application designed to improve how prospective clients first interact with Deltamine. Clients submit their needs through a structured intake form, and AI converts the submission into a concise briefing for Deltamine's Practice Lead.

The system centralizes client inquiries, AI-assisted triage, status management, and follow-up communications within a single workspace.

Developed as a proof of concept for CISC 4900, AICIS demonstrates the feasibility of an AI-enabled client intake and engagement management system while maintaining human oversight.

**Project Status:** Functional Proof of Concept

## Project Goals

- Provide a simple and professional client intake experience.
- Collect and validate client information consistently.
- Generate AI-assisted summaries, priorities, and recommended next steps.
- Notify clients and the Practice Lead of new inquiries.
- Centralize inquiry management and follow-up communications.
- Maintain responsible AI practices and human decision-making.
- Establish a foundation for future production development.

---

## Users

### Prospective Client

**Goal:** Clearly communicate their needs to Deltamine.

Clients can complete a guided intake form, review their information, submit an inquiry, and receive confirmation.

### Practice Lead — Allen Ureta

**Goal:** Quickly understand and act on incoming inquiries.

The Practice Lead can review original submissions, AI-generated analyses, inquiry priorities, recommended next steps, and communication histories from a centralized dashboard.

### Student Developer — Jeremy Liang

Responsible for requirements, architecture, development, AI integration, testing, and documentation.

---

## Core Features

### Client Intake Form

A responsive three-step intake experience:

1. Contact Information
2. Project Details
3. Review & Submit

The form includes input validation, progress indicators, privacy guidance, AI processing disclosure, and submission confirmation.

### Backend API

A REST API built with Node.js and Express handles submission validation, storage, AI processing, email notifications, status updates, and communication management.

### AI-Assisted Triage

Anthropic's Claude Haiku 4.5 analyzes client inquiries and generates:

- **Priority:** High, Medium, or Low.
- **Summary:** Concise description of the client's needs.
- **Recommended Next Step:** Suggested action for the Practice Lead.

AI recommendations remain advisory and require human review.

### Submission Storage

Client submissions, AI analyses, inquiry statuses, notification statuses, and communication histories are stored locally in JSON.

Serialized write operations and temporary-file replacement improve storage reliability within a single backend process.

### Automated Email Notifications

Resend provides:

- Client submission confirmation.
- Practice Lead notification containing inquiry details and AI analysis.

Email communications operate in test mode during development.

### Practice Lead Dashboard

The dashboard provides three centralized workspaces:

- **Overview:** Inquiry statistics and recent submissions.
- **Intake Requests:** Search, filtering, submission details, AI analysis, and status management.
- **Communications:** Follow-up communication statistics and history.

### Client Follow-Up Communications

The Practice Lead can compose, review, and send manual follow-up emails from individual submission records.

The system includes communication history, duplicate request protection, manual reconciliation of uncertain outcomes, and startup recovery of interrupted communication attempts.

A communication marked as Sent indicates recorded email provider acceptance, not guaranteed delivery to the recipient. Communications with uncertain outcomes require manual review before another follow-up can be initiated.

---

## Application Screenshots

### Client Intake Experience

![Client Intake Form](docs/screenshots/aicis1.png)

The guided intake form provides a structured client experience with clear progress indicators and validation.

### Practice Lead Dashboard

![Practice Overview](docs/screenshots/aicis5.png)

The overview provides centralized inquiry statistics and quick access to recent submissions.

### AI-Assisted Analysis and Submission Management

| Client Information and AI Analysis | Communication and Status Management |
|---|---|
| ![Submission Details](docs/screenshots/aicis7.png) | ![Submission Management](docs/screenshots/aicis8.png) |

The Practice Lead can review original client information alongside AI-generated recommendations, notification statuses, and communication management controls.

### Communications Dashboard

![Communications Dashboard](docs/screenshots/aicis10.png)

The communications workspace provides centralized visibility into manual follow-up attempts and their recorded outcomes.

Additional screenshots demonstrating the complete intake workflow and email composition functionality are available in the [screenshots directory](docs/screenshots/).

All screenshots use fictional client information within the local development environment.

---

## Functional Requirements

| ID | Requirement | Status |
|---|---|---|
| FR-01 | Submit client inquiries through a guided intake form | Implemented |
| FR-02 | Validate required submission information | Implemented |
| FR-03 | Generate AI-assisted triage results | Implemented |
| FR-04 | Store original submissions and AI analyses | Implemented |
| FR-05 | Provide automated client and Practice Lead notifications | Implemented |
| FR-06 | Review inquiries through a centralized dashboard | Implemented |
| FR-07 | Search and filter stored inquiries | Implemented |
| FR-08 | Update inquiry statuses | Implemented |
| FR-09 | Compose and preview manual follow-up emails | Implemented |
| FR-10 | Record and review communication history | Implemented |
| FR-11 | Reconcile uncertain communication outcomes | Implemented |
| FR-12 | Recover interrupted manual communication attempts | Implemented |

### Inquiry Statuses

| Status | Description |
|---|---|
| New | Recently submitted inquiry |
| Reviewed | Inquiry reviewed by the Practice Lead |
| Contacted | Follow-up contact recorded |
| Closed | Inquiry no longer requires active management |

### AI Priority Classification

| Priority | Criteria |
|---|---|
| High | Critical business issue, explicit urgency, or time-sensitive request |
| Medium | Concrete business need without critical urgency |
| Low | General exploration or insufficient project detail |

Priority represents preliminary urgency rather than commercial value or engagement eligibility.

---

## Use Cases

### Valid Client Submission

A client completes the intake form and submits a valid inquiry. The system stores the original information, performs AI analysis, processes email notifications, and makes the inquiry available through the dashboard.

### High-Priority Inquiry

An inquiry describes a critical or time-sensitive business issue. AI assigns a preliminary High priority and recommends an appropriate next step for human review.

### Invalid Submission

Missing or invalid information is rejected, allowing the client to correct the submission before processing continues.

### Client Follow-Up

The Practice Lead reviews an inquiry, composes a follow-up email, previews the message, and confirms the communication request.

### Communication Recovery

When email acceptance cannot be confirmed, the communication is marked as requiring review. The Practice Lead must reconcile the recorded outcome before initiating another follow-up.

### Unexpected Cases

| Situation | System Behavior |
|---|---|
| Invalid intake information | Reject submission and provide validation feedback |
| Vague inquiry | Preserve original information and recommend requirements clarification |
| AI processing failure | Preserve submission for manual review |
| Invalid AI response | Record unsuccessful AI processing |
| Email notification failure | Preserve submission and record notification status |
| Uncertain manual email outcome | Require manual reconciliation |
| Interrupted manual communication | Recover Pending attempt as Unknown during backend startup |
| Initial submission storage failure | Return an error rather than confirm successful submission |

---

## System Architecture

```text
Prospective Client
        |
        v
React Intake Form
        |
        v
Node.js / Express API
        |
        v
Input Validation
        |
        v
Local Submission Storage
        |
        +----> Client Confirmation (Resend)
        |
        +----> AI Triage (Anthropic)
        |            |
        |            v
        |      Structured Analysis
        |            |
        |            v
        |      Update Submission
        |
        +----> Practice Lead Notification (Resend)
        |
        v
Practice Lead Dashboard
        |
        +----> Inquiry Review
        +----> Status Management
        +----> Manual Follow-Up
        +----> Communication History
        +----> Communication Reconciliation
```

The original inquiry is stored before external AI and email processing, reducing the risk of losing client information when an external service fails.

---

## Technology Stack

| Area | Technology | Purpose |
|---|---|---|
| Frontend | React | Component-based user interfaces |
| Build Tool | Vite | Frontend development and builds |
| Routing | React Router | Application navigation |
| Styling | CSS | Responsive application design |
| Backend | Node.js / Express | REST API and application logic |
| AI | Anthropic Claude Haiku 4.5 | Inquiry analysis and prioritization |
| Storage | JSON | Local prototype persistence |
| Email | Resend | Automated and manual communications |
| Development | Nodemon | Backend development server |
| Code Quality | ESLint | Frontend linting |
| Version Control | Git / GitHub | Source control and documentation |

---

## Repository Structure

```text
AICIS/
├── backend/
│   ├── src/
│   │   ├── data/
│   │   ├── routes/
│   │   ├── services/
│   │   └── server.js
│   ├── .env.example
│   ├── nodemon.json
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── services/
│   │   └── utils/
│   └── package.json
├── docs/
│   ├── screenshots/
│   └── AI-EVALUATION.md
├── .gitignore
├── README.md
├── PROMPT.md
└── PRODUCTION_GAP.md
```

---

## Installation and Setup

### Prerequisites

- Node.js and npm
- Git
- Anthropic API key
- Resend API key
- Configured Resend test recipient

### 1. Clone the Repository

```bash
git clone https://github.com/jliangrpb/AICIS.git
cd AICIS
```

### 2. Install Backend Dependencies

```bash
cd backend
npm install
```

### 3. Configure Environment Variables

Create a `.env` file inside the `backend/` directory using `.env.example` as a reference.

```env
PORT=5000
ANTHROPIC_API_KEY=your_anthropic_api_key
RESEND_API_KEY=your_resend_api_key
EMAIL_FROM=onboarding@resend.dev
PRACTICE_LEAD_EMAIL=practice_lead@example.com
EMAIL_TEST_MODE=true
EMAIL_TEST_RECIPIENT=your_verified_test_email
```

| Variable | Purpose |
|---|---|
| PORT | Backend server port |
| ANTHROPIC_API_KEY | Anthropic AI service authentication |
| RESEND_API_KEY | Resend email service authentication |
| EMAIL_FROM | Configured sending address |
| PRACTICE_LEAD_EMAIL | Intended Practice Lead notification recipient |
| EMAIL_TEST_MODE | Enables development email redirection |
| EMAIL_TEST_RECIPIENT | Recipient of redirected test emails |

The test recipient must comply with the restrictions of the configured Resend account and sending domain.

Never commit actual API credentials or environment files to version control.

### 4. Start the Backend

From the `backend/` directory:

```bash
npm run dev
```

The backend is available at:

`http://127.0.0.1:5000`

Verify server availability through:

`http://127.0.0.1:5000/api/health`

### 5. Install and Start the Frontend

Open a separate terminal from the project root.

```bash
cd frontend
npm install
npm run dev
```

The frontend is available at:

`http://localhost:5173`

Both development servers must remain running while using the application.

### Local Submission Storage

The backend creates its local submission storage when required.

The example data file is available at:

`backend/src/data/submissions.example.json`

Actual submission records are excluded from version control. A fresh installation will not contain the demonstration dataset shown in the screenshots.

---

## Application Usage

| Page | Local URL |
|---|---|
| Client Intake Form | http://localhost:5173/ |
| Practice Overview | http://localhost:5173/dashboard |
| Intake Requests | http://localhost:5173/dashboard/submissions |
| Communications | http://localhost:5173/dashboard/communications |

### Client Workflow

1. Open the client intake form.
2. Enter contact information.
3. Select a service and describe the project.
4. Review the submitted information and AI processing disclosure.
5. Submit the inquiry.
6. Receive submission confirmation.

### Practice Lead Workflow

1. Open the Practice Lead dashboard.
2. Review recent inquiries or navigate to Intake Requests.
3. Search or filter inquiries.
4. Open an individual submission.
5. Review the original inquiry and AI-generated analysis.
6. Update the inquiry status or compose a follow-up email.
7. Review communication history and reconcile uncertain outcomes when necessary.

The dashboard is unauthenticated and intended exclusively for trusted local development.

---

## API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Verify backend availability |
| POST | `/api/intake` | Submit a client inquiry |
| GET | `/api/submissions` | Retrieve all submissions |
| GET | `/api/submissions/:id` | Retrieve an individual submission |
| PATCH | `/api/submissions/:id/status` | Update inquiry status |
| POST | `/api/submissions/:id/email` | Send a manual follow-up email |
| PATCH | `/api/submissions/:id/communications/:communicationId/resolve` | Reconcile an uncertain communication |

---

## Responsible Design

### Privacy

- Development and testing use fictional client information.
- The intake form collects information relevant to the inquiry.
- Clients receive guidance against submitting sensitive information.
- AI processing is disclosed before submission.
- Client email addresses are excluded from the AI prompt.
- Actual submission records and API credentials are excluded from version control.

Production use requires formal privacy, retention, deletion, and third-party data processing policies.

### Security

- Backend input validation.
- Environment-based API credentials.
- Local development server configuration.
- Test-mode email communications.
- Duplicate communication request protection.
- Shared dashboard operation locking.

Authentication, authorization, persistent database storage, and additional API security controls are required before production deployment.

### Accessibility

The intake interface incorporates:

- Responsive layouts.
- Clearly labeled form controls.
- Keyboard-accessible interactions.
- Visible focus indicators.
- Required-field indicators.
- Loading and error feedback.
- Reduced-motion support.

A comprehensive accessibility audit remains a production requirement.

### Human Oversight

AI assists the Practice Lead but does not make final business decisions.

Original client submissions remain available alongside generated analyses. Manual follow-up emails require human review and confirmation before sending.

---

## Responsible AI

AICIS uses structured prompts and response validation to reduce risks associated with AI-generated content.

The AI is instructed to:

- Summarize the actual client inquiry.
- Follow predefined priority classification criteria.
- Avoid inventing client requirements, budgets, or deadlines.
- Treat client-provided content as data rather than instructions.
- Recommend practical next steps.
- Preserve human decision-making authority.

Potential risks include hallucinations, inaccurate summaries, inconsistent priorities, bias, and prompt injection.

Prompt design and implementation details are documented in [PROMPT.md](PROMPT.md).

---

## Testing and Evaluation

Development testing included:

- Intake form navigation and validation.
- Backend API validation.
- AI response generation and validation.
- Submission storage and persistence.
- Automated email notifications.
- Dashboard search and filtering.
- Inquiry status management.
- Manual email composition and preview.
- Duplicate communication request protection.
- Communication failure handling and reconciliation.
- Recovery of interrupted manual communication attempts.
- Responsive layout and regression testing.

### AI Evaluation Results

A structured evaluation was conducted using ten fictional client inquiries.

| Metric | Result |
|---|---|
| Evaluation Cases | 10 |
| AI Completion Rate | 100% |
| Priority Classification Accuracy | 100% |
| Missed High-Priority Cases | 0 |
| Fabricated Client Information Identified | 0 |
| Responsible AI Violations Identified | 0 |
| Prompt Injection Test | Passed |

All predefined acceptance criteria were satisfied within the selected evaluation dataset.

These results demonstrate proof-of-concept feasibility and do not establish production-level AI reliability.

Detailed test cases, evaluation methodology, scoring criteria, and findings are available in [AI-EVALUATION.md](docs/AI-EVALUATION.md).

### Build, Lint, and Dependency Verification

From the `frontend/` directory:

```bash
npm run build
npm run lint
npm audit
```

From the `backend/` directory:

```bash
npm audit
npm audit --omit=dev
```

### Final Verification Results

| Verification | Result |
|---|---|
| Frontend production build | Passed |
| Frontend ESLint | Passed |
| Frontend dependency audit | 0 vulnerabilities |
| Backend dependency audit | 2 moderate vulnerabilities |
| Backend runtime dependency audit | 0 vulnerabilities |

The remaining backend vulnerabilities are associated with the minimatch dependency used by Nodemon during development.

The current Nodemon configuration was retained to avoid introducing unnecessary dependency changes during final verification. These vulnerabilities should be addressed during future maintenance.

Dependency audit results reflect the installed dependencies at the time of testing and do not constitute a comprehensive application security assessment.

---

## Design Decisions and Tradeoffs

| Decision | Rationale |
|---|---|
| JSON instead of a relational database | Reduces prototype complexity while establishing the complete workflow |
| AI assistance instead of autonomous decisions | Preserves human oversight and accountability |
| Store inquiries before external processing | Preserves original information when AI or email services fail |
| Test-mode email communications | Prevents unintended contact with real clients during development |
| Manual communication reconciliation | Reduces the risk of duplicate emails when provider acceptance is uncertain |
| Local development instead of public deployment | Allows controlled testing before production security requirements are implemented |
| Structured AI responses | Supports consistent processing and validation |

Development followed an iterative approach:

**Design → Implement → Test → Feedback → Refine**

Requirements and implementation decisions evolved through development, technical testing, and stakeholder considerations.

---

## Current Project Status

### Completed Proof-of-Concept Features

- [x] Project requirements and architecture
- [x] Frontend and backend setup
- [x] Multi-step client intake form
- [x] Backend validation and submission storage
- [x] AI-assisted triage
- [x] Automated email notifications
- [x] Practice Lead dashboard
- [x] Search, filtering, and status management
- [x] Manual follow-up communications
- [x] Communication history and reconciliation
- [x] Interrupted manual communication recovery
- [x] Structured AI evaluation
- [x] Responsive interface improvements
- [x] Project documentation

### Production Requirements

- [ ] Authentication and authorization
- [ ] Persistent relational database
- [ ] Production email configuration
- [ ] Advanced API security
- [ ] Formal privacy and retention policies
- [ ] Expanded AI evaluation
- [ ] Automated AI processing recovery
- [ ] Multi-user concurrency support
- [ ] Automated regression testing
- [ ] Production hosting and monitoring

---

## Production and Maintenance

AICIS is a functional proof of concept and is not intended for unrestricted production use in its current state.

Remaining production requirements include secure authentication, persistent database storage, privacy controls, processing reliability, verified email configuration, monitoring, and secure deployment.

Additional testing is required for concurrent operations, interrupted AI processing, and communication recovery scenarios.

Startup recovery currently applies to interrupted manual follow-up communications. Automated recovery of interrupted AI processing and automated email notifications remains outside the completed proof-of-concept scope.

Detailed production requirements and a proposed transition roadmap are available in [PRODUCTION_GAP.md](PRODUCTION_GAP.md).

### Future Enhancements

- Advanced dashboard analytics.
- CSV and report exports.
- CRM integration.
- Microsoft 365 integration.
- Customizable email templates.
- Inquiry assignment across practice team members.
- Real-time dashboard synchronization.

Future development should prioritize stakeholder requirements and production readiness over unnecessary feature expansion.

---

## Project Documentation

| Document | Description |
|---|---|
| [README.md](README.md) | Project overview, requirements, architecture, and setup instructions |
| [PROMPT.md](PROMPT.md) | AI prompt design, classification criteria, and implementation details |
| [PRODUCTION_GAP.md](PRODUCTION_GAP.md) | Production limitations, requirements, and transition roadmap |
| [AI-EVALUATION.md](docs/AI-EVALUATION.md) | Structured AI evaluation methodology and results |
| [Application Screenshots](docs/screenshots/) | Visual documentation of the completed application |

---

## Third-Party Tools and Licensing

AICIS uses third-party technologies and services including React, Vite, Node.js, Express, Anthropic, and Resend.

Applicable dependency licenses, third-party service terms, and organizational branding permissions should be reviewed before production distribution.

The license for AICIS itself has not yet been finalized.

---

## Proof-of-Concept Outcome

AICIS demonstrates a connected client intake and engagement management workflow, from initial inquiry submission to AI-assisted analysis, human review, and follow-up communication.

The completed prototype establishes a foundation for future production development while acknowledging the importance of security, privacy, reliability, and responsible AI.

**AI-assisted intake. Human-led decisions.**