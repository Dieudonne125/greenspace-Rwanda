
// GREENSPACE RWANDA
// BACKEND SERVER


const express = require("express");
const cors = require("cors");
const path = require("path");
const jwt = require("jsonwebtoken");

require("dotenv").config();

const pool = require("./db");
const verifyAdminToken = require("./middleware/auth");


// APP


const app = express();

const PORT = process.env.PORT || 5000;


// MIDDLEWARE


app.use(
    cors({
        origin: true,
        credentials: true
    })
);

app.use(express.json());


// FRONTEND


const frontendPath = path.join(
    __dirname,
    "..",
    "frontend"
);

app.use(
    express.static(frontendPath)
);


// PUBLIC PAGES


app.get("/", (req, res) => {

    res.sendFile(
        path.join(frontendPath, "index.html")
    );

});

app.get("/admin/login.html", (req, res) => {

    res.sendFile(
        path.join(
            frontendPath,
            "admin",
            "login.html"
        )
    );

});

app.get("/admin/index.html", (req, res) => {

    res.sendFile(
        path.join(
            frontendPath,
            "admin",
            "index.html"
        )
    );

});


// API TEST


app.get("/api/test", (req, res) => {

    res.json({
        success: true,
        message: "GreenSpace Rwanda API is working."
    });

});



// PUBLIC PARK API


app.get("/api/parks", async (req, res) => {

    try {

        const result = await pool.query(`
            SELECT
                id,
                name,
                slug,
                region,
                type,
                short_description,
                full_description,
                hero_image,
                created_at,
                updated_at
            FROM parks
            ORDER BY id ASC
        `);

        res.json({
            success: true,
            parks: result.rows
        });

    } catch (error) {

        console.error(
            "❌ Error fetching parks:",
            error
        );

        res.status(500).json({
            success: false,
            message: "Could not retrieve parks."
        });

    }

});


// PUBLIC EXPERIENCES API


app.get("/api/experiences", async (req, res) => {

    try {

        const { park_id } = req.query;

        let result;

        if (park_id) {

            result = await pool.query(
                `
                SELECT
                    id,
                    park_id,
                    name,
                    slug,
                    short_description,
                    full_description,
                    icon,
                    image_url,
                    price,
                    currency,
                    duration,
                    max_visitors,
                    is_active,
                    created_at,
                    updated_at

                FROM experiences

                WHERE park_id = $1
                AND is_active = TRUE

                ORDER BY id ASC
                `,
                [park_id]
            );

        } else {

            result = await pool.query(`
                SELECT
                    id,
                    park_id,
                    name,
                    slug,
                    short_description,
                    full_description,
                    icon,
                    image_url,
                    price,
                    currency,
                    duration,
                    max_visitors,
                    is_active,
                    created_at,
                    updated_at

                FROM experiences

                WHERE is_active = TRUE

                ORDER BY park_id, id ASC
            `);

        }

        res.json({
            success: true,
            experiences: result.rows
        });

    } catch (error) {

        console.error(
            "❌ Error fetching experiences:",
            error
        );

        res.status(500).json({
            success: false,
            message:
                "Could not retrieve experiences."
        });

    }

});



// CREATE BOOKING


app.post("/api/bookings", async (req, res) => {

    const {
        fullName,
        email,
        phone,
        destination,
        experience,
        visitDate,
        visitors,
        message
    } = req.body;


    if (
        !fullName ||
        !email ||
        !phone ||
        !destination ||
        !experience ||
        !visitDate ||
        !visitors
    ) {

        return res.status(400).json({
            success: false,
            message:
                "Please provide all required booking information."
        });

    }


    try {

        const result = await pool.query(
            `
            INSERT INTO bookings (
                full_name,
                email,
                phone,
                destination,
                experience,
                visit_date,
                visitors,
                message
            )

            VALUES (
                $1,
                $2,
                $3,
                $4,
                $5,
                $6,
                $7,
                $8
            )

            RETURNING
                id,
                full_name,
                status,
                created_at
            `,
            [
                fullName,
                email,
                phone,
                destination,
                experience,
                visitDate,
                visitors,
                message || null
            ]
        );


        const booking =
            result.rows[0];


        res.status(201).json({

            success: true,

            message:
                `Thank you, ${fullName}! Your booking request has been received.`,

            booking: {

                id:
                    booking.id,

                name:
                    booking.full_name,

                status:
                    booking.status,

                createdAt:
                    booking.created_at

            }

        });


    } catch (error) {

        console.error(
            "❌ Booking database error:",
            error
        );


        res.status(500).json({

            success: false,

            message:
                "We could not save your booking. Please try again."

        });

    }

});


// ADMIN LOGIN


app.post("/api/admin/login", (req, res) => {

    const {
        email,
        password
    } = req.body;


    if (!email || !password) {

        return res.status(400).json({

            success: false,

            message:
                "Email and password are required."

        });

    }


    const adminEmail =
        process.env.ADMIN_EMAIL || "";

    const adminPassword =
        process.env.ADMIN_PASSWORD || "";


    const emailMatches =
        email.trim().toLowerCase() ===
        adminEmail.trim().toLowerCase();


    const passwordMatches =
        password === adminPassword;


    if (
        !emailMatches ||
        !passwordMatches
    ) {

        return res.status(401).json({

            success: false,

            message:
                "Invalid email or password."

        });

    }


    try {

        const token = jwt.sign(

            {
                email: adminEmail,
                role: "admin"
            },

            process.env.JWT_SECRET,

            {
                expiresIn: "2h"
            }

        );


        res.json({

            success: true,

            message:
                "Login successful.",

            token

        });


    } catch (error) {

        console.error(
            "❌ JWT error:",
            error
        );


        res.status(500).json({

            success: false,

            message:
                "Could not create login session."

        });

    }

});



// ADMIN AUTH TEST


app.get(
    "/api/admin/test",
    verifyAdminToken,
    (req, res) => {

        res.json({

            success: true,

            message:
                "Admin authentication is working.",

            admin:
                req.admin

        });

    }
);


// GET BOOKINGS
// ADMIN


app.get(
    "/api/bookings",
    verifyAdminToken,
    async (req, res) => {

        try {

            const result =
                await pool.query(`
                    SELECT
                        id,
                        full_name,
                        email,
                        phone,
                        destination,
                        experience,
                        visit_date,
                        visitors,
                        message,
                        status,
                        created_at

                    FROM bookings

                    ORDER BY created_at DESC
                `);


            res.json({

                success: true,

                bookings:
                    result.rows

            });


        } catch (error) {

            console.error(
                "❌ Error fetching bookings:",
                error
            );


            res.status(500).json({

                success: false,

                message:
                    "Could not retrieve bookings."

            });

        }

    }
);



// UPDATE BOOKING STATUS


app.patch(
    "/api/bookings/:id/status",
    verifyAdminToken,
    async (req, res) => {

        const bookingId =
            Number(req.params.id);

        const { status } =
            req.body;


        const allowedStatuses = [
            "pending",
            "confirmed",
            "cancelled"
        ];


        if (
            !Number.isInteger(bookingId) ||
            bookingId <= 0
        ) {

            return res.status(400).json({

                success: false,

                message:
                    "Invalid booking ID."

            });

        }


        if (
            !allowedStatuses.includes(status)
        ) {

            return res.status(400).json({

                success: false,

                message:
                    "Invalid booking status."

            });

        }


        try {

            const result =
                await pool.query(
                    `
                    UPDATE bookings

                    SET status = $1

                    WHERE id = $2

                    RETURNING
                        id,
                        full_name,
                        status
                    `,
                    [
                        status,
                        bookingId
                    ]
                );


            if (
                result.rowCount === 0
            ) {

                return res.status(404).json({

                    success: false,

                    message:
                        "Booking not found."

                });

            }


            res.json({

                success: true,

                message:
                    "Booking status updated.",

                booking:
                    result.rows[0]

            });


        } catch (error) {

            console.error(
                "❌ Error updating booking:",
                error
            );


            res.status(500).json({

                success: false,

                message:
                    "Could not update booking status."

            });

        }

    }
);



// ADMIN - GET PARKS


app.get(
    "/api/admin/parks",
    verifyAdminToken,
    async (req, res) => {

        try {

            const result =
                await pool.query(`
                    SELECT *
                    FROM parks
                    ORDER BY id ASC
                `);


            res.json({

                success: true,

                parks:
                    result.rows

            });


        } catch (error) {

            console.error(
                "❌ Error fetching admin parks:",
                error
            );


            res.status(500).json({

                success: false,

                message:
                    "Could not retrieve parks."

            });

        }

    }
);



// ADMIN - CREATE PARK


app.post(
    "/api/admin/parks",
    verifyAdminToken,
    async (req, res) => {

        const {
            name,
            slug,
            region,
            type,
            shortDescription,
            fullDescription,
            heroImage
        } = req.body;


        if (
            !name ||
            !slug ||
            !region ||
            !type
        ) {

            return res.status(400).json({

                success: false,

                message:
                    "Name, slug, region and type are required."

            });

        }


        try {

            const result =
                await pool.query(
                    `
                    INSERT INTO parks (
                        name,
                        slug,
                        region,
                        type,
                        short_description,
                        full_description,
                        hero_image
                    )

                    VALUES (
                        $1,
                        $2,
                        $3,
                        $4,
                        $5,
                        $6,
                        $7
                    )

                    RETURNING *
                    `,
                    [
                        name.trim(),
                        slug.trim().toLowerCase(),
                        region.trim(),
                        type.trim(),
                        shortDescription || null,
                        fullDescription || null,
                        heroImage || null
                    ]
                );


            res.status(201).json({

                success: true,

                message:
                    "Destination created successfully.",

                park:
                    result.rows[0]

            });


        } catch (error) {

            console.error(
                "❌ Error creating park:",
                error
            );


            if (
                error.code === "23505"
            ) {

                return res.status(409).json({

                    success: false,

                    message:
                        "A destination with this slug already exists."

                });

            }


            res.status(500).json({

                success: false,

                message:
                    "Could not create destination."

            });

        }

    }
);



// ADMIN - UPDATE PARK


app.patch(
    "/api/admin/parks/:id",
    verifyAdminToken,
    async (req, res) => {

        const parkId =
            Number(req.params.id);


        const {
            name,
            slug,
            region,
            type,
            shortDescription,
            fullDescription,
            heroImage
        } = req.body;


        if (
            !Number.isInteger(parkId) ||
            parkId <= 0
        ) {

            return res.status(400).json({

                success: false,

                message:
                    "Invalid destination ID."

            });

        }


        if (
            !name ||
            !slug ||
            !region ||
            !type
        ) {

            return res.status(400).json({

                success: false,

                message:
                    "Name, slug, region and type are required."

            });

        }


        try {

            const result =
                await pool.query(
                    `
                    UPDATE parks

                    SET
                        name = $1,
                        slug = $2,
                        region = $3,
                        type = $4,
                        short_description = $5,
                        full_description = $6,
                        hero_image = $7,
                        updated_at = CURRENT_TIMESTAMP

                    WHERE id = $8

                    RETURNING *
                    `,
                    [
                        name.trim(),
                        slug.trim().toLowerCase(),
                        region.trim(),
                        type.trim(),
                        shortDescription || null,
                        fullDescription || null,
                        heroImage || null,
                        parkId
                    ]
                );


            if (
                result.rowCount === 0
            ) {

                return res.status(404).json({

                    success: false,

                    message:
                        "Destination not found."

                });

            }


            res.json({

                success: true,

                message:
                    "Destination updated successfully.",

                park:
                    result.rows[0]

            });


        } catch (error) {

            console.error(
                "❌ Error updating park:",
                error
            );


            if (
                error.code === "23505"
            ) {

                return res.status(409).json({

                    success: false,

                    message:
                        "A destination with this slug already exists."

                });

            }


            res.status(500).json({

                success: false,

                message:
                    "Could not update destination."

            });

        }

    }
);


// ========================================
// ADMIN - DELETE PARK
// ========================================

app.delete(
    "/api/admin/parks/:id",
    verifyAdminToken,
    async (req, res) => {

        const parkId =
            Number(req.params.id);


        if (
            !Number.isInteger(parkId) ||
            parkId <= 0
        ) {

            return res.status(400).json({

                success: false,

                message:
                    "Invalid destination ID."

            });

        }


        try {

            const result =
                await pool.query(
                    `
                    DELETE FROM parks
                    WHERE id = $1
                    RETURNING id, name
                    `,
                    [parkId]
                );


            if (
                result.rowCount === 0
            ) {

                return res.status(404).json({

                    success: false,

                    message:
                        "Destination not found."

                });

            }


            res.json({

                success: true,

                message:
                    "Destination removed successfully.",

                park:
                    result.rows[0]

            });


        } catch (error) {

            console.error(
                "❌ Error deleting park:",
                error
            );


            res.status(500).json({

                success: false,

                message:
                    "Could not remove destination."

            });

        }

    }
);



// ADMIN - GET EXPERIENCES


app.get(
    "/api/admin/experiences",
    verifyAdminToken,
    async (req, res) => {

        try {

            const result =
                await pool.query(`
                    SELECT
                        e.*,
                        p.name AS park_name

                    FROM experiences e

                    INNER JOIN parks p
                        ON p.id = e.park_id

                    ORDER BY e.park_id, e.id
                `);


            res.json({

                success: true,

                experiences:
                    result.rows

            });


        } catch (error) {

            console.error(
                "❌ Error fetching admin experiences:",
                error
            );


            res.status(500).json({

                success: false,

                message:
                    "Could not retrieve experiences."

            });

        }

    }
);



// ADMIN - CREATE EXPERIENCE


app.post(
    "/api/admin/experiences",
    verifyAdminToken,
    async (req, res) => {

        const {
            parkId,
            name,
            slug,
            shortDescription,
            fullDescription,
            icon,
            imageUrl,
            price,
            currency,
            duration,
            maxVisitors
        } = req.body;


        if (
            !parkId ||
            !name ||
            !slug
        ) {

            return res.status(400).json({

                success: false,

                message:
                    "Park, name and slug are required."

            });

        }


        try {

            const result =
                await pool.query(
                    `
                    INSERT INTO experiences (
                        park_id,
                        name,
                        slug,
                        short_description,
                        full_description,
                        icon,
                        image_url,
                        price,
                        currency,
                        duration,
                        max_visitors
                    )

                    VALUES (
                        $1,
                        $2,
                        $3,
                        $4,
                        $5,
                        $6,
                        $7,
                        $8,
                        $9,
                        $10,
                        $11
                    )

                    RETURNING *
                    `,
                    [
                        Number(parkId),
                        name.trim(),
                        slug.trim().toLowerCase(),
                        shortDescription || null,
                        fullDescription || null,
                        icon || null,
                        imageUrl || null,
                        price === ""
                            ? null
                            : Number(price),
                        currency || "USD",
                        duration || null,
                        maxVisitors === ""
                            ? null
                            : Number(maxVisitors)
                    ]
                );


            res.status(201).json({

                success: true,

                message:
                    "Experience created successfully.",

                experience:
                    result.rows[0]

            });


        } catch (error) {

            console.error(
                "❌ Error creating experience:",
                error
            );


            if (
                error.code === "23505"
            ) {

                return res.status(409).json({

                    success: false,

                    message:
                        "This experience slug already exists for this destination."

                });

            }


            res.status(500).json({

                success: false,

                message:
                    "Could not create experience."

            });

        }

    }
);



// ADMIN - UPDATE EXPERIENCE


app.patch(
    "/api/admin/experiences/:id",
    verifyAdminToken,
    async (req, res) => {

        const experienceId =
            Number(req.params.id);


        const {
            parkId,
            name,
            slug,
            shortDescription,
            fullDescription,
            icon,
            imageUrl,
            price,
            currency,
            duration,
            maxVisitors,
            isActive
        } = req.body;


        if (
            !Number.isInteger(experienceId) ||
            experienceId <= 0
        ) {

            return res.status(400).json({

                success: false,

                message:
                    "Invalid experience ID."

            });

        }


        if (
            !parkId ||
            !name ||
            !slug
        ) {

            return res.status(400).json({

                success: false,

                message:
                    "Park, name and slug are required."

            });

        }


        try {

            const result =
                await pool.query(
                    `
                    UPDATE experiences

                    SET
                        park_id = $1,
                        name = $2,
                        slug = $3,
                        short_description = $4,
                        full_description = $5,
                        icon = $6,
                        image_url = $7,
                        price = $8,
                        currency = $9,
                        duration = $10,
                        max_visitors = $11,
                        is_active = $12,
                        updated_at = CURRENT_TIMESTAMP

                    WHERE id = $13

                    RETURNING *
                    `,
                    [
                        Number(parkId),
                        name.trim(),
                        slug.trim().toLowerCase(),
                        shortDescription || null,
                        fullDescription || null,
                        icon || null,
                        imageUrl || null,
                        price === ""
                            ? null
                            : Number(price),
                        currency || "USD",
                        duration || null,
                        maxVisitors === ""
                            ? null
                            : Number(maxVisitors),
                        isActive !== false,
                        experienceId
                    ]
                );


            if (
                result.rowCount === 0
            ) {

                return res.status(404).json({

                    success: false,

                    message:
                        "Experience not found."

                });

            }


            res.json({

                success: true,

                message:
                    "Experience updated successfully.",

                experience:
                    result.rows[0]

            });


        } catch (error) {

            console.error(
                "❌ Error updating experience:",
                error
            );


            if (
                error.code === "23505"
            ) {

                return res.status(409).json({

                    success: false,

                    message:
                        "This experience slug already exists for this destination."

                });

            }


            res.status(500).json({

                success: false,

                message:
                    "Could not update experience."

            });

        }

    }
);



// ADMIN - DELETE EXPERIENCE


app.delete(
    "/api/admin/experiences/:id",
    verifyAdminToken,
    async (req, res) => {

        const experienceId =
            Number(req.params.id);


        if (
            !Number.isInteger(experienceId) ||
            experienceId <= 0
        ) {

            return res.status(400).json({

                success: false,

                message:
                    "Invalid experience ID."

            });

        }


        try {

            const result =
                await pool.query(
                    `
                    DELETE FROM experiences
                    WHERE id = $1
                    RETURNING id, name
                    `,
                    [experienceId]
                );


            if (
                result.rowCount === 0
            ) {

                return res.status(404).json({

                    success: false,

                    message:
                        "Experience not found."

                });

            }


            res.json({

                success: true,

                message:
                    "Experience removed successfully.",

                experience:
                    result.rows[0]

            });


        } catch (error) {

            console.error(
                "❌ Error deleting experience:",
                error
            );


            res.status(500).json({

                success: false,

                message:
                    "Could not remove experience."

            });

        }

    }
);



// START SERVER


app.listen(
    PORT,
    () => {

        console.log(
            "========================================"
        );

        console.log(
            "🌱 GreenSpace Rwanda API"
        );

        console.log(
            `http://localhost:${PORT}`
        );

        console.log(
            `📁 Frontend: ${frontendPath}`
        );

        console.log(
            "========================================"
        );

    }
);
