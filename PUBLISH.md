# Prep Studio for GitHub Pages

## Publish
1. Extract the ZIP and open the dist folder. Create a public GitHub repository, for example `prep-studio`.
2. Choose **Add file → Upload files**. Upload `index.html` at the top level and commit it to `main`. The README is optional. Do not upload the ZIP itself.
3. Open **Settings → Pages**. Under **Build and deployment**, choose **Deploy from a branch**, then **main** and **/ (root)**. Save.
4. When GitHub finishes publishing, choose **Visit site**. Share the HTTPS address with friends. For a project repository it typically looks like `https://YOUR-USERNAME.github.io/prep-studio/`.

No build command, API key, model weights, workbook or server is required. To update the site, replace the same file. Check that you have permission to republish the underlying app and question material before making it public.

## First visit
Open the site in a current desktop browser in its own tab. Allow microphone and camera access for recording. Try a 30–60 second response with a concrete example. Check playback, the transcript, the rubric and the rewrite. To save a self-assessment, select all five rubric scores and save to the practice log.

Standard mode uses Whisper Tiny and MiniLM. For optional generative feedback, open **On-device AI**, choose Qwen3.5 0.8B or 2B first, then **Download & enable**. Wait for the top-right badge to show the loaded model. If your browser has WebGPU, Qwen3.5 4B and 9B are also available; without WebGPU only 0.8B and 2B can run, privately on the CPU (slower, no graphics acceleration needed). Downloads range from roughly 0.5 to 1.3 GB on CPU and up to 6 GB plus runtime files on WebGPU. A compatible WebGPU device is required for the larger models; standard analysis always works without any model.

Model files and browser libraries come from external servers including Hugging Face, GitHub, Google, UNPKG and jsDelivr. The HTML is self-contained for hosting but the AI needs internet access for downloads. If a network blocks these services, try a different connection. Standard mode also needs its own model downloads. Qwen feedback is blended with the existing rubric. Check suggestions for errors and invented details. Automatic feedback works for recorded speech, typed Casper answers and written McMaster responses. Typed and written answers need at least 30 words. Sample answers and self-assessment remain available.

## Data and limitations
Audio, video and grading run in the browser. Recordings are temporary: a clip lives only in the current tab and is discarded when the page reloads. Only scores and notes are stored when you choose **Save to practice log**; typed Casper answers and written McMaster responses are included in those notes, while video/audio and transcripts are not saved. Checklist progress, practice history, model choice and the light/dark theme use localStorage on that site, so they survive updates to the same address. They do not transfer from another address or sync across devices, and clearing browser site data removes them. Avoid shared browser profiles for private responses. A public Pages site makes the code and practice material publicly readable.

The bank contains 22 McMaster prompts, 12 U of T prompts and 18 Casper scenarios with two questions each. The 24 additions are M04, M07, M09, M11, M15, M17, M18, M20, U01, U03, U04, U05, U08, U09, C01, C02, C05, C08, C10, C13, C15, C17, C19 and C24 from the supplied practice bank. Examples are illustrative practice answers. Scores and camera alignment are estimates, not official admissions ratings.

[GitHub Pages setup](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
