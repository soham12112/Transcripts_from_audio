#!/usr/bin/env bun
import { transcribe, TranscriptionConfig } from './transcription';
import { writeFileSync } from 'fs';
import { basename, extname, resolve } from 'path';

function usage(): never {
  console.log(`
Usage: bun run src/cli.ts <audio-file> [options]

Options:
  --provider <groq|openai>   Provider to use (default: auto-detect from env)
  --model <model-name>       Model name (default: whisper-large-v3 for Groq, whisper-1 for OpenAI)
  --language <lang-code>     Language hint, e.g. "en", "es", "fr"
  --output <path>            Output file path (default: <audio-file-name>.txt)
  --json                     Output full JSON with segments and timestamps
  --help                     Show this help message

Environment variables (set one):
  GROQ_API_KEY               Groq API key (preferred, faster and cheaper)
  OPENAI_API_KEY             OpenAI API key (fallback)

Examples:
  GROQ_API_KEY=gsk_... bun run src/cli.ts meeting.mp3
  bun run src/cli.ts podcast.m4a --output transcript.txt
  bun run src/cli.ts interview.wav --json --language en
`);
  process.exit(0);
}

async function main() {
  const args = process.argv.slice(2);

  if (args.length === 0 || args.includes('--help')) usage();

  const audioPath = resolve(args[0]);
  const config: TranscriptionConfig = {};
  let outputPath: string | undefined;
  let jsonOutput = false;

  for (let i = 1; i < args.length; i++) {
    switch (args[i]) {
      case '--provider':
        config.provider = args[++i] as 'groq' | 'openai';
        break;
      case '--model':
        config.model = args[++i];
        break;
      case '--language':
        config.language = args[++i];
        break;
      case '--output':
        outputPath = args[++i];
        break;
      case '--json':
        jsonOutput = true;
        break;
    }
  }

  if (!outputPath) {
    const base = basename(audioPath, extname(audioPath));
    outputPath = `${base}.txt`;
  }

  console.log(`Transcribing: ${audioPath}`);
  console.log(`Provider: ${config.provider || 'auto-detect'}`);

  const result = await transcribe(audioPath, config);

  if (jsonOutput) {
    const jsonPath = outputPath.replace(/\.txt$/, '.json');
    writeFileSync(jsonPath, JSON.stringify(result, null, 2));
    console.log(`\nFull JSON written to: ${jsonPath}`);
  }

  writeFileSync(outputPath, result.text);
  console.log(`\nTranscript written to: ${outputPath}`);
  console.log(`Language: ${result.language}`);
  console.log(`Duration: ${result.duration.toFixed(1)}s`);
  console.log(`Provider: ${result.provider}`);
}

main().catch((err) => {
  console.error(`Error: ${err.message}`);
  process.exit(1);
});
