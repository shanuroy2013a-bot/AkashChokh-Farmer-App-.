const OPENWEATHER_API_KEY = 'PUT_YOUR_OPENWEATHER_API_KEY_HERE';
const panelTitle = document.getElementById('panelTitle');
const panelBody = document.getElementById('panelBody');
const speakBtn = document.getElementById('speakBtn');

document.getElementById('btnTemp').addEventListener('click', showTemperature);
document.getElementById('btnSoil').addEventListener('click', showSoilTest);
document.getElementById('btnSat').addEventListener('click', showSatellite);
document.getElementById('btnAdvice').addEventListener('click', showAdvice);

function speak(text){
  if(!('speechSynthesis' in window)) return;
  const u=new SpeechSynthesisUtterance(text);
  u.lang='bn-BD';
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(u);
}
speakBtn.addEventListener('click',()=>{ speak(panelBody.innerText||panelTitle.innerText); });

async function showTemperature(){
  panelTitle.textContent='তাপমাত্রা ও আবহাওয়া';
  panelBody.innerHTML='<p>স্থানীয় অবস্থান নিচ্ছে...</p>';
  if(!navigator.geolocation){ panelBody.innerHTML='<p>GPS নেই।</p>'; return; }
  navigator.geolocation.getCurrentPosition(async (pos)=>{
    const lat=pos.coords.latitude.toFixed(5);
    const lon=pos.coords.longitude.toFixed(5);
    panelBody.innerHTML=`<p>Lat: ${lat}, Lon: ${lon}</p>`;
    if(!OPENWEATHER_API_KEY || OPENWEATHER_API_KEY==='PUT_YOUR_OPENWEATHER_API_KEY_HERE'){
      panelBody.innerHTML+='<p style="color:#b71c1c">API Key লাগবে।</p>'; return;
    }
    try{
      const res=await fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${OPENWEATHER_API_KEY}`);
      const data=await res.json();
      panelBody.innerHTML=`<p>তাপমাত্রা: ${data.main.temp}°C</p><p>আর্দ্রতা: ${data.main.humidity}%</p><p>আবহাওয়া: ${data.weather[0].description}</p>`;
    }catch(e){ panelBody.innerHTML+='<p style="color:#b71c1c">আবহাওয়া আনতে সমস্যা।</p>'; }
  },()=>{ panelBody.innerHTML='<p style="color:#b71c1c">লোকেশন অনুমতি নেই।</p>';},{enableHighAccuracy:true,timeout:8000});
}

function showSoilTest(){
  panelTitle.textContent='মাটির পরীক্ষা';
  panelBody.innerHTML=`<p>পিএইচ লিখো</p><input id="ph" type="number" step="0.1" placeholder="6.5"/><p>ময়শ্চার%</p><input id="moist" type="number" step="1" placeholder="70"/><br/><br/><button id="checkBtn" class="small">পরীক্ষা করো</button><div id="soilResult"></div>`;
  document.getElementById('checkBtn').addEventListener('click',()=>{
    const ph=parseFloat(document.getElementById('ph').value)||0;
    const moist=parseFloat(document.getElementById('moist').value)||0;
    const res=document.getElementById('soilResult');
    let message='';
    if(ph>=6 && ph<=7.5 && moist>=60){ message=`<p class="result-good">✅ Soil suitable for rice</p>`; }
    else if(ph>0 && ph<6){ message=`<p class="result-bad">⚠️ Acidic soil. Apply lime.</p>`; }
    else if(ph>7.5){ message=`<p class="result-bad">⚠️ Alkaline soil. Reduce urea.</p>`; }
    else if(moist>0 && moist<60){ message=`<p class="result-bad">⚠️ Soil dry. Water needed.</p>`; }
    else{ message=`<p>সঠিক মান লিখুন।</p>`; }
    res.innerHTML=message;
    speak(res.innerText||res.innerHTML);
  });
}

function showSatellite(){
  panelTitle.textContent='স্যাটেলাইট রিপোর্ট (ডেমো)';
  panelBody.innerHTML=`<img src="https://upload.wikimedia.org/wikipedia/commons/6/6b/Satellite_image_of_rice_fields.jpg" style="max-width:100%;border-radius:8px"/><p>Report: ✅ Field condition: Healthy</p>`;
}

function showAdvice(){
  panelTitle.textContent='কৃষক পরামর্শ';
  panelBody.innerHTML=`<ul><li>প্রাতঃকালে পানি দিন।</li><li>pH 6–7.5 রাখুন।</li><li>কম কেমিক্যাল ব্যবহার করুন।</li><li>সপ্তাহে স্যাটেলাইট রিপোর্ট দেখুন।</ul>`;
}