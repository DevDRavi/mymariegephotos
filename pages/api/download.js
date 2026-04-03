// Proxy download so browser triggers save-as instead of opening the image
export default async function handler(req, res) {
  const { url, name } = req.query;
  if (!url) return res.status(400).json({ error: 'No url' });

  const response = await fetch(url);
  const buffer = await response.arrayBuffer();

  res.setHeader('Content-Type', 'image/jpeg');
  res.setHeader('Content-Disposition', `attachment; filename="${name || 'photo'}.jpg"`);
  res.send(Buffer.from(buffer));
}
