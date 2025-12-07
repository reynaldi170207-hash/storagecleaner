let selectedForDelete=[];

function showScanner(){
    document.getElementById("scanner").classList.remove("hidden");
    document.getElementById("tutorial").classList.add("hidden");
    document.getElementById("homePage").classList.add("hidden");
}

function showTutorial(){
    document.getElementById("tutorial").classList.remove("hidden");
    document.getElementById("scanner").classList.add("hidden");
    document.getElementById("homePage").classList.add("hidden");
}

function showHome(){
    document.getElementById("tutorial").classList.add("hidden");
    document.getElementById("scanner").classList.add("hidden");
    document.getElementById("homePage").classList.remove("hidden");
}

function downloadScanner(){
    window.location.href="downloads/scanner.exe";
}

function loadScanResult(){
    const file=document.getElementById("jsonFile").files[0];
    if(!file){alert("Upload file dulu");return;}
    let reader=new FileReader();
    reader.onload=e=>{
        const data=JSON.parse(e.target.result);
        displayResult(data);
        drawChart(data);
        calculateDSDT(data);
    };
    reader.readAsText(file);
}

function displayResult(data){
    selectedForDelete=[];
    let html=`<h2>Hasil Scan</h2>
    <p><b>Storage Digunakan:</b> ${formatBytes(data.used_storage)}</p>
    <p><b>Storage Tersedia:</b> ${formatBytes(data.available_storage)}</p>`;

    html+=`<h3>File Besar</h3>`;
    data.large_files.forEach(f=>{
        html+=`<label><input type="checkbox" value="${f.path}" onclick="toggleFile(this)"> ${f.path} — ${formatBytes(f.size)}</label><br>`;
    });

    let totalJunk=0;
    for(let cat in data.junk_files){
        data.junk_files[cat].forEach(f=>totalJunk+=f.size);
    }
    html+=`<h3>File Sampah — Total: ${formatBytes(totalJunk)}</h3>`;
    html+=`<label><input type="checkbox" id="selectAllJunk" onclick="toggleAllJunk(this)"> Hapus Semua Kategori</label><br>`;

    for (let cat in data.junk_files){
        let catTotal = 0;
        data.junk_files[cat].forEach(f=>catTotal+=f.size);
        html += `
        <button class="collapsible">${cat.toUpperCase()} — ${formatBytes(catTotal)}</button>
        <div class="content" style="display:none;">
            <label><input type="checkbox" class="catCheckbox" data-cat="${cat}" onclick="toggleCategory(this,'${cat}')"> Hapus semua ${cat.toUpperCase()}</label><br>
        `;
        data.junk_files[cat].forEach(f=>{
            html+=`<label><input type="checkbox" value="${f.path}" class="fileCheckbox" data-cat="${cat}" onclick="toggleFile(this)"> ${f.path} — ${formatBytes(f.size)}</label><br>`;
        });
        html+=`</div>`;
    }

    document.getElementById("result").innerHTML=html;
    document.getElementById("cleanBtn").style.display="block";

    const coll = document.getElementsByClassName("collapsible");
    for (let i = 0; i < coll.length; i++) {
        coll[i].addEventListener("click", function () {
            this.classList.toggle("active");
            let content = this.nextElementSibling;
            content.style.display = content.style.display==="block"?"none":"block";
        });
    }
}

function toggleFile(checkbox){
    if(checkbox.checked) selectedForDelete.push(checkbox.value);
    else selectedForDelete=selectedForDelete.filter(x=>x!==checkbox.value);
}

function toggleCategory(catCheckbox, cat){
    const checkboxes = document.querySelectorAll(`.fileCheckbox[data-cat='${cat}']`);
    checkboxes.forEach(cb=>{
        cb.checked = catCheckbox.checked;
        toggleFile(cb);
    });
}

function toggleAllJunk(masterCheckbox){
    const allCatBoxes = document.querySelectorAll(".catCheckbox");
    allCatBoxes.forEach(cb=>{
        cb.checked = masterCheckbox.checked;
        toggleCategory(cb, cb.dataset.cat);
    });
}

function generateDeleteJSON(){
    const blob=new Blob([JSON.stringify(selectedForDelete,null,4)],{type:"application/json"});
    const link=document.createElement("a");
    link.href=URL.createObjectURL(blob);
    link.download="delete_request.json";
    link.click();
}

function runCleaner(){
    generateDeleteJSON();
    alert("delete_request.json dibuat.");

    // Browser biasa: jalankan cleaner.exe manual
    alert("Jalankan cleaner.exe untuk hapus file.\nDi Electron/Node.js tombol ini bisa langsung jalankan EXE.");
    
    // Electron/Node.js: otomatis
    /*
    const { exec } = require('child_process');
    exec('"downloads/cleaner.exe"', (err, stdout, stderr)=>{
        if(err){ alert("Gagal hapus: "+err); return; }
        alert("File berhasil dihapus!");
    });
    */
}


function drawChart(data){
    const ctx=document.getElementById("lineChart");
    const labels=data.storage_history.map(h=>new Date(h.time*1000).toLocaleString());
    const values=data.storage_history.map(h=>h.used_storage);
    new Chart(ctx,{type:"line",data:{labels,datasets:[{label:"Used Storage",data:values,borderWidth:2}]}})
}

function calculateDSDT(data){
    const hist=data.storage_history;
    if(hist.length<2) return;
    const s2=hist[hist.length-1].used_storage, s1=hist[hist.length-2].used_storage;
    const t2=hist[hist.length-1].time, t1=hist[hist.length-2].time;
    const ds=s2-s1, dt=t2-t1, dsdt=ds/dt;
    let msg=`<h3>Perhitungan ds/dt</h3><p>ds=${formatBytes(ds)}</p><p>dt=${dt} detik</p><p><b>ds/dt=${dsdt.toFixed(4)} bytes/detik</b></p>`;
    if(dsdt>5000000) msg+=`<p style="color:red;"><b>Pertumbuhan storage tinggi! Hapus file besar/sampah</b></p>`;
    document.getElementById("dsdtBox").innerHTML=msg;
}

function formatBytes(bytes){
    let units=["B","KB","MB","GB","TB"],i=0;
    while(bytes>=1024){bytes/=1024;i++}
    return bytes.toFixed(2)+" "+units[i];
}

function downloadScanner(){
    window.location.href="downloads/scanner.exe";
}

function downloadCleaner(){
    window.location.href="downloads/cleaner.exe";
}
