# Architecture (Milestone 0)

No existing repository was supplied, so this is a fresh project.

## Decisions
- Next.js App Router, TypeScript, Tailwind 4; shadcn/ui added in Milestone 1.
- Official MongoDB driver with Zod validation (no Mongoose).
- Secrets live only in environment variables.
- Better Auth with database sessions and TOTP (chosen over Auth.js, whose password login does not support database sessions).
- Inngest for durable jobs (Milestone 6+). No crawler on serverless functions.

## Directories
app/(public), app/(customer)/account, app/(partner)/partner, app/(admin)/admin, app/api,
lib (db, env, auth, permissions), modules (one per domain: schema + repository + service), tests, scripts, docs.

## Routes
- Public: / /buy /rent /land /commercial /developments /search /properties/[slug] /professionals[/slug] /compare /find-property /areas[/slug] /learn[/slug] /diaspora /about /contact /partners/register /terms /privacy
- Customer: /account, /saved, /requests, /enquiries, /viewings, /preferences (under /account)
- Partner: /partner, /team, /listings, /leads, /reports, /settings (under /partner)
- Admin: /admin, /leads, /intelligence, /listings, /enquiries, /partners, /tasks, /outreach, /users, /audit, /settings (under /admin)
- API: /api/health, /api/auth, /api/webhooks/*, /api/inngest

## Collections and key indexes
| Area | Collections | Indexes |
|---|---|---|
| Identity | users, sessions, organisations, organisationMembers | unique email, token; unique org+user |
| Listings | properties, propertyMedia, locations | unique slug; type+location+price+status |
| Private | propertyDocuments, propertyVerifications | propertyId; review date |
| Demand | propertyRequests, matches, savedProperties, comparisons, enquiries, viewings | userId; unique reference |
| CRM | leads, leadActivities, tasks | stage+owner; due date |
| Outreach | outreachDrafts, outreachMessages, contactPermissions, suppressionRecords, consentRecords | unique channel+contact hash on suppression |
| Intelligence | sourceConnectors, discoveryRuns, sourceSignals | unique canonical URL; retention TTL |
| Operations | subscriptions, payments, notifications, articles, auditLogs, systemSettings | unique provider ref |

Every discovered signal/lead stores provenance, confidence, permission basis and retention date.

## Roles (server-enforced)
| Capability | Visitor | Customer | Partner | Admin | Super admin |
|---|---|---|---|---|---|
| Browse approved listings, enquire | yes | yes | yes | yes | yes |
| Saved items, own enquiries | no | own | own | own | own |
| Organisation listings and evidence | no | no | own org | all | all |
| Leads | no | no | assigned | all | all |
| Intelligence, outreach approval, export | no | no | no | yes | yes |
| Admins, security, integrations, full audit | no | no | no | no | yes |

Partner owners manage their team; members cannot. Outreach is draft-only and blocked without a recorded permission basis or if suppressed.

## Milestones
- [ ] 0 Setup, design tokens, database connection
- [ ] 1 Auth, first-admin bootstrap, roles, admin shell (needs your test)
- [ ] 2 Public website and search
- [ ] 3 Models, partners, review queue, Property Passport
- [ ] 4 Accounts, matching, comparison, enquiries
- [ ] 5 CRM, tasks, suppression, audit
- [ ] 6 Manual URL capture + one permitted search API
- [ ] 7 AI qualification and drafts
- [ ] 8 Email/WhatsApp after compliance testing
- [ ] 9 Analytics, SEO, security, load testing, operations
