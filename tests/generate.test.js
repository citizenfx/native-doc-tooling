const { test, describe } = require('node:test');
const assert = require('node:assert/strict');

const genNative = require("../worker.js");

const generateNative = (nativeFile) => {
    return new Promise((resolve, reject) => {
        genNative(nativeFile, (error, data) => {
            if (error !== null)
            {
                return reject(error);
            }

            if (data?.result === null)
            {
                return reject(`generateNative failed for ${nativeFile}`);
            }
            return resolve(data.result);
        });
    });
}

describe("Compile test natives", () => {
    test("Compile example native doc", async () => {
        const nativeData = await generateNative("./data/example.md");
        assert(nativeData, "Native failed to generate");

        // Functional details
        assert.equal(nativeData.name, "GET_ENTITY_COORDS", "Native name was incorrectly parsed");
        assert.equal(nativeData.apiset, "client", "Native apiset was incorrectly parsed");
        assert.equal(nativeData.hash, "0x3FEF770D40960D5A", "Native hash was incorrectly parsed");
        assert.equal(nativeData.jhash, "0x1647F1CB", "Native joaat hash was inccorectly parsed");
        assert.equal(nativeData.results, 'Vector3', "Native return result was incorrectly parsed");

        assert(!nativeData.annotations, "Native returned annotations when it shouldn't have");

        assert.deepEqual(nativeData.params, [
            {
                name: 'entity',
                type: 'Entity',
                annotations: undefined,
                description: 'The entity to get the coordinates from.'
            },
            {
                name: 'alive',
                type: 'BOOL',
                annotations: undefined,
                description: 'Unused by the game, potentially used by debug builds of GTA in order to assert whether or not an entity was alive.'
            }
        ]);

        // Documentation details
        assert.equal(nativeData.description, "Gets the current coordinates for a specified entity.", "Native description was incorrectly parsed");
        assert.equal(nativeData.resultsDescription, 'The current entity coordinates.', "Native results description was incorrectly parsed");
        assert.deepEqual(nativeData.examples, [
            {
                lang: 'lua',
                code: 'local playerCoords = GetEntityCoords(PlayerPedId())\n' +
                    'print(playerCoords) -- vector3(...)'
            },
            {
                lang: 'js',
                code: 'const [playerX, playerY, playerZ] = GetEntityCoords(PlayerPedId());\n' +
                    'console.log(`${playerX}, ${playerY}, ${playerZ}`);'
            },
            {
                lang: 'cs',
                code: 'using static CitizenFX.Core.API;\n' +
                    '// ...\n' +
                    'Vector3 playerCoords = GetEntityCoords(PlayerPedId());\n' +
                    '\n' +
                    '// or\n' +
                    '\n' +
                    'Vector3 playerCoords = Game.PlayerPed.Position;'
            }
        ])
    });

    test("Compile example native with annotations", async () => {
        const nativeData = await generateNative("./data/example-split.md");
        assert(nativeData, "Native failed to generate");

        // Functional details
        assert.equal(nativeData.name, "GET_VEHICLE_DOOR_STATUS", "Native name was incorrectly parsed");
        assert.equal(nativeData.apiset, "server", "Native apiset was incorrectly parsed");
        assert.equal(nativeData.hash, "0x6E35C49C", "Native hash was incorrectly parsed");
        assert.equal(nativeData.results, 'int', "Native return result was incorrectly parsed");
        assert.equal(nativeData.ns, 'CFX', 'Native namespace was incorrectly parsed');

        assert(!nativeData.jhash, "Native return a jhash field when it shouldn't have one");
        assert(!nativeData.annotations, "Native returned annotations when it shouldn't have");

        assert.deepEqual(nativeData.params, [
            {
                name: 'vehicle',
                type: 'Vehicle',
                annotations: undefined,
                description: 'The target vehicle.'
            },
            {
                name: 'doorIndex',
                type: 'int',
                annotations: {
                    cs_split: true
                },
                description: 'Index of door to check (0-6).'
            }
        ]);

        // Documentation details
        assert.equal(nativeData.description, 'Returns the open position of the specified door on the target vehicle.', "Native description was incorrectly parsed");
        assert.equal(nativeData.resultsDescription, 'A number from 0 to 7.', "Native results description was incorrectly parsed");
        assert.deepEqual(nativeData.examples, [])
    });

    test("Compile example game native with no jHash", async () => {
        const nativeData = await generateNative("./data/example-game-nojhash.md");
        assert(nativeData, "Native failed to generate");

        // Functional details
        assert.equal(nativeData.name, "SET_HELI_RESIST_TO_EXPLOSION", "Native name was incorrectly parsed");
        assert.equal(nativeData.hash, "0x8074CC1886802912", "Native hash was incorrectly parsed");
        assert.equal(nativeData.results, 'void', "Native return result was incorrectly parsed");
        assert.equal(nativeData.ns, 'VEHICLE', 'Native namespace was incorrectly parsed');

        assert(!nativeData.apiset, "Native returned an apiset when it shouldn't have");
        assert(!nativeData.jhash, "Native return a jhash field when it shouldn't have one");
        assert(!nativeData.annotations, "Native returned annotations when it shouldn't have");

        assert.deepEqual(nativeData.params, [
            {
                name: 'helicopter',
                type: 'Vehicle',
                annotations: undefined,
                description: 'The helicopter to apply resistance to.'
            },
            {
                name: 'bResistToExplosion',
                type: 'BOOL',
                annotations: undefined,
                description: 'Set to `true` to make the helicopter resistant to explosions, or `false` to disable this resistance.'
            }
        ]);

        // Documentation details
        assert.equal(nativeData.description, 'Makes a helicopter resistant to multiple explosions. When enabled, helicopters can survive two or more explosions.\n' +
            '\n' +
            '```\n' +
            'NativeDB Introduced: 2545\n' +
            '```', "Native description was incorrectly parsed")
        assert(!nativeData.resultsDescription, "Native returned a results description when it shouldn't have");
        assert.deepEqual(nativeData.examples, [])
    });

    test("Compile example rdr3 client native", async () => {
        const nativeData = await generateNative("./data/example-cfx-rdr3-client.md");
        assert(nativeData, "Native failed to generate");

        // Functional details
        assert.equal(nativeData.name, "GET_CLIENT_CONFIG_BOOL", "Native name was incorrectly parsed");
        assert.equal(nativeData.apiset, "client", "Native apiset was incorrectly parsed");
        assert.equal(nativeData.hash, "0xADA7DB9D", "Native hash was incorrectly parsed");
        assert.equal(nativeData.results, 'BOOL', "Native return result was incorrectly parsed");
        assert.equal(nativeData.ns, 'CFX', 'Native namespace was incorrectly parsed');
        assert.equal(nativeData.game, 'rdr3', 'Natiive game was incorrectly parsed');

        assert(!nativeData.jhash, "Native return a jhash field when it shouldn't have one");
        assert(!nativeData.annotations, "Native returned annotations when it shouldn't have");

        assert.deepEqual(nativeData.params, [
            {
                name: 'flagIndex',
                type: 'int',
                annotations: undefined,
                description: 'The index of the configuration flag to get.'
            }
        ]);

        // Documentation details
        assert.equal(nativeData.description, 'Returns whether a specific client configuration flag is currently enabled.\nYou can find a list of configuration flags in [`SET_CLIENT_CONFIG_BOOL`](#\\_0xD174EF7E).');
        assert(!nativeData.resultsDescription, "Native returned a results description when it shouldn't have");
        assert.deepEqual(nativeData.examples, [])
    });

    test("Compile example rdr3 server native", async () => {
        const nativeData = await generateNative("./data/example-cfx-rdr3-server.md");
        assert(nativeData, "Native failed to generate");

        // Functional details
        assert.equal(nativeData.name, "GET_MOUNT", "Native name was incorrectly parsed");
        assert.equal(nativeData.apiset, "server", "Native apiset was incorrectly parsed");
        assert.equal(nativeData.hash, "0xDD31EC4E", "Native hash was incorrectly parsed");
        assert.equal(nativeData.results, 'Ped', "Native return result was incorrectly parsed");
        assert.equal(nativeData.ns, 'CFX', 'Native namespace was incorrectly parsed');
        assert.equal(nativeData.game, 'rdr3', 'Native game was incorrectly parsed');

        assert(!nativeData.jhash, "Native return a jhash field when it shouldn't have one");
        assert(!nativeData.annotations, "Native returned annotations when it shouldn't have");

        assert.deepEqual(nativeData.params, [
            {
                name: 'ped',
                type: 'Ped',
                annotations: undefined,
                description: 'the ped id'
            }
        ]);

        // Documentation details
        assert.equal(nativeData.description, '', "Native description was incorrectly parsed");
        assert.equal(nativeData.resultsDescription, "Returns the entity the `ped` is currently on, or `0` if they're not on a mount.", "Native returned a results description when it shouldn't have");
        assert.deepEqual(nativeData.examples, [])
    });

    test("Compile native gtav client native", async () => {
        const nativeData = await generateNative("./data/example-cfx-gta5-client.md");
        assert(nativeData, "Native failed to generate");

        // Functional details
        assert.equal(nativeData.name, "REGISTER_STREAMING_FILE_FROM_CACHE", "Native name was incorrectly parsed");
        assert.equal(nativeData.apiset, "client", "Native apiset was incorrectly parsed");
        assert.equal(nativeData.hash, "0xCEAD2D4B", "Native hash was incorrectly parsed");
        assert.equal(nativeData.results, 'void', "Native return result was incorrectly parsed");
        assert.equal(nativeData.ns, 'CFX', 'Native namespace was incorrectly parsed');
        assert.equal(nativeData.game, 'gta5', 'Native game was incorrectly parsed');

        assert(!nativeData.jhash, "Native return a jhash field when it shouldn't have one");
        assert(!nativeData.annotations, "Native returned annotations when it shouldn't have");

        assert.deepEqual(nativeData.params, [
            {
                name: 'resourceName',
                type: 'char*',
                annotations: undefined,
                description: 'The resource to add the asset to.'
            },
            {
                name: 'fileName',
                type: 'char*',
                annotations: undefined,
                description: 'A file name in the resource.'
            },
            {
                name: 'cacheString',
                type: 'char*',
                annotations: undefined,
                description: 'The string returned from `REGISTER_RESOURCE_ASSET` on the server.'
            }
        ]);

        // Documentation details
        assert.equal(nativeData.description, '**Experimental**: This native may be altered or removed in future versions of CitizenFX without warning.\n\nRegisters a dynamic streaming asset from the server with the GTA streaming module system.', "Native description was incorrectly parsed");
        assert.deepEqual(nativeData.examples, [])
    });

    test("Compile native gtav server native", async () => {
        const nativeData = await generateNative("./data/example-cfx-gta5-server.md");
        assert(nativeData, "Native failed to generate");

        // Functional details
        assert.equal(nativeData.name, "IS_TRAIN_CABOOSE", "Native name was incorrectly parsed");
        assert.equal(nativeData.apiset, "server", "Native apiset was incorrectly parsed");
        assert.equal(nativeData.hash, "0xFA9336E5", "Native hash was incorrectly parsed");
        assert.equal(nativeData.results, 'bool', "Native return result was incorrectly parsed");
        assert.equal(nativeData.ns, 'CFX', 'Native namespace was incorrectly parsed');
        assert.equal(nativeData.game, 'gta5', 'Native game was incorrectly parsed');

        assert(!nativeData.jhash, "Native return a jhash field when it shouldn't have one");
        assert(!nativeData.annotations, "Native returned annotations when it shouldn't have");

        assert.deepEqual(nativeData.params, [
            {
                name: 'train',
                type: 'Vehicle',
                annotations: undefined,
                description: 'The train handle'
            }
        ]);

        // Documentation details
        assert.equal(nativeData.description, '', "Native description was incorrectly parsed");
        assert.equal(nativeData.resultsDescription, 'Returns true if the train is the caboose of the chain.', "Native results description was incorrectly parsed");
        assert.deepEqual(nativeData.examples, []);
    });
})