function login(){
  const username = document.getElementById("user").value;

  fetch("/api/auth/login",{
    method:"POST",
    headers:{"Content-Type":"application/json"},
    body:JSON.stringify({username})
  }).then(r=>r.json())
    .then(d=>{
      sessionStorage.setItem("user", d.user);
      window.location.href="/pages/dashboard.html";
    });
}