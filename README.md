# UniGib App Gallery

A static library of computing learning tools whose app list lives in [`apps.json`](apps.json). Students can search and filter the tools by topic. No database, framework, or build step is needed.

**Live implementation:** https://unigib.github.io/unigib-app-gallery/

## Add or change an app

Edit `apps.json` in GitHub and add an entry to the array:

```json
{
  "name": "My app",
  "category": "TOOLS",
  "description": "A short description of the app.",
  "url": "https://example.com",
  "repository": "https://github.com/unigib/my-app",
  "image": "my-app.png"
}
```

Upload the screenshot PNG to this repository and use its relative path in `image`. All six fields are required; `url` and `repository` must be full HTTP or HTTPS links. Apps appear in the order listed. The `category` values automatically create the topic filters, so use the same value for apps in the same topic. Remember the comma between entries. The gallery displays a placeholder if a screenshot cannot be loaded.

## Run locally

Serve this directory over HTTP (opening `index.html` directly will not load the JSON in most browsers):

```sh
python -m http.server 8000
```

Open `http://localhost:8000`.

## Publish on GitHub Pages

Push these files to a GitHub repository. In its **Settings → Pages**, choose **Deploy from a branch**, select the branch and `/ (root)`, and save. GitHub will provide the site URL. Each later change to `apps.json` or a screenshot will appear after Pages republishes. All files and links in a public repository are public; do not put secrets in the control file.

The app list is revalidated on each page load. When updating `styles.css` or `app.js`, also change its `v` query parameter in `index.html` so browsers request the new file. GitHub Pages can cache the HTML and screenshots for a short time; a hard refresh or a new screenshot filename can help when an old version remains visible.
