import Property from "./property.model.js";

const createProperty = async (
    body,
    userId
) => {
    const property =
        await Property.create({
            ...body,
            ownerId: userId,
        });

    return property;
};

const updateProperty = async (
    body,
    userId
) => {
    const property =
        await Property.findOne({
            _id: body.propertyId,
            ownerId: userId,
            isDeleted: false,
        });

    if (!property) {
        throw new Error(
            "Property not found"
        );
    }

    Object.assign(property, body);

    await property.save();

    return property;
};

const deleteProperty = async (
    propertyId,
    userId
) => {
    const property =
        await Property.findOne({
            _id: propertyId,
            ownerId: userId,
            isDeleted: false,
        });

    if (!property) {
        throw new Error(
            "Property not found"
        );
    }

    property.isDeleted = true;

    await property.save();

    return property;
};

const getPropertyFeed = async (
    body
) => {
    const page = Number(body.page) || 1;

    const limit = Number(body.limit) || 10;

    const skip = (page - 1) * limit;

    const query = {
        isDeleted: false,
    };

    if (body.city) {
        query.city = body.city;
    }

    if (body.area) {
        query.area = body.area;
    }

    if (body.propertyType) {
        query.propertyType =
            body.propertyType;
    }

    if (body.roomType) {
        query.roomType =
            body.roomType;
    }

    if (body.minRent && body.maxRent) {
        query.rent = {
            $gte: body.minRent,
            $lte: body.maxRent,
        };
    }

    if (
        body.preferredGender
    ) {
        query.preferredGender =
            body.preferredGender;
    }

    const properties =
        await Property.find(query)
            .populate(
                "ownerId",
                "name phone profilePhoto"
            )
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

    const total =
        await Property.countDocuments(
            query
        );

    return {
        properties,
        pagination: {
            total,
            page,
            limit,
            totalPages: Math.ceil(
                total / limit
            ),
        },
    };
};

const getUserProperties =
    async (userId, body) => {
        const page =
            Number(body.page) || 1;

        const limit =
            Number(body.limit) || 10;

        const skip =
            (page - 1) * limit;

        const query = {
            ownerId: userId,
            isDeleted: false,
        };

        const properties =
            await Property.find(query)
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit);

        const total =
            await Property.countDocuments(
                query
            );

        return {
            properties,
            pagination: {
                total,
                page,
                limit,
                totalPages: Math.ceil(
                    total / limit
                ),
            },
        };
    };

const getPropertyDetails =
    async (propertyId) => {
        const property =
            await Property.findOne({
                _id: propertyId,
                isDeleted: false,
            }).populate(
                "ownerId",
                "name email phone profilePhoto"
            );

        if (!property) {
            throw new Error(
                "Property not found"
            );
        }

        property.views += 1;

        await property.save();

        return property;
    };

const searchProperties =
    async (body) => {
        const page =
            Number(body.page) || 1;

        const limit =
            Number(body.limit) || 10;

        const skip =
            (page - 1) * limit;

        const query = {
            isDeleted: false,
        };

        if (body.keyword) {
            query.$or = [
                {
                    title: {
                        $regex:
                            body.keyword,
                        $options: "i",
                    },
                },
                {
                    city: {
                        $regex:
                            body.keyword,
                        $options: "i",
                    },
                },
                {
                    area: {
                        $regex:
                            body.keyword,
                        $options: "i",
                    },
                },
            ];
        }

        if (body.city) {
            query.city = body.city;
        }

        if (body.area) {
            query.area = body.area;
        }

        if (body.minRent) {
            query.rent = {
                ...query.rent,
                $gte: body.minRent,
            };
        }

        if (body.maxRent) {
            query.rent = {
                ...query.rent,
                $lte: body.maxRent,
            };
        }

        if (body.propertyType) {
            query.propertyType =
                body.propertyType;
        }

        if (body.roomType) {
            query.roomType =
                body.roomType;
        }

        if (
            body.preferredGender
        ) {
            query.preferredGender =
                body.preferredGender;
        }

        if (body.furnished) {
            query.furnished =
                body.furnished;
        }

        if (body.wifi) {
            query.wifi = body.wifi;
        }

        if (body.parking) {
            query.parking =
                body.parking;
        }

        if (body.ac) {
            query.ac = body.ac;
        }

        const properties =
            await Property.find(query)
                .populate(
                    "ownerId",
                    "name phone profilePhoto"
                )
                .sort({
                    createdAt: -1,
                })
                .skip(skip)
                .limit(limit);

        const total =
            await Property.countDocuments(
                query
            );

        return {
            properties,
            pagination: {
                total,
                page,
                limit,
                totalPages: Math.ceil(
                    total / limit
                ),
            },
        };
    };

export default {
    createProperty,
    updateProperty,
    deleteProperty,
    getPropertyFeed,
    getUserProperties,
    getPropertyDetails,
    searchProperties,
};