const { test, describe } = require('node:test');
const assert = require('node:assert/strict');

const generateNatives = require('../build-template');

const createLines = (...l) => l.join('\n') + '\n';

// Valid outputs generated with an older version of native-doc-tooling
// To be used to compare against newer outputs on the newest Twing/node versions
// In order to catch any behaviour changes
const VALID_OUTPUTS = {
    'ACTIVATE_TIMECYCLE_EDITOR': createLines(
        '-- Native definitions',
        '',
        'native "ACTIVATE_TIMECYCLE_EDITOR"',
        '\tns "CFX"',
        '    apiset "client"',
        '\treturns "void"',
        '\tdoc [[!',
        '<summary>',
        'Activates built-in timecycle editing tool.',
        '</summary>',
        '\t]]'
    ),
    'ADD_AUTHORIZED_PARACHUTE_PACK_MODEL': createLines(
        '-- Native definitions',
        '',
        'native "ADD_AUTHORIZED_PARACHUTE_PACK_MODEL"',
        '\targuments {',
        '\t\tint "modelNameHash" [=[ {} ]=],',
        '\t}',
        '\tns "CFX"',
        '    apiset "client"',
        '\tgame "gta5"',
        '\treturns "void"',
        '\tdoc [[!',
        '<summary>',
        'Adds the given model name hash to the list of valid models for the player ped\'s parachute pack.',
        '</summary>',
        '<param name="modelNameHash">Name hash of the model to allow to be used for the player ped\'s parachute pack</param>',
        '<returns>None.</returns>',
        '\t]]',
    ),
    'TASK_PLAY_ANIM_ADVANCED': createLines(
        '-- Native definitions',
        '',
        'native "TASK_PLAY_ANIM_ADVANCED"',
        '\targuments {',
        '\t\tPed "ped" [=[ {} ]=],',
        '\t\tcharPtr "animDictionary" [=[ {} ]=],',
        '\t\tcharPtr "animationName" [=[ {} ]=],',
        '\t\tfloat "posX" [=[ {} ]=],',
        '\t\tfloat "posY" [=[ {} ]=],',
        '\t\tfloat "posZ" [=[ {} ]=],',
        '\t\tfloat "rotX" [=[ {} ]=],',
        '\t\tfloat "rotY" [=[ {} ]=],',
        '\t\tfloat "rotZ" [=[ {} ]=],',
        '\t\tfloat "blendInSpeed" [=[ {} ]=],',
        '\t\tfloat "blendOutSpeed" [=[ {} ]=],',
        '\t\tint "duration" [=[ {} ]=],',
        '\t\tAny "flag" [=[ {} ]=],',
        '\t\tfloat "animTime" [=[ {} ]=],',
        '\t\tAny "p14" [=[ {} ]=],',
        '\t\tAny "p15" [=[ {} ]=],',
        '\t}',
        '\tns "CFX"',
        '    apiset "server"',
        '\treturns "void"',
        '\tdoc [[!',
        '<summary>',
        'Similar in functionality to [`TASK_PLAY_ANIM`](#\\_0xEA47FE3719165B94), except the position and rotation parameters let you specify the initial position and rotation of the task. The ped is teleported to the position specified.',
        '[Animations list](https://alexguirre.github.io/animations-list/)',
        '',
        '**This is the server-side RPC native equivalent of the client native [TASK_PLAY_ANIM_ADVANCED](?\\_0x83CDB10EA29B370B).**',
        '</summary>',
        '<param name="ped">The ped you want to play the animation</param>',
        '<param name="animDictionary">The animation dictionary</param>',
        '<param name="animationName">The animation name</param>',
        '<param name="posX">Initial X position of the task</param>',
        '<param name="posY">Initial Y position of the task</param>',
        '<param name="posZ">Initial Z position of the task</param>',
        '<param name="rotX">Initial X rotation of the task</param>',
        '<param name="rotY">Initial Y rotation of the task</param>',
        '<param name="rotZ">Initial Z rotation of the task</param>',
        '<param name="blendInSpeed">The speed at which the animation blends in. Lower is slower and higher is faster, 1.0 is normal, 8.0 is basically instant</param>',
        '<param name="blendOutSpeed">The speed at which the animation blends out. Lower is slower and higher is faster, 1.0 is normal, 8.0 is basically instant</param>',
        '<param name="duration">The duration of the animation in milliseconds. -1 will play the animation until canceled</param>',
        '<param name="flag">See [`TASK_PLAY_ANIM`](#\\_0xEA47FE3719165B94)</param>',
        '<param name="animTime">Value between 0.0 and 1.0, lets you start an animation from the given point</param>',
        '\t]]',
    ),
    "GET_ENTITY_COORDS": createLines(
        '-- Native definitions',
        '',
        'native "GET_ENTITY_COORDS"',
        '\targuments {',
        '\t\tEntity "entity" [=[ {} ]=],',
        '\t}',
        '\tns "CFX"',
        '    apiset "server"',
        '\treturns "Vector3"',
        '\tdoc [[!',
        '<summary>',
        'Gets the current coordinates for a specified entity. This native is used server side when using OneSync.',
        '',
        'See [GET_ENTITY_COORDS](#\\_0x3FEF770D40960D5A) for client side.',
        '</summary>',
        '<param name="entity">The entity to get the coordinates from.</param>',
        '<returns>The current entity coordinates.</returns>',
        '\t]]',
    ),
    "GET_TRACK_NODE_COORDS": createLines(
        '-- Native definitions',
        '',
        'native "GET_TRACK_NODE_COORDS"',
        '\targuments {',
        '\t\tint "trackIndex" [=[ {} ]=],',
        '\t\tint "trackNode" [=[ {} ]=],',
        '\t\tVector3Ptr "coords" [=[ {} ]=],',
        '\t}',
        '\tns "CFX"',
        '    apiset "client"',
        '\tgame "gta5"',
        '\treturns "bool"',
        '\tdoc [[!',
        '<summary>',
        'Gets the coordinates of a specific track node.',
        '</summary>',
        '<param name="trackIndex">The track index</param>',
        '<param name="trackNode">The track node</param>',
        '<param name="coords">The resulting track node coords</param>',
        '<returns>Returns if it succeeds in getting coords or not</returns>',
        '\t]]',
    ),

    "GET_CLOSEST_TRACK_NODES": createLines(
        '-- Native definitions',
        '',
        'native "GET_CLOSEST_TRACK_NODES"',
        '\targuments {',
        '\t\tVector3 "position" [=[ {} ]=],',
        '\t\tfloat "radius" [=[ {} ]=],',
        '\t}',
        '\tns "CFX"',
        '    apiset "client"',
        '\tgame "gta5"',
        '\treturns "object"',
        '\tdoc [[!',
        '<summary>',
        'Get all track nodes and their track ids within the radius of the specified coordinates.',
        '</summary>',
        '<param name="position">Get track nodes at position</param>',
        '<param name="radius">Get track nodes within radius</param>',
        '<returns>Returns a list of track ids and track nodes that are within the specified radius.The data returned adheres to the following layout:    [{trackNode1, trackId1}, ..., {trackNodeN, trackIdN}]</returns>',
        '\t]]',
    ),

    "GET_ENTITY_HEADING": createLines(
        '-- Native definitions',
        '',
        'native "GET_ENTITY_HEADING"',
        '\targuments {',
        '\t\tEntity "entity" [=[ {} ]=],',
        '\t}',
        '\tns "CFX"',
        '    apiset "server"',
        '\treturns "float"',
        '\tdoc [[!',
        '\t]]',
    ),

    "GET_ENTITY_FROM_STATE_BAG_NAME": createLines(
        '-- Native definitions',
        '',
        'native "GET_ENTITY_FROM_STATE_BAG_NAME"',
        '\targuments {',
        '\t\tcharPtr "bagName" [=[ {} ]=],',
        '\t}',
        '\tns "CFX"',
        '    apiset "shared"',
        '\treturns "Entity"',
        '\tdoc [[!',
        '<summary>',
        'Returns the entity handle for the specified state bag name. For use with [ADD_STATE_BAG_CHANGE_HANDLER](#\\_0x5BA35AAF).',
        '</summary>',
        '<param name="bagName">An internal state bag ID from the argument to a state bag change handler.</param>',
        '<returns>The entity handle or 0 if the state bag name did not refer to an entity, or the entity does not exist.</returns>',
        '\t]]',
    ),

    "ENSURE_ENTITY_STATE_BAG": createLines(
        '-- Native definitions',
        '',
        'native "ENSURE_ENTITY_STATE_BAG"',
        '\targuments {',
        '\t\tEntity "entity" [=[ {} ]=],',
        '\t}',
        '\tns "CFX"',
        '    apiset "shared"',
        '\treturns "void"',
        '\tdoc [[!',
        '<summary>',
        'Internal function for ensuring an entity has a state bag.',
        '</summary>',
        '\t]]',
    ),

    "FIND_FIRST_OBJECT": createLines(
        '-- Native definitions',
        '',
        'native "FIND_FIRST_OBJECT"',
        '\targuments {',
        '\t\tEntityPtr "outEntity" [=[ {} ]=],',
        '\t}',
        '\tns "CFX"',
        '    apiset "client"',
        '\treturns "int"',
        '\tdoc [[!',
        '\t]]',
    )
};

describe("Test CFX Native generation", () => {
    test("Native generation with no parametrs", async () => {
        const output = await generateNatives("lua",
            {
                CFX: {
                    "0xEEB9B76A": {
                        name: "ACTIVATE_TIMECYCLE_EDITOR",
                        params: [],
                        results: "void",
                        description: "Activates built-in timecycle editing tool.",
                        examples: [],
                        hash: "0xEEB9B76A",
                        ns: "CFX",
                        apiset: "client"
                    }
                }
            }
        )

        assert(output, "Output failed to generate");
        assert.equal(output, VALID_OUTPUTS['ACTIVATE_TIMECYCLE_EDITOR'])
    });

    test("Native generation with game field", async () => {
        const output = await generateNatives("lua", {
            CFX: {
                0x2E86DEA5: {
                    name: "ADD_AUTHORIZED_PARACHUTE_PACK_MODEL",
                    params: [
                        {
                            "name": "modelNameHash",
                            "type": "int",
                            "description": "Name hash of the model to allow to be used for the player ped's parachute pack"
                        }
                    ],
                    results: "void",
                    description: "Adds the given model name hash to the list of valid models for the player ped's parachute pack.",
                    examples: [],
                    hash: "0x2E86DEA5",
                    ns: "CFX",
                    apiset: "client",
                    game: "gta5",
                    resultsDescription: "None."
                }
            }
        })

        assert(output, "Output failed to generate");
        assert.equal(output, VALID_OUTPUTS['ADD_AUTHORIZED_PARACHUTE_PACK_MODEL'])
    });

    test("Native generation with typedef parameter", async () => {
        const output = await generateNatives("lua", {
            CFX: {
                "0x3BB78F05": {
                    "name": "ENSURE_ENTITY_STATE_BAG",
                    "params": [
                        {
                            "name": "entity",
                            "type": "Entity"
                        }
                    ],
                    "results": "void",
                    "description": "Internal function for ensuring an entity has a state bag.",
                    "examples": [],
                    "hash": "0x3BB78F05",
                    "ns": "CFX",
                    "apiset": "shared"
                }
            }
        });

        assert(output, "Output failed to generate");
        assert.equal(output, VALID_OUTPUTS['ENSURE_ENTITY_STATE_BAG'])
    });

    test("Native generation with typedef return", async () => {
        const output = await generateNatives("lua", {
            CFX: {
                "0x4BDF1867": {
                    "name": "GET_ENTITY_FROM_STATE_BAG_NAME",
                    "params": [
                        {
                            "name": "bagName",
                            "type": "char*",
                            "description": "An internal state bag ID from the argument to a state bag change handler."
                        }
                    ],
                    "results": "Entity",
                    "description": "Returns the entity handle for the specified state bag name. For use with [ADD_STATE_BAG_CHANGE_HANDLER](#\\_0x5BA35AAF).",
                    "examples": [
                        {
                            "lang": "js",
                            "code": "AddStateBagChangeHandler(\"blockTasks\", null, async (bagName, key, value /* boolean */) => {\n    let entity = GetEntityFromStateBagName(bagName);\n    // Whoops, we were don't have a valid entity!\n    if (entity === 0) return;\n    // We don't want to freeze the entity position if the entity collision hasn't loaded yet\n    while (!HasCollisionLoadedAroundEntity(entity)) {\n        // The entity went out of our scope before the collision loaded\n        if (!DoesEntityExist(entity)) return;\n        await Delay(250);\n    }\n    SetEntityInvincible(entity, value)\n    FreezeEntityPosition(entity, value)\n    TaskSetBlockingOfNonTemporaryEvents(entity, value)\n})"
                        },
                        {
                            "lang": "lua",
                            "code": "AddStateBagChangeHandler(\"blockTasks\", nil, function(bagName, key, value)\n    local entity = GetEntityFromStateBagName(bagName)\n    -- Whoops, we don't have a valid entity!\n    if entity == 0 then return end\n    -- We don't want to freeze the entity position if the entity collision hasn't loaded yet\n    while not HasCollisionLoadedAroundEntity(entity) do\n        -- The entity went out of our scope before the collision loaded\n        if not DoesEntityExist(entity) then return end\n        Wait(250)\n    end\n    SetEntityInvincible(entity, value)\n    FreezeEntityPosition(entity, value)\n    TaskSetBlockingOfNonTemporaryEvents(entity, value)\nend)"
                        }
                    ],
                    "hash": "0x4BDF1867",
                    "ns": "CFX",
                    "apiset": "shared",
                    "resultsDescription": "The entity handle or 0 if the state bag name did not refer to an entity, or the entity does not exist."
                },
            }
        });

        assert(output, "Output failed to generate");
        assert.equal(output, VALID_OUTPUTS['GET_ENTITY_FROM_STATE_BAG_NAME'])
    });

    test("Native generation with typedef out paramter", async () => {
        const output = await generateNatives("lua", {
            CFX: {
                "0xFAA6CB5D": {
                    "name": "FIND_FIRST_OBJECT",
                    "params": [
                        {
                            "name": "outEntity",
                            "type": "Entity*"
                        }
                    ],
                    "results": "int",
                    "description": "",
                    "examples": [],
                    "hash": "0xFAA6CB5D",
                    "ns": "CFX",
                    "apiset": "client",
                    "resultsDescription": ""
                }
            }
        });

        assert(output, "Output failed to generate");
        assert.equal(output, VALID_OUTPUTS['FIND_FIRST_OBJECT'])
    });

    test("Native generation with vector paramter", async () => {
        const output = await generateNatives("lua", {
            CFX: {
                "0x59FC24A7": {
                    "name": "GET_CLOSEST_TRACK_NODES",
                    "params": [
                        {
                            "name": "position",
                            "type": "Vector3",
                            "description": "Get track nodes at position"
                        },
                        {
                            "name": "radius",
                            "type": "float",
                            "description": "Get track nodes within radius"
                        }
                    ],
                    "results": "object",
                    "description": "Get all track nodes and their track ids within the radius of the specified coordinates.",
                    "examples": [],
                    "hash": "0x59FC24A7",
                    "ns": "CFX",
                    "apiset": "client",
                    "game": "gta5",
                    "resultsDescription": "Returns a list of track ids and track nodes that are within the specified radius.The data returned adheres to the following layout:    [{trackNode1, trackId1}, ..., {trackNodeN, trackIdN}]"
                }
            }
        })

        assert(output, "Output failed to generate");
        assert.equal(output, VALID_OUTPUTS['GET_CLOSEST_TRACK_NODES'])
    })

    test("Native generation with vector return", async () => {
        const output = await generateNatives("lua", {
            CFX: {
                "0x1647F1CB": {
                    "name": "GET_ENTITY_COORDS",
                    "params": [
                        {
                            "name": "entity",
                            "type": "Entity",
                            "description": "The entity to get the coordinates from."
                        }
                    ],
                    "results": "Vector3",
                    "description": "Gets the current coordinates for a specified entity. This native is used server side when using OneSync.\n\nSee [GET_ENTITY_COORDS](#\\_0x3FEF770D40960D5A) for client side.",
                    "examples": [
                        {
                            "lang": "lua",
                            "code": "local function ShowCoordinates()\n    local player = source\n    local ped = GetPlayerPed(player)\n    local playerCoords = GetEntityCoords(ped)\n\n    print(playerCoords) -- vector3(...)\nend\n\nRegisterNetEvent(\"myCoordinates\")\nAddEventHandler(\"myCoordinates\", ShowCoordinates)"
                        },
                        {
                            "lang": "js",
                            "code": "onNet('myCoordinates', () => {\n  const player = global.source; // use (global as any).source for Typescript\n  const ped = GetPlayerPed(player);\n  const [playerX, playerY, playerZ] = GetEntityCoords(ped);\n\n  console.log(`${playerX}, ${playerY}, ${playerZ}`);\n});"
                        },
                        {
                            "lang": "cs",
                            "code": "using static CitizenFX.Core.Native.API;\n// ...\n\n// In class constructor\nEventHandlers[\"myCoordinates\"] += new Action<Player>(ShowCoordinates);\n\n// Delegate method\nprivate void ShowCoordinates([FromSource]Player player) {\n    Vector3 playerCoords = GetEntityCoords(player.Character);\n\n    // or the preferred use of C# wrapper\n    Vector3 playerCoords = player.Character.Position;\n\n    Debug.WriteLine($\"{playerCoords}\");\n}"
                        }
                    ],
                    "hash": "0x1647F1CB",
                    "ns": "CFX",
                    "apiset": "server",
                    "resultsDescription": "The current entity coordinates."
                }
            }
        });

        assert(output, "Failed to generate native");
        assert.equal(output, VALID_OUTPUTS['GET_ENTITY_COORDS'])
    })

    test("Native generation with vector out paramter", async () => {
        const output = await generateNatives("lua", {
            CFX: {
                "0x1628548E": {
                    "name": "GET_TRACK_NODE_COORDS",
                    "params": [
                        {
                            "name": "trackIndex",
                            "type": "int",
                            "description": "The track index"
                        },
                        {
                            "name": "trackNode",
                            "type": "int",
                            "description": "The track node"
                        },
                        {
                            "name": "coords",
                            "type": "Vector3*",
                            "description": "The resulting track node coords"
                        }
                    ],
                    "results": "bool",
                    "description": "Gets the coordinates of a specific track node.",
                    "examples": [],
                    "hash": "0x1628548E",
                    "ns": "CFX",
                    "apiset": "client",
                    "game": "gta5",
                    "resultsDescription": "Returns if it succeeds in getting coords or not"
                }
            }
        })
        assert(output, "Failed to generate native");
        assert.equal(output, VALID_OUTPUTS['GET_TRACK_NODE_COORDS'])
    });

    test("Native generation for RPC native", async () => {
        const output = await generateNatives("lua", {
            CFX: {
                "0x3DDEB0E6": {
                    "name": "TASK_PLAY_ANIM_ADVANCED",
                    "params": [
                        {
                            "name": "ped",
                            "type": "Ped",
                            "description": "The ped you want to play the animation"
                        },
                        {
                            "name": "animDictionary",
                            "type": "char*",
                            "description": "The animation dictionary"
                        },
                        {
                            "name": "animationName",
                            "type": "char*",
                            "description": "The animation name"
                        },
                        {
                            "name": "posX",
                            "type": "float",
                            "description": "Initial X position of the task"
                        },
                        {
                            "name": "posY",
                            "type": "float",
                            "description": "Initial Y position of the task"
                        },
                        {
                            "name": "posZ",
                            "type": "float",
                            "description": "Initial Z position of the task"
                        },
                        {
                            "name": "rotX",
                            "type": "float",
                            "description": "Initial X rotation of the task"
                        },
                        {
                            "name": "rotY",
                            "type": "float",
                            "description": "Initial Y rotation of the task"
                        },
                        {
                            "name": "rotZ",
                            "type": "float",
                            "description": "Initial Z rotation of the task"
                        },
                        {
                            "name": "blendInSpeed",
                            "type": "float",
                            "description": "The speed at which the animation blends in. Lower is slower and higher is faster, 1.0 is normal, 8.0 is basically instant"
                        },
                        {
                            "name": "blendOutSpeed",
                            "type": "float",
                            "description": "The speed at which the animation blends out. Lower is slower and higher is faster, 1.0 is normal, 8.0 is basically instant"
                        },
                        {
                            "name": "duration",
                            "type": "int",
                            "description": "The duration of the animation in milliseconds. -1 will play the animation until canceled"
                        },
                        {
                            "name": "flag",
                            "type": "Any",
                            "description": "See [`TASK_PLAY_ANIM`](#\\_0xEA47FE3719165B94)"
                        },
                        {
                            "name": "animTime",
                            "type": "float",
                            "description": "Value between 0.0 and 1.0, lets you start an animation from the given point"
                        },
                        {
                            "name": "p14",
                            "type": "Any"
                        },
                        {
                            "name": "p15",
                            "type": "Any"
                        }
                    ],
                    "results": "void",
                    "description": "Similar in functionality to [`TASK_PLAY_ANIM`](#\\_0xEA47FE3719165B94), except the position and rotation parameters let you specify the initial position and rotation of the task. The ped is teleported to the position specified.\n[Animations list](https://alexguirre.github.io/animations-list/)\n\n**This is the server-side RPC native equivalent of the client native [TASK_PLAY_ANIM_ADVANCED](?\\_0x83CDB10EA29B370B).**",
                    "examples": [],
                    "hash": "0x3DDEB0E6",
                    "ns": "CFX",
                    "apiset": "server"
                }
            }
        });

        assert(output, "Output failed to generate");
        assert.equal(output, VALID_OUTPUTS['TASK_PLAY_ANIM_ADVANCED'])
    });

    test("Native generation without description", async () => {
        const output = await generateNatives("lua", {
            CFX: {
                "0x972CC383": {
                    "name": "GET_ENTITY_HEADING",
                    "params": [
                        {
                            "name": "entity",
                            "type": "Entity"
                        }
                    ],
                    "results": "float",
                    "description": "",
                    "examples": [],
                    "hash": "0x972CC383",
                    "ns": "CFX",
                    "apiset": "server",
                    "resultsDescription": ""
                },
            }
        })

        assert(output, "Output failed to generate");
        assert.equal(output, VALID_OUTPUTS['GET_ENTITY_HEADING'])
    });
});