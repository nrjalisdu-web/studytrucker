/* পড়ার ফোকাস — অ্যাকাউন্ট ও প্রোগ্রেস (সার্ভার KV থাকলে সার্ভারে, না থাকলে localStorage) */
(function () {
  var SKEY = "pf-session";
  function bn(n){return String(n).replace(/\d/g,function(d){return "০১২৩৪৫৬৭৮৯"[d];});}
  function today(){var d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");}
  function session(){try{return JSON.parse(localStorage.getItem(SKEY));}catch(e){return null;}}
  function setSession(s){try{s?localStorage.setItem(SKEY,JSON.stringify(s)):localStorage.removeItem(SKEY);}catch(e){}}
  function localUsers(){try{return JSON.parse(localStorage.getItem("pf-users"))||{};}catch(e){return{};}}
  function saveLocalUsers(u){try{localStorage.setItem("pf-users",JSON.stringify(u));}catch(e){}}
  async function sha(text){
    var buf=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(text));
    return Array.from(new Uint8Array(buf)).map(function(b){return b.toString(16).padStart(2,"0");}).join("");
  }
  async function api(path,opts){
    var r=await fetch(path,opts);
    var j=await r.json().catch(function(){return{};});
    if(!r.ok){var e=new Error(j.message||"সমস্যা হয়েছে");e.code=j.error;e.status=r.status;throw e;}
    return j;
  }
  async function signup(username,password,name,goal){
    try{
      var j=await api("/api/signup",{method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({username:username,password:password,name:name,goal:goal})});
      setSession({token:j.token,username:j.username,name:j.name,goal:j.goal,mode:"server"});
      return {mode:"server"};
    }catch(e){
      if(e.code!=="no-kv"&&e.status!==404&&e.status!==503)throw e;
      var users=localUsers(),u=username.trim().toLowerCase();
      if(users[u])throw new Error("এই ইউজারনেম আগেই নেওয়া হয়েছে।");
      users[u]={name:name||u,goal:goal||"",hash:await sha(u+":"+password),createdAt:new Date().toISOString()};
      saveLocalUsers(users);
      setSession({username:u,name:users[u].name,goal:goal||"",mode:"local"});
      return {mode:"local"};
    }
  }
  async function login(username,password){
    try{
      var j=await api("/api/login",{method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({username:username,password:password})});
      setSession({token:j.token,username:j.username,name:j.name,goal:j.goal,mode:"server"});
      return {mode:"server"};
    }catch(e){
      if(e.code!=="no-kv"&&e.status!==404&&e.status!==503)throw e;
      var users=localUsers(),u=username.trim().toLowerCase();
      if(!users[u]||users[u].hash!==await sha(u+":"+password))
        throw new Error("ইউজারনেম বা পাসওয়ার্ড ভুল। অ্যাকাউন্ট না থাকলে আগে সাইনআপ করো।");
      setSession({username:u,name:users[u].name,goal:users[u].goal||"",mode:"local"});
      return {mode:"local"};
    }
  }
  function localDays(user){
    try{return JSON.parse(localStorage.getItem("pf-progress-"+user))||{};}catch(e){return{};}
  }
  async function recordMinutes(minutes){
    var s=session(),date=today();
    var user=s?s.username:"guest";
    var days=localDays(user);
    days[date]=Math.round(((days[date]||0)+minutes)*10)/10;
    try{localStorage.setItem("pf-progress-"+user,JSON.stringify(days));}catch(e){}
    if(s&&s.mode==="server"&&s.token){
      try{await api("/api/progress",{method:"POST",
        headers:{"Content-Type":"application/json",Authorization:"Bearer "+s.token},
        body:JSON.stringify({date:date,minutes:minutes})});}catch(e){}
    }
    return days;
  }
  async function getDays(){
    var s=session();
    if(s&&s.mode==="server"&&s.token){
      try{var j=await api("/api/progress",{headers:{Authorization:"Bearer "+s.token}});return j.days||{};}
      catch(e){}
    }
    return localDays(s?s.username:"guest");
  }
  async function saveProfile(name,goal){
    var s=session();if(!s)return;
    s.name=name;s.goal=goal;setSession(s);
    if(s.mode==="server"&&s.token){
      try{await api("/api/profile",{method:"POST",
        headers:{"Content-Type":"application/json",Authorization:"Bearer "+s.token},
        body:JSON.stringify({name:name,goal:goal})});}catch(e){}
    }else{
      var users=localUsers();
      if(users[s.username]){users[s.username].name=name;users[s.username].goal=goal;saveLocalUsers(users);}
    }
  }
  function logout(){setSession(null);}
  window.PF={bn:bn,today:today,session:session,signup:signup,login:login,logout:logout,
    recordMinutes:recordMinutes,getDays:getDays,saveProfile:saveProfile};
})();
