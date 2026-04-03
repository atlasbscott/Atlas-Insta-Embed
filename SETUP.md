# Atlas Insta Embed — Setup Guide

## 1. Create a Facebook/Instagram App

1. Go to [developers.facebook.com/apps](https://developers.facebook.com/apps/)
2. Click **Create App** → Choose **Business** type
3. Name it something like "Atlas Insta Embed"
4. Once created, go to **App Settings > Basic** and copy:
   - **App ID**
   - **App Secret**
5. Under **Add Products**, add **Facebook Login for Business**
6. In Facebook Login settings, add this to **Valid OAuth Redirect URIs**:
   ```
   http://localhost:3000/auth/callback
   ```
   (Replace with your production URL when deploying)

## 2. Configure Environment

```bash
cp .env.example .env
```

Edit `.env` and fill in your App ID and App Secret:
```
INSTAGRAM_APP_ID=123456789
INSTAGRAM_APP_SECRET=abc123def456
```

## 3. Install & Run

```bash
npm install
npm run dev
```

The server starts at `http://localhost:3000`.

## 4. Connect Your Instagram Account

1. Open `http://localhost:3000/auth` in your browser
2. Log in with Facebook and authorize the app
3. Grant access to your Instagram Business/Creator account
4. You'll be redirected back with a success message

## 5. Preview

Visit `http://localhost:3000/demo` to see your feed rendered with the widget.

## 6. Embed in Your Website

Add this to any HTML page:

```html
<!-- Atlas Insta Embed -->
<div
  data-atlas-insta
  data-api="http://localhost:3000"
  data-limit="9"
  data-cols="3"
  data-gap="4px"
  data-radius="8px"
></div>
<script src="http://localhost:3000/widget/widget.js"></script>
```

Replace `http://localhost:3000` with your production server URL when deployed.

## Configuration Options

| Attribute        | Default | Description                                    |
|-----------------|---------|------------------------------------------------|
| `data-api`      | —       | Your server URL (required)                     |
| `data-limit`    | 12      | Number of posts to show (max 50)               |
| `data-cols`     | 3       | Number of grid columns                         |
| `data-gap`      | 4px     | Gap between grid items                         |
| `data-radius`   | 0px     | Border radius of items                         |
| `data-captions` | true    | Show captions on hover                         |
| `data-stats`    | true    | Show likes/comments on hover                   |
| `data-lightbox` | true    | Open in lightbox (false = link to Instagram)   |

## Token Refresh

Tokens expire after 60 days. To refresh:
```
GET http://localhost:3000/api/refresh-token
```

Set up a cron job or reminder to hit this endpoint before expiration.

## Deploying to Production

For deployment, you can use any Node.js hosting:
- **Railway** / **Render** / **Fly.io** — easy Node.js deploys
- **VPS** — run with `pm2 start server/index.js`
- **Vercel** — would need to convert to serverless functions

Remember to:
1. Update `BASE_URL` in `.env` to your production domain
2. Update the OAuth redirect URI in your Facebook app settings
3. Use HTTPS in production
