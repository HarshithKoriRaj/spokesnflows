const DATA_ROOT="../data/processed";
const DAY_ORDER=["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"];
const tooltip=d3.select("body").append("div").attr("class","tooltip");

async function csv(name){const r=await fetch(`${DATA_ROOT}/${name}`,{cache:"no-store"});if(!r.ok)throw new Error(`Cannot load ${name}`);return d3.csvParse(await r.text(),d=>d)}
const isTrue=v=>String(v).toLowerCase()==="true";
const hh=h=>String(h).padStart(2,"0");
function tip(event,html){tooltip.html(html).style("left",`${Math.min(event.clientX+12,window.innerWidth-260)}px`).style("top",`${event.clientY-10}px`).style("opacity",1)}

function renderQ1(data){
  const host=d3.select("#q1-chart");host.selectAll("*").remove();
  const w=1060,h=390,m={top:48,right:18,bottom:50,left:72};
  const svg=host.append("svg").attr("viewBox",`0 0 ${w} ${h}`);
  const groups=["member","casual"];const pw=(w-m.left-m.right)/2;
  const all=data.map(d=>+d.trips_per_day);const color=d3.scaleSequential().domain([d3.min(all),d3.max(all)]).interpolator(d3.interpolateYlGnBu);
  const y=d3.scaleBand().domain(DAY_ORDER).range([m.top,h-m.bottom]).padding(.06);
  groups.forEach((group,i)=>{
    const rows=data.filter(d=>d.rider_type===group);const x=d3.scaleBand().domain(d3.range(24)).range([m.left+i*pw,m.left+(i+1)*pw-12]).padding(.05);const g=svg.append("g");
    g.append("text").attr("x",m.left+i*pw+pw/2).attr("y",24).attr("text-anchor","middle").attr("font-weight",700).text(group==="member"?"Members":"Casual riders");
    g.selectAll("rect").data(rows).join("rect").attr("x",d=>x(+d.hour)).attr("y",d=>y(d.day_name)).attr("width",x.bandwidth()).attr("height",y.bandwidth()).attr("rx",1).attr("fill",d=>color(+d.trips_per_day)).on("pointerenter",(event,d)=>tip(event,`<b>${d.day_name} ${String(d.hour).padStart(2,"0")}:00</b><br>${d.rider_type}: ${(+d.trips_per_day).toLocaleString(undefined,{maximumFractionDigits:1})} trips/day`)).on("pointerleave",()=>tooltip.style("opacity",0));
    g.append("g").attr("class","axis").attr("transform",`translate(0,${h-m.bottom})`).call(d3.axisBottom(d3.scaleLinear().domain([0,23]).range([m.left+i*pw,m.left+(i+1)*pw-12])).ticks(6).tickFormat(d=>String(d).padStart(2,"0")));
    g.append("g").attr("class","axis").attr("transform",`translate(${m.left+i*pw},0)`).call(d3.axisLeft(y));
  });
  svg.append("text").attr("class","axis-title").attr("x",w/2).attr("y",h-8).attr("text-anchor","middle").text("Hour of day");
  svg.append("text").attr("class","axis-title").attr("transform","rotate(-90)").attr("x",-h/2).attr("y",16).attr("text-anchor","middle").text("Day of week");
}

function renderQ2Ranking(sh,stations,day,hour){
  const host=d3.select("#q2-chart");host.selectAll("*").remove();
  const names=new Map(stations.map(d=>[d.station_id,d.name||d.station_id]));
  let rows=sh.filter(d=>d.day_type===day&&+d.hour===+hour).map(d=>({...d,name:names.get(d.station_id)||d.station_id,net:+d.cum_net_per_dock,hourNet:+d.net_per_dock,departures:+d.departures_per_day,arrivals:+d.arrivals_per_day})).sort((a,b)=>b.net-a.net).slice(0,10).concat(sh.filter(d=>d.day_type===day&&+d.hour===+hour).map(d=>({...d,name:names.get(d.station_id)||d.station_id,net:+d.cum_net_per_dock,hourNet:+d.net_per_dock,departures:+d.departures_per_day,arrivals:+d.arrivals_per_day})).sort((a,b)=>a.net-b.net).slice(0,10)).filter((d,i,a)=>a.findIndex(v=>v.station_id===d.station_id)===i);
  const w=1060,h=430,m={top:20,right:28,bottom:48,left:250};
  const x=d3.scaleLinear().domain([Math.min(-.02,d3.min(rows,d=>d.net)||0),Math.max(.02,d3.max(rows,d=>d.net)||0)]).nice().range([m.left,w-m.right]);
  const y=d3.scaleBand().domain(rows.map(d=>d.name)).range([m.top,h-m.bottom]).padding(.22);
  const svg=host.append("svg").attr("viewBox",`0 0 ${w} ${h}`);
  svg.append("g").attr("class","grid").attr("transform",`translate(${m.left},0)`).call(d3.axisLeft(y).tickSize(-(w-m.left-m.right)).tickFormat(""));
  svg.append("line").attr("x1",x(0)).attr("x2",x(0)).attr("y1",m.top).attr("y2",h-m.bottom).attr("stroke","#4b5563").attr("stroke-dasharray","5 4");
  svg.append("g").attr("class","axis").attr("transform",`translate(0,${h-m.bottom})`).call(d3.axisBottom(x).ticks(8));
  svg.append("g").attr("class","axis").attr("transform",`translate(${m.left},0)`).call(d3.axisLeft(y));
  svg.selectAll("rect").data(rows).join("rect").attr("x",d=>Math.min(x(0),x(d.net))).attr("y",d=>y(d.name)).attr("width",d=>Math.abs(x(d.net)-x(0))).attr("height",y.bandwidth()).attr("fill",d=>d.net>=0?"#2f6f9f":"#c44f48").on("pointerenter",(event,d)=>tip(event,`<b>${d.name}</b><br>Net since midnight: ${d.net.toFixed(2)} trips per dock (≈${Math.round(d.net*(+d.capacity||0))} bikes, ${(+d.capacity||0)} docks)<br>In the ${hh(hour)}:00 hour: ${d.arrivals.toFixed(1)} arrivals, ${d.departures.toFixed(1)} departures per day`)).on("pointerleave",()=>tooltip.style("opacity",0)).on("click",(event,d)=>selectStation(d.station_id));
  svg.append("text").attr("class","axis-title").attr("x",w/2).attr("y",h-6).attr("text-anchor","middle").text(`Net trips per dock, 00:00 to ${hh(hour)}:59 (negative = losing bikes, positive = gaining)`);
  svg.selectAll("text.sel").data(rows.filter(d=>d.station_id===document.getElementById("q2-station").value)).join("text").attr("class","label").attr("x",d=>d.net>=0?x(d.net)+6:x(d.net)-6).attr("y",d=>y(d.name)+y.bandwidth()/2+4).attr("text-anchor",d=>d.net>=0?"start":"end").attr("font-weight",700).text("◀ selected");
}

let profileState={stations:null,sh:null,day:"weekday",hour:8};
function stationLabel(d){return d.name?`${d.name} · ${d.borough||"Borough unknown"}`:d.station_id}
function selectStation(id){if(!profileState.stations||!id)return;const station=profileState.stations.find(d=>d.station_id===id);if(!station)return;const select=document.getElementById("q2-station");select.value=id;document.getElementById("q2-selected-note").textContent=`${station.name||id} · capacity ${station.capacity&&+station.capacity>0?+station.capacity+" docks":"missing"}`;renderQ2Ranking(profileState.sh,profileState.stations,profileState.day,profileState.hour);renderProfile(profileState.sh,profileState.day,id);}

function renderProfile(sh,day,id){
  const host=d3.select("#q2-profile");host.selectAll("*").remove();if(!id)return;
  const rows=sh.filter(d=>d.station_id===id&&d.day_type===day).map(d=>({...d,h:+d.hour,arr:+d.arrivals_per_day,dep:+d.departures_per_day})).sort((a,b)=>a.h-b.h);
  if(!rows.length)return;
  const w=1060,h=300,m={top:20,right:28,bottom:42,left:58};
  const x=d3.scaleLinear().domain([0,23]).range([m.left,w-m.right]);
  const y=d3.scaleLinear().domain([0,Math.max(1,d3.max(rows,d=>Math.max(d.arr,d.dep)))]).nice().range([h-m.bottom,m.top]);
  const svg=host.append("svg").attr("viewBox",`0 0 ${w} ${h}`);
  svg.append("g").attr("class","grid").attr("transform",`translate(${m.left},0)`).call(d3.axisLeft(y).tickSize(-(w-m.left-m.right)).tickFormat(""));
  svg.append("g").attr("class","axis").attr("transform",`translate(0,${h-m.bottom})`).call(d3.axisBottom(x).ticks(12).tickFormat(d=>`${String(d).padStart(2,"0")}:00`));
  svg.append("g").attr("class","axis").attr("transform",`translate(${m.left},0)`).call(d3.axisLeft(y));
  const arr=d3.line().x(d=>x(d.h)).y(d=>y(d.arr)).curve(d3.curveMonotoneX);const dep=d3.line().x(d=>x(d.h)).y(d=>y(d.dep)).curve(d3.curveMonotoneX);
  svg.append("path").datum(rows).attr("fill","none").attr("stroke","#2f6f9f").attr("stroke-width",3).attr("d",arr).on("pointerenter",()=>{});svg.append("path").datum(rows).attr("fill","none").attr("stroke","#c44f48").attr("stroke-width",3).attr("d",dep);
  svg.selectAll("circle.a").data(rows).join("circle").attr("cx",d=>x(d.h)).attr("cy",d=>y(d.arr)).attr("r",3).attr("fill","#2f6f9f").on("pointerenter",(event,d)=>tip(event,`<b>${String(d.h).padStart(2,"0")}:00</b><br>Arrivals: ${d.arr.toFixed(2)} per day`)).on("pointerleave",()=>tooltip.style("opacity",0));
  svg.selectAll("circle.d").data(rows).join("circle").attr("cx",d=>x(d.h)).attr("cy",d=>y(d.dep)).attr("r",3).attr("fill","#c44f48").on("pointerenter",(event,d)=>tip(event,`<b>${String(d.h).padStart(2,"0")}:00</b><br>Departures: ${d.dep.toFixed(2)} per day`)).on("pointerleave",()=>tooltip.style("opacity",0));
  const cur=rows.find(d=>d.h===profileState.hour);if(cur){svg.append("line").attr("x1",x(cur.h)).attr("x2",x(cur.h)).attr("y1",m.top).attr("y2",h-m.bottom).attr("stroke","#9aa5b1").attr("stroke-dasharray","4 4");svg.append("text").attr("class","label").attr("x",x(cur.h)+6).attr("y",m.top+12).text(`By ${hh(cur.h)}:59: ${(+cur.cum_net_per_dock).toFixed(2)} net trips per dock`);}
  svg.append("text").attr("class","axis-title").attr("x",(m.left+w-m.right)/2).attr("y",h-6).attr("text-anchor","middle").text("Hour of day (average weekday or weekend day)");svg.append("text").attr("class","axis-title").attr("transform","rotate(-90)").attr("x",-h/2).attr("y",14).attr("text-anchor","middle").text("Trips per hour");
  const legend=svg.append("g").attr("transform",`translate(${w-220},${m.top})`);legend.append("line").attr("x1",0).attr("x2",28).attr("stroke","#2f6f9f").attr("stroke-width",3);legend.append("text").attr("x",34).attr("y",4).attr("class","label").text("Arrivals");legend.append("line").attr("x1",82).attr("x2",110).attr("stroke","#c44f48").attr("stroke-width",3);legend.append("text").attr("x",116).attr("y",4).attr("class","label").text("Departures");
}

function setupQ2(sh,stations){profileState={stations,sh,day:"weekday",hour:10};const select=document.getElementById("q2-station");stations.filter(d=>d.capacity&&+d.capacity>0).sort((a,b)=>a.name.localeCompare(b.name)).forEach(d=>select.append(new Option(stationLabel(d),d.station_id)));select.addEventListener("change",()=>selectStation(select.value));
  const day=document.getElementById("q2-day"),hour=document.getElementById("q2-hour");const update=()=>{profileState.day=day.value;profileState.hour=+hour.value;document.getElementById("q2-hour-output").value=`00:00–${hh(hour.value)}:59`;renderQ2Ranking(sh,stations,day.value,+hour.value);if(select.value)renderProfile(sh,day.value,select.value)};day.addEventListener("change",update);hour.addEventListener("input",update);
  const byName=n=>(stations.find(d=>d.name===n)||{}).station_id;
  document.querySelectorAll("[data-example]").forEach(b=>b.addEventListener("click",()=>{day.value="weekday";hour.value=b.dataset.hour;const id=byName(b.dataset.example);if(id)select.value=id;update();if(id)selectStation(id);}));
  const first=byName("E 20 St & FDR Dr");if(first)select.value=first;update();if(first)selectStation(first);}

function renderQ3(data,period,crossingsOnly,includeSame){
  const host=d3.select("#q3-chart");host.selectAll("*").remove();
  let rows=data.filter(d=>d.period===period&&d.end_nta);
  if(!includeSame)rows=rows.filter(d=>d.start_nta!==d.end_nta);
  if(crossingsOnly)rows=rows.filter(d=>isTrue(d.crosses_borough));
  rows=rows.map(d=>({...d,label:d.start_nta===d.end_nta?`Within ${d.start_nta_name}`:`${d.start_nta_name} → ${d.end_nta_name}`,perDay:+d.trips_per_day,trips:+d.trips,crosses:isTrue(d.crosses_borough)})).sort((a,b)=>b.perDay-a.perDay).slice(0,15);
  if(!rows.length){host.append("p").attr("class","legend-note").text("No neighborhood pairs match these filters.");return}
  const w=1060,h=470,m={top:18,right:60,bottom:48,left:390};const x=d3.scaleLinear().domain([0,d3.max(rows,d=>d.perDay)]).nice().range([m.left,w-m.right]);const y=d3.scaleBand().domain(rows.map(d=>d.label)).range([m.top,h-m.bottom]).padding(.23);const svg=host.append("svg").attr("viewBox",`0 0 ${w} ${h}`);
  svg.append("g").attr("class","axis").attr("transform",`translate(0,${h-m.bottom})`).call(d3.axisBottom(x).ticks(7));svg.append("g").attr("class","axis").attr("transform",`translate(${m.left},0)`).call(d3.axisLeft(y));
  svg.selectAll("rect").data(rows).join("rect").attr("x",m.left).attr("y",d=>y(d.label)).attr("width",d=>x(d.perDay)-m.left).attr("height",y.bandwidth()).attr("rx",2).attr("fill",d=>d.crosses?"#e69b3a":"#2f6f9f").on("pointerenter",(event,d)=>tip(event,`<b>${d.label}</b><br>${d.perDay.toFixed(0)} trips per day in this period<br>${d.start_borough} → ${d.end_borough}${d.crosses?" (crosses a borough line)":""}`)).on("pointerleave",()=>tooltip.style("opacity",0));
  svg.selectAll("text.v").data(rows).join("text").attr("class","label").attr("x",d=>x(d.perDay)+5).attr("y",d=>y(d.label)+y.bandwidth()/2+4).text(d=>d.perDay.toFixed(0));
  svg.append("text").attr("class","axis-title").attr("x",(m.left+w-m.right)/2).attr("y",h-6).attr("text-anchor","middle").text("Average trips per day in the selected period");
}

function renderQ4(data,month){
  const host=d3.select("#q4-chart");host.selectAll("*").remove();
  let rows=data.filter(d=>month==="all"||d.date.startsWith(month));const memberAvg=d3.rollup(rows,v=>d3.mean(v,d=>+d.member_trips),d=>d.date.slice(0,7));const casualAvg=d3.rollup(rows,v=>d3.mean(v,d=>+d.casual_trips),d=>d.date.slice(0,7));
  rows=rows.map(d=>({...d,temp:+d.tmax_f,member:+d.member_trips/memberAvg.get(d.date.slice(0,7))*100,casual:+d.casual_trips/casualAvg.get(d.date.slice(0,7))*100,rain:+d.precip_in>0||+d.snow_in>0}));
  const w=1060,h=380,m={top:30,right:30,bottom:52,left:64};const pw=(w-m.left-m.right)/2;
  const tempMin=d3.min(rows,d=>d.temp)||0;const tempMax=d3.max(rows,d=>d.temp)||100;const pctMax=d3.max(rows,d=>Math.max(d.member,d.casual))||200;
  ["member","casual"].forEach((kind,i)=>{const x=d3.scaleLinear().domain([tempMin,tempMax]).nice().range([m.left+i*pw,m.left+(i+1)*pw]);const y=d3.scaleLinear().domain([0,pctMax]).nice().range([h-m.bottom,m.top]);const svg=host.selectAll("svg").empty()?host.append("svg").attr("viewBox",`0 0 ${w} ${h}`):host.select("svg");svg.append("g").attr("class","axis").attr("transform",`translate(0,${h-m.bottom})`).call(d3.axisBottom(x).ticks(6));
    svg.append("g").attr("class","axis").attr("transform",`translate(${m.left+i*pw},0)`).call(i===0?d3.axisLeft(y):d3.axisRight(y).tickFormat(""));svg.append("text").attr("x",m.left+i*pw+pw/2).attr("y",18).attr("text-anchor","middle").attr("font-weight",700).text(kind==="member"?"Members":"Casual riders");svg.selectAll(`circle.${kind}`).data(rows).join("circle").attr("class",kind).attr("cx",d=>x(d.temp)).attr("cy",d=>y(d[kind])).attr("r",4).attr("fill",kind==="member"?"#2f6f9f":"#e69b3a").attr("opacity",d=>d.rain?.95:.55).on("pointerenter",(event,d)=>tip(event,`<b>${d.date}</b><br>${kind}: ${d[kind].toFixed(1)}% of monthly average<br>High: ${d.temp}°F<br>${d.rain?"Rain/snow present":"Dry day"}`)).on("pointerleave",()=>tooltip.style("opacity",0));});
  const svg=host.select("svg");svg.append("text").attr("class","axis-title").attr("x",w/2).attr("y",h-8).attr("text-anchor","middle").text("Daily high temperature (°F)");svg.append("text").attr("class","axis-title").attr("transform","rotate(-90)").attr("x",-h/2).attr("y",14).attr("text-anchor","middle").text("Trips as % of month average");
}

function renderQ5(data){
  const host=d3.select("#q5-chart");host.selectAll("*").remove();const types=d3.groups(data,d=>d.rideable_type);const w=1060,h=360,m={top:28,right:24,bottom:50,left:62};const x=d3.scaleLinear().domain([0,8]).range([m.left,w-m.right]);const totals=new Map(types.map(([t,rows])=>[t,d3.sum(rows,d=>+d.trips)]));const y=d3.scaleLinear().domain([0,d3.max(types,([t,rows])=>d3.max(rows,d=>+d.trips/totals.get(t)*100)||0)]).nice().range([h-m.bottom,m.top]);const svg=host.append("svg").attr("viewBox",`0 0 ${w} ${h}`);svg.append("g").attr("class","axis").attr("transform",`translate(0,${h-m.bottom})`).call(d3.axisBottom(x).ticks(9).tickFormat(d=>d===8?"≥8 km":`${d} km`));svg.append("g").attr("class","axis").attr("transform",`translate(${m.left},0)`).call(d3.axisLeft(y).ticks(6).tickFormat(d=>`${d}%`));types.forEach(([type,rows])=>{const r=rows.map(d=>({bin:+d.dist_bin_km,share:+d.trips/totals.get(type)*100,trips:+d.trips})).sort((a,b)=>a.bin-b.bin);svg.append("path").datum(r).attr("fill","none").attr("stroke",type==="electric_bike"?"#e69b3a":"#2f6f9f").attr("stroke-width",3).attr("d",d3.line().x(d=>x(d.bin)).y(d=>y(d.share)).curve(d3.curveStepAfter));svg.selectAll(`circle.${type}`).data(r).join("circle").attr("cx",d=>x(d.bin)).attr("cy",d=>y(d.share)).attr("r",3).attr("fill",type==="electric_bike"?"#e69b3a":"#2f6f9f").on("pointerenter",(event,d)=>tip(event,`<b>${type.replace("_"," ")}</b><br>${d.bin===8?"≥8 km":`${d.bin.toFixed(2)} km`}<br>${d.share.toFixed(2)}% of bike trips<br>${d.trips.toLocaleString()} trips`)).on("pointerleave",()=>tooltip.style("opacity",0));});svg.append("text").attr("class","axis-title").attr("x",w/2).attr("y",h-6).attr("text-anchor","middle").text("Straight-line trip distance (km)");svg.append("text").attr("class","axis-title").attr("transform","rotate(-90)").attr("x",-h/2).attr("y",15).attr("text-anchor","middle").text("Share of bike-type trips (%)");
}

async function main(){try{const [hourly,sh,stations,od,daily,hist]=await Promise.all([csv("hourly_profile.csv"),csv("station_hour.csv"),csv("stations.csv"),csv("od_nta.csv"),csv("daily.csv"),csv("distance_hist.csv")]);renderQ1(hourly);setupQ2(sh,stations);const period=document.getElementById("q3-period"),crossings=document.getElementById("q3-crossings"),same=document.getElementById("q3-same");const updateQ3=()=>renderQ3(od,period.value,crossings.checked,same.checked);[period,crossings,same].forEach(el=>el.addEventListener("change",updateQ3));updateQ3();const month=document.getElementById("q4-month");renderQ4(daily,"all");month.addEventListener("change",()=>renderQ4(daily,month.value));renderQ5(hist);}catch(e){console.error(e);document.getElementById("main").insertAdjacentHTML("beforeend",`<div class="finding">Data loading error: ${e.message}</div>`)}}
document.addEventListener("DOMContentLoaded",main);
