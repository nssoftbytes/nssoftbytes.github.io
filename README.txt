NS Softbytes website
====================

Upload everything in this folder to the root of your web hosting (for example public_html/),
keeping the folder structure. index.html is the English home page; nl/ holds the Dutch version.

Structure
- English pages:   index, about, services, how-we-work, faq, products, blog, contact, careers, privacy (.html)
- Service pages:   services/*.html (10 subpages, one per service)
- Dutch pages:     nl/ and nl/services/ (same file names)
- Articles:        blog/*.html (14 articles, English)
- 404 page:        404.html (shown by GitHub Pages for any missing address)
- Styles/scripts:  assets/css/style.css, assets/js/main.js
- Font:            assets/fonts/outfit-variable.woff2 (self-hosted; licence in assets/fonts/OFL.txt — keep this file)
- Logo files:      assets/img/logo.svg, logo-white.svg, logo-mark.svg, favicon.svg, icon-512.png
- Sharing images:  assets/img/og/
- SEO:             sitemap.xml, robots.txt

Connected services
- Forms (contact, job applications, product "notify me"): Formspree form mdegbvea, the same form as nishanth.dev.
  In your Formspree dashboard, check that nssoftbytes.com is allowed if you have restricted the form to certain domains.
  Each form sends a different subject line, so you can tell the messages apart.
- Booking: https://cal.com/nishanth-kumar-n-s-5o5mxz/30min

Publishing on GitHub Pages
1. Create a repository (for example nssoftbytes-website) and upload the contents of this folder to its root,
   including the hidden .nojekyll file and the CNAME file (which contains nssoftbytes.com).
2. In the repository: Settings > Pages > Source: deploy from the main branch, root folder.
3. At your domain registrar, add these DNS records:
   - A records for nssoftbytes.com: 185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153
   - CNAME record for www: <your-github-username>.github.io
   Check GitHub's documentation ("Managing a custom domain for your GitHub Pages site") for the current values.
4. Back in Settings > Pages, confirm the custom domain is nssoftbytes.com and tick "Enforce HTTPS".
   GitHub then redirects www.nssoftbytes.com to nssoftbytes.com automatically.
5. Submit https://nssoftbytes.com/sitemap.xml in Google Search Console.
6. Have the privacy policy checked by a privacy professional.

About the 7 articles from nishanth.dev
- They now live on nssoftbytes.com as the main (canonical) version, with no links back to nishanth.dev
  other than your name in the byline.
- To avoid Google seeing the same articles on two sites, do ONE of these on nishanth.dev:
  a) remove those 7 blog posts there, or
  b) add this line to the <head> of each post on nishanth.dev, pointing to its new home:
     <link rel="canonical" href="https://nssoftbytes.com/blog/ARTICLE-NAME.html">
