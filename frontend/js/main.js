
// GREENSPACE RWANDA
// MAIN JAVASCRIPT




// 1. MOBILE NAVIGATION


const menuButton = document.querySelector(".menu-button");
const navLinks = document.querySelector(".nav-links");

if (menuButton && navLinks) {

    // Open / close mobile menu
    menuButton.addEventListener("click", () => {

        navLinks.classList.toggle("show-menu");

    });


    // Close menu when a navigation link is clicked
    const navigationLinks =
        document.querySelectorAll(".nav-links a");

    navigationLinks.forEach((link) => {

        link.addEventListener("click", () => {

            navLinks.classList.remove("show-menu");

        });

    });

}



// 2. NAVBAR SCROLL EFFECT


const siteHeader =
    document.querySelector(".site-header");

if (siteHeader) {

    window.addEventListener("scroll", () => {

        if (window.scrollY > 50) {

            siteHeader.classList.add("scrolled");

        } else {

            siteHeader.classList.remove("scrolled");

        }

    });

}



// 3. RWANDA INTERACTIVE MAP


const mapElement =
    document.getElementById("rwanda-map");


// Only create the map when the map container
// exists and Leaflet has loaded.

if (mapElement && typeof L !== "undefined") {



    // CREATE MAP

    const map = L.map("rwanda-map").setView(
        [-1.94, 29.87],
        8
    );



    // OPENSTREETMAP BASE MAP


    L.tileLayer(
        "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
        {
            maxZoom: 19,

            attribution:
                "&copy; OpenStreetMap contributors"
        }
    ).addTo(map);



    // DESTINATIONS


    const destinations = [

        {
            name: "Nyungwe National Park",

            region: "Southwestern Rwanda",

            coordinates: [-2.5, 29.2],

            icon: "🌿",

            description:
                "Ancient rainforest, wildlife and canopy experiences.",

            link:
                "pages/nyungwe.html"
        },


        {
            name: "Akagera National Park",

            region: "Eastern Rwanda",

            coordinates: [-1.87, 30.75],

            icon: "🦁",

            description:
                "Savannah, wetlands, lakes and safari experiences.",

            link:
                "pages/akagera.html"
        },


        {
            name: "Volcanoes National Park",

            region: "Northern Rwanda",

            coordinates: [-1.45, 29.53],

            icon: "🦍",

            description:
                "Volcanic mountains, gorillas and forest experiences.",

            link:
                "pages/volcanoes.html"
        }

    ];



    // CREATE MARKERS


    destinations.forEach((destination) => {


        const marker = L.marker(
            destination.coordinates
        ).addTo(map);



        // POPUP CONTENT


        marker.bindPopup(`

            <div
                style="
                    min-width: 220px;
                    font-family: Arial, sans-serif;
                "
            >

                <h3
                    style="
                        margin: 0 0 8px;
                        color: #173d2b;
                    "
                >

                    ${destination.icon}

                    ${destination.name}

                </h3>


                <p
                    style="
                        margin: 0 0 7px;
                        color: #5f7568;
                        font-size: 13px;
                    "
                >

                    📍 ${destination.region}

                </p>


                <p
                    style="
                        margin: 0 0 14px;
                        color: #68796f;
                        font-size: 13px;
                        line-height: 1.5;
                    "
                >

                    ${destination.description}

                </p>


                <a
                    href="${destination.link}"

                    style="
                        color: #2f6b45;
                        font-weight: 700;
                        text-decoration: none;
                        font-size: 13px;
                    "
                >

                    Explore destination →

                </a>

            </div>

        `);

    });



    // FIX LEAFLET MAP SIZE


    setTimeout(() => {

        map.invalidateSize();

    }, 300);



    // FIX MAP SIZE WHEN WINDOW RESIZES


    window.addEventListener("resize", () => {

        map.invalidateSize();

    });

}

// BOOKING FORM


const bookingForm =
    document.getElementById("booking-form");

const formMessage =
    document.getElementById("form-message");


if (bookingForm && formMessage) {

    bookingForm.addEventListener("submit", async (event) => {

        event.preventDefault();



        // GET FORM VALUES


        const bookingData = {

            fullName:
                document.getElementById("full-name").value.trim(),

            email:
                document.getElementById("email").value.trim(),

            phone:
                document.getElementById("phone").value.trim(),

            destination:
                document.getElementById("destination").value,

            experience:
                document.getElementById("experience").value,

            visitDate:
                document.getElementById("visit-date").value,

            visitors:
                Number(
                    document.getElementById("visitors").value
                ),

            message:
                document.getElementById("message").value.trim()

        };



        // FRONTEND VALIDATION


        if (
            !bookingData.fullName ||
            !bookingData.email ||
            !bookingData.phone ||
            !bookingData.destination ||
            !bookingData.experience ||
            !bookingData.visitDate ||
            !bookingData.visitors
        ) {

            formMessage.textContent =
                "Please complete all required fields.";

            formMessage.style.color = "#b42318";

            return;

        }



        // SHOW LOADING MESSAGE


        formMessage.textContent =
            "Sending your booking request...";

        formMessage.style.color =
            "#2f6b45";


        try {


            // SEND DATA TO BACKEND


            const response = await fetch(
                "http://localhost:5000/api/bookings",
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify(bookingData)
                }
            );


            const result = await response.json();



            // HANDLE BACKEND RESPONSE


            if (!response.ok) {

                throw new Error(
                    result.message ||
                    "Something went wrong."
                );

            }


            formMessage.textContent =
                result.message;

            formMessage.style.color =
                "#2f6b45";


            // Clear form

            bookingForm.reset();


        } catch (error) {

            console.error(
                "Booking error:",
                error
            );


            formMessage.textContent =
                "We couldn't send your booking request. Please try again.";

            formMessage.style.color =
                "#b42318";

        }

    });

}

// DYNAMIC PARK IMAGES
// LOAD FROM DATABASE API


async function loadParkImages() {

    try {

        const response =
            await fetch("/api/parks");


        const result =
            await response.json();


        if (!response.ok || !result.success) {

            throw new Error(
                result.message ||
                "Could not load park images."
            );

        }


        const parks =
            result.parks || [];


        parks.forEach((park) => {

            const image =
                document.querySelector(
                    `[data-park-image="${park.slug}"]`
                );


            if (image && park.hero_image) {

                image.src =
                    park.hero_image;

                image.alt =
                    park.name;

            }

        });


    } catch (error) {

        console.error(
            "Park image loading error:",
            error
        );

    }

}


loadParkImages();
