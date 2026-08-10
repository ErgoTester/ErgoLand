export default async function handler(request, response) {
  const targetUrl = process.env.API_URL;

  if (!targetUrl) {
    return response.status(500).json({ error: 'API_URL environment variable is not set' });
  }

  try {
    const upstreamRes = await fetch(targetUrl);
    if (!upstreamRes.ok) {
      throw new Error('Failed to fetch from remote source');
    }
    const data = await upstreamRes.json();
    return response.status(200).json(data);
  } catch (error) {
    return response.status(500).json({ error: error.message });
  }
}
