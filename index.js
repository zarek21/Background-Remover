const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const { removeBackground } = require('@imgly/background-removal-node');
const chokidar = require('chokidar');

const INPUT_DIR = path.join(__dirname, 'input');
const OUTPUT_DIR = path.join(__dirname, 'output');
const SUPPORTED_EXTENSIONS = ['.png', '.jpg', '.jpeg', '.webp', '.bmp', '.tiff'];

// Ensure input and output folders exist
if (!fs.existsSync(INPUT_DIR)) {
    fs.mkdirSync(INPUT_DIR, { recursive: true });
}
if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
}

// Set to track files currently being processed to avoid duplicate processing
const processingQueue = new Set();

/**
 * Check if a file has a supported image extension
 */
function isSupportedImage(filePath) {
    const ext = path.extname(filePath).toLowerCase();
    return SUPPORTED_EXTENSIONS.includes(ext);
}

function getMimeType(filePath) {
    const ext = path.extname(filePath).toLowerCase();
    switch (ext) {
        case '.jpg':
        case '.jpeg': return 'image/jpeg';
        case '.png': return 'image/png';
        case '.webp': return 'image/webp';
        case '.bmp': return 'image/bmp';
        case '.tiff': return 'image/tiff';
        default: return 'image/png';
    }
}

/**
 * Remove background from an image file
 */
async function processImage(filePath) {
    const fileName = path.basename(filePath);
    const fileBaseName = path.basename(filePath, path.extname(filePath));
    const outputPath = path.join(OUTPUT_DIR, `${fileBaseName}.png`);

    if (processingQueue.has(filePath)) {
        return;
    }

    processingQueue.add(filePath);
    console.log(`\n📷 Procesando: ${fileName}...`);

    try {
        const startTime = Date.now();
        let lastProgressPercent = -1;

        // Read image file into Buffer & create Blob with correct MIME type
        // This solves Windows drive letter path issues ("Unsupported protocol: c:")
        const imageBuffer = fs.readFileSync(filePath);
        const imageBlob = new Blob([imageBuffer], { type: getMimeType(filePath) });

        const blob = await removeBackground(imageBlob, {
            progress: (key, current, total) => {
                if (total > 0) {
                    const percent = Math.round((current / total) * 100);
                    if (percent !== lastProgressPercent && percent % 20 === 0) {
                        lastProgressPercent = percent;
                        console.log(`   ⏳ [${key}] Progress: ${percent}%`);
                    }
                }
            }
        });

        const arrayBuffer = await blob.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);

        fs.writeFileSync(outputPath, buffer);
        const duration = ((Date.now() - startTime) / 1000).toFixed(2);
        console.log(`✅ Fondo eliminado exitosamente! Saved in output/${fileBaseName}.png (${duration}s)`);
    } catch (error) {
        console.error(`❌ Error procesando ${fileName}:`, error.message);
    } finally {
        processingQueue.delete(filePath);
    }
}

/**
 * Process all images in the input directory
 */
async function processAllImages() {
    console.log(`🔍 Buscando imágenes en: ${INPUT_DIR}`);
    const files = fs.readdirSync(INPUT_DIR);
    const imageFiles = files.filter(file => isSupportedImage(file));

    if (imageFiles.length === 0) {
        console.log(`ℹ️ No se encontraron imágenes en la carpeta 'input'.`);
        console.log(`👉 Coloca imágenes (.png, .jpg, .jpeg, .webp, etc.) dentro de la carpeta 'input'.`);
        return;
    }

    console.log(`🚀 Se encontraron ${imageFiles.length} imagen(es) para procesar.`);

    for (const file of imageFiles) {
        const fullPath = path.join(INPUT_DIR, file);
        await processImage(fullPath);
    }

    console.log(`\n🎉 ¡Proceso completado para todas las imágenes!`);
}

/**
 * Watch mode: continuously monitor input folder for new images
 */
function watchFolder() {
    console.log(`👀 Modo observación activo. Escuchando cambios en: ${INPUT_DIR}`);
    console.log(`👉 Coloca cualquier imagen en la carpeta 'input' y se procesará automáticamente.\n`);

    const watcher = chokidar.watch(INPUT_DIR, {
        ignored: /(^|[\/\\])\../, // ignore dotfiles
        persistent: true,
        awaitWriteFinish: {
            stabilityThreshold: 1000,
            pollInterval: 100
        }
    });

    watcher.on('add', async (filePath) => {
        if (isSupportedImage(filePath)) {
            await processImage(filePath);
        }
    });
}

// Main CLI logic
const args = process.argv.slice(2);
const isWatchMode = args.includes('--watch') || args.includes('-w');

console.log(`==========================================`);
console.log(`✨ Removedor de Fondos con @imgly/background-removal ✨`);
console.log(`==========================================`);

if (isWatchMode) {
    watchFolder();
} else {
    processAllImages().then(() => {
        console.log(`\n💡 Tip: Puedes ejecutar "npm run watch" para procesar imágenes automáticamente apenas las agregues.`);
    });
}
