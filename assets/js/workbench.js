"use strict";
// Shared text utility controller. No input or output is persisted.
window.toolboxWorkbench = Object.freeze({
  mount(root, spec) {
    if (typeof spec.process !== "function") throw new TypeError("Processor required");
    root.replaceChildren();
    const make = (tag, text, parent = root) => {
      const node = document.createElement(tag);
      if (text) node.textContent = text;
      parent.append(node);
      return node;
    };
    make("p", "Processing takes place locally in your browser. Do not paste data you are not authorised to handle.");
    const panels = make("div"); panels.className = "workbench-panels";
    const left = make("div", "", panels), right = make("div", "", panels);
    const inputLabel = make("label", "Input", left);
    const input = make("textarea", "", inputLabel);
    const outputLabel = make("label", "Output", right);
    const output = make("textarea", "", outputLabel); output.readOnly = true;
    for(const field of [input,output]){field.autocomplete="off";field.spellcheck=false;field.setAttribute("autocapitalize","off");}
    const status = make("p"); status.setAttribute("role", "status");
    const actions = make("div"); actions.className = "actions";
    let revision = 0, alive = true;
    const button = (label, handler) => {
      const b = make("button", label, actions); b.type = "button"; b.addEventListener("click", handler); return b;
    };
    const invalidate = () => { revision++; output.value = ""; status.textContent = ""; spec.onInvalidate?.(); };
    input.addEventListener("input", invalidate);
    button("Process", async () => {
      const run = ++revision; output.value = ""; spec.onInvalidate?.(); status.textContent = "Processing…";
      try {
        const result = await spec.process(input.value);
        if (run !== revision) return;
        if (typeof result !== "string") throw new TypeError("Expected text result");
        output.value = result; status.textContent = "Processing complete.";
      } catch (error) { if (run === revision) status.textContent = spec.showError && error instanceof Error ? "Unable to process: "+error.message : "Unable to process input. Check the utility instructions and input format."; }
    });
    button("Copy output", async () => {
      if(!output.value){status.textContent="Process input first.";return}
      const run=revision;
      try { await navigator.clipboard.writeText(output.value); if(alive&&run===revision)status.textContent = "Output copied."; }
      catch { if(alive&&run===revision){output.focus(); output.select(); status.textContent = "Clipboard unavailable. Copy the selected text manually.";} }
    });
    button("Reset", () => { invalidate(); input.value = ""; input.focus(); });
    const fileLabel = make("label", "Import text file", left);
    const file = make("input", "", fileLabel); file.type = "file"; file.accept = ".txt,.csv,.json,.xml,.sql,.log,text/*";
    file.addEventListener("change", async () => {
      const selected = file.files[0]; file.value = "";
      if (!selected) return;
      if (selected.size > 5 * 1024 * 1024) { invalidate(); status.textContent = "File exceeds the 5 MiB limit."; return; }
      const run = ++revision; output.value = ""; spec.onInvalidate?.(); status.textContent = "Importing…";
      try { const value = await selected.text(); if (run === revision) { input.value = value; invalidate(); status.textContent = "File imported."; } }
      catch { if (run === revision) status.textContent = "Unable to read file."; }
    });
    button("Export output", () => {
      if(!output.value){status.textContent="Process input first.";return}
      const url = URL.createObjectURL(new Blob([output.value], {type:"text/plain;charset=utf-8"}));
      const a = document.createElement("a"); a.href = url; a.download = "toolbox-output.txt"; a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    });
    return Object.freeze({ readOutput() { return alive ? output.value : ""; }, acceptInput(value) { if(!alive)throw Error("Utility closed."); window.toolboxConnected.receive(input,value,invalidate); }, destroy() { alive=false; revision++; input.value = ""; output.value = ""; root.replaceChildren(); } });
  }
});