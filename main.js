const { Command } = require('commander');
const fs = require('fs');
const path = require('path');

const program = new Command();

program
  .option('-i, --input <path>', 'path to input json file')
  .option('-o, --output <path>', 'path to output file')
  .option('-d, --display', 'display result to console')
  .option('-f, --furnished', 'show only furnished houses')
  .option('-p, --price <number>', 'show houses with price less than given value', parseFloat)
  .parse(process.argv);

const opts = program.opts();

//перевірка обовʼязкового параметра
if (!opts.input) {
  console.error('Please, specify input file');
  process.exit(1);
}

const inputPath = path.resolve(opts.input);

//перевірка на існування файлу
if (!fs.existsSync(inputPath)) {
  console.error('Cannot find input file');
  process.exit(1);
}

let data = [];
try {
  const lines = fs.readFileSync(inputPath, 'utf8').split(/\r?\n/);
  for (let line of lines) {
    line = line.trim();
    if (line) {
      data.push(JSON.parse(line));
    }
  }
} catch (err) {
  console.error('Input file is not valid JSON');
  process.exit(1);
}

let filtered = data.filter(item => {
  if (opts.furnished && item.furnishingstatus !== 'furnished') return false;
  if (opts.price && parseFloat(item.price) >= opts.price) return false;
  return true;
});

const outputLines = filtered.map(item => `${item.price} ${item.area}`);

//якщо не вказано ні -o, ні -d, нічого не робимо
if (!opts.output && !opts.display) process.exit(0);

if (opts.display) {
  console.log(outputLines.join('\n'));
}

//запис у файл
if (opts.output) {
  const outPath = path.resolve(opts.output);
  try {
    fs.writeFileSync(outPath, outputLines.join('\n'), 'utf8');
  } catch (err) {
    console.error(`Failed to write output file: ${err.message}`);
    process.exit(1);
  }
}
