const fs = require('fs');
const path = require('path');

class SingleFileBuilder {
    constructor() {
        this.baseDir = __dirname;
        this.srcDir = path.join(this.baseDir, 'src');
        this.distDir = path.join(this.baseDir, 'dist');
        this.outputFile = path.join(this.distDir, 'marking-sheet.html');
    }

    build() {
        console.log('🔨 Building single HTML file...');

        try {
            // Ensure dist directory exists
            if (!fs.existsSync(this.distDir)) {
                fs.mkdirSync(this.distDir, { recursive: true });
            }

            // Read the main HTML file
            const htmlContent = fs.readFileSync(path.join(this.baseDir, 'index.html'), 'utf8');

            // Process the HTML and inline all assets
            const processedHtml = this.processHtml(htmlContent);

            // Write the final file
            fs.writeFileSync(this.outputFile, processedHtml);

            console.log(`✅ Build complete! Single file created at: ${this.outputFile}`);
            console.log(`📁 File size: ${this.getFileSize(this.outputFile)}`);

        } catch (error) {
            console.error('❌ Build failed:', error.message);
            process.exit(1);
        }
    }

    processHtml(html) {
        let processed = html;

        // Inline CSS files
        processed = this.inlineCSS(processed);

        // Inline JavaScript files (except external CDN)
        processed = this.inlineJS(processed);

        // Update the title and add build info
        processed = this.addBuildInfo(processed);

        // Minify if needed (basic cleanup)
        processed = this.basicCleanup(processed);

        return processed;
    }

    inlineCSS(html) {
        const cssLinkRegex = /<link[^>]*rel="stylesheet"[^>]*href="([^"]*)"[^>]*>/g;
        let match;
        let processed = html;

        while ((match = cssLinkRegex.exec(html)) !== null) {
            const cssPath = match[1];

            // Skip external URLs
            if (cssPath.startsWith('http') || cssPath.startsWith('//')) {
                continue;
            }

            try {
                const fullPath = path.join(this.baseDir, cssPath);
                const cssContent = fs.readFileSync(fullPath, 'utf8');
                const inlineCSS = `<style>\n${cssContent}\n</style>`;

                processed = processed.replace(match[0], inlineCSS);
                console.log(`📝 Inlined CSS: ${cssPath}`);
            } catch (error) {
                console.warn(`⚠️  Could not inline CSS: ${cssPath} - ${error.message}`);
            }
        }

        return processed;
    }

    inlineJS(html) {
        const jsScriptRegex = /<script[^>]*src="([^"]*)"[^>]*><\/script>/g;
        let match;
        let processed = html;

        while ((match = jsScriptRegex.exec(html)) !== null) {
            const jsPath = match[1];

            // Skip external URLs (like CDN libraries)
            if (jsPath.startsWith('http') || jsPath.startsWith('//')) {
                continue;
            }

            try {
                const fullPath = path.join(this.baseDir, jsPath);
                const jsContent = fs.readFileSync(fullPath, 'utf8');
                const inlineJS = `<script>\n${jsContent}\n</script>`;

                processed = processed.replace(match[0], inlineJS);
                console.log(`📝 Inlined JS: ${jsPath}`);
            } catch (error) {
                console.warn(`⚠️  Could not inline JS: ${jsPath} - ${error.message}`);
            }
        }

        return processed;
    }

    addBuildInfo(html) {
        const buildDate = new Date().toISOString();
        const buildInfo = `
<!--
    Marking Sheet Generator - Single File Build
    Generated: ${buildDate}
    Original project: https://github.com/your-repo/marking-sheet-generator
-->`;

        // Add build info after the opening HTML tag
        return html.replace('<html lang="en">', `<html lang="en">\n${buildInfo}`);
    }

    basicCleanup(html) {
        // Remove development comments and clean up whitespace
        let cleaned = html;

        // Remove development-specific comments
        cleaned = cleaned.replace(/<!--\s*.*?-->/gs, '');

        // Remove excessive whitespace (but preserve formatting in style/script tags)
        cleaned = cleaned.replace(/\n\s*\n/g, '\n');

        // Update meta description for standalone file
        cleaned = cleaned.replace(
            /<meta name="viewport"[^>]*>/,
            '<meta name="viewport" content="width=device-width, initial-scale=1.0">\n    <meta name="description" content="Marking Sheet Generator for Ontario Curriculum (KTCA) - Standalone HTML Application">'
        );

        return cleaned;
    }

    getFileSize(filePath) {
        const stats = fs.statSync(filePath);
        const bytes = stats.size;

        if (bytes === 0) return '0 Bytes';

        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));

        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }
}

// Run the build
const builder = new SingleFileBuilder();
builder.build();