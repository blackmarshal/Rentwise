import mongoose from "mongoose";

const propertySchema = new mongoose.Schema(
    {
        /*
        |--------------------------------------------------------------------------
        | OWNER
        |--------------------------------------------------------------------------
        */

        ownerId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "UserMaster",
            required: true,
            index: true,
        },

        /*
        |--------------------------------------------------------------------------
        | BASIC INFO
        |--------------------------------------------------------------------------
        */

        title: {
            type: String,
            required: true,
            trim: true,
        },

        description: {
            type: String,
            default: "",
            trim: true,
        },

        propertyType: {
            type: String,
            enum: [
                "apartment",
                "house",
                "villa",
                "pg",
            ],
            required: true,
            index: true,
        },

        roomType: {
            type: String,
            enum: [
                "single",
                "shared",
                "private",
            ],
            required: true,
            index: true,
        },

        /*
        |--------------------------------------------------------------------------
        | PRICING
        |--------------------------------------------------------------------------
        */

        rent: {
            type: Number,
            required: true,
            index: true,
        },

        deposit: {
            type: Number,
            default: 0,
        },

        maintenance: {
            type: Number,
            default: 0,
        },

        electricityCharge: {
            type: Number,
            default: 0,
        },

        brokerage: {
            type: Number,
            default: 0,
        },

        availableFrom: {
            type: Date,
        },

        /*
        |--------------------------------------------------------------------------
        | LOCATION
        |--------------------------------------------------------------------------
        */

        city: {
            type: String,
            required: true,
            trim: true,
            index: true,
        },

        area: {
            type: String,
            required: true,
            trim: true,
            index: true,
        },

        address: {
            type: String,
            default: "",
            trim: true,
        },

        pincode: {
            type: String,
            default: "",
        },

        latitude: {
            type: Number,
        },

        longitude: {
            type: Number,
        },

        /*
        |--------------------------------------------------------------------------
        | AMENITIES
        |--------------------------------------------------------------------------
        */

        furnished: {
            type: Boolean,
            default: false,
        },

        parking: {
            type: Boolean,
            default: false,
        },

        wifi: {
            type: Boolean,
            default: false,
        },

        ac: {
            type: Boolean,
            default: false,
        },

        attachedBathroom: {
            type: Boolean,
            default: false,
        },

        balcony: {
            type: Boolean,
            default: false,
        },

        washingMachine: {
            type: Boolean,
            default: false,
        },

        lift: {
            type: Boolean,
            default: false,
        },

        gym: {
            type: Boolean,
            default: false,
        },

        security: {
            type: Boolean,
            default: false,
        },

        waterSupply: {
            type: Boolean,
            default: false,
        },

        powerBackup: {
            type: Boolean,
            default: false,
        },

        /*
        |--------------------------------------------------------------------------
        | OCCUPANCY
        |--------------------------------------------------------------------------
        */

        preferredGender: {
            type: String,
            enum: [
                "male",
                "female",
                "any",
            ],
            default: "any",
        },

        maxOccupancy: {
            type: Number,
            default: 1,
        },

        currentOccupancy: {
            type: Number,
            default: 0,
        },

        /*
        |--------------------------------------------------------------------------
        | MEDIA
        |--------------------------------------------------------------------------
        */

        images: [
            {
                type: String,
            },
        ],

        videos: [
            {
                type: String,
            },
        ],

        thumbnail: {
            type: String,
            default: "",
        },

        /*
        |--------------------------------------------------------------------------
        | VERIFICATION
        |--------------------------------------------------------------------------
        */

        isVerified: {
            type: Boolean,
            default: false,
            index: true,
        },

        verificationStatus: {
            type: String,
            enum: [
                "pending",
                "approved",
                "rejected",
            ],
            default: "pending",
        },

        /*
        |--------------------------------------------------------------------------
        | ANALYTICS
        |--------------------------------------------------------------------------
        */

        views: {
            type: Number,
            default: 0,
        },

        bookmarksCount: {
            type: Number,
            default: 0,
        },

        bookingCount: {
            type: Number,
            default: 0,
        },

        /*
        |--------------------------------------------------------------------------
        | STATUS
        |--------------------------------------------------------------------------
        */

        isAvailable: {
            type: Boolean,
            default: true,
            index: true,
        },

        isFeatured: {
            type: Boolean,
            default: false,
        },

        isDeleted: {
            type: Boolean,
            default: false,
            index: true,
        },
    },
    {
        timestamps: true,
    }
);

/*
|--------------------------------------------------------------------------
| INDEXES
|--------------------------------------------------------------------------
*/

propertySchema.index({
    city: 1,
    area: 1,
    rent: 1,
});

propertySchema.index({
    ownerId: 1,
});

propertySchema.index({
    propertyType: 1,
    roomType: 1,
});

propertySchema.index({
    title: "text",
    city: "text",
    area: "text",
    description: "text",
});

const Property = mongoose.model(
    "Property",
    propertySchema
);

export default Property;