"""Assess exact published sql.js release, without executing any dependency code."""
import hashlib, importlib.util, json, pathlib, sys, zipfile
from pathlib import PurePosixPath
spec=importlib.util.spec_from_file_location("official_inspector",pathlib.Path(__file__).with_name("inspect-archive.py"))
official=importlib.util.module_from_spec(spec);spec.loader.exec_module(official)
DIGEST="45e6ab0b7232f12183303bfb312bc755d9ecbdb32295f9ffa93bc389f311d824"
REQUIRED=["_sqlite3_set_authorizer","_sqlite3_progress_handler","_sqlite3_limit","_sqlite3_stmt_readonly","_sqlite3_db_config"]
def main(archive,exports,output):
 p=pathlib.Path(archive)
 if not 0<p.stat().st_size<=2*1024*1024: raise ValueError("archive size limit")
 digest=hashlib.sha256(p.read_bytes()).hexdigest()
 if digest!=DIGEST: raise ValueError("release digest mismatch")
 exported=json.loads(pathlib.Path(exports).read_text())
 if not isinstance(exported,list) or not all(isinstance(x,str) for x in exported): raise ValueError("invalid upstream export manifest")
 r={"version":"1.17.0","sha256":digest,"archiveBytes":p.stat().st_size,"releaseDigestVerified":True,"files":[],"wasm":[],"notices":[],"requiredExportAvailability":{k:k in exported for k in REQUIRED}}
 with zipfile.ZipFile(p) as z:
  entries=z.infolist()
  if len(entries)>200 or sum(e.file_size for e in entries)>16*1024*1024: raise ValueError("archive expansion limit")
  for e in entries:
   path=PurePosixPath(e.filename)
   if path.is_absolute() or ".." in path.parts or "\\" in e.filename: raise ValueError("invalid path")
   if e.is_dir():continue
   data=z.read(e)
   r["files"].append({"path":e.filename,"bytes":len(data),"sha256":hashlib.sha256(data).hexdigest()})
   if path.suffix==".wasm":r["wasm"].append({"path":e.filename,"memories":official.memories(data)})
   if any(x in path.name.lower() for x in ("license","notice","readme","copyright")):r["notices"].append({"path":e.filename,"preview":data.decode("utf-8",errors="replace")[:4000]})
 if not r["wasm"]:raise ValueError("missing WASM")
 r["declaredMemoryScreenPassed"]=all(len(w["memories"])==1 and all(m["maximumPages"] is not None and m["maximumPages"]<=128*16 and not m["shared"] for m in w["memories"]) for w in r["wasm"])
 r["requiredExportScreenPassed"]=all(r["requiredExportAvailability"].values())
 r["decision"]="PASS_STATIC_SCREEN_ONLY" if r["declaredMemoryScreenPassed"] and r["requiredExportScreenPassed"] else "BLOCKED"
 pathlib.Path(output).write_text(json.dumps(r,indent=2)+"\n")
 print(json.dumps(r,indent=2))
 print("Static assessment decision:",r["decision"])
 print("No dependency code executed. No runtime integration.")
if __name__=="__main__":main(*sys.argv[1:])
