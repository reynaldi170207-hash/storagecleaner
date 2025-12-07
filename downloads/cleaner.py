import os, json
from pathlib import Path

DELETE_FILE = "delete_request.json"

def clean_files():
    delete_path = Path.cwd()/DELETE_FILE
    if not delete_path.exists():
        print("delete_request.json tidak ditemukan!")
        return
    with open(delete_path,"r") as f: delete_list=json.load(f)
    for file_path in delete_list:
        try: os.remove(file_path)
        except: pass
    print("Pembersihan selesai!")

if __name__=="__main__":
    clean_files()
