// Stitches src/*.js (in filename order) into the single-file game at game/index.html.
// Usage: node build.js
const fs = require('fs'), path = require('path');
const src = path.join(__dirname, 'src');
const files = fs.readdirSync(src).filter(f => f.endsWith('.js')).sort();
const js = files.map(f => fs.readFileSync(path.join(src, f), 'utf8')).join('\n');
new Function(js.replace(/document\.getElementById/g, 'document.getElementById')); // syntax check only
const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">
<meta name="theme-color" content="#070618">
<title>HEXFALL - the night the stars fell</title>
<style>
html,body{margin:0;height:100%;background:#070618;overflow:hidden;overscroll-behavior:none}
canvas{display:block;width:100vw;height:100vh;height:100dvh;touch-action:none;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none;outline:none}
</style>
</head>
<body>
<canvas id="c"></canvas>
<script>
(function(){
'use strict';
${js}
})();
</script>
</body>
</html>
`;
fs.writeFileSync(path.join(__dirname, 'game', 'index.html'), html);
console.log('built game/index.html from ' + files.length + ' files, ' + (html.length / 1024).toFixed(0) + ' KB');
