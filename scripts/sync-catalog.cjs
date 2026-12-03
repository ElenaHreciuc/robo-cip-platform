const fs=require('node:fs');const path=require('node:path');const catalog=require('../activity-catalog');
fs.writeFileSync(path.join(__dirname,'../missions.json'),JSON.stringify(catalog.missions(),null,2)+'\n');
console.log('Synchronized '+catalog.items.length+' public missions.');
