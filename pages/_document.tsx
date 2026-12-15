import Document, { Html, Head, Main, NextScript } from "next/document";
import { SITE_THEME } from "../lib/siteConfig";

/**
 * Runs before first paint:
 *  - `?theme=dark|light` previews the other theme without a code change.
 *  - Marks the production domains so TODO placeholders can never show there,
 *    even if a preview build were promoted (see .todo in globals.css).
 */
const BOOT_SCRIPT = `(function(){try{var d=document.documentElement,h=location.hostname;if(h==='jakeo.studio'||h==='www.jakeo.studio'||h==='jakeostudio.vercel.app')d.setAttribute('data-prod','');var t=new URLSearchParams(location.search).get('theme');if(t==='dark'||t==='light')d.setAttribute('data-theme',t);}catch(e){}})();`;

export default class MyDocument extends Document {
  render() {
    return (
      <Html lang="en" data-theme={SITE_THEME}>
        <Head>
          <script dangerouslySetInnerHTML={{ __html: BOOT_SCRIPT }} />
          <meta name="author" content="Jake Owens" />
          <link rel="icon" href="/favicon.ico" sizes="48x48" />
          <link rel="icon" href="/icon-192.png" type="image/png" sizes="192x192" />
          <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        </Head>
        <body>
          <Main />
          <NextScript />
        </body>
      </Html>
    );
  }
}
