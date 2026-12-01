
// GREENSPACE RWANDA
// ADMIN LOGIN


const loginForm =
    document.getElementById("login-form");

const loginMessage =
    document.getElementById("login-message");


if (loginForm) {

    loginForm.addEventListener(
        "submit",
        async (event) => {

            event.preventDefault();


            const email =
                document
                    .getElementById("admin-email")
                    .value
                    .trim();


            const password =
                document
                    .getElementById("admin-password")
                    .value;


            loginMessage.textContent =
                "Signing in...";

            loginMessage.className =
                "login-message";


            try {

                const response =
                    await fetch(
                        "/api/admin/login",
                        {
                            method: "POST",

                            headers: {
                                "Content-Type":
                                    "application/json"
                            },

                            body: JSON.stringify({
                                email,
                                password
                            })
                        }
                    );


                const result =
                    await response.json();


                if (!response.ok) {

                    throw new Error(
                        result.message ||
                        "Login failed."
                    );

                }


                localStorage.setItem(
                    "greenspace_admin_token",
                    result.token
                );


                loginMessage.textContent =
                    "Login successful!";

                loginMessage.classList.add(
                    "success"
                );


                setTimeout(() => {

                    window.location.href =
                        "/admin/index.html";

                }, 500);


            } catch (error) {

                console.error(
                    "Login error:",
                    error
                );


                loginMessage.textContent =
                    error.message ||
                    "Unable to connect to the server.";

                loginMessage.classList.add(
                    "error"
                );

            }

        }
    );

}
