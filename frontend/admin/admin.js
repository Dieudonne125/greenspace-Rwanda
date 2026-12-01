
// GREENSPACE RWANDA
// ADMIN DASHBOARD




// AUTHENTICATION


const adminToken =
    localStorage.getItem(
        "greenspace_admin_token"
    );


if (!adminToken) {

    window.location.href =
        "/admin/login.html";

}



// GLOBAL DATA


let bookings = [];
let parks = [];
let experiences = [];



// HELPERS

async function apiRequest(
    url,
    options = {}
) {

    const response =
        await fetch(
            url,
            {
                ...options,

                headers: {
                    "Content-Type":
                        "application/json",

                    ...(options.headers || {}),

                    Authorization:
                        `Bearer ${adminToken}`
                }
            }
        );


    const result =
        await response.json();


    if (response.status === 401) {

        localStorage.removeItem(
            "greenspace_admin_token"
        );

        window.location.href =
            "/admin/login.html";

        throw new Error(
            "Authentication expired."
        );

    }


    if (!response.ok || !result.success) {

        throw new Error(
            result.message ||
            "Something went wrong."
        );

    }


    return result;

}


function escapeHTML(value) {

    if (
        value === null ||
        value === undefined
    ) {

        return "";

    }


    return String(value)

        .replace(
            /&/g,
            "&amp;"
        )

        .replace(
            /</g,
            "&lt;"
        )

        .replace(
            />/g,
            "&gt;"
        )

        .replace(
            /"/g,
            "&quot;"
        )

        .replace(
            /'/g,
            "&#039;"
        );

}


function slugify(value) {

    return value
        .toLowerCase()
        .trim()
        .replace(
            /[^a-z0-9]+/g,
            "-"
        )
        .replace(
            /^-+|-+$/g,
            ""
        );

}



// BOOKING ELEMENTS


const totalBookingsElement =
    document.getElementById(
        "total-bookings"
    );

const pendingBookingsElement =
    document.getElementById(
        "pending-bookings"
    );

const confirmedBookingsElement =
    document.getElementById(
        "confirmed-bookings"
    );

const totalVisitorsElement =
    document.getElementById(
        "total-visitors"
    );

const bookingsTableBody =
    document.getElementById(
        "bookings-table-body"
    );

const emptyState =
    document.getElementById(
        "empty-state"
    );

const bookingStatus =
    document.getElementById(
        "booking-status"
    );

const refreshButton =
    document.getElementById(
        "refresh-bookings"
    );

const searchInput =
    document.getElementById(
        "booking-search"
    );

const destinationFilter =
    document.getElementById(
        "destination-filter"
    );

const statusFilter =
    document.getElementById(
        "status-filter"
    );

const clearFiltersButton =
    document.getElementById(
        "clear-filters"
    );



// BOOKING FUNCTIONS


async function loadBookings() {

    try {

        const result =
            await apiRequest(
                "/api/bookings"
            );


        bookings =
            result.bookings || [];


        updateStatistics();

        applyFilters();


    } catch (error) {

        console.error(
            "Bookings error:",
            error
        );

        bookingStatus.textContent =
            error.message;

    }

}


function updateStatistics() {

    const pending =
        bookings.filter(
            item =>
                item.status === "pending"
        ).length;


    const confirmed =
        bookings.filter(
            item =>
                item.status === "confirmed"
        ).length;


    const visitors =
        bookings.reduce(
            (sum, item) =>
                sum +
                Number(
                    item.visitors || 0
                ),
            0
        );


    totalBookingsElement.textContent =
        bookings.length;

    pendingBookingsElement.textContent =
        pending;

    confirmedBookingsElement.textContent =
        confirmed;

    totalVisitorsElement.textContent =
        visitors;

}


function applyFilters() {

    const search =
        searchInput
            ? searchInput.value
                .trim()
                .toLowerCase()
            : "";


    const destination =
        destinationFilter
            ? destinationFilter.value
            : "all";


    const status =
        statusFilter
            ? statusFilter.value
            : "all";


    const filtered =
        bookings.filter(
            booking => {

                const searchable =
                    `
                    ${booking.full_name || ""}
                    ${booking.email || ""}
                    ${booking.phone || ""}
                    `.toLowerCase();


                const matchesSearch =
                    !search ||
                    searchable.includes(
                        search
                    );


                const matchesDestination =
                    destination === "all" ||
                    booking.destination ===
                    destination;


                const matchesStatus =
                    status === "all" ||
                    booking.status ===
                    status;


                return (
                    matchesSearch &&
                    matchesDestination &&
                    matchesStatus
                );

            }
        );


    displayBookings(
        filtered
    );

}


function displayBookings(
    items
) {

    bookingsTableBody.innerHTML =
        "";


    if (!items.length) {

        emptyState.classList.remove(
            "hidden"
        );

        return;

    }


    emptyState.classList.add(
        "hidden"
    );


    items.forEach(
        booking => {

            const row =
                document.createElement(
                    "tr"
                );


            row.innerHTML = `

                <td>
                    #${booking.id}
                </td>

                <td>
                    <strong>
                        ${escapeHTML(
                booking.full_name
            )}
                    </strong>

                    <br>

                    <small>
                        ${escapeHTML(
                booking.email
            )}
                    </small>
                </td>

                <td>
                    ${formatDestination(
                booking.destination
            )}
                </td>

                <td>
                    ${formatExperience(
                booking.experience
            )}
                </td>

                <td>
                    ${formatDate(
                booking.visit_date
            )}
                </td>

                <td>
                    ${booking.visitors}
                </td>

                <td>
                    <span
                        class="
                            status-badge
                            status-${booking.status}
                        "
                    >
                        ${formatStatus(
                booking.status
            )}
                    </span>
                </td>

                <td>

                    <button
                        class="action-button view-button"
                        data-view-id="${booking.id}"
                    >
                        View
                    </button>

                    ${getBookingActions(
                booking.id,
                booking.status
            )
                }

                </td>

            `;


            bookingsTableBody.appendChild(
                row
            );

        }
    );

}


function getBookingActions(
    id,
    status
) {

    if (status === "pending") {

        return `
            <button
                class="
                    action-button
                    confirm-button
                "
                data-booking-id="${id}"
                data-new-status="confirmed"
            >
                Confirm
            </button>

            <button
                class="
                    action-button
                    cancel-button
                "
                data-booking-id="${id}"
                data-new-status="cancelled"
            >
                Cancel
            </button>
        `;

    }


    if (status === "confirmed") {

        return `
            <button
                class="
                    action-button
                    cancel-button
                "
                data-booking-id="${id}"
                data-new-status="cancelled"
            >
                Cancel
            </button>
        `;

    }


    return `
        <button
            class="
                action-button
                confirm-button
            "
            data-booking-id="${id}"
            data-new-status="confirmed"
        >
            Confirm
        </button>
    `;

}


async function updateBookingStatus(
    bookingId,
    newStatus
) {

    try {

        await apiRequest(
            `/api/bookings/${bookingId}/status`,
            {
                method: "PATCH",

                body:
                    JSON.stringify({
                        status:
                            newStatus
                    })
            }
        );


        await loadBookings();

    } catch (error) {

        bookingStatus.textContent =
            error.message;

    }

}


if (bookingsTableBody) {

    bookingsTableBody.addEventListener(
        "click",
        event => {

            const view =
                event.target.closest(
                    "[data-view-id]"
                );


            if (view) {

                openBookingDetails(
                    Number(
                        view.dataset.viewId
                    )
                );

                return;

            }


            const statusButton =
                event.target.closest(
                    "[data-new-status]"
                );


            if (statusButton) {

                updateBookingStatus(
                    Number(
                        statusButton.dataset.bookingId
                    ),
                    statusButton.dataset.newStatus
                );

            }

        }
    );

}


// PARKS MANAGER


const destinationsList =
    document.getElementById(
        "destinations-list"
    );

const destinationModal =
    document.getElementById(
        "destination-modal"
    );

const destinationForm =
    document.getElementById(
        "destination-form"
    );

const addDestinationButton =
    document.getElementById(
        "add-destination-button"
    );

const destinationMessage =
    document.getElementById(
        "destination-message"
    );


async function loadParks() {

    try {

        const result =
            await apiRequest(
                "/api/admin/parks"
            );


        parks =
            result.parks || [];


        renderParks();

        populateParkSelect();


    } catch (error) {

        destinationMessage.textContent =
            error.message;

    }

}


function renderParks() {

    destinationsList.innerHTML =
        "";


    parks.forEach(
        park => {

            const card =
                document.createElement(
                    "article"
                );


            card.className =
                "management-card-item";


            card.innerHTML = `

                <div class="management-card-icon">
                    🌿
                </div>

                <div class="management-card-content">

                    <span>
                        ${escapeHTML(
                park.type
            )}
                    </span>

                    <h3>
                        ${escapeHTML(
                park.name
            )}
                    </h3>

                    <p>
                        ${escapeHTML(
                park.region
            )}
                    </p>

                </div>

                <div class="management-card-actions">

                    <button
                        class="action-button view-button"
                        data-edit-park="${park.id}"
                    >
                        Edit
                    </button>

                    <button
                        class="
                            action-button
                            cancel-button
                        "
                        data-delete-park="${park.id}"
                    >
                        Remove
                    </button>

                </div>

            `;


            destinationsList.appendChild(
                card
            );

        }
    );

}


function openDestinationModal(
    park = null
) {

    destinationModal.classList.remove(
        "hidden"
    );


    document.getElementById(
        "destination-modal-title"
    ).textContent =
        park
            ? "Edit Destination"
            : "Add Destination";


    document.getElementById(
        "destination-id"
    ).value =
        park
            ? park.id
            : "";


    document.getElementById(
        "destination-name"
    ).value =
        park
            ? park.name
            : "";


    document.getElementById(
        "destination-slug"
    ).value =
        park
            ? park.slug
            : "";


    document.getElementById(
        "destination-region"
    ).value =
        park
            ? park.region
            : "";


    document.getElementById(
        "destination-type"
    ).value =
        park
            ? park.type
            : "";


    document.getElementById(
        "destination-short"
    ).value =
        park
            ? park.short_description || ""
            : "";


    document.getElementById(
        "destination-full"
    ).value =
        park
            ? park.full_description || ""
            : "";


    document.getElementById(
        "destination-image"
    ).value =
        park
            ? park.hero_image || ""
            : "";

}


function closeDestinationModal() {

    destinationModal.classList.add(
        "hidden"
    );

    destinationForm.reset();

}


if (addDestinationButton) {

    addDestinationButton.addEventListener(
        "click",
        () => {

            openDestinationModal();

        }
    );

}


if (destinationForm) {

    destinationForm.addEventListener(
        "submit",
        async event => {

            event.preventDefault();


            const id =
                document.getElementById(
                    "destination-id"
                ).value;


            const data = {

                name:
                    document.getElementById(
                        "destination-name"
                    ).value,

                slug:
                    document.getElementById(
                        "destination-slug"
                    ).value,

                region:
                    document.getElementById(
                        "destination-region"
                    ).value,

                type:
                    document.getElementById(
                        "destination-type"
                    ).value,

                shortDescription:
                    document.getElementById(
                        "destination-short"
                    ).value,

                fullDescription:
                    document.getElementById(
                        "destination-full"
                    ).value,

                heroImage:
                    document.getElementById(
                        "destination-image"
                    ).value

            };


            try {

                await apiRequest(
                    id
                        ? `/api/admin/parks/${id}`
                        : "/api/admin/parks",
                    {
                        method:
                            id
                                ? "PATCH"
                                : "POST",

                        body:
                            JSON.stringify(
                                data
                            )
                    }
                );


                closeDestinationModal();

                destinationMessage.textContent =
                    id
                        ? "Destination updated successfully."
                        : "Destination added successfully.";


                await loadParks();


            } catch (error) {

                destinationMessage.textContent =
                    error.message;

            }

        }
    );

}


document.addEventListener(
    "click",
    async event => {

        const editPark =
            event.target.closest(
                "[data-edit-park]"
            );


        if (editPark) {

            const park =
                parks.find(
                    item =>
                        item.id ===
                        Number(
                            editPark.dataset.editPark
                        )
                );


            if (park) {

                openDestinationModal(
                    park
                );

            }


            return;

        }


        const deletePark =
            event.target.closest(
                "[data-delete-park]"
            );


        if (deletePark) {

            const park =
                parks.find(
                    item =>
                        item.id ===
                        Number(
                            deletePark.dataset.deletePark
                        )
                );


            if (!park) {
                return;
            }


            const confirmed =
                window.confirm(
                    `Remove ${park.name}? This will also remove its experiences.`
                );


            if (!confirmed) {
                return;
            }


            try {

                await apiRequest(
                    `/api/admin/parks/${park.id}`,
                    {
                        method:
                            "DELETE"
                    }
                );


                await loadParks();


                destinationMessage.textContent =
                    "Destination removed successfully.";


            } catch (error) {

                destinationMessage.textContent =
                    error.message;

            }

        }

    }
);


// EXPERIENCES MANAGER


const experiencesList =
    document.getElementById(
        "experiences-list"
    );

const experienceModal =
    document.getElementById(
        "experience-modal"
    );

const experienceForm =
    document.getElementById(
        "experience-form"
    );

const addExperienceButton =
    document.getElementById(
        "add-experience-button"
    );

const experienceMessage =
    document.getElementById(
        "experience-message"
    );


async function loadExperiences() {

    try {

        const result =
            await apiRequest(
                "/api/admin/experiences"
            );


        experiences =
            result.experiences || [];


        renderExperiences();


    } catch (error) {

        experienceMessage.textContent =
            error.message;

    }

}


function renderExperiences() {

    experiencesList.innerHTML =
        "";


    experiences.forEach(
        experience => {

            const card =
                document.createElement(
                    "article"
                );


            card.className =
                "management-card-item";


            const price =
                experience.price !== null &&
                    experience.price !== undefined
                    ? `${Number(
                        experience.price
                    ).toFixed(2)} ${experience.currency
                    }`
                    : "Price not set";


            const active =
                experience.is_active
                    ? "Active"
                    : "Inactive";


            card.innerHTML = `

                <div class="management-card-icon">
                    ${escapeHTML(
                experience.icon || "🌿"
            )}
                </div>


                <div class="management-card-content">

                    <span>
                        ${escapeHTML(
                experience.park_name
            )}
                    </span>


                    <h3>
                        ${escapeHTML(
                experience.name
            )}
                    </h3>


                    <p>
                        ${price}
                        •
                        ${escapeHTML(
                experience.duration || "—"
            )}
                        •
                        ${experience.max_visitors || "—"} visitors
                    </p>


                    <small>
                        ${active}
                    </small>

                </div>


                <div class="management-card-actions">

                    <button
                        class="
                            action-button
                            view-button
                        "
                        data-edit-experience="${experience.id}"
                    >
                        Edit
                    </button>


                    <button
                        class="
                            action-button
                            cancel-button
                        "
                        data-delete-experience="${experience.id}"
                    >
                        Remove
                    </button>

                </div>

            `;


            experiencesList.appendChild(
                card
            );

        }
    );

}


function populateParkSelect() {

    const select =
        document.getElementById(
            "experience-park"
        );


    select.innerHTML =
        '<option value="">Select destination</option>';


    parks.forEach(
        park => {

            const option =
                document.createElement(
                    "option"
                );


            option.value =
                park.id;


            option.textContent =
                park.name;


            select.appendChild(
                option
            );

        }
    );

}


function openExperienceModal(
    experience = null
) {

    experienceModal.classList.remove(
        "hidden"
    );


    document.getElementById(
        "experience-modal-title"
    ).textContent =
        experience
            ? "Edit Experience"
            : "Add Experience";


    document.getElementById(
        "experience-id"
    ).value =
        experience
            ? experience.id
            : "";


    document.getElementById(
        "experience-park"
    ).value =
        experience
            ? experience.park_id
            : "";


    document.getElementById(
        "experience-name"
    ).value =
        experience
            ? experience.name
            : "";


    document.getElementById(
        "experience-slug"
    ).value =
        experience
            ? experience.slug
            : "";


    document.getElementById(
        "experience-icon"
    ).value =
        experience
            ? experience.icon || ""
            : "";


    document.getElementById(
        "experience-price"
    ).value =
        experience &&
            experience.price !== null
            ? experience.price
            : "";


    document.getElementById(
        "experience-currency"
    ).value =
        experience
            ? experience.currency || "USD"
            : "USD";


    document.getElementById(
        "experience-duration"
    ).value =
        experience
            ? experience.duration || ""
            : "";


    document.getElementById(
        "experience-capacity"
    ).value =
        experience &&
            experience.max_visitors !== null
            ? experience.max_visitors
            : "";


    document.getElementById(
        "experience-short"
    ).value =
        experience
            ? experience.short_description || ""
            : "";


    document.getElementById(
        "experience-full"
    ).value =
        experience
            ? experience.full_description || ""
            : "";


    document.getElementById(
        "experience-image"
    ).value =
        experience
            ? experience.image_url || ""
            : "";


    document.getElementById(
        "experience-active"
    ).checked =
        experience
            ? experience.is_active
            : true;

}


function closeExperienceModal() {

    experienceModal.classList.add(
        "hidden"
    );

    experienceForm.reset();

}


if (addExperienceButton) {

    addExperienceButton.addEventListener(
        "click",
        () => {

            openExperienceModal();

        }
    );

}


if (experienceForm) {

    experienceForm.addEventListener(
        "submit",
        async event => {

            event.preventDefault();


            const id =
                document.getElementById(
                    "experience-id"
                ).value;


            const data = {

                parkId:
                    Number(
                        document.getElementById(
                            "experience-park"
                        ).value
                    ),

                name:
                    document.getElementById(
                        "experience-name"
                    ).value,

                slug:
                    document.getElementById(
                        "experience-slug"
                    ).value,

                shortDescription:
                    document.getElementById(
                        "experience-short"
                    ).value,

                fullDescription:
                    document.getElementById(
                        "experience-full"
                    ).value,

                icon:
                    document.getElementById(
                        "experience-icon"
                    ).value,

                imageUrl:
                    document.getElementById(
                        "experience-image"
                    ).value,

                price:
                    document.getElementById(
                        "experience-price"
                    ).value,

                currency:
                    document.getElementById(
                        "experience-currency"
                    ).value,

                duration:
                    document.getElementById(
                        "experience-duration"
                    ).value,

                maxVisitors:
                    document.getElementById(
                        "experience-capacity"
                    ).value,

                isActive:
                    document.getElementById(
                        "experience-active"
                    ).checked

            };


            try {

                await apiRequest(
                    id
                        ? `/api/admin/experiences/${id}`
                        : "/api/admin/experiences",
                    {
                        method:
                            id
                                ? "PATCH"
                                : "POST",

                        body:
                            JSON.stringify(
                                data
                            )
                    }
                );


                closeExperienceModal();


                experienceMessage.textContent =
                    id
                        ? "Experience updated successfully."
                        : "Experience added successfully.";


                await loadExperiences();


            } catch (error) {

                experienceMessage.textContent =
                    error.message;

            }

        }
    );

}


document.addEventListener(
    "click",
    async event => {

        const editExperience =
            event.target.closest(
                "[data-edit-experience]"
            );


        if (editExperience) {

            const experience =
                experiences.find(
                    item =>
                        item.id ===
                        Number(
                            editExperience.dataset.editExperience
                        )
                );


            if (experience) {

                openExperienceModal(
                    experience
                );

            }


            return;

        }


        const deleteExperience =
            event.target.closest(
                "[data-delete-experience]"
            );


        if (deleteExperience) {

            const experience =
                experiences.find(
                    item =>
                        item.id ===
                        Number(
                            deleteExperience.dataset.deleteExperience
                        )
                );


            if (!experience) {
                return;
            }


            const confirmed =
                window.confirm(
                    `Remove ${experience.name}?`
                );


            if (!confirmed) {
                return;
            }


            try {

                await apiRequest(
                    `/api/admin/experiences/${experience.id}`,
                    {
                        method:
                            "DELETE"
                    }
                );


                await loadExperiences();


                experienceMessage.textContent =
                    "Experience removed successfully.";


            } catch (error) {

                experienceMessage.textContent =
                    error.message;

            }

        }

    }
);



// CLOSE MODALS


document.addEventListener(
    "click",
    event => {

        if (
            event.target.matches(
                "[data-close-destination]"
            )
        ) {

            closeDestinationModal();

        }


        if (
            event.target.matches(
                "[data-close-experience]"
            )
        ) {

            closeExperienceModal();

        }

    }
);



// FORMATTING

function formatDate(value) {

    if (!value) {
        return "—";
    }


    return new Date(value)
        .toLocaleDateString(
            "en-GB",
            {
                day: "2-digit",
                month: "short",
                year: "numeric"
            }
        );

}


function formatDestination(value) {

    const map = {

        nyungwe:
            "Nyungwe National Park",

        akagera:
            "Akagera National Park",

        volcanoes:
            "Volcanoes National Park"

    };


    return map[value] ||
        value ||
        "—";

}


function formatExperience(value) {

    if (!value) {
        return "—";
    }


    return value
        .split("-")
        .map(
            item =>
                item.charAt(0).toUpperCase() +
                item.slice(1)
        )
        .join(" ");

}


function formatStatus(value) {

    return {

        pending: "Pending",

        confirmed: "Confirmed",

        cancelled: "Cancelled"

    }[value] || value;

}



// BOOKING DETAILS


function openBookingDetails(id) {

    const booking =
        bookings.find(
            item =>
                item.id === id
        );


    if (!booking) {
        return;
    }


    const modal =
        document.getElementById(
            "booking-modal"
        );


    const details =
        document.getElementById(
            "booking-details"
        );


    details.innerHTML = `

        <div class="booking-detail-grid">

            <div class="booking-detail-item">

                <span class="booking-detail-label">
                    Visitor
                </span>

                <span class="booking-detail-value">
                    ${escapeHTML(
        booking.full_name
    )}
                </span>

            </div>


            <div class="booking-detail-item">

                <span class="booking-detail-label">
                    Booking ID
                </span>

                <span class="booking-detail-value">
                    #${booking.id}
                </span>

            </div>


            <div class="booking-detail-item">

                <span class="booking-detail-label">
                    Email
                </span>

                <span class="booking-detail-value">
                    ${escapeHTML(
        booking.email
    )}
                </span>

            </div>


            <div class="booking-detail-item">

                <span class="booking-detail-label">
                    Phone
                </span>

                <span class="booking-detail-value">
                    ${escapeHTML(
        booking.phone
    )}
                </span>

            </div>


            <div class="booking-detail-item">

                <span class="booking-detail-label">
                    Destination
                </span>

                <span class="booking-detail-value">
                    ${formatDestination(
        booking.destination
    )}
                </span>

            </div>


            <div class="booking-detail-item">

                <span class="booking-detail-label">
                    Experience
                </span>

                <span class="booking-detail-value">
                    ${formatExperience(
        booking.experience
    )}
                </span>

            </div>


            <div class="booking-detail-item">

                <span class="booking-detail-label">
                    Visit Date
                </span>

                <span class="booking-detail-value">
                    ${formatDate(
        booking.visit_date
    )}
                </span>

            </div>


            <div class="booking-detail-item">

                <span class="booking-detail-label">
                    Visitors
                </span>

                <span class="booking-detail-value">
                    ${booking.visitors}
                </span>

            </div>


            <div
                class="
                    booking-detail-item
                    full-width
                "
            >

                <span class="booking-detail-label">
                    Message
                </span>

                <span class="booking-detail-value">
                    ${booking.message
            ? escapeHTML(
                booking.message
            )
            : "No additional request."
        }
                </span>

            </div>

        </div>
    `;


    modal.classList.remove(
        "hidden"
    );

}


const bookingModal =
    document.getElementById(
        "booking-modal"
    );


const bookingClose =
    document.getElementById(
        "modal-close"
    );


const bookingBackdrop =
    document.getElementById(
        "modal-backdrop"
    );


function closeBookingDetails() {

    bookingModal.classList.add(
        "hidden"
    );

}


if (bookingClose) {

    bookingClose.addEventListener(
        "click",
        closeBookingDetails
    );

}


if (bookingBackdrop) {

    bookingBackdrop.addEventListener(
        "click",
        closeBookingDetails
    );

}


// FILTERS


if (searchInput) {

    searchInput.addEventListener(
        "input",
        applyFilters
    );

}


if (destinationFilter) {

    destinationFilter.addEventListener(
        "change",
        applyFilters
    );

}


if (statusFilter) {

    statusFilter.addEventListener(
        "change",
        applyFilters
    );

}


if (clearFiltersButton) {

    clearFiltersButton.addEventListener(
        "click",
        () => {

            searchInput.value = "";

            destinationFilter.value =
                "all";

            statusFilter.value =
                "all";

            applyFilters();

        }
    );

}



// REFRESH


if (refreshButton) {

    refreshButton.addEventListener(
        "click",
        loadBookings
    );

}


// INITIAL LOAD


async function initializeDashboard() {

    await loadBookings();

    await loadParks();

    await loadExperiences();

}


initializeDashboard();
