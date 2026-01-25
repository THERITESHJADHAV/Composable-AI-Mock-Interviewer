async function testSignup() {
    try {
        const response = await fetch('http://127.0.0.1:5000/api/auth/signup', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                name: 'Test User',
                email: 'test' + Date.now() + '@example.com', // Unique email to avoid dupes
                password: 'password123'
            })
        });

        const data = await response.json();

        if (response.ok) {
            console.log('Signup Successful:', data);
        } else {
            console.log('Signup Failed Status:', response.status);
            console.log('Signup Failed Data:', data);
        }
    } catch (error) {
        console.log('Signup Error:', error.message);
    }
}

testSignup();
