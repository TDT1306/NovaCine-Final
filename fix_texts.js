const fs = require('fs');
const path = require('path');

function replaceInDir(dir) {
    const files = fs.readdirSync(dir);
    for (const file of files) {
        const fullPath = path.join(dir, file);
        const stat = fs.statSync(fullPath);
        if (stat.isDirectory()) {
            replaceInDir(fullPath);
        } else if (fullPath.endsWith('.jsx')) {
            let content = fs.readFileSync(fullPath, 'utf8');
            let original = content;
            
            // Fix text-white
            content = content.replace(/(?<!dark:)text-white/g, 'text-gray-900 dark:text-white');
            
            // Fix border-white/10 and /5 to be visible in light mode
            content = content.replace(/(?<!dark:)border-white\/10/g, 'border-gray-200 dark:border-white/10');
            content = content.replace(/(?<!dark:)border-white\/5/g, 'border-gray-100 dark:border-white/5');
            
            // Fix bg-white/5 to bg-gray-100 dark:bg-white/5
            content = content.replace(/(?<!dark:)bg-white\/5/g, 'bg-gray-100 dark:bg-white/5');
            // Fix bg-white/10
            content = content.replace(/(?<!dark:)bg-white\/10/g, 'bg-gray-200 dark:bg-white/10');
            
            // Fix text-gray-400
            content = content.replace(/(?<!dark:)text-gray-400/g, 'text-gray-600 dark:text-gray-400');
            
            if (content !== original) {
                fs.writeFileSync(fullPath, content);
                console.log('Updated texts:', fullPath);
            }
        }
    }
}

replaceInDir(path.join(__dirname, 'frontend/src'));
console.log('Done fixing texts');
