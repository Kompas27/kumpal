/**
 * Бесплатный сервер премодерации отзывов на базе Google Таблиц (0 ₽, без ПК 24/7).
 *
 * Как подключить за 2 минуты:
 * 1. Создайте новую Google Таблицу (sheets.new).
 * 2. В первой строке (A1:F1) напишите заголовки:
 *    Дата | Одобрен | Имя | Оценка | Сделка | Текст
 * 3. В меню откройте: Расширения -> Apps Script.
 * 4. Удалите всё и вставьте этот код целиком -> нажмите Сохранить.
 * 5. Нажмите: Начать развёртывание -> Новое развёртывание -> Тип: Веб-приложение.
 *    - Запуск от имени: От моего имени
 *    - У кого есть доступ: Все
 * 6. Скопируйте полученный URL (вида https://script.google.com/macros/s/.../exec)
 *    и вставьте его в config.js в поле reviewsApiUrl (или пришлите мне — я сам вставлю и запушу).
 *
 * Управление отзывами прямо с телефона:
 * - Новые отзывы приходят со статусом "Нет" (на сайте не видны).
 * - Поменяйте "Нет" на "Да" — отзыв сразу появится на сайте.
 * - Удалите строку (или верните "Нет") — отзыв исчезнет с сайта.
 */

function doGet() {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  var rows = sheet.getDataRange().getValues();
  var approved = [];

  for (var i = 1; i < rows.length; i++) {
    var status = String(rows[i][1] || '').trim().toLowerCase();
    if (status === 'да' || status === 'yes' || status === 'true' || status === '1') {
      approved.push({
        date: formatDateCell(rows[i][0]),
        author: String(rows[i][2] || '').trim(),
        rating: Number(rows[i][3] || 5),
        deal: String(rows[i][4] || '').trim(),
        text: String(rows[i][5] || '').trim(),
      });
    }
  }

  approved.reverse();
  return ContentService.createTextOutput(JSON.stringify(approved)).setMimeType(
    ContentService.MimeType.JSON
  );
}

function doPost(e) {
  try {
    var data = JSON.parse(e.postData.contents || '{}');
    var author = String(data.author || '').trim().slice(0, 80);
    var rating = Math.max(1, Math.min(5, Number(data.rating || 5)));
    var deal = String(data.deal || '').trim().slice(0, 40);
    var text = String(data.text || '').trim().slice(0, 1000);

    if (!author || !text) {
      return ContentService.createTextOutput(JSON.stringify({ ok: false })).setMimeType(
        ContentService.MimeType.JSON
      );
    }

    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    var now = Utilities.formatDate(new Date(), 'Europe/Moscow', 'dd.MM.yyyy');
    sheet.appendRow([now, 'Нет', author, rating, deal, text]);

    return ContentService.createTextOutput(JSON.stringify({ ok: true })).setMimeType(
      ContentService.MimeType.JSON
    );
  } catch (err) {
    return ContentService.createTextOutput(
      JSON.stringify({ ok: false, error: String(err) })
    ).setMimeType(ContentService.MimeType.JSON);
  }
}

function formatDateCell(val) {
  if (!val) return '';
  if (Object.prototype.toString.call(val) === '[object Date]' || val instanceof Date) {
    return Utilities.formatDate(val, 'Europe/Moscow', 'dd.MM.yyyy');
  }
  return String(val).trim();
}
