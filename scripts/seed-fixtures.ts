import fs from 'fs';
import path from 'path';

const DATA_DIR = process.env.DATA_DIR || '/data';
const demoDir = path.join(DATA_DIR, 'demo');
fs.mkdirSync(demoDir, { recursive: true });

fs.writeFileSync(path.join(demoDir, 'ferc_sample.txt'), 'Issued: March 12, 2020\n171 FERC ¶ 61,123 (2020)');
fs.writeFileSync(path.join(demoDir, 'case_sample.txt'), 'Decided: January 5, 2021\nAlpha v. Beta, 999 F.3d 123, 130 (2d Cir. 2021)');

console.log('Seeded demo files at', demoDir);
