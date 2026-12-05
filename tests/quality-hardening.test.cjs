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

const crypto = require("node:crypto");
const read = p => fs.readFileSync(path.join(__dirname, "..", p), "utf8");
const policy = html => html.match(/<meta http-equiv="Content-Security-Policy" content="([^"]+)">/)[1];
const hash = text => "'sha256-" + crypto.createHash("sha256").update(text).digest("base64") + "'";
const headers = read("_headers");
const workers = ["regex-worker", "log-worker", "log-regex-worker", "windows-worker", "api-worker", "investigation-data-worker"];

test("public documents deny network APIs and arbitrary code before resource loading", () => {
  for (const page of ["index.html", "about/index.html", "legal/index.html"]) {
    const html = read(page), csp = policy(html);
    assert.ok(html.indexOf("Content-Security-Policy") < html.indexOf("<script"));
    for (const directive of ["default-src 'none'", "script-src 'self'", "style-src 'self'", "script-src-attr 'none'", "style-src-attr 'none'", "connect-src 'none'", "worker-src 'self'", "object-src 'none'", "base-uri 'none'", "frame-src 'none'", "form-action 'none'"]) assert.ok(csp.split("; ").includes(directive), directive);
    assert.doesNotMatch(csp, /unsafe-inline|unsafe-eval|report-uri|report-to|blob:|data:/);
    assert.doesNotMatch(html, /<script\b(?![^>]*\bsrc=)|<style\b|\sstyle="/i);
  }
});
test("404 has only exact hashed bootstrap and stylesheet, static no-JS navigation and no inline attribute", () => {
  const html = read("404.html"), csp = policy(html);
  for (const tag of ["script", "style"]) {
    const blocks = [...html.matchAll(new RegExp("<"+tag+">([\\s\\S]*?)</"+tag+">", "g"))];
    assert.equal(blocks.length, 1);
    assert.ok(csp.includes(hash(blocks[0][1])));
    assert.ok(headers.includes(hash(blocks[0][1])));
  }
  assert.doesNotMatch(html, /\sstyle="|\son\w+="/i);
  assert.match(html, /href="https:\/\/the-support-toolbox\.pages\.dev\/" rel="noreferrer"/);
  assert.match(html, /href="https:\/\/amateurfool\.github\.io\/the-support-toolbox\/" rel="noreferrer"/);
});
test("Cloudflare rules retain service-worker connectivity and deny dedicated-worker connections", () => {
  const rules = headers.trim().split(/\n(?=\/)/).map(x=>x.trim());
  const common = rules[0];
  assert.match(common, /connect-src 'self'/);
  for (const w of workers) {
    const rule=rules.find(x=>x.startsWith("/assets/js/"+w+".js\n"));
    assert.ok(rule,w);
    assert.match(rule,/connect-src 'none'/);
    assert.match(rule,/script-src 'self';/);
  }
  assert.equal(rules.length, workers.length+1);
  assert.doesNotMatch(headers, /unsafe-inline|unsafe-eval|report-uri|report-to/);
  assert.match(common, /frame-ancestors 'none'/);
  assert.match(common, /X-Content-Type-Options: nosniff/);
  assert.match(common, /Referrer-Policy: no-referrer/);
  assert.match(common, /X-Frame-Options: DENY/);
  assert.ok(headers.split("\n").every(x=>x.length<2000));
});
test("canonical and sharing metadata is static, consistent and points to Cloudflare without redirects", () => {
  for(const [page,suffix] of [["index.html",""],["about/index.html","about/"],["legal/index.html","legal/"]]){
    const html=read(page),url="https://the-support-toolbox.pages.dev/"+suffix;
    assert.ok(html.includes('<link rel="canonical" href="'+url+'">'));
    assert.ok(html.includes('<meta property="og:url" content="'+url+'">'));
    assert.match(html,/<meta name="description" content="[^"]+">/);
    assert.match(html,/<meta name="referrer" content="no-referrer">/);
    assert.doesNotMatch(html,/<meta http-equiv="refresh"/i);
  }
});
test("system accessibility modes use explicit media queries and retain focus outlines", () => {
  const css=read("assets/css/main.css");
  assert.match(css,/@media \(prefers-reduced-motion: reduce\)/);
  assert.match(css,/@media \(forced-colors: active\)/);
  assert.match(css,/:focus-visible/);
});

test("Windows test preview uses the one authoritative production registry",()=>{
 const vm=require("node:vm"),ctx={window:{}};
 vm.runInNewContext(read("assets/js/tools.js"),ctx);
 assert.equal(ctx.window.toolboxRegistry.filter(t=>t.windowsMode).length,27);
 assert.match(read("tests/windows-preview.html"),/src="assets\/js\/tools\.js"/);
 assert.match(read("tests/windows-preview.js"),/toolboxRegistry\.filter\(t=>t\.windowsMode\)/);
 assert.equal(fs.existsSync(path.join(__dirname,"..","assets/js/windows-modes.js")),false);
});
