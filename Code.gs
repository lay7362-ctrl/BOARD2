// =============================================
//  학생 게시판 - Google Apps Script 백엔드
//  배포: 웹 앱으로 배포 (액세스: 모든 사용자)
// =============================================

const SHEET_NAME = 'posts';

// 모든 요청을 doGet으로 처리 (브라우저 CORS 호환)
function doGet(e) {
  const action = e.parameter.action || 'getAll';

  try {
    if (action === 'getAll')  return getAllPosts();
    if (action === 'add')     return addPost(e.parameter);
    if (action === 'delete')  return deletePost(e.parameter.id);
    return jsonResponse({ error: '알 수 없는 action입니다.' });
  } catch (err) {
    return jsonResponse({ error: err.message });
  }
}

// ---------- 시트 헬퍼 ----------

function getSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);

  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
    sheet.appendRow(['id', 'title', 'content', 'date']);

    // 헤더 스타일
    const header = sheet.getRange(1, 1, 1, 4);
    header.setFontWeight('bold').setBackground('#4a6cf7').setFontColor('#ffffff');
    sheet.setFrozenRows(1);
    sheet.setColumnWidth(1, 160);
    sheet.setColumnWidth(2, 200);
    sheet.setColumnWidth(3, 400);
    sheet.setColumnWidth(4, 180);
  }

  return sheet;
}

// ---------- CRUD ----------

function getAllPosts() {
  const sheet = getSheet();
  const data  = sheet.getDataRange().getValues();

  if (data.length <= 1) return jsonResponse([]);

  const headers = data[0];
  const posts   = data.slice(1).map(row => {
    const obj = {};
    headers.forEach((h, i) => { obj[h] = row[i]; });
    return obj;
  });

  return jsonResponse(posts);
}

function addPost(params) {
  if (!params.title || !params.content) {
    return jsonResponse({ error: '제목과 내용이 필요합니다.' });
  }

  const sheet = getSheet();
  const id    = String(Date.now());
  const date  = new Date().toISOString();

  sheet.appendRow([id, params.title, params.content, date]);

  return jsonResponse({ success: true, id, date });
}

function deletePost(id) {
  if (!id) return jsonResponse({ error: 'id가 필요합니다.' });

  const sheet = getSheet();
  const data  = sheet.getDataRange().getValues();

  for (let i = 1; i < data.length; i++) {
    if (String(data[i][0]) === String(id)) {
      sheet.deleteRow(i + 1);
      return jsonResponse({ success: true });
    }
  }

  return jsonResponse({ error: '게시글을 찾을 수 없습니다.' });
}

// ---------- 응답 헬퍼 ----------

function jsonResponse(data) {
  return ContentService
    .createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}
