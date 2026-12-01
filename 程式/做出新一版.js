// 做出新一版：把目前最新的 時光師-第X版.html 複製成下一版，登記進成品櫃
const fs = require('fs');
const path = require('path');

const cn = ['零','一','二','三','四','五','六','七','八','九','十'];
function cnToNum(s) { return cn.indexOf(s); }
function numToCn(n) { return n < cn.length ? cn[n] : String(n); }

const base = path.resolve(__dirname, '..');
const chengpin = path.join(base, '成品');
const dataFile = path.join(base, '公司', '公司資料.json');

const files = fs.readdirSync(chengpin);
const versions = files
  .map(f => {
    const m = f.match(/^時光師-第(.+)版\.html$/);
    if (!m) return null;
    const n = cnToNum(m[1]);
    if (n < 0) return null;
    return { name: f, n: n };
  })
  .filter(Boolean)
  .sort((a, b) => a.n - b.n);

if (versions.length === 0) {
  console.log('找不到任何版本，請先建立 時光師-第一版.html');
  process.exit(1);
}

const latest = versions[versions.length - 1];
const nextN = latest.n + 1;
const nextCn = numToCn(nextN);
const nextName = `時光師-第${nextCn}版.html`;
const srcPath = path.join(chengpin, latest.name);
const dstPath = path.join(chengpin, nextName);

fs.copyFileSync(srcPath, dstPath);

const data = JSON.parse(fs.readFileSync(dataFile, 'utf8'));
data.成品 = data.成品 || [];
data.成品.push({
  名稱: `時光師-第${nextCn}版`,
  檔案: `成品/${nextName}`,
  版本: nextN,
  說明: `由第 ${cn[latest.n]} 版複製而來，待老闆審核文本內容後定稿。`
});
fs.writeFileSync(dataFile, JSON.stringify(data, null, 2), 'utf8');

console.log(`做好了：${nextName}（從 ${latest.name} 複製，已登記進成品櫃）`);