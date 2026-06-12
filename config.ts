// ============================================================================
// SINGLE SOURCE OF TRUTH — rebrand the entire site by editing this file only.
// Nothing else in the codebase hardcodes branding, contacts, colors, or IDs.
// ============================================================================

export const config = {
  // --- Branding ---------------------------------------------------------------
  teamName: "Industrial Advisory Group",
  firmName: "SVN | Wood Properties",

  // --- Report framing ---------------------------------------------------------
  reportTitle: "Greater Knoxville Industrial Market Report",
  reportSubtitle: "Knox · Sevier · Anderson · Loudon · Blount Counties",

  // --- Contacts (click-to-call + mailto are generated from these) -------------
  contacts: [
    {
      name: "Matthew Strother",
      email: "matthew.strother@svn.com",
      phone: "(865) 309-6272",
    },
    {
      name: "Taylor Durand",
      email: "taylor.durand@svn.com",
      phone: "(865) 776-5662",
    },
  ],

  // --- Integrations -----------------------------------------------------------
  // The (view-only) Google Sheet ID. Find it in the share URL:
  // https://docs.google.com/spreadsheets/d/<THIS_PART>/edit
  // The sheet is read server-side, so private columns (Cap Rate, Public?) the
  // site chooses not to render never reach the browser.
  publicSheetId: "1BmCzFNswEcatvnsyOdl_TkZhZWaSmlq5",

  // Where the "Request a Valuation" form POSTs (e.g. a Formspree / Basin endpoint).
  formEndpoint: "FORM_ENDPOINT",

  // --- Colors (accents only — clean, white, institutional CRE look) ----------
  colors: {
    navy: "#1B2A4A",
    orange: "#E87722",
    gray: "#F2F2F2",
  },
} as const;

export type SiteConfig = typeof config;
