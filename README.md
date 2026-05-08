# Transcripts from Audio

A standalone CLI tool that transcribes audio files to text using **Groq Whisper** or **OpenAI Whisper**.

- Supports: `.mp3`, `.mp4`, `.m4a`, `.wav`, `.ogg`, `.flac`, `.webm`, `.mpeg`, `.mpga`
- Auto-splits files larger than 25 MB using `ffmpeg`
- Outputs plain text or JSON with per-segment timestamps

## Prerequisites

- **[Bun](https://bun.sh)** runtime (v1.0+)
- An API key from **[Groq](https://console.groq.com)** (recommended — free tier, fast) or **[OpenAI](https://platform.openai.com/api-keys)**
- **[ffmpeg](https://ffmpeg.org)** (only required for files > 25 MB)

### Install Bun

```bash
curl -fsSL https://bun.sh/install | bash
```

### Install ffmpeg (optional, for large files)

```bash
# macOS
brew install ffmpeg

# Ubuntu / Debian
sudo apt install ffmpeg
```

## Setup

1. **Clone the repo:**

```bash
git clone https://github.com/soham12112/Transcripts_from_audio.git
cd Transcripts_from_audio
```

2. **Install dependencies:**

```bash
bun install
```

3. **Set your API key:**

```bash
# Copy the example env file
cp .env.example .env

# Edit .env and add your key (pick one):
#   GROQ_API_KEY=gsk_...    (recommended)
#   OPENAI_API_KEY=sk-...
```

Or export it directly in your shell:

```bash
export GROQ_API_KEY="gsk_your_key_here"
```

## Usage

### Basic — transcribe an audio file to text

```bash
bun run transcribe recording.mp3
```

This creates `recording.txt` with the full transcript.

### Specify output file

```bash
bun run transcribe meeting.m4a -- --output notes.txt
```

### Get JSON output with timestamps

```bash
bun run transcribe interview.wav -- --json
```

This creates `interview.json` with the full transcript, timestamps per segment, language, and duration.

### Specify language and provider

```bash
bun run transcribe audio.ogg -- --language es --provider openai
```

### Run directly with bun

```bash
bun run src/cli.ts my-audio.mp3 --output transcript.txt --json
```

### All options

```
Usage: bun run src/cli.ts <audio-file> [options]

Options:
  --provider <groq|openai>   Provider (default: auto-detect from env)
  --model <model-name>       Model (default: whisper-large-v3 for Groq, whisper-1 for OpenAI)
  --language <lang-code>     Language hint, e.g. "en", "es", "fr"
  --output <path>            Output file path (default: <audio-name>.txt)
  --json                     Also output JSON with segments and timestamps
  --help                     Show help
```

## Use as a library

You can also import the `transcribe` function directly in your own TypeScript/JavaScript code:

```typescript
import { transcribe } from './src/transcription';

const result = await transcribe('recording.mp3', {
  provider: 'groq',      // optional: 'groq' | 'openai'
  language: 'en',         // optional: language hint
});

console.log(result.text);       // full transcript text
console.log(result.segments);   // array of { start, end, text }
console.log(result.duration);   // audio duration in seconds
console.log(result.language);   // detected language
console.log(result.provider);   // which provider was used
```

## How it works

1. Reads the audio file and validates the format
2. Auto-detects the provider: prefers **Groq** (`GROQ_API_KEY`) over **OpenAI** (`OPENAI_API_KEY`)
3. Sends the file to the Whisper API (`/v1/audio/transcriptions`)
4. For files > 25 MB: splits into chunks with `ffmpeg`, transcribes each, and stitches the results
5. Returns the full text, per-segment timestamps, detected language, and duration

## Running tests

```bash
bun test
```

## Providers

| Provider | Model | Speed | Cost | API Key Env Var |
|----------|-------|-------|------|-----------------|
| **Groq** | `whisper-large-v3` | Very fast | Free tier available | `GROQ_API_KEY` |
| **OpenAI** | `whisper-1` | Moderate | $0.006/min | `OPENAI_API_KEY` |

## License

MIT
