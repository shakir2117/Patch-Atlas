export const SITE_NAME = "Patch Atlas";
export const SITE_TAGLINE = "Live ReVanced & Morphe Patch Map";
export const SITE_DESCRIPTION =
  "Scan every patch across all ReVanced & Morphe community bundles. Search by app, patcher, or patch name — always loaded fresh from GitHub.";

export const SITE_KEYWORDS = [
  "ReVanced",
  "Morphe",
  "Android patches",
  "patch bundles",
  "ReVanced patches",
  "Morphe patches",
  "patch explorer",
  "Patch Atlas",
  "YouTube ReVanced",
  "modded apps",
];

export function siteJsonLd(siteUrl: string) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${siteUrl}/#website`,
        name: SITE_NAME,
        url: siteUrl,
        description: SITE_DESCRIPTION,
        inLanguage: "en",
      },
      {
        "@type": "WebApplication",
        "@id": `${siteUrl}/#app`,
        name: SITE_NAME,
        url: siteUrl,
        description: SITE_DESCRIPTION,
        applicationCategory: "UtilitiesApplication",
        operatingSystem: "Any",
        browserRequirements: "Requires JavaScript",
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "USD",
        },
        isAccessibleForFree: true,
        author: {
          "@type": "Person",
          name: "Shakir Choudhary",
          url: "https://github.com/shakir2117",
        },
      },
    ],
  };
}
