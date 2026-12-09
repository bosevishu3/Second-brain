# Setting up Google Drive sync (one time, ~10 minutes)

Second Brain syncs through **your own Google Drive**, in a hidden "app data" folder that only this
app can see. There's no server in the middle. To allow that, Google needs you to register the
app once and get a **client ID**. A client ID is not a password, so it's fine for it to be public.

You can do all of this on your phone in Chrome, but a computer is easier.

## 1. Create a Google Cloud project

1. Go to <https://console.cloud.google.com/> and sign in with the Google account you want to sync to.
2. At the top, click the project picker, then **New project**. Name it `Second Brain` and click **Create**.
   Make sure the new project is selected at the top.

## 2. Turn on the Google Drive API

1. Open <https://console.cloud.google.com/apis/library/drive.googleapis.com>.
2. Click **Enable**.

## 3. Set up the sign-in screen ("OAuth consent screen")

1. Open **APIs & Services → OAuth consent screen**. On newer consoles this is called
   **Google Auth Platform → Branding / Audience**.
2. App name: `Second Brain`. User support email and developer email: your own email.
3. Audience / user type: **External**.
4. Under **Test users**, add **your own Gmail address**.
   While the app is in "Testing", only the test users you list can sign in. That's exactly what we want.
5. Scopes, if asked: add `.../auth/drive.appdata`. You can also skip this, because the app asks for it anyway.
6. Save.

## 4. Create the client ID

1. Open **APIs & Services → Credentials** (or **Google Auth Platform → Clients**).
2. Click **Create credentials → OAuth client ID**.
3. Application type: **Web application**. Name: `Second Brain web`.
4. Under **Authorized JavaScript origins**, add: `https://bosevishu3.github.io`
   (no path and no slash at the end).
5. Click **Create** and copy the **Client ID**. It looks like `1234567890-abc...apps.googleusercontent.com`.

## 5. Give the client ID to the app (choose one)

- **Option A: paste it in the app** (quickest). Open Second Brain → **Settings → Google Drive sync**,
  paste the client ID, and tap **Save client ID**. You do this once on each device.
- **Option B: build it into the app** (every device gets it automatically). On GitHub, open the repo →
  **Settings → Secrets and variables → Actions → Variables tab → New repository variable**.
  Name: `GOOGLE_CLIENT_ID`. Value: your client ID. Then re-run the deploy, or just merge the next update.

## 6. Connect

In the app, open **Settings → Connect Google Drive**. Google asks whether "Second Brain" may *"see,
create, and delete its own configuration data in your Google Drive"*. That's the private app folder, so tap **Allow**.

Google may warn that **"Google hasn't verified this app"**. That's expected for a personal app in
testing mode. Tap **Continue**.

Do the same on your other device (tablet, laptop browser…). From then on, the app syncs whenever it's
open and online.

## How it behaves

- **The phone is still the main copy.** Everything works offline, and sync catches up when you're online.
- **Merging:** if you change the same item on two devices, the most recent change wins.
  Deleting something on one device deletes it everywhere, unless you edited it later on another device.
- **The sign-in lasts about an hour.** After that, automatic syncs pause and Today shows
  **"☁️ Tap to sync"**. One tap signs you in again, usually without typing anything.
- **Export/Import ZIP still works** as an extra backup. If you import a backup while sync is on, it gets
  merged with what's in Drive on the next sync. Nothing gets deleted.
- **To stop syncing on a device:** go to **Settings → Turn off sync on this phone**.
  To remove the Drive copy completely: open Google Drive on the web → ⚙️ **Settings → Manage apps →
  Second Brain → Delete hidden app data**.
