import Head from "next/head";
import { SITE_NAME, SITE_URL } from "../../lib/siteConfig";

export const DEFAULT_DESCRIPTION =
  "Product designer in Cincinnati. I design and build apps and web products, from first sketch to live.";

export const DEFAULT_OG_IMAGE = "/og/jake-owens-og.jpg";

/** One unique title, description, canonical, and share card per page. */
export default function Seo({
  title,
  description = DEFAULT_DESCRIPTION,
  path,
  image = DEFAULT_OG_IMAGE,
  imageAlt = "Jake Owens, product designer who builds",
  type = "website",
}: {
  title: string;
  description?: string;
  /** Route path, e.g. "/work/wingman" ("/" for home) */
  path: string;
  image?: string;
  imageAlt?: string;
  type?: "website" | "article";
}) {
  const url = `${SITE_URL}${path === "/" ? "/" : path}`;
  const imageUrl = image.startsWith("http") ? image : `${SITE_URL}${image}`;
  return (
    <Head>
      <title>{title}</title>
      <meta name="description" content={description} key="description" />
      <link rel="canonical" href={url} key="canonical" />
      <meta property="og:site_name" content={SITE_NAME} key="og:site_name" />
      <meta property="og:type" content={type} key="og:type" />
      <meta property="og:url" content={url} key="og:url" />
      <meta property="og:title" content={title} key="og:title" />
      <meta property="og:description" content={description} key="og:description" />
      <meta property="og:image" content={imageUrl} key="og:image" />
      <meta property="og:image:width" content="1200" key="og:image:width" />
      <meta property="og:image:height" content="630" key="og:image:height" />
      <meta property="og:image:alt" content={imageAlt} key="og:image:alt" />
      <meta name="twitter:card" content="summary_large_image" key="twitter:card" />
      <meta name="twitter:title" content={title} key="twitter:title" />
      <meta name="twitter:description" content={description} key="twitter:description" />
      <meta name="twitter:image" content={imageUrl} key="twitter:image" />
      <meta name="twitter:image:alt" content={imageAlt} key="twitter:image:alt" />
    </Head>
  );
}
