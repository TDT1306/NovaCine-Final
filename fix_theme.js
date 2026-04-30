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
            
            // Replace hardcoded dark backgrounds that don't have light variants
            // Note: need to be careful not to replace already correct ones like 'bg-white dark:bg-[#0a0a0a]'
            // But if we just replace 'bg-[#0a0a0a]' with 'bg-gray-50 dark:bg-[#0a0a0a]' everywhere, 
            // it might end up as 'bg-white dark:bg-gray-50 dark:bg-[#0a0a0a]'.
            // Better to use regex.
            
            content = content.replace(/(?<!dark:)bg-\[\#0a0a0a\]/g, 'bg-gray-50 dark:bg-[#0a0a0a]');
            content = content.replace(/(?<!dark:)bg-\[\#141414\]/g, 'bg-white dark:bg-[#141414]');
            content = content.replace(/(?<!dark:)bg-\[\#050505\]/g, 'bg-gray-100 dark:bg-[#050505]');
            
            // Fix text colors too if hardcoded to text-white without dark:text-white
            // content = content.replace(/(?<!dark:)text-white/g, 'text-gray-900 dark:text-white');
            
            if (content !== original) {
                fs.writeFileSync(fullPath, content);
                console.log('Updated:', fullPath);
            }
        }
    }
}

replaceInDir(path.join(__dirname, 'frontend/src'));
console.log('Done');
