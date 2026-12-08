# Learning Hub

A private study atlas for Nathan Phelps. One phone, no account. The mind map connects mill work, math and physics, markets, radio, the field, and homeschool — including the places those subjects teach the same idea twice.

Statuses in the starting map are a **first guess** (trading tools mostly Known or Learning, options in motion, math and physics fundamentals mostly Next, mill topics Learning). Change any of them.

## App

[https://gls-wd91.github.io/Learning-Hub/](https://gls-wd91.github.io/Learning-Hub/)

Add it to the home screen so it opens full screen, with an icon and a splash screen, and keeps working offline.

### iPhone

1. Open [https://gls-wd91.github.io/Learning-Hub/](https://gls-wd91.github.io/Learning-Hub/) in **Safari** (the install option is not available in Chrome on iOS).
2. Tap the **Share** button.
3. Tap **Add to Home Screen**, then **Add**.

### Android

1. Open [https://gls-wd91.github.io/Learning-Hub/](https://gls-wd91.github.io/Learning-Hub/) in **Chrome**.
2. Tap the menu, or the install banner when Chrome offers it.
3. Tap **Install app**.

## Scripts

```bash
npm install
npm run dev          # local preview
npm run build        # installable static build in dist/
npm run build:single # one self-contained index.html in dist-single/
npm run preview      # serve the production build
npm run check        # fail if the starting map has overlapping nodes
```

The production build is published at [https://gls-wd91.github.io/Learning-Hub/](https://gls-wd91.github.io/Learning-Hub/). Asset URLs, the manifest `start_url` and `scope`, and the service worker are all under `/Learning-Hub/`.

A push to `main` runs `.github/workflows/pages.yml`, which builds `dist/` and deploys it with GitHub Pages. Before the first deploy, in the repo on GitHub open **Settings → Pages → Build and deployment → Source** and choose **GitHub Actions**. The repository also has to be **public**; GitHub Pages on a free account does not serve a private repo.

The installed app checks for a new service worker when it is opened. When one is ready, a bar says **Update available, tap to refresh**. Tapping it switches to the new version.

The single-file build runs the app without a service worker, so it is not installable.

Data lives in IndexedDB on the device. Settings can export or import a JSON backup, or reset the map to this starting point. The journal is kept on a map reset unless you erase it separately.
