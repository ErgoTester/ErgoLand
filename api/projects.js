import fs from 'fs';
import path from 'path';

export default async function handler(request, response) {
  try {
    const configPath = path.join(process.cwd(), 'config.json');
    const configFile = fs.readFileSync(configPath, 'utf8');
    const config = JSON.parse(configFile);
    
    const targetUrl = config.apiUrl;

    if (!targetUrl) {
      return response.status(500).json({ error: 'apiUrl not found in config.json' });
    }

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
