set -e
mkdir -p android/app/src/main/assets android/app/src/main/java/com/turboarena/game android/app/src/main/res/values
cp index.html game.js android/app/src/main/assets/
curl -L https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js -o android/app/src/main/assets/three.module.js
cd android
cat > settings.gradle <<'X'
pluginManagement { repositories { google(); mavenCentral(); gradlePluginPortal() } }
dependencyResolutionManagement { repositories { google(); mavenCentral() } }
rootProject.name = "TurboArena"
include ':app'
X
cat > build.gradle <<'X'
plugins { id 'com.android.application' version '8.2.2' apply false }
X
printf 'android.useAndroidX=true\norg.gradle.jvmargs=-Xmx2g\n' > gradle.properties
cat > app/build.gradle <<'X'
plugins { id 'com.android.application' }
android {
  namespace 'com.turboarena.game'
  compileSdk 34
  defaultConfig { applicationId 'com.turboarena.game'; minSdk 24; targetSdk 34; versionCode 1; versionName '1.0' }
  compileOptions { sourceCompatibility JavaVersion.VERSION_17; targetCompatibility JavaVersion.VERSION_17 }
}
dependencies { implementation 'androidx.webkit:webkit:1.9.0'; implementation 'androidx.appcompat:appcompat:1.6.1' }
X
cat > app/src/main/AndroidManifest.xml <<'X'
<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">
  <application android:label="Turbo Arena" android:theme="@style/AppTheme" android:hardwareAccelerated="true">
    <activity android:name=".MainActivity" android:exported="true" android:screenOrientation="sensorLandscape" android:configChanges="orientation|screenSize|keyboardHidden">
      <intent-filter><action android:name="android.intent.action.MAIN"/><category android:name="android.intent.category.LAUNCHER"/></intent-filter>
    </activity>
  </application>
</manifest>
X
cat > app/src/main/res/values/styles.xml <<'X'
<resources><style name="AppTheme" parent="Theme.AppCompat.NoActionBar"><item name="android:windowFullscreen">true</item><item name="android:windowBackground">@android:color/black</item></style></resources>
X
cat > app/src/main/java/com/turboarena/game/MainActivity.java <<'X'
package com.turboarena.game;
import android.app.Activity;
import android.os.Bundle;
import android.view.View;
import android.webkit.*;
import androidx.webkit.WebViewAssetLoader;
public class MainActivity extends Activity {
  WebView w;
  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    w = new WebView(this);
    setContentView(w);
    getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN);
    final WebViewAssetLoader l = new WebViewAssetLoader.Builder().addPathHandler("/assets/", new WebViewAssetLoader.AssetsPathHandler(this)).build();
    WebSettings s = w.getSettings();
    s.setJavaScriptEnabled(true); s.setMediaPlaybackRequiresUserGesture(false); s.setDomStorageEnabled(true);
    w.setWebViewClient(new WebViewClient() {
      @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) { return l.shouldInterceptRequest(r.getUrl()); }
    });
    w.loadUrl("https://appassets.androidplatform.net/assets/index.html");
  }
  @Override public void onBackPressed() { finish(); }
}
X
