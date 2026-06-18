// Fallback job data, used when JOBS_SHEET_CSV_URL is not configured.
// Stored as a CSV string so it goes through the same parser as the real
// Google Sheet. The header row mirrors what a linked Google Form produces
// (Google Forms adds the "Timestamp" column automatically).
//
// The "Approved" column is the hand-selection control: only rows marked yes
// are shown. The last row below (Approved = No) is intentionally hidden.

export const sampleJobsCsv = `Timestamp,Title,Company,Location,Remote,Seniority,Employment Type,Industries,Skills,Description,Apply URL,Approved
2026-06-01 09:12,Senior Product Marketing Manager,Northwind Analytics,Tel Aviv,Yes,Senior,Full-time,"SaaS, Data & Analytics","Positioning, Messaging, GTM, Sales enablement","Own positioning and go-to-market for a B2B analytics platform, partnering closely with product and sales to launch new modules.",https://example.com/jobs/1,Yes
2026-06-02 14:03,Product Marketing Lead (Fintech),Ledgerline,Tel Aviv,No,Lead,Full-time,Fintech,"Product launches, Pricing & packaging, Customer research","Lead a small PMM team driving launches and pricing for consumer fintech products. You'll own the narrative end to end.",https://example.com/jobs/2,Yes
2026-06-03 11:40,Junior Product Marketing Specialist,Bloom Health,Haifa,Yes,Junior,Full-time,Healthtech,"Content marketing, Campaigns, Market research, Copywriting","Support go-to-market campaigns and content for a digital health startup. A great first PMM role with lots of mentorship.",https://example.com/jobs/3,Yes
2026-06-04 16:25,Director of Product Marketing,Vertex Security,Remote (EU hours),Yes,Director,Full-time,"Cybersecurity, SaaS","Category strategy, Team leadership, Analyst relations, Demand generation","Build and lead the PMM function for a fast-growing cybersecurity vendor. Shape category strategy and grow the team.",https://example.com/jobs/4,Yes
2026-06-05 08:51,Group Product Marketing Manager,Cobalt Commerce,Tel Aviv,Yes,Senior,Full-time,"E-commerce, SaaS","Competitive intelligence, Enablement, Storytelling, Roadmap marketing","Drive cross-product positioning across an e-commerce suite and mentor two PMMs. Strong partnership with product leadership.",https://example.com/jobs/5,Yes
2026-06-06 10:09,Contract PMM (Developer Tools),Forge Labs,Remote,Yes,Mid,Contract,"Developer Tools, SaaS","Technical messaging, Launches, Community","6-month contract owning launches and developer-facing messaging for a dev-tools company. Possible extension.",https://example.com/jobs/6,Yes
2026-06-07 13:33,Head of Marketing,Stealth Startup,Tel Aviv,No,VP+,Full-time,SaaS,"Brand, Demand generation, GTM","Early-stage generalist marketing lead role. Still being vetted by the community.",https://example.com/jobs/7,No
`;
