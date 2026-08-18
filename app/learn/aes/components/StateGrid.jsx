"use client";
import{motion,useReducedMotion}from"framer-motion";
import{hx}from"../lib/aesLogic";
export default function StateGrid({state,title,accent="blue",delay=0,compact=false}){
 const reduce=useReducedMotion();
 const color={blue:"bg-blue-600 border-blue-400",violet:"bg-violet-700 border-violet-400",green:"bg-green-700 border-green-400",amber:"bg-amber-500 border-amber-300",cyan:"bg-cyan-600 border-cyan-400"}[accent]||"bg-blue-600 border-blue-400";
 return <div className="w-fit">{title&&<p className="mb-2 text-[10px] font-black italic uppercase tracking-wider text-slate-500">{title}</p>}
 <div className="rounded-[18px] bg-slate-950 p-2 shadow-lg"><div className="grid grid-cols-4 gap-1">
 {state?.flatMap((row,r)=>row.map((v,c)=><motion.div key={`${r}-${c}-${v}`} initial={reduce?false:{opacity:0,y:-28,scale:.82}} animate={{opacity:1,y:0,scale:1}} transition={{delay:reduce?0:delay+(r*4+c)*.035,duration:.3}} className={`flex items-center justify-center rounded-lg border font-mono font-black italic text-white ${compact?"h-9 w-9 text-[10px]":"h-11 w-11 text-xs sm:h-12 sm:w-12"} ${color}`}>{hx(v)}</motion.div>))}
 </div></div></div>
}