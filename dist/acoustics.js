// Direct signal, short room response, long tunnel response, cutoff, low cut.
const acousticZones={
 open:[1,.045,.009,7200,140],rotunda:[.76,.32,.38,4200,200],deep:[.79,.32,.29,4100,240],
 link:[.75,.34,.34,3600,240],
 inside:[.93,.19,.05,4800,170],street:[1,0,0,7900,120],hall:[.89,.25,.045,4900,210],
 escalator:[.71,.12,.48,4300,225],platform:[.84,.31,.14,4100,260],
 car:[.96,.07,0,5400,180],tunnel:[.91,.1,.13,3650,165]
}
function escalatorField(){
 if(zone==='link')return clamp((Math.abs(player.x)-810)/320,0,1)
 if(transfer?.duration>=10)return 1
 if(zone==='rotunda')return .65
 if((station>=30&&station<=35))return 0
 if(zone!=='hall'&&zone!=='platform')return 0
 if(transfer?.duration===1.35)return 1
 const d=Math.hypot(player.x-100,player.y+(zone==='hall'?310:0))
 return clamp((245-d)/160,0,1)**2
}
function tunnelField(){
 if(!ride||ride.leg.kind==='stop')return 0
 return (1-(typeof East==='undefined'?0:East.field(ride)))*clamp(Math.min(ride.distance,ride.leg.kind==='turn'?180:ride.leg.m-ride.distance)/110,0,1)
}
function roomResponse(ctx,seconds,delay){
 const rate=ctx.sampleRate,ir=ctx.createBuffer(2,Math.ceil(seconds*rate),rate)
 for(let channel=0;channel<2;channel++){
  const data=ir.getChannelData(channel)
  let tail=0
  for(let i=Math.ceil(delay*rate);i<data.length;i++){
   const t=i/rate-delay
   tail=.64*tail+.36*(2*Math.random()-1)
   data[i]=tail*Math.exp(-5.4*t/seconds)*Math.min(1,t*48)
  }
  for(const [i,ms] of [0,19,43,86,151,229,351].entries()){
   const pos=Math.floor(rate*(delay+ms/1000+.004*(channel^(i%2))))
   data[pos]=(channel===i%2?1:-.58)*.95**i
  }
 }
 const fx=ctx.createConvolver()
 fx.buffer=ir
 return fx
}
function voiceSpace(ctx,spatial,pa,gain,level,low,high){
 const dry=gain(pa,1)
 spatial.connect(dry)
 // Vary sends, allowing the existing tails to decay uninterrupted.
 function send(seconds,delay){
  const fx=roomResponse(ctx,seconds,delay),input=gain(fx)
  spatial.connect(input);fx.connect(pa)
  return input.gain
 }
 const early=send(.91,.018),late=send(3.65,.048)
 return (distance,preview)=>{
  const base=acousticZones[preview?'car':zone==='platform'&&(station>=30&&station<=35)?'open':zone==='platform'&&station===29?'deep':zone]
  const target=ride?acousticZones.tunnel:acousticZones.escalator
  const mix=preview?0:ride?tunnelField():escalatorField()
  const at=i=>base[i]+(target[i]-base[i])*mix
  level(dry.gain,at(0),.16);level(early,at(1),.18);level(late,at(2),.18)
  level(low.frequency,Math.max(1200,at(3)/(1+.42*distance)),.14)
  level(high.frequency,at(4),.16)
 }
}
