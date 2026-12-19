# Electrigill

A static website for Electrigill’s general electrical work and lighting design and installation in Christchurch. The build has no package dependencies.

## Preview locally

Use Node.js 22 or newer.

```sh
npm run build
npm start
```

Open `http://localhost:3000/`. Set `PORT` to use a different port. The preview server serves the generated files in `dist/`.

## Configure for launch

1. Copy `business.example.json` to `business.local.json`. Add the verified public phone and enquiry email, and the final HTTPS website origin. These are public contact details. Rebuild after changing them.
2. Confirm the published callout policy, any fees and travel rules, licence details, and the examples of work to advertise. Verify the privacy notice against actual email handling and the chosen host’s logging and data practices.
3. Replace or retain the labelled illustrative photography as appropriate. Use approved job photos and add genuine reviews only after obtaining any needed permission.
4. Test a real enquiry from a phone and a desktop. With a configured email address the form prepares a draft in the visitor’s email app. The visitor must send it. If a direct web form is preferred, connect a delivery service and update the privacy notice before enabling it.
5. Serve `dist/` from a static host that supports directory indexes. Without a public HTTPS origin, pages carry a noindex directive and the preview disallows crawling. With the origin configured, the build generates canonical URLs and a sitemap. Verify the deployed URLs, sitemap and indexing settings before sharing publicly.
