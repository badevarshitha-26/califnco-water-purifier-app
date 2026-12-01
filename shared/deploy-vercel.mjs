import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST_DIR = path.resolve(__dirname, '../admin-panel/dist');
const TOKEN = process.env.VERCEL_TOKEN;

if (!TOKEN) {
  console.error('Missing VERCEL_TOKEN');
  process.exit(1);
}

function walk(dir, base = '') {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    const rel = base ? `${base}/${entry.name}` : entry.name;
    if (entry.isDirectory()) out.push(...walk(full, rel));
    else out.push({ full, rel });
  }
  return out;
}

async function uploadFile(fullPath) {
  const buf = fs.readFileSync(fullPath);
  const sha = crypto.createHash('sha1').update(buf).digest('hex');
  const res = await fetch('https://api.vercel.com/v2/files', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${TOKEN}`,
      'Content-Type': 'application/octet-stream',
      'x-vercel-digest': sha,
      'Content-Length': String(buf.length),
    },
    body: buf,
  });
  if (!res.ok && res.status !== 200) {
    const txt = await res.text();
    throw new Error(`Upload failed (${res.status}): ${txt}`);
  }
  return { sha, size: buf.length };
}

async function main() {
  const files = walk(DIST_DIR);
  console.log(`Uploading ${files.length} built assets to Vercel...`);

  const manifest = [];
  for (const f of files) {
    const { sha, size } = await uploadFile(f.full);
    manifest.push({ file: f.rel, sha, size });
  }

  console.log('Creating production deployment on Vercel...');
  const deployRes = await fetch('https://api.vercel.com/v13/deployments?skipAutoDetectionConfirmation=1', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${TOKEN}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      name: 'califnco-admin-panel',
      target: 'production',
      files: manifest,
      projectSettings: {
        framework: null,
      },
      routes: [
        { handle: 'filesystem' },
        { src: '/(.*)', dest: '/index.html' },
      ],
    }),
  });

  const data = await deployRes.json();
  if (!deployRes.ok) {
    console.error('Vercel deploy failed:', JSON.stringify(data, null, 2));
    process.exit(1);
  }

  console.log('Deployment ID:', data.id);
  console.log('Deployment URL:', `https://${data.url}`);
  if (data.alias && data.alias.length) {
    console.log('Production Aliases:', data.alias.map((a) => `https://${a}`).join(', '));
  }

  // Poll until READY
  for (let i = 0; i < 20; i++) {
    await new Promise((r) => setTimeout(r, 2000));
    const check = await fetch(`https://api.vercel.com/v13/deployments/${data.id}`, {
      headers: { Authorization: `Bearer ${TOKEN}` },
    });
    const status = await check.json();
    console.log(`Status: ${status.readyState}`);
    if (status.readyState === 'READY') {
      console.log('\nLIVE_URL:', `https://${(status.alias && status.alias[0]) || status.url}`);
      return;
    }
    if (status.readyState === 'ERROR' || status.readyState === 'CANCELED') {
      console.error('Deployment failed:', JSON.stringify(status));
      process.exit(1);
    }
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
