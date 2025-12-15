# Filebase Tester

A minimal Next.js web app to test [Filebase](https://filebase.com/) IPFS uploads. Enter your credentials, upload a file, and get your IPFS link instantly.

## Features

- Simple UI for testing Filebase uploads
- Enter your Filebase credentials directly in the browser
- Upload files to IPFS via Filebase
- Get IPFS gateway links using `https://ipfs.filebase.io/ipfs/`

## Prerequisites

- Node.js 18+
- pnpm
- A Filebase account with:
  - Access Key
  - Secret Key
  - Bucket Name (with IPFS pinning enabled)

Don't have a Filebase account? [Sign up here](https://console.filebase.com/signup?ref=21e5929bf026)

## Getting Started

1. Install dependencies:

```bash
pnpm install
```

2. Run the development server:

```bash
pnpm dev
```

3. Open [http://localhost:3000](http://localhost:3000) in your browser

4. Enter your Filebase credentials and upload a file

## How to Get Filebase Credentials

1. Sign up or log in at [Filebase Console](https://console.filebase.com/)
2. Go to **Access Keys** to get your Access Key and Secret Key
3. Create a new bucket with **IPFS** as the storage network
4. Use the bucket name in this app

## Running Tests

The test uploads a real file to Filebase, verifies it exists, then deletes it.

1. Create a `.env.local` file with your credentials:

```bash
FILEBASE_KEY=your_access_key_here
FILEBASE_SECRET=your_secret_key_here
FILEBASE_BUCKET_NAME=your_bucket_name_here
```

2. Run the test:

```bash
pnpm test
```

## Tech Stack

- Next.js 16 (App Router)
- TypeScript
- Tailwind CSS
- AWS SDK for S3 (Filebase is S3-compatible)
- Vitest for testing

## Security Note

This app is intended for testing purposes. Credentials are sent to the API route and used only for the upload request. For production use, consider storing credentials securely on the server side.
