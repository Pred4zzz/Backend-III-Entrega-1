import { Router } from "express";
import bcrypt from "bcrypt";
import { faker } from "@faker-js/faker";
import User from "../dao/models/User.js";
import Pet from "../dao/models/Pet.js";

const router = Router();

router.get("/mockingpets", (req, res) => {
    const pets = [];

    for (let i = 0; i < 50; i++) {
        pets.push({
            _id: faker.database.mongodbObjectId(),
            name: faker.animal.dog(),
            specie: faker.animal.type(),
            birthDate: faker.date.past(),
            adopted: false,
            owner: null,
            image: faker.image.url()
        });
    }

    res.json({
        status: "success",
        payload: pets
    });
});

const generateMockUsers = (quantity) => {
    const users = [];

    for (let i = 0; i < quantity; i++) {
        users.push({
            _id: faker.database.mongodbObjectId(),
            first_name: faker.person.firstName(),
            last_name: faker.person.lastName(),
            email: faker.internet.email(),
            password: bcrypt.hashSync("coder123", 10),
            role: Math.random() > 0.5 ? "user" : "admin",
            pets: []
        });
    }

    return users;
};

router.get("/mockingusers", (req, res) => {
    const quantity = 50; 

    const users = generateMockUsers(quantity);

    res.json({
        status: "success",
        payload: users
    });
});

router.post("/generateData", async (req, res) => {
    try {
        const { users = 0, pets = 0 } = req.body;

        /* Generar usuarios */
        const mockUsers = generateMockUsers(Number(users));

        const createdUsers = await User.insertMany(mockUsers);

        /* Generar pets */
        const mockPets = [];

        for (let i = 0; i < pets; i++) {
            mockPets.push({
                name: faker.animal.dog(),
                specie: faker.animal.type(),
                birthDate: faker.date.past(),
                adopted: false,
                owner: null,
                image: faker.image.url()
            });
        }

        const createdPets = await Pet.insertMany(mockPets);

        res.json({
            status: "success",
            message: "Datos generados e insertados correctamente",
            inserted: {
                users: createdUsers.length,
                pets: createdPets.length
            }
        });

    } catch (error) {
        res.status(500).json({
            status: "error",
            error: error.message
        });
    }
});

export default router;
