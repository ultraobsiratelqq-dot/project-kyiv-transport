// WAV, OGG or any local browser-decodable recording. See README.md.
const cityRecordings=[
 {id:'kyiv.central.safety',file:'concourse.wav',category:'station-pa',building:182584465,
  x:0,y:1000,volume:.28,radius:1820,loop:false,interval:95,delay:5,fade:.35,profile:'hall',
  hours:[0,24],source:'Yaroslivka Studios · Piper uk_UA-lada-medium',license:'Original text and synthesis, Lada dataset Apache-2.0'},
 {id:'kyiv.south.concourse',file:'south.wav',category:'station-pa',building:165774319,
  x:-105,y:1000,volume:.26,radius:1750,loop:false,interval:110,delay:7,fade:.4,profile:'hall',
  hours:[0,24],source:'Yaroslivka Studios · Piper uk_UA-lada-medium',license:'Original text and synthesis, Lada dataset Apache-2.0'}
]
// Local procedural soundscapes. Coordinates in the game's OSM plane.
for(const [id,file,x,y,radius,volume] of [
 ['dnipro.quay','shore.wav',3144,2764,390,.29],
 ['hydro.beach','shore.wav',4238,1960,360,.27],
 ['hydro.court','court.wav',4572,1601,132,.16]
])cityRecordings.push({id,file,x,y,street:true,radius,volume,category:'ambience',loop:true,
 fade:1.3,profile:'street',hours:file==='shore.wav'?[0,24]:[8,21],
 source:'Yaroslivka Studios · shore.py',license:'CC0-1.0'})
