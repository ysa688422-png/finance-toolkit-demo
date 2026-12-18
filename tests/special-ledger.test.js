// Exercise the README example and trip imports without a browser, server or real records.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const path = require("node:path");

const folder = path.join(__dirname, "..", "特殊出行与专项收支");
const html = fs.readFileSync(path.join(folder, "index.html"), "utf8");
const fields = new Map();
function element(selector) {
  assert.ok(html.includes('id="' + selector.slice(1) + '"'), selector);
  if (!fields.has(selector)) fields.set(selector, {
    style: {}, classList: { add() {}, remove() {} }, showModal() {}, close() {},
    addEventListener(name, callback) { this[name] = callback; },
  });
  return fields.get(selector);
}

const requests = [];
const context = vm.createContext({
  document: { querySelector: element, querySelectorAll: () => [] },
  localStorage: { getItem: () => null, setItem() {} },
  location: { protocol: "file:" }, setTimeout() {}, clearTimeout() {},
  fetch: async url => { requests.push(url.split("?")[0]); return { ok: false }; },
});
vm.runInContext(fs.readFileSync(path.join(folder, "app.js"), "utf8"), context);

async function check() {
  assert.equal(element("#netTotal").textContent, "¥0.00");
  element("#newEntryBtn").click();
  element("#entryAmount").value = "20";
  element("#entryDescription").value = "交通费";
  element("#entryCategory").value = "交通";
  element("#entryForm").submit({ preventDefault() {} });
  assert.equal(element("#expenseTotal").textContent, "¥20.00");
  assert.equal(element("#netTotal").textContent, "¥20.00");
  assert.deepEqual(requests, []);

  const project = context.activeProject();
  project.type = "travel";
  await context.refreshTravelExpenses();
  assert.deepEqual(requests, []);
  project.start = "2000-02-01";
  project.end = "2000-02-03";
  await context.refreshTravelExpenses();
  assert.equal(requests.length, 2);
  assert.ok(requests[1].endsWith("手机记账-2000-02-导入财务管理.json"));

  requests.length = 0;
  project.end = "2000-03-03";
  await context.refreshTravelExpenses();
  assert.equal(requests.length, 1);
  assert.ok(requests[0].endsWith("手机记账-全部同步.json"));
  assert.equal(context.activeEntries().length, 1);
  console.log("专项账本示例、单月回退、跨月与断网保留检查通过。");
}
check().catch(error => { console.error(error); process.exitCode = 1; });
