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

This means the first Vercel launch does not require Cloudinary secrets.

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

## Deploying to Vercel

This project is set up for GitHub-based Vercel deployment.

### First Launch

1. Push this folder as its own GitHub repo root on branch `main`
2. Import the repo into Vercel
3. Let Vercel auto-detect Next.js
4. Keep the default build command: `next build`
5. Keep the default output detection
6. Do not add Cloudinary environment variables for v1
7. Deploy to the generated `*.vercel.app` domain first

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
- If later switching to refresh-on-deploy, add secrets through Vercel project environment variables
