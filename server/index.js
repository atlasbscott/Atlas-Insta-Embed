require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const BASE_URL = process.env.BASE_URL || `http://localhost:${PORT}`;

// Allow cross-origin requests (so the widget works on any site)
app.use(cors());

// Serve the widget files
app.use('/widget', express.static(path.join(__dirname, '..', 'widget')));

// Serve the demo page
app.use('/demo', express.static(path.join(__dirname, '..', 'demo')));

// ─── Image Proxy (avoids CORS/referrer issues with Instagram CDN) ────────
app.get('/api/image', async (req, res) => {
  const imageUrl = req.query.url;
  if (!imageUrl || !imageUrl.includes('cdninstagram.com')) {
    return res.status(400).send('Invalid image URL');
  }

  try {
    const imgRes = await fetch(imageUrl);
    if (!imgRes.ok) {
      return res.status(imgRes.status).send('Failed to fetch image');
    }

    const contentType = imgRes.headers.get('content-type');
    res.set('Content-Type', contentType);
    res.set('Cache-Control', 'public, max-age=86400'); // Cache 24h

    const buffer = await imgRes.arrayBuffer();
    res.send(Buffer.from(buffer));
  } catch (err) {
    res.status(500).send('Image proxy error');
  }
});

// ─── API: Fetch Instagram Feed ───────────────────────────────────────────

// In-memory cache
let feedCache = { data: null, timestamp: 0 };
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

app.get('/api/feed', async (req, res) => {
  const limit = Math.min(parseInt(req.query.limit) || 12, 50);
  const token = process.env.INSTAGRAM_ACCESS_TOKEN;

  if (!token) {
    return res.status(401).json({
      error: 'No access token configured',
      message: 'Add INSTAGRAM_ACCESS_TOKEN to your .env file',
    });
  }

  // Return cached data if fresh
  if (feedCache.data && (Date.now() - feedCache.timestamp) < CACHE_DURATION) {
    return res.json({ posts: feedCache.data.slice(0, limit), cached: true });
  }

  try {
    // Fetch media using Instagram Graph API
    const mediaUrl = `https://graph.instagram.com/me/media`
      + `?fields=id,caption,media_type,media_url,thumbnail_url,permalink,timestamp`
      + `&limit=50`
      + `&access_token=${token}`;

    const mediaRes = await fetch(mediaUrl);
    const mediaData = await mediaRes.json();

    if (mediaData.error) {
      console.error('Instagram API error:', mediaData.error);
      return res.status(400).json({ error: mediaData.error });
    }

    const proxyUrl = (url) => url ? `/api/image?url=${encodeURIComponent(url)}` : null;

    const posts = (mediaData.data || []).map(post => ({
      id: post.id,
      caption: post.caption || '',
      type: post.media_type,
      image: proxyUrl(post.media_type === 'VIDEO' ? post.thumbnail_url : post.media_url),
      video: post.media_type === 'VIDEO' ? proxyUrl(post.media_url) : null,
      permalink: post.permalink,
      timestamp: post.timestamp,
    }));

    // Update cache
    feedCache = { data: posts, timestamp: Date.now() };

    res.json({ posts: posts.slice(0, limit) });
  } catch (err) {
    console.error('Feed error:', err);
    res.status(500).json({ error: 'Failed to fetch feed', details: err.message });
  }
});

// ─── API: Refresh Token ──────────────────────────────────────────────────
app.get('/api/refresh-token', async (req, res) => {
  const token = process.env.INSTAGRAM_ACCESS_TOKEN;
  if (!token) {
    return res.status(401).json({ error: 'No token configured' });
  }

  try {
    const refreshUrl = `https://graph.instagram.com/refresh_access_token`
      + `?grant_type=ig_refresh_token`
      + `&access_token=${token}`;

    const refreshRes = await fetch(refreshUrl);
    const refreshData = await refreshRes.json();

    if (refreshData.error) {
      return res.status(400).json({ error: refreshData.error });
    }

    // Note: You'll need to manually update the .env file with the new token
    res.json({
      message: 'Token refreshed — update your .env with the new token',
      new_token: refreshData.access_token,
      expires_in_days: Math.round(refreshData.expires_in / 86400),
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to refresh token', details: err.message });
  }
});

// ─── Health / Status ─────────────────────────────────────────────────────
app.get('/api/status', (req, res) => {
  res.json({
    authenticated: !!process.env.INSTAGRAM_ACCESS_TOKEN,
    cacheAge: feedCache.timestamp ? Math.round((Date.now() - feedCache.timestamp) / 1000) + 's' : null,
  });
});

// ─── Start Server ────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n🟣 Atlas Insta Embed Server`);
  console.log(`  → Server:  ${BASE_URL}`);
  console.log(`  → Demo:    ${BASE_URL}/demo`);
  console.log(`  → API:     ${BASE_URL}/api/feed`);
  console.log(`  → Status:  ${BASE_URL}/api/status\n`);
});
