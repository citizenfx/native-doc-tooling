const { test, describe } = require('node:test');
const assert = require('node:assert/strict');

const cast = require('../c-ast');
const parse = (code) => {
    const { Functions } = cast(code);
    assert.equal(Functions.length, 1, 'expected exactly one function');
    return Functions[0];
}

const param = (name, type, annotations) => ({name, type, annotations});

describe("libclang native parsing", () => {
    test('Native with no parameters', () => {
        const f = parse('void ACTIVATE_TIMECYCLE_EDITOR();');
        assert.equal(f.Name, 'ACTIVATE_TIMECYCLE_EDITOR');
        assert.equal(f.Return, 'void');
        assert.deepEqual(f.Parameters, []);
    })

    test('Native with no parameters, non-void return', () => {
        const f = parse('int DOOR_SYSTEM_GET_SIZE();');
        assert.equal(f.Name, 'DOOR_SYSTEM_GET_SIZE');
        assert.equal(f.Return, 'int');
        assert.deepEqual(f.Parameters, []);
    })

    test('real Native with char pointer parameters', () => {
        const f = parse('void REGISTER_STREAMING_FILE_FROM_CACHE(char* resourceName, char* fileName, char* cacheString);');
        assert.equal(f.Name, 'REGISTER_STREAMING_FILE_FROM_CACHE');
        assert.equal(f.Return, 'void');
        assert.deepEqual(f.Parameters, [
            param("resourceName", "char *"),
            param("fileName", "char *"),
            param("cacheString", "char *")
        ]);
    })

    test('Real Native with pointer return', () => {
        const f = parse('char* EXPERIMENTAL_NON_EXISTENT_NATIVE();');
        assert.equal(f.Name, 'EXPERIMENTAL_NON_EXISTENT_NATIVE');
        assert.equal(f.Return, 'char *')
        assert.deepEqual(f.Parameters, []);
    });

    test('Real Native with single c_header typedef parameter', () => {
        const f = parse('void ENSURE_ENTITY_STATE_BAG(Entity entity);');
        assert.equal(f.Name, 'ENSURE_ENTITY_STATE_BAG');
        assert.equal(f.Return, 'void');
        assert.deepEqual(f.Parameters, [param("entity", "Entity")]);
    });

    test('Real Native with c_header typedef return', () => {
        const f = parse('Blip ADD_BLIP_FOR_COORD(float x, float y, float z);');
        assert.equal(f.Name, 'ADD_BLIP_FOR_COORD');
        assert.equal(f.Return, 'Blip');
        assert.deepEqual(f.Parameters, [
            param("x", "float"),
            param("y", "float"),
            param("z", "float")
        ])
    })

    test('Real Native with single out parameter', () => {
        const f = parse('int FIND_FIRST_OBJECT(Entity* outEntity);');

        assert.equal(f.Name, 'FIND_FIRST_OBJECT');
        assert.equal(f.Return, 'int');
        assert.deepEqual(f.Parameters, [
            param("outEntity", "Entity *")
        ])
    });

    test('Real Native with c_header typedef struct (Vector3) out parameters', () => {
        const f = parse('void GET_CAM_MATRIX(Cam camera, Vector3* rightVector, Vector3* forwardVector, Vector3* upVector, Vector3* position);');
        assert.equal(f.Name, 'GET_CAM_MATRIX');
        assert.equal(f.Return, 'void');
        assert.deepEqual(f.Parameters, [
            param("camera", "Cam"),
            param("rightVector", "Vector3 *"),
            param("forwardVector", "Vector3 *"),
            param("upVector", "Vector3 *"),
            param("position", "Vector3 *"),
        ])
    });

    test('Native with annotation return', () => {
        const f = parse('cs_type(int) BOOL TEST_NATIVE_ANNOTATION_RETURN();');
        assert.equal(f.Name, 'TEST_NATIVE_ANNOTATION_RETURN');
        assert.equal(f.Return, 'BOOL');
        assert.deepEqual(f.Annotations, { cs_type: 'int' })
    })

    test('Real Native with annotation return', () => {
        const f = parse('cs_type(Any) void SET_PED_ACCURACY(Ped ped, int accuracy);');
        assert.equal(f.Name, 'SET_PED_ACCURACY');
        assert.equal(f.Return, 'void');
        assert.deepEqual(f.Annotations, { cs_type: 'Any' })
    })

    test('Native with annotation parameter', () => {
        const f = parse('void TEST_NATIVE_ANNOTATION(cs_type(float) BOOL isReal);');
        assert.equal(f.Name, 'TEST_NATIVE_ANNOTATION');
        assert.equal(f.Return, 'void');
        assert.deepEqual(f.Parameters, [
            param("isReal", "BOOL", {
                cs_type: "float"
            })
        ])
    })

    test('Real Native with annotation parameter', () => {
        const f = parse('Ped CLONE_PED(Ped ped, cs_type(float) BOOL isNetwork, BOOL bScriptHostPed, BOOL copyHeadBlendFlag);');

        assert.equal(f.Name, 'CLONE_PED');
        assert.equal(f.Return, 'Ped');

        assert.deepEqual(f.Parameters, [
            param("ped", "Ped"),
            param("isNetwork", "BOOL", {
                cs_type: "float"
            }),
            param("bScriptHostPed", "BOOL"),
            param("copyHeadBlendFlag", "BOOL")
        ]);
    });

    test('Real Native with mixed annotation parameters', () => {
        const f = parse('void TASK_PLANE_MISSION(Ped ped, Vehicle vehicle, Vehicle targetVehicle, Ped targetPed, float fTargetCoordX, float fTargetCoordY, float fTargetCoordZ, int iMissionIndex, float fCruiseSpeed, float fTargetReachedDist, float fOrientation, cs_type(float) int iFlightHeight, cs_type(float) int iMinHeightAboveTerrain, cs_split BOOL bPrecise);');
        assert.equal(f.Name, 'TASK_PLANE_MISSION');
        assert.equal(f.Return, 'void');
        assert.deepEqual(f.Parameters, [
            param("ped", "Ped"),
            param("vehicle", "Vehicle"),
            param("targetVehicle", "Vehicle"),
            param("targetPed", "Ped"),
            param("fTargetCoordX", "float"),
            param("fTargetCoordY", "float"),
            param("fTargetCoordZ", "float"),
            param("iMissionIndex", "int"),
            param("fCruiseSpeed", "float"),
            param("fTargetReachedDist", "float"),
            param("fOrientation", "float"),
            param("iFlightHeight", "int", {
                cs_type: "float"
            }),
            param("iMinHeightAboveTerrain", "int", {
                cs_type: "float"
            }),
            param("bPrecise", "BOOL", {
                cs_split: true
            })
        ])
    });

    test("Vector3 struct passed by value", () => {
        const f = parse('void FAKE_SET_ENTITY_COORDS(Ped ped, Vector3 coords);');
        assert.equal(f.Name, "FAKE_SET_ENTITY_COORDS");
        assert.equal(f.Return, "void");

        assert.deepEqual(f.Parameters, [
            param("ped", "Ped"),
            param("coords", "Vector3")
        ]);
    });

    test('Native with annotations in every position', () => {
        const f = parse('since(1604) void ANNOTATION(int a since(2699), cs_split int b) until(2802);');
        assert.deepEqual(f.Annotations, { since: '1604', until: '2802' });
        assert.deepEqual(f.Parameters, [
            param("a", "int", {
                since: '2699'
            }),
            param("b", "int", {
                cs_split: true
            })
        ])
    });

    test('Native with several annotations on a parameter', () => {
        const f = parse('void CS_NATIVE(cs_omit cs_split int cs, int a since(1604));');
        assert.deepEqual(f.Parameters, [
            param("cs", "int", {
                cs_omit: true,
                cs_split: true
            }),
            param("a", "int", {
                since: '1604'
            })
        ])
    });
})