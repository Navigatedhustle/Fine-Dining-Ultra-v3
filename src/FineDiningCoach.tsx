import React, {useEffect, useMemo, useState} from 'react';

type CuisineKey = 'Steakhouse' | 'Italian' | 'Sushi/Japanese' | 'Mexican' | 'Chinese' | 'Indian' | 'American' | 'Mediterranean' | 'French' ;
type GoalPreset = 'Cut (rapid)' | 'Cut (steady)' | 'Maintenance while traveling';
type AlcoholType = 'wine' | 'spirits' | 'beer' | 'none';
type Mode = 'Quick' | 'Standard' | 'Power';

const UI = {
  Button: (props: React.ButtonHTMLAttributes<HTMLButtonElement>) => <button {...props} className={
    `inline-flex items-center justify-center rounded-2xl px-4 py-2 text-sm font-medium shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2
     disabled:opacity-50 disabled:cursor-not-allowed
     bg-gray-900 text-white hover:bg-gray-800 ` + (props.className??'')} />,
  Input: (props: React.InputHTMLAttributes<HTMLInputElement>) => <input {...props} className={
    `w-full rounded-xl border px-3 py-2 text-sm bg-white border-gray-300
     focus:outline-none focus:ring-2 focus:ring-blue-500 ` + (props.className??'')} />,
  Textarea: (props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) => <textarea {...props} className={
    `w-full rounded-xl border px-3 py-2 text-sm bg-white border-gray-300
     focus:outline-none focus:ring-2 focus:ring-blue-500 ` + (props.className??'')} />,
  Switch: ({checked, onCheckedChange}: {checked:boolean, onCheckedChange:(v:boolean)=>void}) => (
    <button aria-pressed={checked} onClick={()=>onCheckedChange?.(!checked)}
      className={`h-6 w-11 rounded-full transition-colors ${checked?'bg-blue-600':'bg-gray-300'} relative`}>
      <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform ${checked?'translate-x-5':'translate-x-0.5'}`} />
    </button>
  ),
  Badge: (props: React.HTMLAttributes<HTMLSpanElement>) => <span {...props} className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium bg-gray-100 text-gray-800 ${props.className??''}`} />,
  Card: (props: React.HTMLAttributes<HTMLDivElement>) => <div {...props} className={`rounded-2xl border shadow-sm bg-white/90 backdrop-blur border-gray-200 ${props.className??''}`} />,
  CardHeader: (props: React.HTMLAttributes<HTMLDivElement>) => <div {...props} className={`p-4 ${props.className??''}`} />,
  CardTitle: (props: React.HTMLAttributes<HTMLHeadingElement>) => <h3 {...props} className={`text-lg font-semibold ${props.className??''}`} />,
  CardDescription: (props: React.HTMLAttributes<HTMLParagraphElement>) => <p {...props} className={`text-sm text-gray-600 ${props.className??''}`} />,
  CardContent: (props: React.HTMLAttributes<HTMLDivElement>) => <div {...props} className={`p-4 pt-0 ${props.className??''}`} />,
};

const utils:any = {
  estimateMacros(d:any){
    const base = d.name.toLowerCase().includes('filet') ? {kcal:[520,650],protein:[55,65],carbs:[0,10],fat:[28,40],fiber:[0,2]} :
                 d.name.toLowerCase().includes('salmon')? {kcal:[320,480],protein:[30,40],carbs:[0,10],fat:[18,28],fiber:[0,2]} :
                 {kcal:[480,700],protein:[35,55],carbs:[0,60],fat:[10,35],fiber:[0,8]};
    return base;
  },
  proteinPer100Kcal(r:any){ const midP=(r.protein[0]+r.protein[1])/2; const midK=(r.kcal[0]+r.kcal[1])/2; return Math.round((midP/midK)*1000)/10; },
};

function useLocalState<T>(key:string, initial:T){
  const [val,setVal]=useState<T>(()=>{ try{ const raw=localStorage.getItem(key); return raw? JSON.parse(raw) as T : initial; }catch{return initial;} });
  useEffect(()=>{ localStorage.setItem(key, JSON.stringify(val)); },[key,val]);
  return [val,setVal] as const;
}

const defaultState:any={mode:'Standard',goal:'Cut (steady)',mealType:'dinner',trainingDay:false,cuisine:'Steakhouse',
prefs:{lowSodium:false,lowCarb:false,highFiber:true,spice:'medium'},alcohol:{plan:0,type:'none'},nextMorningRebalance:true,walkMins:10,favorites:[],recents:[]};

const FineDiningCoach: React.FC<{className?:string}> = ({className}) => {
  const [state,setState]=useLocalState('fdc_v1_state', defaultState);

  const dishes = useMemo(()=>{
    const fallback=[{name:'Filet mignon (8 oz), grilled'},{name:'Grilled salmon (6–8 oz)'},{name:'Grilled chicken breast (6–8 oz)'}];
    if (state.menuText && String(state.menuText).trim().length>0) return String(state.menuText).split('\n').map((n:string)=>({name:n.trim()}));
    return fallback;
  },[state.menuText]);

  const ranked = useMemo(()=>{
    const arr = dishes.map((d:any)=>{
      const macros=utils.estimateMacros(d);
      const score = utils.proteinPer100Kcal(macros);
      return {dish:d, macros, script:'no butter; grilled; sauce on side; half-starch; double veg', score};
    });
    arr.sort((a:any,b:any)=>b.score-a.score);
    return arr.slice(0,3).map((r:any,i:number)=>({rank:i+1, dish:r.dish, why:'Protein density with calorie control.', script:r.script, macros:r.macros, proteinPer100kcal:r.score, badges:['High-Protein']}));
  },[dishes]);

  const handleCuisineChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setState((s:any)=>({...s, cuisine: e.target.value as CuisineKey}));
  };
  const handleKcalChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = Number(e.target.value || 0);
    setState((s:any)=>({...s, remainingKcal: v }));
  };
  const handleMenuChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setState((s:any)=>({...s, menuText: e.target.value }));
  };

  return (
    <div className={`fine-dining-coach w-full max-w-3xl mx-auto p-4 sm:p-6 text-gray-900 ${className??''}`}>
      <header className="mb-4">
        <h1 className="text-2xl font-bold tracking-tight">Fine Dining Coach</h1>
        <p className="text-sm text-gray-600">Make elite choices at restaurants in under 60 seconds. All local.</p>
      </header>

      <UI.Card className="mb-4">
        <UI.CardHeader>
          <UI.CardTitle>Inputs</UI.CardTitle>
          <UI.CardDescription>Use cuisine + calories, paste menu text if you have it.</UI.CardDescription>
        </UI.CardHeader>
        <UI.CardContent className="grid grid-cols-1 gap-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs">Cuisine</label>
              <select className="w-full rounded-xl border px-3 py-2 bg-white" value={state.cuisine} onChange={handleCuisineChange}>
                <option>Steakhouse</option><option>Italian</option><option>Sushi/Japanese</option><option>Mexican</option><option>Chinese</option><option>Indian</option><option>American</option><option>Mediterranean</option><option>French</option>
              </select>
            </div>
            <div>
              <label className="text-xs">Remaining Calories (kcal)</label>
              <UI.Input type="number" value={state.remainingKcal ?? 650} onChange={handleKcalChange} />
            </div>
          </div>
          <div>
            <label className="text-xs">Menu text (one per line)</label>
            <UI.Textarea rows={4} placeholder="Filet mignon 8 oz; Grilled salmon; Mashed potatoes" value={state.menuText||''} onChange={handleMenuChange} />
          </div>
        </UI.CardContent>
      </UI.Card>

      <UI.Card className="mb-4">
        <UI.CardHeader>
          <UI.CardTitle>Top Picks (Ranked)</UI.CardTitle>
          <UI.CardDescription>Primary: protein density; Secondary: lower calories.</UI.CardDescription>
        </UI.CardHeader>
        <UI.CardContent className="space-y-4">
          {ranked.map((p:any)=>(
            <div key={p.rank} className="rounded-xl border p-3 bg-white border-gray-200">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-xs text-gray-500">#{p.rank}</div>
                  <div className="font-semibold">{p.dish.name}</div>
                  <div className="text-xs text-gray-600">{p.why}</div>
                </div>
                <div className="flex gap-1 flex-wrap">{p.badges?.map((b:string)=><UI.Badge key={b}>{b}</UI.Badge>)}</div>
              </div>
              <div className="mt-2 text-sm"><span className="font-medium">Say this:</span> “{p.script}”.</div>
              <div className="mt-2 grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs">
                <div><span className="font-medium">kcal:</span> {p.macros.kcal[0]}–{p.macros.kcal[1]}</div>
                <div><span className="font-medium">Protein:</span> {p.macros.protein[0]}–{p.macros.protein[1]} g</div>
                <div><span className="font-medium">Carbs:</span> {p.macros.carbs[0]}–{p.macros.carbs[1]} g</div>
                <div><span className="font-medium">Fat:</span> {p.macros.fat[0]}–{p.macros.fat[1]} g</div>
                <div><span className="font-medium">Fiber:</span> {p.macros.fiber[0]}–{p.macros.fiber[1]} g</div>
              </div>
            </div>
          ))}
        </UI.CardContent>
      </UI.Card>

      <footer className="text-[11px] text-gray-500 mt-6">
        <p>All client-side; estimates only.</p>
      </footer>
    </div>
  );
};

export default FineDiningCoach;
