import type { Tool } from "./tool.ts";

export const wordpress = {
  wpmailsmtp: {
    name: "WP Mail SMTP", site: "https://wpmailsmtp.com", pricing: "https://wpmailsmtp.com/pricing/", price: "$49 for the first year, then $99 a year", free: "Free plugin, no email log",
    plans: ["Free: the plugin with most senders", "Pro: $49 the first year, then $99, for 1 site", "Elite: $99 the first year, then $149, adds setup by their team", "Developer: $199 the first year, then $249, for 20 sites", "Agency: $399 the first year, then $449, for 100 sites"],
  },
  fluentsmtp: {
    name: "FluentSMTP", site: "https://fluentsmtp.com", pricing: "https://wordpress.org/plugins/fluent-smtp/", price: "Free and open source", free: "Every feature is free",
    plans: ["FluentSMTP: free, with the email log, routing and backup sender included", "No paid version"],
  },
  postsmtp: {
    name: "Post SMTP", site: "https://postmansmtp.com", pricing: "https://postmansmtp.com/pricing/", price: "From $59.99 a year", free: "Free plugin with an email log",
    plans: ["Free: the plugin with an email log and failure alerts", "Basic: $59.99 a year", "Professional: $79.99 a year", "Business: $99.99 a year, adds many sites in the mobile app"],
  },
  easywpsmtp: {
    name: "Easy WP SMTP", site: "https://easywpsmtp.com", pricing: "https://easywpsmtp.com/pricing/", price: "$49.50 for the first year, then $99 a year", free: "Free plugin, no email log",
    plans: ["Free: the plugin with most senders", "Basic: $49.50 the first year, then $99, for 1 site", "Plus: $99.50 the first year, then $199, for 5 sites", "Pro: $199.50 the first year, then $399, for 10 sites", "Elite: $299.50 the first year, then $599, for 50 sites"],
  },
  suremail: {
    name: "SureMail", site: "https://suremails.com", pricing: "https://wordpress.org/plugins/suremails/", price: "Free and open source", free: "Every plugin feature is free",
    plans: ["SureMail: free, with the email log, backup senders and retries included", "SureContact SMTP: an optional sending service, with 100 free emails to start"],
  },
  gravitysmtp: {
    name: "Gravity SMTP", site: "https://www.gravityforms.com/gravity-smtp/", pricing: "https://www.gravityforms.com/pricing/", price: "$259 a year, with Gravity Forms Elite", free: "No free plan",
    plans: ["Gravity Forms Elite: $259 a year for unlimited sites, includes Gravity SMTP", "Gravity Forms Basic ($59 a year) and Pro ($159 a year): Gravity SMTP isn’t included"],
  },
  wpoffloadses: {
    name: "WP Offload SES", site: "https://deliciousbrains.com/wp-offload-ses/", pricing: "https://deliciousbrains.com/wp-offload-ses/pricing/", price: "From $99 a year, plus Amazon SES", free: "Free Lite plugin",
    plans: ["Lite: free, with a list of sent emails", "Bronze: $99 a year for 1 site", "Silver: $149 a year for 3 sites", "Gold: $199 a year for 5 sites", "Platinum: $249 a year for 10 sites"],
  },
  sitemailer: {
    name: "Site Mailer", site: "https://elementor.com/products/site-mailer/", pricing: "https://elementor.com/products/site-mailer/", price: "$48 for the first year, then $60 a year", free: "200 emails in total",
    plans: ["Free: 200 emails in total, for 1 site", "Standard: $48 the first year, then $60, for 1 site and 1,000 emails a month", "Pro: $240 the first year, then $300, for 3 sites and 10,000 emails a month", "Elementor One: $180 a year, with shared credits for 1 site"],
  },
} satisfies Record<string, Tool>;
