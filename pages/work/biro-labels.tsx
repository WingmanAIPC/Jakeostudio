import React from "react";
import {
  CaseStudyPage,
  CsSection,
  Figure,
  Flow,
  Point,
  Prose,
  Still,
  Todo,
  UnderTheHood,
  ui,
  ExternalLink,
} from "../../components/case-study/CaseStudy";
import YouTubeEmbed from "../../components/site/YouTubeEmbed";

const BEFORE = [
  "WooCommerce with too many plugins",
  "Outdated design and poor mobile experience",
  "Product data scattered across spreadsheets",
  "No single view of orders",
  "Fulfillment coordinated by hand",
];

const AFTER = [
  "Clean, mobile-friendly storefront",
  "Amazon-style ordering and reordering",
  "One admin dashboard for orders and products",
  "Automated customer emails through HubSpot",
  "More ways to pay through Stripe",
];

export default function BiroLabels() {
  return (
    <CaseStudyPage
      seo={{
        title: "Biro Sales Inc. case study | Jake Owens",
        description:
          "A B2B storefront and admin dashboard that replaced an outdated WooCommerce site for a thermal label distributor. Designed and built solo by Jake Owens.",
        path: "/work/biro-labels",
      }}
      title="Biro Sales Inc."
      summary="A storefront and admin dashboard that replaced an outdated WooCommerce site for a thermal label distributor."
      glance={[
        { label: "Role", value: "Solo designer & developer" },
        { label: "Timeline", value: "Jan to Apr 2026 (4 months)" },
        { label: "Platform", value: "Web (Next.js)" },
        { label: "Tools", value: "Next.js, Supabase, Stripe, QuickBooks, HubSpot, Cursor, Claude" },
        {
          label: "Live",
          value: (
            <ExternalLink href="https://birolabels.com" className={ui.textLink}>
              birolabels.com
            </ExternalLink>
          ),
        },
      ]}
      tldr={{
        problem:
          "Grocery-store customers ordered labels through an outdated WooCommerce site. Product data was scattered, and staff had no single view of orders.",
        did: "I designed and built a storefront with Amazon-style reordering and Stripe checkout, plus an admin dashboard for orders and 171+ products.",
        outcome: (
          <>
            Live at birolabels.com and shipped in 4 months. The client: &ldquo;this is awesome, exactly what I
            envisioned, great work.&rdquo;
            <Todo className="mt-3 text-[12px]">add 1 to 2 real results if you have them (orders placed online, time saved on fulfillment, reorder rate).</Todo>
          </>
        ),
      }}
      hero={
        <Figure title="Storefront home" detail="birolabels.com">
          <Still
            src="/optimized/biro-card.webp"
            alt="Biro Labels storefront home page: “Premium Thermal Labels for Commercial Scales”, a list of scale brands, and Shop All Labels and Sign In to Reorder buttons."
            width={1280}
            height={720}
            sizes="(min-width: 1200px) 1136px, 100vw"
            priority
          />
        </Figure>
      }
      next={{ title: "Wingman", href: "/work/wingman" }}
    >
      {/* 1 ── Problem */}
      <CsSection id="problem" title="Problem">
        <Prose>
          <p>
            Biro Sales distributes thermal labels, mostly to commercial grocery stores. These are the labels printed
            at meat counters and produce scales, and for UPC and safe-handling compliance. The catalog spans 171+
            SKUs across several manufacturers.
          </p>
          <p>
            Their WooCommerce site was outdated in design, navigation, and mobile experience. Plugins added
            complexity, and the store didn&rsquo;t feel as simple as their B2B customers needed.
          </p>
          <p>
            Fulfillment ran on a patchwork: WooCommerce tools, QuickBooks for accounting and inventory, and UPS for
            shipping. Nobody had one view of an order.
          </p>
        </Prose>
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {(
            [
              ["Before", BEFORE],
              ["After", AFTER],
            ] as const
          ).map(([title, items]) => (
            <div key={title} className="rounded-site border border-line p-6">
              <h3 className={ui.label}>{title}</h3>
              <ul className="mt-4 space-y-2.5 text-[16px] leading-snug">
                {items.map((t) => (
                  <li key={t} className="flex gap-3">
                    <span className={`mt-2 h-1.5 w-1.5 shrink-0 rounded-full ${title === "After" ? "bg-accent" : "bg-muted"}`} aria-hidden />
                    {t}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </CsSection>

      {/* 2 ── Goals */}
      <CsSection id="goals" title="Goals">
        <Prose>
          <p>The owner&rsquo;s direction was plain: a utilitarian store that presents and sells labels plainly, with an Amazon-level customer experience.</p>
        </Prose>
        <ol className="mt-8 grid max-w-prose gap-5">
          {[
            ["Find the right label fast", "Quick access and transparent filtering across 171+ SKUs."],
            ["Make reordering effortless", "Streamlined, Amazon-style ordering for repeat B2B buyers."],
            ["Give the team one place to work", "Efficient order management and product upkeep in a single dashboard."],
          ].map(([t, d], i) => (
            <li key={t} className="flex gap-4">
              <span className="pt-1 font-mono text-[13px] text-muted">{String(i + 1).padStart(2, "0")}</span>
              <span>
                <span className="block text-[18px] font-semibold">{t}</span>
                <span className="mt-1 block text-[17px] leading-[1.6] text-muted">{d}</span>
              </span>
            </li>
          ))}
        </ol>
        <p className="mt-8 max-w-prose text-[15px] leading-relaxed text-muted">
          Keywords from the pitch deck: Manufacturing Professionalism, Quick-Access Ease, Transparent Filtering,
          Streamlined Ordering, Improved Customer Experience, Expanded Payment Capability, Efficient Order Management.
        </p>
      </CsSection>

      {/* 3 ── Process */}
      <CsSection id="process" title="Process">
        <ol className="grid gap-4 md:grid-cols-3">
          {[
            ["Phase 1", "Discovery", "Architecture planning, wireframes, and choosing integrations (Next.js over WooCommerce, Supabase, Vercel)."],
            ["Phase 2", "Core build", "Storefront, product catalog, accounts, and the admin dashboard."],
            ["Phase 3", "Integrations", "Switched from PayPal to Stripe, added HubSpot email flows and Google Merchant for search."],
          ].map(([k, t, d]) => (
            <li key={k} className="rounded-site border border-line p-5">
              <p className={ui.label}>{k}</p>
              <p className="mt-2 text-[18px] font-semibold">{t}</p>
              <p className="mt-2 text-[16px] leading-[1.55] text-muted">{d}</p>
            </li>
          ))}
        </ol>

        <div className="mt-12 space-y-10">
          <Point title="Placeholder images to unblock the wireframes">
            <p>
              Real product photos didn&rsquo;t exist yet, so a custom script generated placeholder images from SKU
              data for early wireframes. Seeing the gaps prompted the client&rsquo;s team to photograph every missing
              label and share them.
            </p>
          </Point>
          <Point title="Import products as the data arrives">
            <p>
              Data lived in QuickBooks, several spreadsheets, and internal storage. Instead of waiting for a perfect
              bulk import, I added products as data and images became available. That pointed straight to a store
              management dashboard as the long-term fix.
            </p>
          </Point>
          <Point title="Stripe over PayPal">
            <p>
              The client wanted more ways to pay, including crypto. Stripe offered Apple Pay, Google Pay, ACH, cards,
              and USDC stablecoins, with lower fees. Its Acodei plugin also synced payments to QuickBooks, so their
              accounting stayed the same.
            </p>
          </Point>
          <Point title="A dashboard shaped like the real workflow">
            <p>
              The admin side splits into order management and store management. That matches how the team actually
              works: process today&rsquo;s orders, then keep product data up to date.
            </p>
          </Point>
          <Todo>add wireframes or Figma frames, and any change you made after the client or their staff tried it.</Todo>
        </div>
      </CsSection>

      {/* 4 ── Solution */}
      <CsSection id="solution" title="Solution">
        <div className="grid gap-8 md:grid-cols-2">
          <Figure title="Customer experience" detail="Browse, filter, cart, Stripe checkout">
            <YouTubeEmbed videoId="nJfioQ8lLSg" title="Biro Sales Inc. customer walkthrough" />
          </Figure>
          <Figure title="Admin and store managers" detail="Orders, products, integrations">
            <YouTubeEmbed videoId="oGaejTwxYNc" title="Biro Sales Inc. admin walkthrough" />
          </Figure>
        </div>

        <div className="mt-12 grid gap-10 md:grid-cols-2">
          <Point title="Order management">
            <p>
              Every order, including incomplete ones, with the SKUs the warehouse needs to pick. Staff type in the UPS
              tracking number, and HubSpot sends the customer confirmation, shipping, and delivery emails.
            </p>
          </Point>
          <Point title="Store management">
            <p>
              All 171+ products, filterable and editable: images, descriptions, SKUs, stock counts, and admin notes.
              Search finds a product by name, SKU, size, type, or any detail.
            </p>
          </Point>
        </div>
        <Todo className="mt-10">add 3 to 4 annotated screens (storefront product page, cart/checkout, order view, product editor) as PNG/JPG about 1600 px wide.</Todo>
      </CsSection>

      {/* 5 ── Outcome */}
      <CsSection id="outcome" title="Outcome">
        <blockquote className="max-w-prose border-l-2 border-accent pl-5">
          <p className="text-[22px] font-medium leading-snug tracking-[-0.01em] md:text-[26px]">
            &ldquo;This is awesome, exactly what I envisioned, great work.&rdquo;
          </p>
          <footer className="mt-3 text-[15px] text-muted">Biro Sales Inc., client feedback</footer>
        </blockquote>
        <Prose className="mt-8">
          <p>
            <strong>The site is live at birolabels.com.</strong> Fulfillment now runs from order review in the
            browser, to packing in the warehouse, to entering the UPS tracking number, with automated customer emails
            at every stage.
          </p>
          <p>
            It shipped in 4 months, from design through deployment. My own estimate without AI tools was 4 months
            for design alone and 12+ months for the full build.
          </p>
        </Prose>
      </CsSection>

      {/* 6 ── Next */}
      <CsSection id="next" title="What I'd do in v2">
        <div className="space-y-8">
          <Point title="Build the product editor first">
            <p>
              Importing products step by step was efficient, but it caused friction with images and SKUs before the
              dashboard existed. Next time I&rsquo;d build the product management UI first, then import.
            </p>
          </Point>
          <Point title="Connect UPS directly">
            <p>
              A UPS API integration proved very hard to build, so tracking numbers are entered by hand. That&rsquo;s
              fine at this client&rsquo;s scale, but a direct integration would remove a step.
            </p>
          </Point>
          <Point title="Smarter reorder reminders">
            <p>
              HubSpot reminders for customers likely to run low on labels are set up. They will improve with better
              purchase-frequency data over time.
            </p>
          </Point>
        </div>
      </CsSection>

      {/* 7 ── Under the hood */}
      <UnderTheHood>
        <div>
          <h3 className="text-[19px] font-semibold">Integration data flow</h3>
          <div className="mt-4">
            <Flow
              label="Integration data flow. Storefront (Next.js and React) to Supabase (auth, database, storage) to Stripe (checkout and payments) to QuickBooks (Acodei sync). Order placed (customer) to HubSpot (email automation) to admin dashboard (fulfillment view) to UPS tracking (manual entry)."
              rows={[
                [
                  { label: "Storefront", sub: "Next.js + React" },
                  { label: "Supabase", sub: "Auth, DB, storage" },
                  { label: "Stripe", sub: "Checkout + payments" },
                  { label: "QuickBooks", sub: "Acodei sync" },
                ],
                [
                  { label: "Order placed", sub: "Customer" },
                  { label: "HubSpot", sub: "Email automation" },
                  { label: "Admin dashboard", sub: "Fulfillment view" },
                  { label: "UPS tracking", sub: "Manual entry" },
                ],
              ]}
            />
          </div>
          <p className="mt-4 max-w-prose text-[16px] leading-[1.6] text-muted">
            Webhooks sync order status between Stripe, HubSpot, and the admin dashboard. Tracking numbers entered by
            fulfillment staff trigger automated customer emails.
          </p>
        </div>

        <div className="grid gap-10 md:grid-cols-2">
          <Point title="Why Next.js + React">
            <p>
              Next.js gave the most open-ended architecture for connecting outside services through API routes, with
              no plugin lock-in like WooCommerce or Shopify. Paired with AI-assisted development in Cursor, it allowed
              fast iteration with full control of checkout, admin tools, and integrations.
            </p>
          </Point>
          <Point title="Why Supabase">
            <p>
              Fast setup, a clean API, built-in auth for customer and admin accounts, and real-time features.
              Cursor&rsquo;s Supabase skills gave the AI models direct context for database work, RLS policies, and
              auth flows.
            </p>
          </Point>
          <Point title="QuickBooks without a custom payment route">
            <p>
              QuickBooks was the client&rsquo;s accounting and product database. A direct QuickBooks payment
              integration was unfriendly for customers, so Stripe&rsquo;s Acodei plugin syncs transactions instead.
            </p>
          </Point>
          <Point title="Admin security">
            <p>
              Admin access is limited to authorized email addresses stored in environment variables and enforced in
              middleware. It keeps admin and customer accounts apart, a practical approach for a small team.
            </p>
          </Point>
          <Point title="AI-assisted development">
            <p>
              Cursor agents (Composer 2 with Opus 4.6 for large-context work) wrote most of the code, while Claude and
              Claude Code handled research and comparing solutions. The biggest accelerators: generating API routes
              from third-party docs, managing 171 products across scattered sources, and debugging auth middleware.
            </p>
          </Point>
          <Point title="AI video production">
            <p>
              Google&rsquo;s Vertex AI Studio (Veo 3.1), used during the free trial, produced video of thermal labels
              in grocery settings: labels on scales from different manufacturers, bulk case ordering, and brand
              storytelling. It matched the owner&rsquo;s utilitarian direction without a production crew.
            </p>
          </Point>
        </div>

        <Point title="Stack">
          <p>Next.js, React, Supabase, Stripe, QuickBooks API, Google Merchant, HubSpot, Vercel, Cursor, Claude, Vertex AI.</p>
        </Point>
      </UnderTheHood>
    </CaseStudyPage>
  );
}
