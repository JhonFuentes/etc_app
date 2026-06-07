const fs = require('fs');
const path = require('path');

function replaceColors(dir) {
    const files = fs.readdirSync(dir);
    for (const file of files) {
        const fullPath = path.join(dir, file);
        if (fs.statSync(fullPath).isDirectory()) {
            replaceColors(fullPath);
        } else if (fullPath.endsWith('.jsx') || fullPath.endsWith('.js')) {
            let content = fs.readFileSync(fullPath, 'utf8');
            let original = content;
            
            content = content.replace(/#f1f5f9/g, 'var(--bg-secondary)');
            content = content.replace(/#e2e8f0/g, 'var(--border-color)');
            content = content.replace(/#f8fafc/g, 'var(--bg-color)');
            content = content.replace(/#fff/g, 'var(--surface)');
            content = content.replace(/background:\s*'white'/g, "background: 'var(--surface)'");
            content = content.replace(/backgroundColor:\s*'white'/g, "backgroundColor: 'var(--surface)'");
            
            if (content !== original) {
                fs.writeFileSync(fullPath, content, 'utf8');
                console.log('Updated: ' + fullPath);
            }
        }
    }
}

replaceColors('./src');
