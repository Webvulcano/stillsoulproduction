"use client";

import { Analytics } from "@vercel/analytics/next";

// Vercel Web Analytics, de keretben (iframe) nem mér: az admin szerkesztője és CTA-előnézete
// az éles oldalt tölti be, ez nem számíthat valódi látogatásnak vagy gombnyomásnak.
const skipFramed = (event) => (window.self !== window.top ? null : event);

export default function SiteAnalytics() {
  return <Analytics beforeSend={skipFramed} />;
}
