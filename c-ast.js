const koffi = require("koffi");
const path = require('path');

const lib = koffi.load(process.platform === 'win32' ? 'libclang.dll' : 'libclang.so');

// Define structs to be used to retrieve libclang funcs.
const CXString = koffi.struct('CXString', {
  data: 'const void *', private_flags: 'unsigned int',
});
const CXCursor = koffi.struct('CXCursor', {
  kind: 'int', xdata: 'int', data: koffi.array('const void *', 3),
});
const CXType = koffi.struct('CXType', {
  kind: 'int', data: koffi.array('void *', 2),
});
const CXCursorVisitor = koffi.proto('int CXCursorVisitor(CXCursor cursor, CXCursor parent, void *client_data)');

const CXUnsavedFile = koffi.struct('CXUnsavedFile', {
    Filename: 'const char *',
    Contents: 'const char *',
    Length: 'unsigned long',
});

const clParseTranslationUnit = lib.func(
    'void *clang_parseTranslationUnit(void *idx, const char *source_filename, ' +
    'const char **command_line_args, int num_command_line_args, ' +
    'CXUnsavedFile *unsaved_files, unsigned int num_unsaved_files, unsigned int options)');
const clCreateIndex = lib.func(
  'void *clang_createIndex(int excludeDeclarationsFromPCH, int displayDiagnostics)');
const clDisposeIndex = lib.func('void clang_disposeIndex(void *index)');
const clDisposeTranslationUnit = lib.func('void clang_disposeTranslationUnit(void *tu)');
const clGetTranslationUnitCursor = lib.func('CXCursor clang_getTranslationUnitCursor(void *tu)');
const clVisitChildren = lib.func(
  'unsigned int clang_visitChildren(CXCursor parent, CXCursorVisitor *visitor, void *client_data)');
const clGetCursorSpelling = lib.func('CXString clang_getCursorSpelling(CXCursor c)');
const clGetCursorType = lib.func('CXType clang_getCursorType(CXCursor c)');
const clGetCursorResultType = lib.func('CXType clang_getCursorResultType(CXCursor c)');
const clGetEnumConstantDeclValue = lib.func('long long clang_getEnumConstantDeclValue(CXCursor c)');
const clGetTypeSpelling = lib.func('CXString clang_getTypeSpelling(CXType t)');
const clGetNamedType = lib.func('CXType clang_Type_getNamedType(CXType t)');
const clGetCString = lib.func('const char *clang_getCString(CXString s)');
const clDisposeString = lib.func('void clang_disposeString(CXString s)');

function getCString(str)
{
    const s = clGetCString(str);
    clDisposeString(str);
    return s || '';
}

function getSpelling(cursor)
{
    return getCString(clGetCursorSpelling(cursor))
}

function getCursorType(cursor)
{
    let type = clGetCursorType(cursor)
    if (type.kind === TypeKinds.Elaborated) {
        type = clGetNamedType(type);
    }
    return type;
}

function getTypeName(type)
{
    return getCString(clGetTypeSpelling(type))
}

const CursorTypes = Object.freeze({
    EnumDecl: 5,
    EnumConstantDecl: 7,
    FunctionDecl: 8,
    ParmDecl: 10,
    ObjCInstanceMethodDecl: 16,
    AnnotateAttr: 406,
});

// enum CXChildVisitResult
const CXChildVisitResult = Object.freeze({
    Break: 0,
    Continue: 1,
    Recurse: 2,
});

const TypeKinds = Object.freeze({
    Invalid: 0,
    Unexposed: 1,
    Void: 2,
    Bool: 3,
    Char_U: 4,
    UChar: 5,
    Char16: 6,
    Char32: 7,
    UShort: 8,
    UInt: 9,
    ULong: 10,
    ULongLong: 11,
    UInt128: 12,
    Char_S: 13,
    SChar: 14,
    WChar: 15,
    Short: 16,
    Int: 17,
    Long: 18,
    LongLong: 19,
    Int128: 20,
    Float: 21,
    Double: 22,
    LongDouble: 23,
    NullPtr: 24,
    Overload: 25,
    Dependent: 26,
    ObjCId: 27,
    ObjCClass: 28,
    ObjCSel: 29,
    Float128: 30,

    Complex: 100,
    Pointer: 101,
    BlockPointer: 102,
    LValueReference: 103,
    RValueReference: 104,
    Record: 105,
    Enum: 106,
    Typedef: 107,
    ObjCInterface: 108,
    ObjCObjectPointer: 109,
    FunctionNoProto: 110,
    FunctionProto: 111,
    ConstantArray: 112,
    Vector: 113,
    IncompleteArray: 114,
    VariableArray: 115,
    DependentSizedArray: 116,
    MemberPointer: 117,
    Auto: 118,
    Elaborated: 119,
});

const KIND_NAMES = {
    [TypeKinds.Invalid]: "Invalid",
    [TypeKinds.Unexposed]: "Unexposed",
    [TypeKinds.Void]:"void",
    [TypeKinds.Bool]: "bool",
    [TypeKinds.Char_U]: "char_t",
    [TypeKinds.UChar]: "uchar_t",
    [TypeKinds.Char16]: "uint16_t",
    [TypeKinds.Char32]: "uint32_t",
    [TypeKinds.UInt]: "uint",
    [TypeKinds.ULong]: "ulong",
    [TypeKinds.ULongLong]: "ulonglong",
    [TypeKinds.UInt128]: "uint128_t",
    [TypeKinds.Char_S]: "char",
    [TypeKinds.SChar]: "SChar",
    [TypeKinds.WChar]: "wchar_t",
    [TypeKinds.Short]: "short",
    [TypeKinds.Int]: "int",
    [TypeKinds.Long]: "long",
    [TypeKinds.LongLong]: "longlong",
    [TypeKinds.Int128]: "int128_t",
    [TypeKinds.Float]: "float", 
    [TypeKinds.Double]: "double",
    [TypeKinds.LongDouble]: "longdouble",
    [TypeKinds.NullPtr]: "nullptr",
    [TypeKinds.Overload]: "Overload",
    [TypeKinds.Dependent]: "Dependent",
    [TypeKinds.ObjCId]: "ObjCId",
    [TypeKinds.ObjCClass]: "ObjCClass",
    [TypeKinds.ObjCSel]: "ObjCSel",
    [TypeKinds.Float128]: "float128",
    [TypeKinds.Complex]: "complex",
    [TypeKinds.Pointer]: "pointer",
    [TypeKinds.BlockPointer]: "block-pointer",
    [TypeKinds.LValueReference]: "lvalue-reference",
    [TypeKinds.RValueReference]: "rvalue-reference",
    [TypeKinds.Record]: "record",
    [TypeKinds.Enum]: "enum",
    [TypeKinds.Typedef]: "typedef",
    [TypeKinds.ObjCInterface]: "obj-c-interface",
    [TypeKinds.ObjCObjectPointer]: "obj-c-object-pointer",
    [TypeKinds.FunctionNoProto]: "function-no-proto",
    [TypeKinds.FunctionProto]: "function-proto",
    [TypeKinds.ConstantArray]: "const-array",
    [TypeKinds.Vector]: "vector",
    [TypeKinds.IncompleteArray]: "incomplete-array",
    [TypeKinds.VariableArray]: "variable-array",
    [TypeKinds.DependentSizedArray]: "dependent-sized-array",
    [TypeKinds.MemberPointer]: "member-pointer",
    [TypeKinds.Auto]: "auto",
    [TypeKinds.Elaborated]: "elaborated",
}

const headerPath = path.join(__dirname, 'c_header.h');
const idx = clCreateIndex(0, 0)
module.exports = function (code) {
    const args = ['-x', 'c++', '-std=c++11', '--target=x86_64-pc-linux-gnu', '-nostdinc', '-nostdinc++', '-nobuiltininc', '-include', headerPath];

    const parseData = [{
        Filename: "native.cpp",
        Contents: code,
        Length: Buffer.byteLength(code, 'utf8'),
    }];

    const tu = clParseTranslationUnit(idx, "native.cpp", args, args.length, parseData, parseData.length, 0);
    if (!tu) 
    {
        throw new Error(`Unable to parse code.`);
    }

    const cursor = clGetTranslationUnitCursor(tu);

    const cData = {
        Functions: [],
        Enums: [],
    };

    clVisitChildren(cursor, (child, _) => {
        switch (child.kind)
        {
            case CursorTypes.FunctionDecl:
            case CursorTypes.ObjCInstanceMethodDecl:
            {
                const returnType = getTypeName(clGetCursorResultType(child));
                const funcName = getSpelling(child);

                const params = [];
                const fnAnnotations = {};

                clVisitChildren(child, (nestedChild) => {
                    if (nestedChild.kind === CursorTypes.AnnotateAttr) {
                        const [type, value] = getSpelling(nestedChild).split(':', 2);
                        fnAnnotations[type] = value ? value : true;
                    } else if (nestedChild.kind === CursorTypes.ParmDecl) {
                        const paramName = getSpelling(nestedChild);
                        const type = getCursorType(nestedChild);
                        let paramType = KIND_NAMES[type.kind];

                        if (type.kind === TypeKinds.Typedef || type.kind === TypeKinds.Pointer) {
                            paramType = getTypeName(type);
                        }

                        const annotations = {};
                        clVisitChildren(nestedChild, (childCursor) => {
                            if (childCursor.kind == CursorTypes.AnnotateAttr)
                            {
                                const [type, value] = getSpelling(childCursor).split(':', 2);
                                annotations[type] = value ? value : true;
                            }
                            return CXChildVisitResult.Continue;
                        }, null);

                        params.push({
                            name: paramName,
                            type: paramType,
                            annotations: Object.keys(annotations).length > 0 ? annotations : undefined
                        });
                    }
                    return CXChildVisitResult.Continue;
                }, null);

                cData.Functions.push({
                    Name: funcName,
                    Return: returnType,
                    Parameters: params,
                    Annotations: Object.keys(fnAnnotations).length > 0 ? fnAnnotations : undefined
                });

                return CXChildVisitResult.Continue;
            }
            case CursorTypes.EnumDecl: {
                const enumName = getSpelling(child);
                const constants = [];

                clVisitChildren(child, (nestedChild) => {
                    if (nestedChild.kind === CursorTypes.EnumConstantDecl)
                    {
                        let constName = getSpelling(nestedChild);
                        let constValue = Number(clGetEnumConstantDeclValue(nestedChild));
                        constants.push({
                            name: constName,
                            value: constValue
                        })
                    }

                    return CXChildVisitResult.Continue;
                }, null);

                cData.Enums.push({
                    name: enumName,
                    values: constants
                });

                return CXChildVisitResult.Continue;
            }
        }

        return CXChildVisitResult.Recurse;
    }, null)

    clDisposeTranslationUnit(tu);
    return cData;
};