# Wedding Gallery

A custom Next.js wedding album for Ravi and Divya, built around Cloudinary-hosted images and a checked-in snapshot cache at `public/images-cache.json`.

## Stack

- Next.js `16.2.2`
- React `19`
- Pages Router with API routes
- Cloudinary image hosting
- ZIP downloads through `/api/download`

## Local Development

1. Install dependencies:

```bash
npm install
```

2. Start the app:

```bash
npm run dev
```

3. Open `http://localhost:3000`

## Image Data Model

Production uses the checked-in `public/images-cache.json` file as the source of truth for tabs and image lists.

- `/api/tabs` reads the cache and builds the chapter navigation
- `/api/images/[category]` reads the same cache and returns chapter images
- `/api/download` proxies a Cloudinary image URL to trigger browser download

This means the first hosted launch does not require Cloudinary secrets.

## Refreshing the Cache

If you add or reorganize photos in Cloudinary, regenerate the snapshot locally:

```bash
node scripts/sync-images.js
```

That script reads Cloudinary credentials from `.env.local` and rewrites `public/images-cache.json`.

## Environment Variables

For local cache refresh only:

- `CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`

Use `.env.example` as the template. Do not commit `.env.local`.

## Deploying to Netlify

This project is ready for GitHub-based Netlify deployment.

### First Launch

1. Push this folder as its own GitHub repo root on branch `main`
2. In Netlify, create a new project from Git and connect this GitHub repo
3. Let Netlify auto-detect Next.js and use the repo-root `netlify.toml`
4. Keep Base directory empty
5. Keep Build command aligned with the repo config: `npm run build`
6. Keep Publish directory aligned with the repo config: `.next`
7. Remove any manually pinned `@netlify/plugin-nextjs` entry from the Netlify UI if one was added earlier
8. Do not add Cloudinary environment variables for v1
9. Deploy first on the generated `*.netlify.app` domain

### Repo-Owned Netlify Config

The repository includes a root `netlify.toml` so Netlify does not fall back to an incorrect publish directory.

```toml
[build]
command = "npm run build"
publish = ".next"

[build.environment]
NODE_VERSION = "20"
```

### Automatic Updates From GitHub

If this Netlify site is connected to this GitHub repository and `main` is set as the production branch, every successful push to `main` will automatically rebuild the site and update the same live `*.netlify.app` URL.

The site will not update automatically only if:

- the Netlify build fails
- the deploy is canceled or stopped
- the Netlify project is pointed at a different production branch
- Git-based deployment has been disconnected in Netlify

### Why No Secrets Are Needed

The live site reads image data from `public/images-cache.json`, and the actual photos are already public Cloudinary URLs. Secrets are only needed if you want to rebuild the cache automatically in CI or at deploy time later.

### Post-Deploy Checks

- Home page loads correctly
- Tabs load from `/api/tabs`
- Chapter images load from `/api/images/[category]`
- Download works from `/api/download`
- Cinematic slideshow changes images without black flashes
- Netlify build logs show publish `.next`, not the repo root

### DuckDNS Note

DuckDNS is primarily a dynamic DNS service that points a DuckDNS hostname to an IP address. Its official API supports updating A/AAAA/TXT data for your DuckDNS hostname.

Netlify custom domains with external DNS normally require:

- a CNAME record for subdomains
- an ALIAS/ANAME/flattened CNAME, or fallback A record, for an apex domain

Because of that, a free DuckDNS hostname is usually not a good production-domain fit for a Netlify site. The safe launch path is:

1. deploy on the default `*.netlify.app` domain
2. later connect a normal registered domain if you want a custom URL

## Alternative: Deploying to Vercel

This project also works with GitHub-based Vercel deployment.

### First Launch

1. Import the repo into Vercel
2. Let Vercel auto-detect Next.js
3. Keep the default build command: `next build`
4. Keep the default output detection
5. Do not add Cloudinary environment variables for v1
6. Deploy to the generated `*.vercel.app` domain first

### Why No Secrets Are Needed

The live site reads image data from `public/images-cache.json`, and the actual photos are already public Cloudinary URLs. Secrets are only needed if you want to rebuild the cache automatically in CI or at deploy time later.

### Post-Deploy Checks

- Home page loads correctly
- Tabs load from `/api/tabs`
- Chapter images load from `/api/images/[category]`
- Download works from `/api/download`
- Cinematic slideshow changes images without black flashes

## Security Notes

- Never commit `.env.local`
- Rotate the current Cloudinary credentials before any future workflow that might expose them
- If later switching to refresh-on-deploy, add secrets through your hosting provider's environment variable settings
