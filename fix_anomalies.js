const fs = require('fs');
const path = require('path');

function fixAnomalies(dir) {
    const files = fs.readdirSync(dir);
    for (const file of files) {
        const fullPath = path.join(dir, file);
        const stat = fs.statSync(fullPath);
        if (stat.isDirectory()) {
            fixAnomalies(fullPath);
        } else if (fullPath.endsWith('.jsx')) {
            let content = fs.readFileSync(fullPath, 'utf8');
            let original = content;
            
            // Fix double darks or incorrect hover applications
            content = content.replace(/dark:hover:bg-gray-100 dark:bg-white\/5/g, 'dark:hover:bg-white/5');
            content = content.replace(/dark:bg-gray-100 dark:bg-white\/5/g, 'dark:bg-white/5');
            content = content.replace(/hover:bg-gray-100 dark:bg-white\/5/g, 'hover:bg-gray-100 dark:hover:bg-white/5');
            
            content = content.replace(/dark:hover:bg-gray-200 dark:bg-white\/10/g, 'dark:hover:bg-white/10');
            content = content.replace(/hover:bg-gray-200 dark:bg-white\/10/g, 'hover:bg-gray-200 dark:hover:bg-white/10');
            
            content = content.replace(/dark:text-gray-900 dark:text-white/g, 'dark:text-white');
            content = content.replace(/hover:text-gray-900 dark:text-white/g, 'hover:text-gray-900 dark:hover:text-white');
            
            content = content.replace(/dark:bg-gray-50 dark:bg-\[\#0a0a0a\]/g, 'dark:bg-[#0a0a0a]');
            content = content.replace(/dark:bg-gray-100 dark:bg-\[\#050505\]/g, 'dark:bg-[#050505]');
            content = content.replace(/dark:bg-white dark:bg-\[\#141414\]/g, 'dark:bg-[#141414]');
            
            if (content !== original) {
                fs.writeFileSync(fullPath, content);
                console.log('Fixed anomalies in:', fullPath);
            }
        }
    }
}

fixAnomalies(path.join(__dirname, 'frontend/src'));
console.log('Done fixing anomalies');
