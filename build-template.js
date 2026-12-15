const fs = require('fs');
const path = require('path')

const {
    createEnvironment,
    createFilesystemLoader,
    createFilter,
    createApplyNode,
    createArrayNode,
    createConstantNode,
} = require('twing');

const loader = createFilesystemLoader(fs);
loader.addPath(path.join(__dirname, 'views'));

const env = createEnvironment(loader)

const addFilter = (name, cb) => {
    env.addFilter(createFilter(name, async(_executionContext, input) => cb(input), []));
}
const objectify = (obj, [k, v]) => ({ ...obj, [k]: v });

addFilter('json_stringify', async input => JSON.stringify(input || {}));
addFilter('cast_to_array', async input => input);
addFilter('normalize_type', async input => input.replace(/\*/g, 'Ptr'));
addFilter('strip_author', async input => input);
addFilter('indent', async input => input);
addFilter('sort_array', async input => {
    return Object.entries(input).sort(([a], [b]) => {
        const aKey = (a === 'CFX') ? 'AAAAAAACFX' : a;
        const bKey = (b === 'CFX') ? 'AAAAAAACFX' : b;

        return aKey.localeCompare(bKey);
    }).reduce(objectify, {});
});
addFilter('sort_name', async input => {
    return Object.entries(input).sort(([_, a], [_b, b]) => {
        // JS compare makes _ first, so sort order:
        // - a-z
        // - _a-z
        // - _hash
        let aName = (a.name) ? a.name : 'zz_zz' + a.hash;
        let bName = (b.name) ? b.name : 'zz_zz' + b.hash;

        if (aName.startsWith('_')) {
            aName = `zz${aName}`;
        }

        if (bName.startsWith('_')) {
            bName = `zz${bName}`;
        }

        return aName.localeCompare(bName)
    }).reduce(objectify, {});
});
addFilter('makenative', async input => {
    return input.toLowerCase().replace('0x', 'n_0x')
        .replace(/_([a-z])/g, (sub, bit) => bit.toUpperCase())
        .replace(/^([a-z])/, (sub, bit) => bit.toUpperCase());
});
addFilter('pascalcase', async input => input.replace(/(?:\s|^)([a-z])/g, (sub, reg) => reg.toUpperCase()));

const remark = require('remark');
const html = require('remark-html');
const highlight = require('remark-highlight.js');

addFilter('mdify', async input => {
    return remark()
        .use(highlight)
        .use(html)
        .processSync(input)
        .toString();
});

addFilter('nop', async input => {
    return input.replace(/<\/?p>/g, '');
});

const hljs = require('highlight.js');

addFilter('codeblock', body => {
    const code = hljs.highlight(body, { language: 'c' }).value;
    return `<figure class="code"><pre><code>${code}</code></pre></figure>`;
});

env.addTagHandler({
    tag: 'codeblock',
    initialize: (parser) => (token, stream) => {
        const { line, column } = token;

        while (!stream.test('TAG_END')) {
            stream.next();
        }
        stream.expect('TAG_END');

        const body = parser.subparse(stream, 'codeblock', t => t.test('NAME', 'endcodeblock'));

        stream.next(); // endcodeblock
        stream.expect('TAG_END');

        const filters = createArrayNode([{
            key: createConstantNode('codeblock', line, column),
            value: createArrayNode([], line, column),
        }], line, column);

        return createApplyNode(filters, body, line, column);
    },
});

async function generateNatives(templateName, natives) {
    try {
        const out = await env.render(templateName + '.twig', {natives});
        return out;
    } catch(e) {
        console.error(e);
        return null;
    }
}

if (require.main == module)
{
    let natives = JSON.parse(fs.readFileSync('natives_test.json'));
    const templateName = process.argv.length >= 3 ? process.argv[2] : 'lua';

    if (process.argv.length >= 4 && process.argv[3] == 'CFX') {
        natives = { CFX: natives.CFX };
    }

    (async () => {
        const out = await generateNatives(templateName, natives);
        if (!out)
        {
            process.exit(1);
        }
        process.stdout.write(out);
    })();

    return;
}

module.exports = generateNatives;
