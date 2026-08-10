import fs from 'fs';
import path from 'path';

export default async function handler(request, response) {
  try {
    // 1. Fetch remote projects data
    const targetUrl = process.env.API_URL;
    if (!targetUrl) {
      return response.status(500).json({ error: 'API_URL environment variable is not set' });
    }

    const upstreamRes = await fetch(targetUrl);
    if (!upstreamRes.ok) {
      throw new Error('Failed to fetch from remote source');
    }
    const projects = await upstreamRes.json();

    // 2. Read local sort.json configuration file
    const sortPath = path.join(process.cwd(), 'sort.json');
    let customOrder = [];
    if (fs.existsSync(sortPath)) {
      const sortFile = fs.readFileSync(sortPath, 'utf8');
      customOrder = JSON.parse(sortFile);
    }

    // 3. Return both to the frontend
    return response.status(250).json({
      projects,
      customOrder
    });
  } catch (error) {
    return response.status(500).json({ error: error.message });
  }
}
