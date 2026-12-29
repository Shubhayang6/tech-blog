# Hosting setup

The site is hosted on Firebase Hosting, with the domain at Hostinger. You do this once. After that, every commit to `main` publishes itself.

## 1. Create the Firebase project

1. Open <https://console.firebase.google.com> and create a project. Google Analytics is not needed.
2. Open **Hosting** and press **Get started**. Click through to the end; skip the commands it shows.

Stay on the free Spark plan. It allows 10 GB of storage and 360 MB of downloads a day, with the domain and HTTPS included.

## 2. Make a key that can only publish the site

1. Open <https://console.cloud.google.com/iam-admin/serviceaccounts> and pick the same project at the top.
2. Press **Create service account** and name it `github-blog`.
3. Give it these three roles: **Firebase Hosting Admin**, **Service Usage Consumer**, **API Keys Viewer**.
4. Open the new account, then **Keys > Add key > Create new key > JSON**. A file downloads.

Treat that file like a password. Do not commit it, email it or paste it into a chat.

## 3. Give the key to GitHub

1. In this repository, open **Settings > Secrets and variables > Actions > New repository secret**.
2. Name: `FIREBASE_SERVICE_ACCOUNT`. Value: everything in the JSON file, from `{` to `}`.
3. Delete the downloaded file.
4. Open **Actions > Build and publish the site > Run workflow**.

When it turns green, the site is live at `https://<project-id>.web.app`.

## 4. Connect the domain

1. In Firebase, open **Hosting > Add custom domain** and enter `shubhayanghosh.com`. Leave the redirect box empty. If it asks, choose **Quick Setup**.
2. In Hostinger, open **Domains**, press **Manage** beside the domain, then **DNS / Nameservers**.
3. Delete any **A** or **AAAA** record named `@`. Leave MX records, and other TXT records, alone: email uses them. If Hostinger CDN is on, turn it off.
4. Add exactly the records Firebase shows. Where Firebase says `shubhayanghosh.com`, type `@` in Hostinger. Usually that is:

   | Type | Name | Value |
   | --- | --- | --- |
   | TXT | `@` | `hosting-site=<your site ID>` |
   | A | `@` | the address Firebase shows |

5. Press **Verify** in Firebase. DNS can take up to 24 hours; try again later if it fails.
6. Add a second custom domain, `www.shubhayanghosh.com`. Tick the redirect box and send it to `shubhayanghosh.com`. In Hostinger, delete any existing `www` record, then add the ones Firebase shows with the name `www`.

Keep the TXT record for good. Firebase needs it to renew HTTPS.

## Undo a bad publish

In Firebase, open **Hosting**, find an earlier release, and choose **Roll back** from its menu.
