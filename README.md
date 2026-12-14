# HOMESIC website

The public HOMESIC website: 47 content pages plus a 404, built from `HOMESIC_Website_Master_Specification.pdf`.

**No software, client portal, project tracking or dashboards.** This is the public website only.

## Pages

- Home
- About
- Services index + 8 service pages
- Projects index + 8 project-detail pages
- 7 guide pages
- 14 city pages + a Cities index (Mumbai, Pune, Kolkata and Jharkhand restored)
- 2 offering pages
- Press coverage
- Testimonials page with the three exact published testimonials
- Contact
- 404

## Original-content additions

- Twelve-item scope list on the home page.
- General three-question FAQ on the home page.
- Six-step design-to-servicing process in the studio section, including 10-year preventive servicing and replacement.
- Sustainability and four best-practice blocks on the About page.
- About stats: 275+ completed projects, 30+ professionals, 100% quality/sustainability focus, 10+ years.
- Named team: Tej Pratap Singh (Founder), Nisha Singh (Co-Founder), Ritu Singh (Design Head).
- Branch offices: Gurugram, Bokaro, Kanpur, Dhanbad and Mumbai, plus a project-enquiries card.
- Second phone number: +91 82104 54320.
- Four named design directions and images per service page (32 new images).
- Wider HOMESIC catalogue: modular interiors, furniture, appliances and custom carpentry.
- Restored cities: Mumbai, Pune, Kolkata and Jharkhand, alongside the original ten.
- Three exact testimonials from the previous site: Myra Raj, Ritu Sharma and Mr. Sahil Jain. No invented testimonials were added.

Source: current homsic.com pages and the archived older HOMESIC site. The 275+ About stat and 300+ home figure come from different source pages and should be reconciled by the owner.

## Mobile redesign

- Hero: one image only, on the right, with a soft fade on the text-facing edge. Headline and subtext are on the left. The light-rose buttons sit directly below the subtext, the fine line sits between them and the horizontal 300+ / 100+ / 10+ stats, and the image height matches the left content. No pink inset image or floating “Selected work” tag. Copy states homes across India.
- Header: logo and wordmark on the left, menu button on the far right, and a green WhatsApp glyph inside a white circle with a black border immediately beside the menu. Both controls are 44px.
- Home: compact 2×2 square card grids for work, services, projects and payment; no horizontal card rows. The three service cards use a compact equal 110px height instead of square cards.
- The four payment stages sit in a compact 2×2 grid on mobile and four columns on desktop; each box opens a dialog with the stage detail from the company pricing guide. Mobile boxes are 119px tall with no empty square space; desktop stage titles are 28px.
- Both estimator cards are live. Kitchen opens the kitchen quote builder; Wardrobe opens the separate Hinged Wardrobe Quote Builder. Both show “Get a Free Price” on mobile and “Open Estimator” on desktop.
- Image captions on work, project and render cards use compact 48px white glass panels on mobile; the category and title fill the label without empty height.
- Primary buttons across the site use the same light-rose fill and dark text as the hero buttons; no black filled CTA remains.
- The six-step studio process is a compact full-width row per step: number and illustration on the left, a larger step title and a wide description on the right. Step 06 covers preventive servicing and replacement.
- Projects: square cards in a 2×2 grid on mobile and a visible View all renders button.
- Typography: 16px mobile base, 36–43px headings, 12–15px supporting copy.
- WhatsApp CTA in the header on every page and in the home booking card. Official number: +91 85270 25058.
- The footer groups Services, Guides, Contact and Cities into separate stacked sections on mobile, with all 14 city names last.
- The bottom Book a call action is a translucent, rounded glass pill on mobile.
- After a booking, a success panel suggests the Kitchen Estimator with an explanation and an Open Kitchen Estimator button.
- Mobile menu accordions allow only one section open at a time; the Estimators entry uses clean Kitchen/Wardrobe cards instead of odd mixed links.
- Checked at 390px: all 47 pages have zero horizontal overflow.
- Desktop QA: all 47 pages checked at 1440px, 1280px and 1024px with zero horizontal overflow and no JavaScript errors. Mobile-to-desktop header breakpoint is intentional.

## Readability

- Raised the microcopy floor: labels are 10.5–11px, body supporting text 12–13.5px, with stronger muted contrast.
- Removed low-value lines: the work-section note, details note, team note, FAQ note and form reassurance.
- Kept only subtext that explains a decision, a stage, a constraint or a project.
- Checked all templates at desktop and mobile; no meaningful copy below 10px except legal/status labels.

## Layout QA

- Header items now share one 44px baseline; Work, Services, Estimators, About and Contact all sit at the same vertical position.
- Desktop section rhythm reduced to 56px; mobile remains 64px. The footer/city block keeps its vertical emphasis.
- The press strip is full-bleed, edge to edge. Desktop shows all eight logos in one static row; mobile keeps the continuous automatic horizontal ticker (transform conflict fixed).
- Work and project captions were fixed to their image containers; the glass now overlays the photograph instead of falling below it.
- Project cards have category filters; project detail pages use a sticky enquiry/summary card.
- Checked all 47 pages at 390px: zero horizontal overflow.

## Direction

- Smoked-glass material on the header, project captions, detail labels, booking panel and booking dialog.
- Glass uses a translucent surface, 20–32px backdrop blur, a 1px light border, a soft inner highlight and a dark gradient over photography.
- The dark green plant-shop palette and 3D plants from the reference were not copied. The effect was translated to HOMESIC photography and its white page.

- White background throughout. Photography and type carry the page; pink is an accent.
- Header is simplified to Work, Services, Estimators, Cities, About, Contact, one booking button and a WhatsApp shortcut.
- Header turns translucent with a blur when the page scrolls.
- Buttons are rounded, with a soft lift and a clear hover state.
- No token, no payment step for an enquiry, and no payment link.
- The primary conversion is a 30-minute call, booked with a date and time.

## Booking

Every “Book a call” button opens a dialog with:

- Name, phone and city
- Preferred date (calendar)
- Preferred time
- A short note

Only name and phone number are required. City, preferred date and preferred time are optional. The form validates in the browser and shows a success state. There is no backend; connect the request to WhatsApp, email or a calendar service before launch.

## Kitchen estimator

Live link: **https://araryankumar29.github.io/homesic-kitchen-estimator/**

It is linked from:

- The hero
- The Estimators section on the home page
- The Estimators menu, including the live wardrobe link
- The footer

The estimator cards use the supplied kitchen and wardrobe illustrations on both desktop and mobile. Desktop uses the chosen Option 4 soft-fade image with a bottom white gradient label. Mobile uses two compact image cards with white bottom labels. Both are live: Kitchen Estimator and Wardrobe Estimator open their respective GitHub Pages apps.

## Payments and warranty

The home page now states the offer directly:

- One team coordinates civil work, carpentry, plumbing, electricals, painting and installation.
- Payments are highlighted in four stages from the company pricing guide: 10% booking/site measurement, 50% production/material release, 35% before shutters and hardware, 5% after handover.
- Scope, materials, dates and payments are in a signed agreement.
- 10-year warranty with free replacement of damaged parts.

These claims came from the current HOMESIC site and need owner confirmation before launch.

## Testimonials

All three quotes are reproduced exactly from the previous website, including the original wording and names:

- Myra Raj
- Ritu Sharma
- Mr. Sahil Jain

The home carousel is a three-card wheel with swipe and arrows. The full page is `/testimonials/`. Only the three exact published testimonials are shown; no invented quotes were added.

## Press

Desktop shows all eight media outlets in one static row; mobile keeps the automatic horizontal scrolling ticker:

- Featuring Daily
- Business Up 2 Date
- India News 24×7
- Fox Story India
- The Indian Publisher
- Bharat Bulletin Live
- The Influencers of India
- Carnival

Four of the eight outlets have published articles linked from the press page: Fox Story India, Business Up 2 Date, The City Carnival and The Indian Publisher. The other four are shown as confirmed outlet logos, without invented article links.

Every auto-rotating logo links to `/press/`, which lists all eight outlets and links the four published articles. No coverage is invented for the other four.

## Palette

| Name | Hex |
|---|---|
| White | `#FFFFFF` |
| Cloud Whisper | `#CDDDDD` |
| Petal Sugar | `#FECBCB` |
| Rose Fog | `#EDD8DC` |
| Blush Mirage | `#F1B3B8` |
| Velvet Bloom | `#F49399` |

`#111111` is text, buttons and hairlines. Pink is used sparingly.

## Run

```bash
cd homsic-portfolio
python -m http.server 8081
# http://localhost:8081
```

Open `index.html` directly for the home page. Every internal page link points to an explicit `index.html`, so the site works from the folder and on a server.

## Build

```bash
python build.py
```

Writes every `index.html`, `404.html`, `sitemap.xml` and `robots.txt`.

## Project galleries and lightbox

- Project, render, design and detail images open in a full-screen lightbox with previous/next controls.
- Project cards retain their page links; clicking the image opens the lightbox, clicking the title/caption opens the project.
- “View all projects” is a real button beside the Selected rooms and The parts you touch headings, horizontally aligned on mobile too. The detail text box has curved corners and an actual Book a call button.
- “View all renders” on the Projects page opens the render/work-in-progress set.
- Projects include a render wall with in-progress and render labels.

## Images

Project/design images are compressed from the current HOMESIC site. The two supplied estimator illustrations are optimised to WebP in `assets/images/estimator-kitchen.webp` and `estimator-wardrobe.webp`. Press-logo files are stored in `assets/press/`. Some project images are renders; replace them with final licensed project photography before launch.

Press logos are stored in `assets/press/`. Every logo links to `/press/`, which lists all eight outlets and the four published articles.

## Owner confirmations

- 300+ homes and 10+ years
- Project quotes and schedules
- 10-year warranty wording
- Press usage permission
- Booking destination (WhatsApp, email or calendar)
