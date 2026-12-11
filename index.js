const fs = require('fs');

const recursive = require('recursive-readdir');

const natives = {};

try {
    require("./c-ast");
} catch (e) {
    console.error(`Unable to load c-ast: ${e.message}`);
    process.exit(1);
}


const workerFarm = require('worker-farm');
const workers = workerFarm({maxRetries: 2, maxConcurrentWorkers: 2}, require.resolve('./worker'));

let ret = 0;

recursive(process.argv[2], ['.*', '!*.md','README.md'], (err, files) => {
    for (const file of files) {
        workers(file, (err, nativeData) => {
            if (err) {
                console.log(err);
                process.exit(0);
                return;
            }

            const native = nativeData.result;

            if (!natives[native.ns]) {
                natives[native.ns] = {};
            }

            natives[native.ns][native.hash] = native;

            //console.log(native.name || native.hash);
            process.stdout.write(`\r${ret}/${files.length} - ${native.name || native.hash}                                                     `)

            ++ret;

            if (ret >= files.length) {
                console.log('\nDone!');

                fs.writeFileSync('natives_test.json', JSON.stringify(natives));
                workerFarm.end(workers);
            }
        });
    }
});
