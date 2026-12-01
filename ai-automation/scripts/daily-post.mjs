import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const PRODUCTS_PATH = path.resolve(ROOT, '../shared/products.json');
const HISTORY_PATH = path.resolve(ROOT, 'posted-history.json');
const OUTPUT_DIR = path.resolve(ROOT, 'output');

const DRY_RUN = process.argv.includes('--dry-run');

// Lightweight .env loader (zero external dependencies)
function loadEnvFile() {
  const envPath = path.join(ROOT, '.env');
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, '');
    if (key && !process.env[key]) process.env[key] = val;
  }
}

loadEnvFile();
fs.mkdirSync(OUTPUT_DIR, { recursive: true });

function loadHistory() {
  if (!fs.existsSync(HISTORY_PATH)) return [];
  try {
    return JSON.parse(fs.readFileSync(HISTORY_PATH, 'utf8'));
  } catch {
    return [];
  }
}

function pickNextProduct(products, history) {
  const postedIds = new Set(history.map((h) => h.productId));
  const next = products.find((p) => !postedIds.has(p.id));
  return next || products[history.length % products.length];
}

async function generateCaptionAndHashtags(product) {
  const prompt = `You are the social media manager for Califnco, a premium Indian water purifier brand.
Write an engaging Instagram post for this product:
- Name: ${product.name}
- Category: ${product.category} (${product.subCategory})
- Price: ₹${product.retailPrice} (MRP ₹${product.mrp})
- Highlights: ${product.shortDescription}
- Key Specs: ${JSON.stringify(product.specs)}

Return STRICT JSON only (no markdown fences) with this shape:
{
  "caption": "2-3 punchy paragraphs with tasteful emojis and clear call-to-action to order via Califnco app",
  "whatsappCaption": "short 2-line punchy WhatsApp Status message with price & CTA",
  "hashtags": ["#Califnco", "...12 to 15 relevant Indian water purifier hashtags"],
  "imagePrompt": "photorealistic lifestyle advertising photography prompt showcasing this exact water purifier product in a bright modern Indian kitchen or office, clean studio lighting, no text"
}`;

  // Option A: Gemini API (Free Tier)
  if (process.env.GEMINI_API_KEY) {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { responseMimeType: 'application/json' },
          }),
        }
      );
      if (res.ok) {
        const data = await res.json();
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
        const parsed = JSON.parse(text.replace(/```json|```/g, '').trim());
        return { ...parsed, provider: 'Gemini 2.0 Flash' };
      }
    } catch (err) {
      console.warn('Gemini caption failed, trying fallback:', err.message);
    }
  }

  // Option B: Groq API (Free Tier — active models)
  if (process.env.GROQ_API_KEY) {
    const groqModels = ['openai/gpt-oss-120b', 'openai/gpt-oss-20b', 'qwen/qwen3.8-27b'];
    for (const model of groqModels) {
      try {
        const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
          },
          body: JSON.stringify({
            model,
            response_format: { type: 'json_object' },
            messages: [{ role: 'user', content: prompt }],
          }),
        });
        if (res.ok) {
          const data = await res.json();
          const text = data.choices?.[0]?.message?.content || '';
          const parsed = JSON.parse(text.replace(/```json|```/g, '').trim());
          return { ...parsed, provider: `Groq (${model})` };
        }
      } catch (err) {
        console.warn(`Groq (${model}) failed:`, err.message);
      }
    }
  }

  // Deterministic high-quality fallback when running dry-run without API keys
  return {
    provider: 'Template Fallback (Add GEMINI_API_KEY or GROQ_API_KEY for live LLM)',
    caption: `💧 Pure Water, Healthier Family! Meet the ${product.name}.\n\n${product.shortDescription} Engineered specifically for Indian water conditions with ${product.warranty}.\n\n✨ Special Launch Price: ₹${product.retailPrice.toLocaleString('en-IN')} (MRP ₹${product.mrp.toLocaleString('en-IN')})\n📲 Order now on the Califnco App — Free Installation & Dealer Wholesale rates available!`,
    whatsappCaption: `💧 Today's Featured Pick: ${product.name} at just ₹${product.retailPrice.toLocaleString('en-IN')}! Order on Califnco App today.`,
    hashtags: [
      '#Califnco',
      '#WaterPurifier',
      '#PureWaterPureLife',
      '#ROWaterPurifier',
      '#HealthyHydration',
      '#CleanDrinkingWater',
      '#IndianHomes',
      '#SmartKitchen',
      '#AlkalineWater',
      '#WaterCareIndia',
      `#${product.category.replace(/\s+/g, '')}`,
    ],
    imagePrompt: `Photorealistic modern advertising photography of ${product.name}, ${product.shortDescription}, bright sunlit contemporary Indian kitchen countertop, crystal clear glass of pure water beside it, crisp commercial product shot, 8k, no text`,
  };
}

async function generateProductImage(imagePrompt, product) {
  const outPath = path.join(OUTPUT_DIR, `daily-${product.id}-${Date.now()}.jpg`);

  // Option A: Hugging Face FLUX.1-schnell ZeroGPU Space (Free Tier, uses HF_API_TOKEN)
  try {
    const headers = { 'Content-Type': 'application/json' };
    if (process.env.HF_API_TOKEN) {
      headers.Authorization = `Bearer ${process.env.HF_API_TOKEN}`;
    }
    const callRes = await fetch(
      'https://black-forest-labs-flux-1-schnell.hf.space/gradio_api/call/infer',
      {
        method: 'POST',
        headers,
        body: JSON.stringify({
          data: [imagePrompt, 0, true, 1024, 1024, 4],
        }),
        signal: AbortSignal.timeout(25000),
      }
    );
    if (callRes.ok) {
      const { event_id } = await callRes.json();
      if (event_id) {
        const sseRes = await fetch(
          `https://black-forest-labs-flux-1-schnell.hf.space/gradio_api/call/infer/${event_id}`,
          { headers, signal: AbortSignal.timeout(60000) }
        );
        if (sseRes.ok) {
          const sseText = await sseRes.text();
          const urlMatch = sseText.match(/https:\/\/black-forest-labs-flux-1-schnell\.hf\.space\/gradio_api\/file=[^"'\s}]+/);
          if (urlMatch) {
            const imgRes = await fetch(urlMatch[0], { headers, signal: AbortSignal.timeout(30000) });
            if (imgRes.ok) {
              const buf = Buffer.from(await imgRes.arrayBuffer());
              if (buf.length > 15000) {
                fs.writeFileSync(outPath, buf);
                return {
                  buffer: buf,
                  filePath: outPath,
                  provider: 'Hugging Face FLUX.1-schnell (ZeroGPU Space)',
                };
              }
            }
          }
        }
      }
    }
  } catch (err) {
    console.warn('HF FLUX Space failed, trying AI Horde:', err.message);
  }

  // Option B: AI Horde Free Open-Source GPU Network (Zero-cost fallback)
  try {
    const startRes = await fetch('https://aihorde.net/api/v2/generate/async', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: '0000000000',
        'Client-Agent': 'CalifncoSocialBot:1.0:califnco.com',
      },
      body: JSON.stringify({
        prompt: imagePrompt,
        params: { width: 512, height: 512, steps: 20, n: 1 },
        models: ['AbsoluteReality', 'Deliberate', 'AlbedoBase XL (SDXL)'],
        nsfw: false,
        r2: true,
      }),
      signal: AbortSignal.timeout(20000),
    });
    if (startRes.ok) {
      const { id } = await startRes.json();
      for (let i = 0; i < 20; i++) {
        await new Promise((r) => setTimeout(r, 3000));
        const check = await fetch(`https://aihorde.net/api/v2/generate/status/${id}`).then((r) => r.json());
        if (check.done && check.generations?.[0]?.img) {
          const imgRes = await fetch(check.generations[0].img);
          if (imgRes.ok) {
            const buf = Buffer.from(await imgRes.arrayBuffer());
            if (buf.length > 10000) {
              fs.writeFileSync(outPath, buf);
              return { buffer: buf, filePath: outPath, provider: 'AI Horde (Free SD/Flux)' };
            }
          }
          break;
        }
      }
    }
  } catch (err) {
    console.warn('AI Horde fallback unavailable:', err.message);
  }

  // Option C: Local studio product photo fallback
  const localStudio = path.resolve(
    ROOT,
    '../admin-panel/public/products',
    product.imageFile
  );
  const buf = fs.readFileSync(localStudio);
  fs.writeFileSync(outPath, buf);
  return { buffer: buf, filePath: outPath, provider: 'Studio Catalog Asset Fallback' };
}

async function uploadToPublicHost(imageBuffer, filename) {
  // Option A: ImgBB (Free API)
  if (process.env.IMGBB_API_KEY) {
    const form = new URLSearchParams();
    form.set('image', imageBuffer.toString('base64'));
    form.set('name', filename.replace(/\.[^.]+$/, ''));

    const res = await fetch(
      `https://api.imgbb.com/1/upload?key=${process.env.IMGBB_API_KEY}`,
      { method: 'POST', body: form }
    );
    if (res.ok) {
      const json = await res.json();
      if (json?.data?.url) return { url: json.data.url, host: 'ImgBB' };
    }
  }

  // Option B: Cloudinary Unsigned Upload (Free Tier)
  if (process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_UPLOAD_PRESET) {
    const form = new FormData();
    form.append('file', `data:image/jpeg;base64,${imageBuffer.toString('base64')}`);
    form.append('upload_preset', process.env.CLOUDINARY_UPLOAD_PRESET);
    const res = await fetch(
      `https://api.cloudinary.com/v1_1/${process.env.CLOUDINARY_CLOUD_NAME}/image/upload`,
      { method: 'POST', body: form }
    );
    if (res.ok) {
      const json = await res.json();
      if (json?.secure_url) return { url: json.secure_url, host: 'Cloudinary' };
    }
  }

  return {
    url: `https://califnco-admin.vercel.app/products/${filename}`,
    host: 'Simulated Public URL (Add IMGBB_API_KEY or CLOUDINARY_* in .env)',
  };
}

async function publishToInstagram(imageUrl, fullCaption) {
  const igUserId = process.env.IG_USER_ID;
  const token = process.env.META_ACCESS_TOKEN;

  if (DRY_RUN || !igUserId || !token) {
    return {
      status: 'Simulated',
      postId: `ig_sim_${Date.now()}`,
      note: 'Provide IG_USER_ID and META_ACCESS_TOKEN in .env for live Instagram publishing.',
    };
  }

  // Step 1: Create media container
  const createRes = await fetch(
    `https://graph.facebook.com/v21.0/${igUserId}/media`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        image_url: imageUrl,
        caption: fullCaption,
        access_token: token,
      }),
    }
  );
  const createData = await createRes.json();
  if (!createRes.ok || !createData.id) {
    throw new Error(`Meta container error: ${JSON.stringify(createData)}`);
  }

  // Wait 6s for Instagram to process remote image
  await new Promise((r) => setTimeout(r, 6000));

  // Step 2: Publish container
  const pubRes = await fetch(
    `https://graph.facebook.com/v21.0/${igUserId}/media_publish`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        creation_id: createData.id,
        access_token: token,
      }),
    }
  );
  const pubData = await pubRes.json();
  if (!pubRes.ok || !pubData.id) {
    throw new Error(`Meta publish error: ${JSON.stringify(pubData)}`);
  }

  return { status: 'Posted', postId: pubData.id };
}

async function postToWhatsAppStatusWaha(imageUrl, whatsappCaption) {
  const baseUrl = process.env.WAHA_BASE_URL;
  const session = process.env.WAHA_SESSION || 'default';
  if (DRY_RUN || !baseUrl) {
    return {
      status: 'Skipped',
      note: 'Start WAHA via docker compose up -d and set WAHA_BASE_URL to post WhatsApp Status.',
    };
  }

  try {
    const headers = { 'Content-Type': 'application/json' };
    if (process.env.WAHA_API_KEY) headers['X-Api-Key'] = process.env.WAHA_API_KEY;

    const res = await fetch(`${baseUrl}/api/${session}/status/image`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        file: { mimetype: 'image/jpeg', url: imageUrl },
        caption: whatsappCaption,
        contacts: null,
      }),
      signal: AbortSignal.timeout(15000),
    });

    if (!res.ok) {
      return { status: 'Failed', note: `WAHA HTTP ${res.status}` };
    }
    return { status: 'Posted' };
  } catch (err) {
    return { status: 'Skipped', note: `WAHA unreachable (${err.message})` };
  }
}

async function logToFirestore(record) {
  const projectId = process.env.FIREBASE_PROJECT_ID;
  if (!projectId || DRY_RUN) return;
  try {
    await fetch(
      `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/automation_logs`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fields: {
            productId: { stringValue: record.productId },
            productName: { stringValue: record.productName },
            imageUrl: { stringValue: record.imageUrl },
            caption: { stringValue: record.caption },
            hashtags: {
              arrayValue: {
                values: record.hashtags.map((h) => ({ stringValue: h })),
              },
            },
            instagramStatus: { stringValue: record.instagramStatus },
            instagramPostId: { stringValue: record.instagramPostId || '' },
            whatsappStatus: { stringValue: record.whatsappStatus },
            executedAt: { stringValue: record.executedAt },
          },
        }),
      }
    );
  } catch (err) {
    console.warn('Optional Firestore log failed:', err.message);
  }
}

async function main() {
  console.log(`\n=== Califnco Daily AI Social Automation (${DRY_RUN ? 'DRY RUN' : 'LIVE'}) ===`);
  const products = JSON.parse(fs.readFileSync(PRODUCTS_PATH, 'utf8'));
  const history = loadHistory();
  const product = pickNextProduct(products, history);
  console.log(`Selected Product: [${product.sku}] ${product.name}`);

  const ai = await generateCaptionAndHashtags(product);
  console.log(`Caption Provider: ${ai.provider}`);

  const img = await generateProductImage(ai.imagePrompt, product);
  console.log(`Image Provider: ${img.provider} -> ${img.filePath}`);

  const hosted = await uploadToPublicHost(img.buffer, product.imageFile);
  console.log(`Image Host: ${hosted.host} -> ${hosted.url}`);

  const fullCaption = `${ai.caption}\n\n${ai.hashtags.join(' ')}`;
  const igResult = await publishToInstagram(hosted.url, fullCaption);
  console.log(`Instagram Result: ${igResult.status} (${igResult.postId})`);

  const waResult = await postToWhatsAppStatusWaha(hosted.url, ai.whatsappCaption);
  console.log(`WhatsApp Status (WAHA): ${waResult.status}`);

  const record = {
    id: `auto-${Date.now()}`,
    productId: product.id,
    productName: product.name,
    imageUrl: hosted.url,
    localImage: img.filePath,
    caption: ai.caption,
    whatsappCaption: ai.whatsappCaption,
    hashtags: ai.hashtags,
    captionProvider: ai.provider,
    imageProvider: img.provider,
    instagramStatus: igResult.status,
    instagramPostId: igResult.postId,
    whatsappStatus: waResult.status,
    executedAt: new Date().toISOString(),
  };

  history.unshift(record);
  fs.writeFileSync(HISTORY_PATH, JSON.stringify(history.slice(0, 100), null, 2));
  await logToFirestore(record);

  console.log('\nPreview Caption:\n', fullCaption);
  console.log('\nSaved run log to:', HISTORY_PATH);
}

main().catch((err) => {
  console.error('Automation failed:', err);
  process.exit(1);
});
