
/* Pelden Tapping Logger - App.jsx
   Quick local/demo version. Uses localStorage as backend. 
   To deploy: follow README steps (Vercel recommended).
*/
import React, { useState, useEffect, useRef } from "react";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";

export default function App() {
  const [email, setEmail] = useState(localStorage.getItem("tl_user_email") || "");
  const [loggedIn, setLoggedIn] = useState(!!localStorage.getItem("tl_user_email"));
  const [isHod, setIsHod] = useState(false);
  const todayStr = new Date().toISOString().slice(0,10);
  const [selectedDate, setSelectedDate] = useState(todayStr);
  const [entries, setEntries] = useState(() => {
    try { return JSON.parse(localStorage.getItem("tl_entries")) || []; } catch(e){return [];}
  });
  const [slagEntries, setSlagEntries] = useState(() => {
    try { return JSON.parse(localStorage.getItem("tl_slag")) || []; } catch(e){return [];}
  });
  const emptyForm = { date: selectedDate, furnace: 1, tappingNo: 1, time: "", mn: "", c: "", csi_c: "", si: "", pt_si: "", p: "", csi_s: "", fe: "", mno: "", notes: "", chemist: email };
  const [form, setForm] = useState({ ...emptyForm });

  useEffect(()=>{ setForm(f => ({ ...f, chemist: email })); }, [email]);
  useEffect(()=>{ localStorage.setItem("tl_entries", JSON.stringify(entries)); }, [entries]);
  useEffect(()=>{ localStorage.setItem("tl_slag", JSON.stringify(slagEntries)); }, [slagEntries]);
  useEffect(()=>{ localStorage.setItem("tl_user_email", email); }, [email]);

  function login() {
    if(!email || !email.includes("@")) { alert("Please enter a valid email to continue."); return; }
    setLoggedIn(true);
    if(email.toLowerCase().includes("hod") || email.toLowerCase().includes("admin")) setIsHod(true);
  }
  function logout(){ setLoggedIn(false); setIsHod(false); localStorage.removeItem("tl_user_email"); }

  useEffect(()=>{
    const maxTap = entries.filter(e => e.date === selectedDate && Number(e.furnace) === Number(form.furnace)).reduce((acc,e)=> Math.max(acc, Number(e.tappingNo) || 0), 0);
    const suggest = Math.min(13, maxTap + 1) || 1;
    setForm(f => ({ ...f, tappingNo: suggest }));
  }, [selectedDate, form.furnace, entries]);

  function saveEntry(e) {
    e.preventDefault();
    if(!form.date || !form.furnace || !form.tappingNo) { alert("Please fill date, furnace and tapping number."); return; }
    const filtered = entries.filter(en => !(en.date === form.date && String(en.furnace) === String(form.furnace) && String(en.tappingNo) === String(form.tappingNo)));
    const toSave = { ...form, chemist: email };
    setEntries([ ...filtered, toSave ]);
    alert('Saved tapping entry.');
  }
  function saveSlag(e){
    e.preventDefault();
    if(!form.date) { alert('Set date first.'); return; }
    const sample = { date: form.date, furnace: form.furnace, sampleNo: (slagEntries.filter(s=>s.date===form.date && s.furnace===form.furnace).length+1), time: form.time, mnO: form.mno || '', siO2: '', caO: '', mgO: '', al2o3: '', feO: '', basicity: '', chemist: email };
    setSlagEntries([...slagEntries, sample]);
    alert('Added slag sample (placeholder). You can edit slag entries on the Slag tab.');
  }
  function deleteEntry(row){ if(window.confirm('Delete this entry?')){ setEntries(entries.filter((e,i)=>i!==row)); }}
  function deleteSlag(row){ if(window.confirm('Delete slag sample?')){ setSlagEntries(slagEntries.filter((s,i)=>i!==row)); }}

  function statsFor(date, furnace){
    const filtered = entries.filter(e=> e.date===date && Number(e.furnace)===Number(furnace));
    const numericFields = ['mn','c','csi_c','si','pt_si','p','csi_s','fe','mno'];
    const avg = {};
    numericFields.forEach(k=>{
      const vals = filtered.map(x=> parseFloat(x[k]) ).filter(v=> !isNaN(v));
      avg[k] = vals.length ? (vals.reduce((a,b)=>a+b,0)/vals.length).toFixed(3) : '';
    });
    return { count: filtered.length, avg };
  }

  const reportRef = useRef();
  async function exportReport(){
    const input = reportRef.current;
    if(!input) return;
    const pdf = new jsPDF('p','pt','a4');
    const canvas = await html2canvas(input, { scale: 2 });
    const imgData = canvas.toDataURL('image/png');
    const imgProps= pdf.getImageProperties(imgData);
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
    pdf.addImage(imgData,'PNG',0,0,pdfWidth,pdfHeight);
    pdf.save(`TappingReport-${selectedDate}.pdf`);
  }

  function buildReportArray(date, furnace){
    const arr = [];
    for(let i=1;i<=13;i++){
      const found = entries.find(e=> e.date===date && Number(e.furnace)===Number(furnace) && Number(e.tappingNo)===i);
      arr.push(found || { tappingNo: i, time: '', mn:'', c:'', csi_c:'', si:'', pt_si:'', p:'', csi_s:'', fe:'', mno:'' });
    }
    return arr;
  }

  if(!loggedIn) return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
      <div className="w-full max-w-md bg-white shadow p-6 rounded">
        <h2 className="text-xl font-bold mb-4">PELden Tapping Logger</h2>
        <p className="text-sm text-slate-600 mb-4">Sign in with your work email to begin.</p>
        <input className="w-full border p-2 rounded mb-3" placeholder="you@company.com" value={email} onChange={e=>setEmail(e.target.value)} />
        <div className="flex items-center gap-2 mb-3">
          <input type="checkbox" id="hod" onChange={e=>setIsHod(e.target.checked)} checked={isHod} />
          <label htmlFor="hod" className="text-sm">I am HOD / Admin</label>
        </div>
        <button className="w-full bg-teal-600 text-white p-2 rounded" onClick={login}>Sign in</button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 p-4">
      <div className="max-w-6xl mx-auto">
        <header className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-2xl font-bold">PELden Tapping Logger</h1>
            <p className="text-sm text-slate-600">Logged in as <span className="font-medium">{email}</span> {isHod && <span className="ml-2 text-xs px-2 py-1 bg-yellow-100 rounded">HOD</span>}</p>
          </div>
          <div className="flex items-center gap-3">
            <input type="date" value={selectedDate} onChange={e=>setSelectedDate(e.target.value)} className="border rounded p-1" />
            <button className="bg-slate-200 px-3 py-1 rounded" onClick={logout}>Logout</button>
          </div>
        </header>

        <main className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <section className="md:col-span-2 bg-white p-4 rounded shadow">
            <h3 className="font-semibold mb-2">Tapping Entry</h3>
            <form onSubmit={saveEntry} className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <label className="text-xs">Furnace</label>
                <select className="border p-2 rounded" value={form.furnace} onChange={e=>setForm({...form, furnace: Number(e.target.value)})}>
                  <option value={1}>Furnace 1</option>
                  <option value={2}>Furnace 2</option>
                </select>

                <label className="text-xs">Tapping No</label>
                <input className="border p-2 rounded" type="number" min={1} max={13} value={form.tappingNo} onChange={e=>setForm({...form, tappingNo: Number(e.target.value)})} />

                <label className="text-xs">Time (HH:MM)</label>
                <input className="border p-2 rounded" placeholder="e.g. 07:35" value={form.time} onChange={e=>setForm({...form, time: e.target.value})} />

                <label className="text-xs">Chemist (auto)</label>
                <input className="border p-2 rounded bg-slate-100" value={email} readOnly />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <input className="border p-2 rounded" placeholder="Mn%" value={form.mn} onChange={e=>setForm({...form, mn:e.target.value})} />
                <input className="border p-2 rounded" placeholder="C%" value={form.c} onChange={e=>setForm({...form, c:e.target.value})} />
                <input className="border p-2 rounded" placeholder="CSi(C)%" value={form.csi_c} onChange={e=>setForm({...form, csi_c:e.target.value})} />
                <input className="border p-2 rounded" placeholder="Si%" value={form.si} onChange={e=>setForm({...form, si:e.target.value})} />
                <input className="border p-2 rounded" placeholder="Pt(Si)%" value={form.pt_si} onChange={e=>setForm({...form, pt_si:e.target.value})} />
                <input className="border p-2 rounded" placeholder="P%" value={form.p} onChange={e=>setForm({...form, p:e.target.value})} />
                <input className="border p-2 rounded" placeholder="CSi(S)%" value={form.csi_s} onChange={e=>setForm({...form, csi_s:e.target.value})} />
                <input className="border p-2 rounded" placeholder="Fe%" value={form.fe} onChange={e=>setForm({...form, fe:e.target.value})} />
                <input className="border p-2 rounded" placeholder="MnO%" value={form.mno} onChange={e=>setForm({...form, mno:e.target.value})} />
              </div>

              <div className="flex items-center gap-2">
                <button type="submit" className="bg-teal-600 text-white px-4 py-2 rounded">Save Tapping</button>
                <button type="button" className="bg-slate-200 px-3 py-2 rounded" onClick={e=>{ setForm({...emptyForm, date:selectedDate, furnace:form.furnace, chemist:email}); }}>Clear</button>
                <button type="button" className="ml-auto bg-indigo-600 text-white px-3 py-2 rounded" onClick={saveSlag}>Add Slag Sample</button>
              </div>
            </form>

            <div className="mt-4">
              <h4 className="font-medium">Existing entries ({entries.filter(e=>e.date===selectedDate).length})</h4>
              <div className="max-h-48 overflow-auto mt-2">
                <table className="w-full text-sm border-collapse">
                  <thead className="text-left text-xs text-slate-600">
                    <tr><th>F</th><th>Tap</th><th>Time</th><th>Mn</th><th>C</th><th>Chef</th><th></th></tr>
                  </thead>
                  <tbody>
                    {entries.filter(e=>e.date===selectedDate).sort((a,b)=> (a.furnace-b.furnace)|| (a.tappingNo-b.tappingNo)).map((en,idx)=> (
                      <tr key={idx} className="even:bg-slate-50">
                        <td className="py-1">{en.furnace}</td>
                        <td>{en.tappingNo}</td>
                        <td>{en.time}</td>
                        <td>{en.mn}</td>
                        <td>{en.c}</td>
                        <td>{en.chemist}</td>
                        <td><button className="text-red-500 text-xs" onClick={()=>deleteEntry(entries.indexOf(en))}>Del</button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

          </section>

          <aside className="bg-white p-4 rounded shadow">
            <h3 className="font-semibold mb-2">HOD Dashboard</h3>
            <div className="space-y-3">
              {[1,2].map(f=>{
                const s = statsFor(selectedDate, f);
                return (
                  <div key={f} className="p-2 border rounded">
                    <div className="flex items-center justify-between"><div className="font-medium">Furnace {f}</div><div className="text-sm text-slate-600">{s.count}/13</div></div>
                    <div className="text-xs mt-2">Mn avg: <span className="font-medium">{s.avg.mn}</span> | C avg: <span className="font-medium">{s.avg.c}</span></div>
                  </div>
                );
              })}

              <div className="mt-2">
                <h4 className="font-medium">Slag Samples</h4>
                <div className="max-h-32 overflow-auto mt-2 text-sm">
                  <table className="w-full text-xs">
                    <thead><tr className="text-slate-600"><th>#</th><th>F</th><th>Time</th><th></th></tr></thead>
                    <tbody>
                      {slagEntries.filter(s=>s.date===selectedDate).map((s,idx)=>(
                        <tr key={idx} className="even:bg-slate-50"><td>{idx+1}</td><td>{s.furnace}</td><td>{s.time}</td><td><button className="text-red-500 text-xs" onClick={()=>deleteSlag(idx)}>Del</button></td></tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="mt-3">
                <button className="w-full bg-emerald-600 text-white py-2 rounded" onClick={exportReport}>Generate & Download PDF</button>
              </div>

            </div>
          </aside>
        </main>

        <div className="mt-6">
          <div ref={reportRef} className="p-6 bg-white rounded shadow print:p-0" style={{width: '1000px', margin: '0 auto'}}>
            <div className="text-center mb-3">
              <h2 className="text-lg font-bold">PELden Enterprises Limited</h2>
              <div className="text-sm">Daily Tapping Analysis Report</div>
              <div className="text-sm">Date: {selectedDate}</div>
            </div>

            {[1,2].map(f=> (
              <div key={f} className="mb-4">
                <h3 className="font-semibold">Furnace-{f} Tapping Analysis</h3>
                <table className="w-full text-sm border-collapse" style={{border: '1px solid #ddd'}}>
                  <thead>
                    <tr className="bg-slate-100 text-xs"><th className="p-2 border">Sl.No.</th><th className="p-2 border">Tapping Time</th><th className="p-2 border">Mn%</th><th className="p-2 border">C%</th><th className="p-2 border">CSi(C)%</th><th className="p-2 border">Si%</th><th className="p-2 border">Pt(Si)%</th><th className="p-2 border">P%</th><th className="p-2 border">CSi(S)%</th><th className="p-2 border">Fe%</th><th className="p-2 border">MnO%</th></tr>
                  </thead>
                  <tbody>
                    {buildReportArray(selectedDate, f).map((row, idx)=> (
                      <tr key={idx} className="even:bg-white">
                        <td className="p-2 border text-center">{idx+1}</td>
                        <td className="p-2 border text-center">{row.time || ''}</td>
                        <td className="p-2 border text-center">{row.mn || ''}</td>
                        <td className="p-2 border text-center">{row.c || ''}</td>
                        <td className="p-2 border text-center">{row.csi_c || ''}</td>
                        <td className="p-2 border text-center">{row.si || ''}</td>
                        <td className="p-2 border text-center">{row.pt_si || ''}</td>
                        <td className="p-2 border text-center">{row.p || ''}</td>
                        <td className="p-2 border text-center">{row.csi_s || ''}</td>
                        <td className="p-2 border text-center">{row.fe || ''}</td>
                        <td className="p-2 border text-center">{row.mno || ''}</td>
                      </tr>
                    ))}
                    <tr className="bg-slate-100 font-medium">
                      <td className="p-2 border text-center" colSpan={2}>Daily Avg.</td>
                      {['mn','c','csi_c','si','pt_si','p','csi_s','fe','mno'].map((k, i)=>{
                        const s = statsFor(selectedDate, f);
                        return (<td key={i} className="p-2 border text-center">{s.avg[k]}</td>);
                      })}
                    </tr>
                  </tbody>
                </table>
              </div>
            ))}

            <div className="mt-4">
              <h3 className="font-semibold">Slag Analysis (Selected Date)</h3>
              <table className="w-full text-sm border-collapse mt-2" style={{border: '1px solid #ddd'}}>
                <thead>
                  <tr className="bg-slate-100 text-xs"><th className="p-2 border">Sl.No.</th><th className="p-2 border">Tapping Time</th><th className="p-2 border">MnO%</th><th className="p-2 border">SiO2%</th><th className="p-2 border">CaO%</th><th className="p-2 border">MgO%</th><th className="p-2 border">Al2O3%</th><th className="p-2 border">FeO%</th><th className="p-2 border">Basicity</th></tr>
                </thead>
                <tbody>
                  {slagEntries.filter(s=>s.date===selectedDate).map((s, idx)=> (
                    <tr key={idx}><td className="p-2 border text-center">{idx+1}</td><td className="p-2 border text-center">{s.time}</td><td className="p-2 border text-center">{s.mnO}</td><td className="p-2 border text-center">{s.siO2}</td><td className="p-2 border text-center">{s.caO}</td><td className="p-2 border text-center">{s.mgO}</td><td className="p-2 border text-center">{s.al2o3}</td><td className="p-2 border text-center">{s.feO}</td><td className="p-2 border text-center">{s.basicity}</td></tr>
                  ))}
                  <tr className="bg-slate-100 font-medium"><td className="p-2 border" colSpan={2}>Daily Avg.</td><td className="p-2 border text-center"></td><td className="p-2 border"></td><td className="p-2 border"></td><td className="p-2 border"></td><td className="p-2 border"></td><td className="p-2 border"></td><td className="p-2 border"></td></tr>
                </tbody>
              </table>
            </div>

            <div className="text-xs text-slate-500 mt-3">Generated by PELden Tapping Logger</div>
          </div>
        </div>

      </div>
    </div>
  );
}
