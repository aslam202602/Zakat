fetch("http://localhost:3000/api/donees", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
        cnic: "35202-1111111-1",
        donee_name: "Test Donee",
        amount: "1000.00"
    })
}).then(res => res.text()).then(console.log).catch(console.error);
