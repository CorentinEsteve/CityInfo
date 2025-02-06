export default function handler(req, res) {
  res.setHeader('Content-Type', 'text/plain');
  res.write(`User-agent: *
Allow: /

# Sitemaps
Sitemap: https://cityinfo.fr/sitemap.xml`);
  res.end();
} 