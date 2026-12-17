# Profile

This repository makes the [Milemarker Labs page on GitHub](https://github.com/milemarker-labs). The page itself is [profile/README.md](profile/README.md).

Every picture comes in day and night, wide and tall, and GitHub shows the one that fits the reader's theme and screen. The desk lamp is on in dark mode.

## Changing the pictures

The words and layout are in `design/pictures.html`. The clay models and the typeface come from the website repository, so have it checked out with its packages installed, in `../landing` or wherever `WEBSITE_DIR` points.

```bash
node design/build.mjs              # everything
node design/build.mjs hero coach   # only these
```

This writes `profile/images` and `design/avatar.png`, the organization's picture. GitHub has no API for that one: upload it in the organization's settings.

When the website's copy or a product's colours change, change them here too.
