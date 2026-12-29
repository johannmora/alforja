package cl.alforja.app;

import android.Manifest;
import android.app.Activity;
import android.content.*;
import android.content.pm.*;
import android.net.Uri;
import android.os.Bundle;
import android.util.Base64;
import android.webkit.*;
import java.io.*;
import java.util.*;
import java.util.regex.*;

/** Muestra la app web incluida en el APK. No carga páginas externas. */
public class Main extends Activity {
  static final String HOST = "appassets.androidplatform.net", HOME = "https://" + HOST + "/index.html";
  static final int CAM = 1, FILE = 2, SAVE = 3;
  WebView w;
  ValueCallback<Uri[]> pick;
  PermissionRequest cam;
  byte[] out;

  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    w = new WebView(this);
    w.setBackgroundColor(0xFF101113);
    w.setOverScrollMode(WebView.OVER_SCROLL_NEVER);
    setContentView(w);
    if ((getApplicationInfo().flags & ApplicationInfo.FLAG_DEBUGGABLE) != 0) WebView.setWebContentsDebuggingEnabled(true);
    WebSettings s = w.getSettings();
    s.setJavaScriptEnabled(true);
    s.setDomStorageEnabled(true);
    s.setMediaPlaybackRequiresUserGesture(false);
    s.setAllowFileAccess(false);
    s.setAllowContentAccess(false);
    w.addJavascriptInterface(new Puente(), "AlforjaAndroid");
    w.setWebViewClient(new WebViewClient() {
      @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
        Uri u = r.getUrl();
        return HOST.equals(u.getHost()) ? asset(u.getPath()) : null;
      }
      @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
        if (HOST.equals(r.getUrl().getHost())) return false;
        if ("https".equals(r.getUrl().getScheme())) try { startActivity(new Intent(Intent.ACTION_VIEW, r.getUrl())); } catch (ActivityNotFoundException e) { }
        return true;
      }
      // Si Android cierra el motor por falta de memoria, la app se vuelve a abrir en vez de caerse
      @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) { recreate(); return true; }
    });
    w.setWebChromeClient(new WebChromeClient() {
      @Override public void onPermissionRequest(PermissionRequest r) {
        runOnUiThread(() -> {
          if (!HOST.equals(r.getOrigin().getHost()) || !Arrays.asList(r.getResources()).contains(PermissionRequest.RESOURCE_VIDEO_CAPTURE)) { r.deny(); return; }
          if (checkSelfPermission(Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED) grant(r);
          else { cam = r; requestPermissions(new String[]{Manifest.permission.CAMERA}, CAM); }
        });
      }
      @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
        if (pick != null) pick.onReceiveValue(null);
        pick = cb;
        String acc = Arrays.toString(p.getAcceptTypes());
        boolean img = acc.contains("image"), pdf = acc.contains("pdf");
        Intent i = new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType(img && !pdf ? "image/*" : "*/*");
        if (img && pdf) i.putExtra(Intent.EXTRA_MIME_TYPES, new String[]{"image/*", "application/pdf"});
        try { startActivityForResult(i, FILE); } catch (ActivityNotFoundException e) { pick = null; return false; }
        return true;
      }
    });
    if (b == null || w.restoreState(b) == null) w.loadUrl(HOME + shared(getIntent()));
  }

  void grant(PermissionRequest r) { r.grant(new String[]{PermissionRequest.RESOURCE_VIDEO_CAPTURE}); }

  WebResourceResponse asset(String path) {
    String f = path == null || path.equals("/") ? "index.html" : path.substring(1);
    Map<String, String> h = new HashMap<>();
    h.put("Cache-Control", "no-cache");
    try { return new WebResourceResponse(mime(f), f.matches(".*\\.(png|woff2)") ? null : "utf-8", 200, "OK", h, getAssets().open(f)); }
    catch (IOException e) { return new WebResourceResponse("text/plain", "utf-8", 404, "No existe", h, new ByteArrayInputStream(new byte[0])); }
  }

  static String mime(String f) {
    if (f.endsWith(".html")) return "text/html";
    if (f.endsWith(".js")) return "text/javascript";
    if (f.endsWith(".css")) return "text/css";
    if (f.endsWith(".svg")) return "image/svg+xml";
    if (f.endsWith(".png")) return "image/png";
    if (f.endsWith(".woff2")) return "font/woff2";
    if (f.endsWith(".webmanifest")) return "application/manifest+json";
    return "text/plain";
  }

  /** Plato recibido desde otra app con Compartir. */
  static String shared(Intent i) {
    String t = i != null && Intent.ACTION_SEND.equals(i.getAction()) ? i.getStringExtra(Intent.EXTRA_TEXT) : null;
    if (t == null) return "";
    Matcher m = Pattern.compile("P[12]\\.[A-Za-z0-9_-]{8,60000}").matcher(t);
    return m.find() ? "#r=" + m.group() : "";
  }

  @Override protected void onNewIntent(Intent i) {
    super.onNewIntent(i);
    setIntent(i);
    String h = shared(i);
    if (!h.isEmpty()) w.evaluateJavascript("location.hash='" + h.substring(1) + "'", null);
  }

  @Override public void onRequestPermissionsResult(int c, String[] p, int[] g) {
    if (c != CAM || cam == null) return;
    if (g.length > 0 && g[0] == PackageManager.PERMISSION_GRANTED) grant(cam); else cam.deny();
    cam = null;
  }

  @Override protected void onActivityResult(int c, int r, Intent d) {
    Uri u = r == RESULT_OK && d != null ? d.getData() : null;
    if (c == FILE && pick != null) { pick.onReceiveValue(u == null ? null : new Uri[]{u}); pick = null; }
    if (c == SAVE) {
      String res = "0";
      if (u != null && out != null) try (OutputStream o = getContentResolver().openOutputStream(u, "wt")) { o.write(out); res = "1"; } catch (Exception e) { res = "-1"; }
      out = null;
      w.evaluateJavascript("window.guardado&&guardado(" + res + ")", null);
    }
  }

  @Override protected void onSaveInstanceState(Bundle b) { super.onSaveInstanceState(b); }
  @Override protected void onPause() { super.onPause(); w.onPause(); }
  @Override protected void onResume() { super.onResume(); w.onResume(); }
  @Override protected void onDestroy() { w.destroy(); super.onDestroy(); }
  @Override public void onBackPressed() { if (w.canGoBack()) w.goBack(); else moveTaskToBack(true); }

  class Puente {
    @JavascriptInterface public void compartir(String t) {
      runOnUiThread(() -> startActivity(Intent.createChooser(new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, t), null)));
    }
    @JavascriptInterface public String pegar() {
      final String[] r = {""};
      final java.util.concurrent.CountDownLatch l = new java.util.concurrent.CountDownLatch(1);
      runOnUiThread(() -> {
        try { ClipData c = ((ClipboardManager) getSystemService(CLIPBOARD_SERVICE)).getPrimaryClip(); if (c != null && c.getItemCount() > 0) r[0] = String.valueOf(c.getItemAt(0).coerceToText(Main.this)); }
        finally { l.countDown(); }
      });
      try { l.await(2, java.util.concurrent.TimeUnit.SECONDS); } catch (InterruptedException e) { }
      return r[0];
    }
    @JavascriptInterface public void guardar(String n, String b64) {
      out = Base64.decode(b64, Base64.DEFAULT);
      runOnUiThread(() -> {
        try { startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("application/json").putExtra(Intent.EXTRA_TITLE, n), SAVE); }
        catch (ActivityNotFoundException e) { out = null; w.evaluateJavascript("window.guardado&&guardado(-1)", null); }
      });
    }
  }
}
