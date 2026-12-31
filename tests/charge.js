/* Charge les scripts du site dans Node, comme le ferait la page (portée globale commune). */
const fs = require('fs'), vm = require('vm'), path = require('path');
module.exports = (code, extra = []) => vm.runInThisContext(['geo', 'view3d', 'cols', 'fig', 'pieces', 'pdf', 'traces', 'modeles', ...extra].map(f => fs.readFileSync(path.join(__dirname, '..', 'js', f + '.js'), 'utf8')).join('\n') + '\n' + code);
