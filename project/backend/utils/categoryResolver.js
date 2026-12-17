const path = require('path');

const CATEGORY_MAP = {
  PDFs: ['.pdf'],
  Documents: ['.doc', '.docx', '.txt', '.rtf', '.odt', '.md'],
  Spreadsheets: ['.xls', '.xlsx', '.csv', '.ods'],
  Images: ['.jpg', '.jpeg', '.png', '.gif', '.svg', '.webp'],
  Archives: ['.zip', '.rar', '.7z', '.tar', '.gz']
};

const resolveCategory = (fileName) => {
  const ext = path.extname(fileName).toLowerCase();
  for (const [category, extensions] of Object.entries(CATEGORY_MAP)) {
    if (extensions.includes(ext)) {
      return { category, extension: ext.replace('.', '') };
    }
  }
  return { category: 'Others', extension: ext ? ext.replace('.', '') : 'unknown' };
};

module.exports = { resolveCategory };
