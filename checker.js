"use strict";

function parseCsv(text) {
  const source = text.replace(/^\uFEFF/, "");
  const records = [];
  let fields = [];
  let value = "";
  let state = "plain";
  let line = 1;
  let recordLine = 1;

  function finishField() {
    fields.push(value);
    value = "";
    state = "plain";
  }

  function finishRecord() {
    finishField();
    if (fields.some((field) => field.trim() !== "")) {
      records.push({ line: recordLine, fields });
    }
    fields = [];
  }

  for (let index = 0; index < source.length; index++) {
    const character = source[index];
    const newline = character === "\r" || character === "\n";

    if (state === "quoted") {
      if (character === '"') {
        if (source[index + 1] === '"') {
          value += '"';
          index++;
        } else {
          state = "closed";
        }
      } else {
        value += character;
        if (newline && !(character === "\n" && source[index - 1] === "\r")) {
          line++;
        }
      }
      continue;
    }

    if (newline) {
      finishRecord();
      if (character === "\r" && source[index + 1] === "\n") index++;
      recordLine = ++line;
    } else if (character === ",") {
      finishField();
    } else if (state === "closed") {
      throw new Error(`Line ${line}: expected a comma or line break after a quoted field.`);
    } else if (character === '"') {
      if (value !== "") throw new Error(`Line ${line}: unexpected quote inside a field.`);
      state = "quoted";
    } else {
      value += character;
    }
  }

  if (state === "quoted") throw new Error(`Line ${recordLine}: unclosed quoted field.`);
  finishRecord();
  return records;
}

const imageOnlyColumns = new Set([
  "url handle", "handle", "product image url", "image src", "image position", "image alt text",
]);

function checkProductCsv(text, mode = "create") {
  const [heading, ...rows] = parseCsv(text);
  const issues = [];
  const add = (line, type, message) => issues.push({ line, type, message });
  if (!heading) throw new Error("The CSV is empty.");
  const headers = heading.fields.map((field) => field.trim().toLowerCase());
  const result = { rowCount: rows.length, issues };
  const title = headers.indexOf("title");
  const handle = headers.findIndex((name) => name === "url handle" || name === "handle");
  const sku = headers.findIndex((name) => name === "sku" || name === "variant sku");
  const price = headers.findIndex((name) => name === "price" || name === "variant price");
  const image = headers.findIndex((name) => name === "product image url" || name === "image src");

  if (title < 0) {
    add(heading.line, "Error", "Missing the Title column. Use a comma-separated Shopify product CSV.");
    return result;
  }
  if (mode === "update" && handle < 0) {
    add(heading.line, "Error", "Updating products requires the URL handle (or Handle) column.");
  }
  if (!rows.length) add(heading.line, "Error", "The CSV has column headers but no product rows.");
  const firstSkuLines = new Map();
  const seenHandles = new Set();

  for (const { line, fields } of rows) {
    if (fields.length !== headers.length) {
      add(line, "Error", `Found ${fields.length} fields. The header has ${headers.length}.`);
      continue;
    }

    const productHandle = fields[handle]?.trim() ?? "";
    const isFirstProductRow = !productHandle || !seenHandles.has(productHandle);
    if (productHandle) seenHandles.add(productHandle);
    if (mode === "update" && handle >= 0 && !productHandle) {
      add(line, "Error", "Enter the existing product's URL handle.");
    }
    if (isFirstProductRow && !fields[title].trim()) {
      add(line, "Warning", "The first row for this product has no title.");
    }

    const isAdditionalImage = !isFirstProductRow && fields[image]?.trim()
      && fields.every((field, index) => !field.trim() || imageOnlyColumns.has(headers[index]));
    if (isAdditionalImage) continue;

    const priceValue = fields[price]?.trim();
    if (priceValue === "") {
      add(line, "Warning", "Blank price. Shopify may use 0.00 for this product or variant.");
    } else if (priceValue !== undefined && !/^\d+(?:\.\d+)?$/.test(priceValue)) {
      add(line, "Warning", "Use a numeric price with a decimal point and no currency symbol.");
    }

    const skuValue = fields[sku]?.trim();
    if (skuValue) {
      if (firstSkuLines.has(skuValue)) {
        add(line, "Warning", `SKU ${JSON.stringify(skuValue)} also appears on line ${firstSkuLines.get(skuValue)}.`);
      } else {
        firstSkuLines.set(skuValue, line);
      }
    }
  }

  return result;
}

if (typeof module !== "undefined") module.exports = { parseCsv, checkProductCsv };
