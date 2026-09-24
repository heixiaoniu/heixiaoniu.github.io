# Audio file layout

The page already renders one row per dataset and five methods per row.

When audio files are ready, add them below this directory and update the empty
paths in `../js/app.js` inside `audioSources`.

Suggested layout:

```text
audio/
├── podcast/
│   ├── original.wav
│   ├── proposed.wav
│   ├── dac.wav
│   ├── sac.wav
│   └── facodec.wav
├── dataset-02/
└── ...
```

Recommended formats are `.wav` for lossless listening samples or `.mp3` for a
smaller page download.
