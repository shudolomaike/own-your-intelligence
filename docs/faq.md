# FAQ

**Is my data sent to anyone?**
No. The app has no server and no third-party calls. Your examples are stored in your browser on your device. They leave only when you export them.

**Does the app train an AI model?**
No. It keeps and checks your examples and exports them as JSON Lines. A model that learns from them would be a separate step, which is not part of this version.

**Why not just use ChatGPT or another hosted AI tool?**
Hosted tools need a steady connection and usually USD card payments, and your data goes to their servers. This app is built to work offline and to keep your data on your device. It does not replace those tools for every job.

**Does it work offline?**
After you open it once while online, the app should load without a connection, because its files are cached on the device. This has not yet been tested with the network switched off, so treat offline use as expected but unconfirmed. See CHANGELOG.md. Creating, scoring, importing and exporting do not send data anywhere, so they should not need a connection either. Test this on your own device before relying on it.

**What happens if I clear my browser data?**
Everything in the app is deleted. Export your tasks regularly. There is no account to recover from.

**Can two people use the same data?**
Not yet. Data is on one device and one browser. Export a file and share it if you need a copy. Sharing data is a v0.2 question.

**Can I use it on a phone?**
Yes. It is designed for phones from 360 px wide and up. It has not been tested on Android devices yet.

**Is there an Android app?**
Not yet. The app is a web app you can add to your home screen. An Android package is on the roadmap if pilots need it.

**Why do scores disappear or stick if I rename a rubric check?**
Scores are linked to the check's text. If you rename a check, old scores keep the old name. Delete and re-score the affected examples, or keep check names stable.

**What currency should I use in examples?**
Whatever your business uses. The app does not convert or format money. Write USD or ZiG in the text, as you normally would.

**Is it free?**
The app is released under the MIT licence. Pricing for any hosted version has not been decided.

**Who made it?**
Robson Ruze, Harare. Built as part of the Fambai ecosystem, with the aim of helping local teams own their work.

**Where do I report a problem?**
Open an issue on the project's GitHub page, using the bug report template. Remove personal data from screenshots first.
