const fs = require('fs');
const path = require('path');

function fixImports(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      fixImports(fullPath);
    } else if (fullPath.endsWith('.js') || fullPath.endsWith('.jsx') || fullPath.endsWith('.tsx')) {
      let content = fs.readFileSync(fullPath, 'utf8');
      
      const originalContent = content;
      
      content = content.replace(/import\s+\{\s*Button\s*\}\s+from\s+['"](?:\.\.\/)+components\/ui\/button['"]/g, "import { Button } from '@/components/ui/button'");
      
      if (originalContent !== content) {
        fs.writeFileSync(fullPath, content);
        console.log('Fixed imports in', fullPath);
      }
    }
  }
}

fixImports(path.join(__dirname, 'app', '(public)'));
console.log('Done');
