import fs from 'fs';
import path from 'path';

export default async function handler(request, response) {
  try {
    // 1. Read local projects.json file
    const projectsPath = path.join(process.cwd(), 'projects.json');
    if (!fs.existsSync(projectsPath)) {
      return response.status(500).json({ error: 'projects.json file is missing' });
    }
    const projectsFile = fs.readFileSync(projectsPath, 'utf8');
    const projectsData = JSON.parse(projectsFile);

    // Extract projects array
    let projects = projectsData.projects || projectsData;

    // Sort projects alphabetically by name
    projects.sort((a, b) => {
      const nameA = (a.name || '').trim().toLowerCase();
      const nameB = (b.name || '').trim().toLowerCase();
      return nameA.localeCompare(nameB);
    });

    // 2. Read local sort.json configuration file
    const sortPath = path.join(process.cwd(), 'sort.json');
    let customOrder = [];
    if (fs.existsSync(sortPath)) {
      const sortFile = fs.readFileSync(sortPath, 'utf8');
      customOrder = JSON.parse(sortFile);
    }

    // 3. Return both structures to the frontend
    return response.status(200).json({
      projects,
      customOrder
    });
  } catch (error) {
    return response.status(500).json({ error: error.message });
  }
}
