# Android Emulator Setup for Testing Shopify POS UI Extensions

This guide walks you through setting up an Android emulator to test Shopify POS UI extensions locally. Once complete, extensions can be tested on a real Shopify POS surface — either manually or via automated `adb` commands.

---

## Prerequisites

Before starting, ensure you have:

- **macOS** (Apple Silicon or Intel)
- **Node.js** (v18+) — [https://nodejs.org](https://nodejs.org)
- **Shopify CLI** (v3.58+) — install via `npm install -g @shopify/cli`
- **A Shopify Partner account** — [https://partners.shopify.com](https://partners.shopify.com)
- **A Shopify development store** with POS enabled
- **A Google account** (for Play Store sign-in on the emulator — can be a throwaway)
- **~15GB free disk space** (Android Studio + SDK + emulator images)

---

## Step 1: Install Android Studio

1. Download Android Studio from [https://developer.android.com/studio](https://developer.android.com/studio)
   - Select the correct version for your Mac (Apple Silicon or Intel)
2. Open the downloaded `.dmg` file
3. Drag **Android Studio** into your `/Applications` folder
4. Launch Android Studio
5. The **Setup Wizard** will appear — follow it:
   - Select **Standard** installation type
   - Accept all license agreements
   - Wait for the SDK, emulator, and platform tools to download (this takes a while)
6. Once the wizard completes, you should see the Android Studio welcome screen

### Verify the installation

Open a terminal and check that the SDK was installed:

```bash
ls ~/Library/Android/sdk
```

You should see directories like `emulator`, `platform-tools`, `platforms`, etc.

---

## Step 2: Add Android SDK to Your PATH

The Android SDK tools need to be accessible from your terminal. Add the following to your shell config file.

**For zsh (`~/.zshrc`):**

```bash
echo '
# Android SDK
export ANDROID_HOME=$HOME/Library/Android/sdk
export PATH=$ANDROID_HOME/emulator:$ANDROID_HOME/platform-tools:$ANDROID_HOME/cmdline-tools/latest/bin:$PATH
' >> ~/.zshrc
```

**For bash (`~/.bash_profile`):**

```bash
echo '
# Android SDK
export ANDROID_HOME=$HOME/Library/Android/sdk
export PATH=$ANDROID_HOME/emulator:$ANDROID_HOME/platform-tools:$ANDROID_HOME/cmdline-tools/latest/bin:$PATH
' >> ~/.bash_profile
```

Then reload your shell:

```bash
source ~/.zshrc    # or source ~/.bash_profile
```

### Verify the tools are available

```bash
adb --version
emulator -version
sdkmanager --version
avdmanager list device
```

All four commands should return version info or a device list without errors.

> **Troubleshooting:** If `sdkmanager` or `avdmanager` is not found, you may need to install Command Line Tools from within Android Studio: **Settings > Languages & Frameworks > Android SDK > SDK Tools** — check "Android SDK Command-line Tools" and click Apply.

---

## Step 3: Download a Tablet System Image with Google Play

The emulator needs a system image that includes the **Google Play Store**, so you can install Shopify POS.

**For Apple Silicon Macs (M1/M2/M3/M4):**

```bash
sdkmanager "system-images;android-34;google_apis_playstore;arm64-v8a"
```

**For Intel Macs:**

```bash
sdkmanager "system-images;android-34;google_apis_playstore;x86_64"
```

Accept the license when prompted. The download is approximately 1.5GB.

### Verify the image was installed

```bash
sdkmanager --list_installed | grep playstore
```

You should see the system image listed.

---

## Step 4: Create a Tablet Virtual Device (AVD)

Create an Android Virtual Device configured as a tablet:

**For Apple Silicon Macs:**

```bash
avdmanager create avd \
  --name "POS_Test_Tablet" \
  --package "system-images;android-34;google_apis_playstore;arm64-v8a" \
  --device "pixel_tablet" \
  --force
```

**For Intel Macs:**

```bash
avdmanager create avd \
  --name "POS_Test_Tablet" \
  --package "system-images;android-34;google_apis_playstore;x86_64" \
  --device "pixel_tablet" \
  --force
```

### Verify the AVD was created

```bash
avdmanager list avd
```

You should see `POS_Test_Tablet` in the output.

---

## Step 5: Boot the Emulator

Start the emulator:

```bash
emulator -avd POS_Test_Tablet
```

A window will appear showing the Android tablet booting up. Wait for it to reach the home screen.

> **Tip:** To run the emulator without a visible window (headless), use:
> ```bash
> emulator -avd POS_Test_Tablet -no-window -no-audio
> ```
> This is useful for automated testing in CI environments.

### Verify the emulator is running

In a **separate terminal**:

```bash
adb devices
```

You should see output like:

```
List of devices attached
emulator-5554   device
```

Verify the boot completed:

```bash
adb shell getprop sys.boot_completed
```

Should return `1`.

---

## Step 6: Install Shopify POS from the Play Store

This step is done manually on the emulator (one-time setup):

1. On the emulator, open the **Google Play Store** app
2. Sign in with a Google account
   - If prompted for device setup, skip as much as possible
3. Search for **"Shopify Point of Sale"**
4. Tap **Install**
5. Wait for the installation to complete

### Verify Shopify POS is installed

```bash
adb shell pm list packages | grep shopify
```

You should see `package:com.shopify.pos` (or similar) in the output.

---

## Step 7: Sign into Shopify POS on the Emulator

1. Open Shopify POS on the emulator (tap the app icon, or run):
   ```bash
   adb shell monkey -p com.shopify.pos -c android.intent.category.LAUNCHER 1
   ```
2. Log in with your **Shopify account credentials**
3. Select your **development store**
4. Complete the POS setup (select a location, etc.)
5. You should now see the **POS home screen**

---

## Step 8: Connect Your Extension via Shopify CLI

In a terminal on your Mac, navigate to your Shopify app project and start the dev server:

```bash
cd /path/to/your/shopify-app
shopify app dev
```

This will:
- Start the local development server
- Connect your extension to your development store
- Make the extension available in Shopify POS

On the emulator, your extension should now appear on the POS home screen (for `pos.home.tile.render` extensions) or in the appropriate location for your extension point.

> **Note:** You may need to refresh or restart Shopify POS on the emulator after starting `shopify app dev`. Pull down on the POS home screen to refresh, or force-close and reopen the app:
> ```bash
> adb shell am force-stop com.shopify.pos
> adb shell monkey -p com.shopify.pos -c android.intent.category.LAUNCHER 1
> ```

---

## Step 9: Verify adb Automation Works

With the emulator running and Shopify POS open, test these commands:

### Take a screenshot

```bash
adb exec-out screencap -p > /tmp/pos-screenshot.png
open /tmp/pos-screenshot.png
```

You should see a screenshot of the current POS screen.

### Dump the UI accessibility tree

```bash
adb exec-out uiautomator dump /dev/tty
```

This outputs XML containing every visible UI element, its text, bounds (coordinates), and whether it's clickable. Example:

```xml
<node class="android.widget.TextView"
      text="Loyalty Points"
      bounds="[200,400][540,450]"
      clickable="true" />
```

### Tap an element

Using coordinates from the bounds in the UI dump:

```bash
adb shell input tap 370 425
```

### Type text

```bash
adb shell input text "hello"
```

### Swipe / scroll

```bash
adb shell input swipe 540 1500 540 500
```

### Press the back button

```bash
adb shell input keyevent KEYCODE_BACK
```

If all of these work, your setup is complete.

---

## Step 10: Configure the Test Config

Create a `.pos-test-config.json` in your project root. This tells the testing agent which store, PIN, and location to use:

```json
{
  "store_name": "YourStore-Dev",
  "pos_pin": "1234",
  "location": "Shop location",
  "avd_name": "POS_Test_Tablet"
}
```

- `store_name` — Must match the exact text shown on the POS store selection screen
- `pos_pin` — The PIN to unlock POS. Leave as empty string `""` if no PIN is set
- `location` — The POS location name to select. Must match exactly
- `avd_name` — The Android Virtual Device name created in Step 4

## Step 11: Verify the Helper Script

A shared helper script at `~/.claude/scripts/pos-test-helper.sh` wraps all `adb` commands. This is what the testing agent uses to interact with the emulator. Verify it works:

```bash
~/.claude/scripts/pos-test-helper.sh emulator-status
~/.claude/scripts/pos-test-helper.sh screenshot test
~/.claude/scripts/pos-test-helper.sh ui-dump
~/.claude/scripts/pos-test-helper.sh has-text "Search"
```

Run `~/.claude/scripts/pos-test-helper.sh help` to see all available commands.

---

## Quick Reference: Useful adb Commands

| Action | Command |
|--------|---------|
| List connected devices | `adb devices` |
| Take screenshot | `adb exec-out screencap -p > screenshot.png` |
| Dump UI tree (XML) | `adb exec-out uiautomator dump /dev/tty` |
| Tap at coordinates | `adb shell input tap <x> <y>` |
| Type text | `adb shell input text "<text>"` |
| Swipe | `adb shell input swipe <x1> <y1> <x2> <y2>` |
| Press back | `adb shell input keyevent KEYCODE_BACK` |
| Press home | `adb shell input keyevent KEYCODE_HOME` |
| Press enter | `adb shell input keyevent KEYCODE_ENTER` |
| Launch Shopify POS | `adb shell monkey -p com.shopify.pos -c android.intent.category.LAUNCHER 1` |
| Force-stop Shopify POS | `adb shell am force-stop com.shopify.pos` |
| Check if app is running | `adb shell pidof com.shopify.pos` |
| Record screen video | `adb shell screenrecord /sdcard/test.mp4` (Ctrl+C to stop, then `adb pull /sdcard/test.mp4`) |

---

## Troubleshooting

### Emulator won't boot

- Ensure you downloaded the correct system image for your architecture (arm64 for Apple Silicon, x86_64 for Intel)
- Try deleting and recreating the AVD:
  ```bash
  avdmanager delete avd --name "POS_Test_Tablet"
  ```
  Then repeat Step 4.

### `adb devices` shows "unauthorized"

- Check the emulator screen for an "Allow USB debugging?" prompt and tap **Allow**

### Play Store not available on emulator

- You must use a system image with `google_apis_playstore` in the name. Images with just `google_apis` or `default` do not include the Play Store.

### Shopify POS won't install

- Ensure you're signed into a Google account on the emulator
- Check that the emulator has internet access (try opening Chrome and loading a page)

### Extension not appearing in POS

- Ensure `shopify app dev` is running and connected to the same dev store
- Force-close and reopen Shopify POS on the emulator
- Check the `shopify app dev` terminal output for errors

### `uiautomator dump` returns empty or fails

- Wait a few seconds for the screen to settle, then try again
- Some screens (splash screens, loading states) may not dump correctly — wait for the app to fully load

### Emulator is slow

- Allocate more RAM to the AVD: in Android Studio, go to **Device Manager > Edit > Show Advanced Settings > Memory and Storage** and increase RAM to 4096MB
- Close other resource-heavy applications
- Use the `-gpu host` flag for hardware acceleration:
  ```bash
  emulator -avd POS_Test_Tablet -gpu host
  ```
