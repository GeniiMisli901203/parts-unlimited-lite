'use strict';

/** HTML-страница каталога. Без шаблонизаторов: лаба про CI/CD, а не про фронтенд. */
function renderPage(items) {
  const rows = items
    .map(
      (p) => `        <tr>
          <td>${p.id}</td>
          <td>${p.name}</td>
          <td>${p.category}</td>
          <td>$${p.price.toFixed(2)}</td>
          <td>${p.stock}</td>
        </tr>`
    )
    .join('\n');

  return `<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Parts Unlimited Lite</title>
  <style>
    body { font-family: system-ui, sans-serif; margin: 0; background: #f5f6f8; color: #1c1e21; }
    header { background: #0b3d91; color: #fff; padding: 24px 32px; }
    main { padding: 24px 32px; }
    table { border-collapse: collapse; background: #fff; min-width: 560px; }
    th, td { border: 1px solid #d6d9de; padding: 8px 12px; text-align: left; }
    th { background: #eef1f6; }
    footer { padding: 16px 32px; color: #5b6270; font-size: 13px; }
  </style>
</head>
<body>
  <header><h1>Parts Unlimited Lite</h1><p>Учебный каталог автозапчастей</p></header>
  <main>
    <table>
      <thead><tr><th>#</th><th>Товар</th><th>Категория</th><th>Цена</th><th>Остаток</th></tr></thead>
      <tbody>
${rows}
      </tbody>
    </table>
  </main>
  <footer>Сборка: ${process.env.RELEASE_TAG || 'dev'} · Node.js ${process.version}</footer>
</body>
</html>
`;
}

module.exports = { renderPage };
