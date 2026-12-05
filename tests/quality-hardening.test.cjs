"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

for (const page of ["index.html", "about/index.html", "legal/index.html", "404.html"]) {
  test(page + " declares British English", () => {
    const html = fs.readFileSync(path.join(__dirname, "..", page), "utf8");
    const root = html.match(/<html\b[^>]*>/i);
    assert.ok(root, "Document root must exist");
    assert.match(root[0], /\blang\s*=\s*["']en-GB["']/);
  });
}
