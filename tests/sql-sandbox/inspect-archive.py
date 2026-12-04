"""Acquisition gate: inspect the official archive, never execute its contents."""
import hashlib, json, pathlib, stat, sys, zipfile
ARCHIVE_SHA3 = "87e24f6a4588692310b7942dc2fa7c7275bb9ba2e01d553e4115aa4a904a0050"
MAX_ARCHIVE=2*1024*1024
MAX_EXPANDED=16*1024*1024
# Conservative prototype screening threshold; not a claim of a browser process cap.
SCREEN_MIB=128

def leb(data, i, end):
    v=0
    for shift in range(0, 35, 7):
        if i>=end: raise ValueError("truncated LEB")
        n=data[i]; i+=1; v|=(n&127)<<shift
        if n<128:
            if v>0xffffffff: raise ValueError("LEB overflow")
            return v,i
    raise ValueError("invalid LEB")

def limits(data,i,end):
    flags,i=leb(data,i,end)
    if flags not in (0,1,3): raise ValueError("unsupported memory/table flags")
    minimum,i=leb(data,i,end)
    maximum=None
    if flags&1: maximum,i=leb(data,i,end)
    if maximum is not None and maximum<minimum: raise ValueError("invalid limits")
    return {"minimumPages":minimum,"maximumPages":maximum,"shared":bool(flags&2)},i

def name(data,i,end):
    n,i=leb(data,i,end)
    if i+n>end: raise ValueError("invalid name")
    return data[i:i+n].decode("utf-8"),i+n

def memories(data):
    if data[:8]!=b"\x00asm\x01\x00\x00\x00": raise ValueError("invalid wasm header")
    i=8; out=[]
    while i<len(data):
        sid=data[i]; i+=1
        size,i=leb(data,i,len(data)); end=i+size
        if end>len(data): raise ValueError("invalid section size")
        if sid in (2,5):
            n,i=leb(data,i,end)
            if n>10000: raise ValueError("section limit")
            for _ in range(n):
                if sid==5:
                    m,i=limits(data,i,end); out.append({"kind":"defined",**m})
                    continue
                module,i=name(data,i,end); field,i=name(data,i,end)
                if i>=end: raise ValueError("missing import kind")
                kind=data[i]; i+=1
                if kind==0: _,i=leb(data,i,end)
                elif kind==1:
                    if i>=end or data[i] not in (0x70,0x6f): raise ValueError("unsupported table type")
                    i+=1; _,i=limits(data,i,end)
                elif kind==2:
                    m,i=limits(data,i,end);out.append({"kind":"imported","module":module,"field":field,**m})
                elif kind==3:
                    if i+2>end: raise ValueError("invalid global")
                    i+=2
                else: raise ValueError("unsupported import kind")
            if i!=end: raise ValueError("unexpected section trailing bytes")
        i=end
    return out

def inspect(archive):
    p=pathlib.Path(archive)
    if not p.is_file() or not 0<p.stat().st_size<=MAX_ARCHIVE: raise ValueError("archive missing or exceeds limit")
    blob=p.read_bytes()
    digest=hashlib.sha3_256(blob).hexdigest()
    if digest!=ARCHIVE_SHA3: raise ValueError("publisher SHA3-256 mismatch: "+digest)
    report={"archive":p.name,"bytes":len(blob),"sha3_256":digest,"sha256":hashlib.sha256(blob).hexdigest(),"publisherChecksumVerified":True,"files":[],"wasm":[],"notices":[],"memoryScreenMiB":SCREEN_MIB}
    with zipfile.ZipFile(p) as z:
        entries=z.infolist()
        if len(entries)>200 or sum(e.file_size for e in entries)>MAX_EXPANDED: raise ValueError("archive expansion limit")
        seen=set()
        for e in entries:
            path=pathlib.PurePosixPath(e.filename)
            mode=e.external_attr>>16
            if path.is_absolute() or ".." in path.parts or "\\" in e.filename or e.filename in seen or stat.S_ISLNK(mode): raise ValueError("unsupported archive entry")
            seen.add(e.filename)
            if e.is_dir(): continue
            data=z.read(e)
            report["files"].append({"path":e.filename,"bytes":len(data),"sha256":hashlib.sha256(data).hexdigest()})
            if path.suffix.lower()==".wasm":
                report["wasm"].append({"path":e.filename,"memories":memories(data)})
            if any(s in path.name.lower() for s in ("license","licence","notice","copyright","readme")):
                report["notices"].append({"path":e.filename,"preview":data.decode("utf-8",errors="replace")[:4000]})
    if not report["wasm"]: raise ValueError("archive contains no WASM")
    report["memoryScreenPassed"]=all(len(w["memories"])==1 and all(m["maximumPages"] is not None and m["maximumPages"]<=SCREEN_MIB*16 and not m["shared"] for m in w["memories"]) for w in report["wasm"])
    return report

if __name__=="__main__":
    report=inspect(sys.argv[1])
    pathlib.Path(sys.argv[2]).write_text(json.dumps(report,indent=2)+"\n",encoding="utf-8")
    print(json.dumps(report,indent=2))
    print("Acquisition checksum: PASS")
    print("WASM declared memory screening: "+("PASS" if report["memoryScreenPassed"] else "REVIEW REQUIRED"))
    print("No archive contents executed or installed.")
