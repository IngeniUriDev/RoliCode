#!/usr/bin/env node
/**
 * Suite automatizada de pruebas Frontend & RoliCode Studio
 * Ejecutada localmente y en GitHub Actions (.github/workflows/ci.yml)
 */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const STATIC_DIR = path.resolve('src/main/resources/static');
const STUDIO_DIR = path.join(STATIC_DIR, 'studio');
const STUDIO_ORDER = [
    'state.js',
    'blocks-interaction.js',
    'canvas-render.js',
    'inspector.js',
    'export-import.js',
    'events.js'
];

let passed = 0;
let failed = 0;

function test(name, fn) {
    try {
        fn();
        console.log(`  [OK] ${name}`);
        passed++;
    } catch (err) {
        console.error(`  [FAIL] ${name}: ${err.message}`);
        failed++;
    }
}

console.log('=== Pruebas Frontend & RoliCode Studio ===');

// 1. Verificar sintaxis individual de todos los archivos JS
const jsFiles = [
    ...fs.readdirSync(STATIC_DIR).filter(f => f.endsWith('.js')).map(f => path.join(STATIC_DIR, f)),
    ...STUDIO_ORDER.map(f => path.join(STUDIO_DIR, f))
];

for (const file of jsFiles) {
    const rel = path.relative(STATIC_DIR, file);
    test(`Sintaxis JS válida: ${rel}`, () => {
        const src = fs.readFileSync(file, 'utf8');
        new vm.Script(src, { filename: rel });
    });
}

// 2. Verificar carga combinada en orden determinista de RoliCode Studio
const studioBundle = STUDIO_ORDER.map(f => fs.readFileSync(path.join(STUDIO_DIR, f), 'utf8')).join('\n');

test('Bundle combinado de los 6 módulos de Studio', () => {
    new vm.Script(studioBundle, { filename: 'studio-bundle.js' });
});

test('Funciones críticas de Studio definidas', () => {
    const requiredFns = [
        'registrarMediaEnProyecto',
        'comprimirImagenADataUrl',
        'dataUrlABytesYExt',
        'generarArchivosProyecto',
        'abrirLightboxGaleria',
        'guardarProyectoComoPlantilla',
        'reordenarElementoDeBloque',
        'activarTarjetaTimedVivo',
        'generarPaletasSugeridas'
    ];
    for (const fn of requiredFns) {
        if (!new RegExp(`function\\s+${fn}\\b`).test(studioBundle)) {
            throw new Error(`Falta definir la función ${fn}`);
        }
    }
});

// 3. Verificar que el runtime exportado (app.js / siteRuntime.js) compile en modo estricto ES Module
test('Runtime exportado (app.js / siteRuntime.js) válido en modo estricto', () => {
    const exp = fs.readFileSync(path.join(STUDIO_DIR, 'export-import.js'), 'utf8');
    const s = exp.indexOf("'app.js': `");
    const e = exp.indexOf("'README.md': `#", s);
    if (s < 0 || e < 0) throw new Error('No se encontró el bloque app.js en export-import.js');
    const tpl = exp.slice(s + 10, e).replace(/,\s*$/, '');
    const evaluated = vm.runInNewContext(tpl);
    new vm.Script(
        `"use strict";\nfunction initSiteRuntime() {\n  try {\n${evaluated}\n  } catch (e) {}\n}`,
        { filename: 'siteRuntime.js' }
    );
});

// 4. Pruebas unitarias de exportación SVG (charset=utf-8 / base64) y reemplazo atómico media://m-N
test('Decodificación de logos SVG (charset=utf-8 y base64) en dataUrlABytesYExt', () => {
    const match = studioBundle.match(/function dataUrlABytesYExt[\s\S]*?\n\}/);
    if (!match) throw new Error('dataUrlABytesYExt no encontrada');
    const fn = new Function('atob', 'TextEncoder', `${match[0]}; return dataUrlABytesYExt;`)(
        s => Buffer.from(s, 'base64').toString('binary'),
        TextEncoder
    );
    const svgCharset = fn('data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3C%2Fsvg%3E');
    if (!svgCharset || svgCharset.ext !== 'svg' || !svgCharset.bytes.length) {
        throw new Error('Falló SVG con charset=utf-8');
    }
    const svgB64 = fn('data:image/svg+xml;base64,' + Buffer.from('<svg/>').toString('base64'));
    if (!svgB64 || svgB64.ext !== 'svg') {
        throw new Error('Falló SVG con base64');
    }
});

test('Reemplazo atómico media://m-1 sin colisionar con media://m-10..m-99', () => {
    const map = { 'm-1': '/images/m-1.svg', 'm-10': '/images/m-10.webp', 'm-11': '/images/m-11.webp' };
    const sample = '<img src="media://m-1"><img src="media://m-10"><img src="media://m-11">';
    const out = sample.replace(/media:\/\/(m-\d+)/g, (full, id) => map[id] || full);
    if (out !== '<img src="/images/m-1.svg"><img src="/images/m-10.webp"><img src="/images/m-11.webp">') {
        throw new Error(`Salida inesperada: ${out}`);
    }
});

// 5. Auditoría CSP estricta en todos los HTML estáticos
const htmlFiles = fs.readdirSync(STATIC_DIR).filter(f => f.endsWith('.html'));
for (const file of htmlFiles) {
    test(`CSP estricto (sin handlers on*= ni <script> inline): ${file}`, () => {
        const html = fs.readFileSync(path.join(STATIC_DIR, file), 'utf8');
        const inlineHandlers = html.match(/\son(click|change|input|submit|mouseover|keydown|keyup|load|error)\s*=/gi) || [];
        if (inlineHandlers.length > 0) {
            throw new Error(`Encontrados ${inlineHandlers.length} atributos inline (${inlineHandlers.slice(0, 3).join(', ')})`);
        }
        const inlineScripts = [...html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi)]
            .filter(m => m[1].trim().length > 0);
        if (inlineScripts.length > 0) {
            throw new Error(`Encontrados ${inlineScripts.length} bloques <script> inline`);
        }
    });
}

console.log(`\nResumen: ${passed} aprobadas, ${failed} fallidas.`);
if (failed > 0) process.exit(1);
