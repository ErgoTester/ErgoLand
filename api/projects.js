import fs from 'fs';
import path from 'path';

export default async function handler(request, response) {
  try {
    // 1. Read config.json to get the API URL
    const configPath = path.join(process.cwd(), 'config.json');
    if (!fs.existsSync(configPath)) {
      return response.status(500).json({ error: 'config.json file is missing' });
    }
    
    const configFile = fs.readFileSync(configPath, 'utf8');
    const config = JSON.parse(configFile);
    const targetUrl = config.apiUrl;

    if (!targetUrl) {
      return response.status(500).json({ error: 'apiUrl not found inside config.json' });
    }

    // 2. Fetch remote projects data
    const upstreamRes = await fetch(targetUrl);
    if (!upstreamRes.ok) {
      throw new Error('Failed to fetch from remote source');
    }
    const projects = await upstreamRes.json();

    // 3. Read local sort.json configuration file
    const sortPath = path.join(process.cwd(), 'sort.json');
    let customOrder = [];
    if (fs.existsSync(sortPath)) {
      const sortFile = fs.readFileSync(sortPath, 'utf8');
      customOrder = JSON.parse(sortFile);
    }

    // 4. Return both to the frontend (Fixed status code from 250 to 200)
    return response.status(200).json({
      projects,
      customOrder
    });
  } catch (error) {
    return response.status(500).json({ error: error.message });
  }
}
