import os, json, shutil, time
from pathlib import Path

HISTORY_FILE = "storage_history.json"

def scan_system():
    user = str(Path.home())
    scan_paths = [os.path.join(user,"Downloads"), os.path.join(user,"Documents")]

    LARGE_THRESHOLD = 100*1024*1024
    large_files = []
    total_size = 0

    # File besar
    for folder in scan_paths:
        if not os.path.exists(folder): continue
        for root, dirs, files in os.walk(folder):
            for f in files:
                try:
                    path = os.path.join(root,f)
                    size = os.path.getsize(path)
                    total_size += size
                    if size > LARGE_THRESHOLD:
                        large_files.append({"path": path, "size": size})
                except: pass

    # File sampah
    JUNK_FOLDERS = [os.path.join(user,"AppData","Local","Temp")]
    junk_files = {"tmp": [], "log": [], "other": []}

    for folder in JUNK_FOLDERS:
        if not os.path.exists(folder): continue
        for root, dirs, files in os.walk(folder):
            for f in files:
                try:
                    path = os.path.join(root,f)
                    size = os.path.getsize(path)
                    ext = os.path.splitext(f)[1].lower()
                    if ext==".tmp":
                        junk_files["tmp"].append({"path": path,"size": size})
                    elif ext==".log":
                        junk_files["log"].append({"path": path,"size": size})
                    else:
                        junk_files["other"].append({"path": path,"size": size})
                except: pass

    # Storage
    total_storage, used_storage, free_storage = shutil.disk_usage(user)

    # Storage history
    history_path = Path.cwd()/HISTORY_FILE
    if history_path.exists():
        with open(history_path,"r") as f: history=json.load(f)
    else: history=[]
    history.append({"time":int(time.time()),"used_storage":used_storage})
    with open(history_path,"w") as f: json.dump(history,f,indent=4)

    result={
        "total_size": total_size,
        "large_files": large_files,
        "junk_files": junk_files,
        "available_storage": free_storage,
        "used_storage": used_storage,
        "storage_history": history,
        "scan_time_sec": 0.0
    }
    return result

def save_scan_result(data):
    output = Path.cwd()/"scan_result.json"
    with open(output,"w") as f: json.dump(data,f,indent=4)
    print(f"Hasil scan disimpan di: {output}")

if __name__=="__main__":
    data = scan_system()
    save_scan_result(data)
