// ----- Gallery -----
function swap(el){ document.getElementById('heroImg').src = el.src }

// ----- RefID generator (date + initials + random + checksum) -----
function base36(n){return n.toString(36).toUpperCase()}
function checksum(str){
  // simple mod-97 checksum over char codes
  let s=0; for(const c of str){s = (s*131 + c.charCodeAt(0)) % 97}
  return ("0"+(s%97)).slice(-2)
}
function genRef(name){
  const now = new Date()
  const y = now.getFullYear()
  const m = ("0"+(now.getMonth()+1)).slice(-2)
  const d = ("0"+now.getDate()).slice(-2)
  const initials = (name||'XX').trim().split(/\s+/).map(p=>p[0]?.toUpperCase()||'X').join('').slice(0,2).padEnd(2,'X')
  const rnd = base36(Math.floor(Math.random()*1679616)).padStart(3,'0') // up to ZZZ
  const core = `RUPP${y}${m}${d}-${initials}-${rnd}`
  return `${core}-${checksum(core)}`
}

const refEl = document.getElementById('refid')
const nameEl = document.getElementById('name')
const amountEl = document.getElementById('amount')
let currentRef = genRef('')
refEl.textContent = currentRef

nameEl.addEventListener('input', () => {
  currentRef = genRef(nameEl.value)
  refEl.textContent = currentRef
})
document.getElementById('copyRef').onclick = async()=>{
  await navigator.clipboard.writeText(currentRef)
  const s=document.getElementById('status'); s.textContent="RefID copied."; setTimeout(()=>s.textContent="",1800)
}

// ----- QR modal -----
const qrModal = document.getElementById('qrModal')
document.getElementById('btnQR').onclick = ()=> qrModal.showModal()

// ----- Submit to Google Sheets (Apps Script Web App) -----
const ENDPOINT = "https://script.google.com/macros/s/AKfycbz9ILca_qK_jc9RBXM4sglywOpl0UqE__40vSKJHGHAsD5UJ0EdJAY30_igNG2uJTFy/exec"  // e.g. https://script.google.com/macros/s/xxx/exec
document.getElementById('regForm').addEventListener('submit', async (e)=>{
  e.preventDefault()
  const data = {
    refid: currentRef,
    name: nameEl.value.trim(),
    class: document.getElementById('klass').value.trim(),
    contact: document.getElementById('contact').value.trim(),
    size: document.getElementById('size').value,
    amount: Number(amountEl.value),
    note: document.getElementById('note').value.trim(),
    userAgent: navigator.userAgent
  }
  if(!data.size){ alert("Please choose a size."); return }
  const btn = e.submitter; btn.disabled = true
  const status = document.getElementById('status'); status.textContent="Submitting…"
  try{
    await fetch(ENDPOINT, {
      method:'POST',
      mode:'no-cors',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify(data)
    })
    status.innerHTML = `<span class="ok">✓ Registered. Keep your RefID: ${currentRef}</span>`
    e.target.reset()
    currentRef = genRef(''); refEl.textContent=currentRef
  }catch(err){
    status.innerHTML = `<span class="bad">Submit failed. Please try again.</span>`
    console.error(err)
  }finally{ btn.disabled=false }
})
